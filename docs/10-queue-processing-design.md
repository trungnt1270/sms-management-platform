# Queue Processing Design

## 1. Queue Technology

Redis + BullMQ.

Queues:

- `sms-send`: dispatch individual SMS messages.
- `campaign-fanout`: convert campaign recipients into SMS messages.
- `imports`: process customer imports.
- `exports`: generate report/customer export files.
- `dead-letter`: hold failed jobs after retries are exhausted.

## 2. SMS Send Job

Payload:

```json
{
  "messageId": "uuid",
  "tenantId": "uuid",
  "attempt": 1
}
```

Processing:

1. Load message by ID and tenant ID.
2. Skip if already sent, delivered, cancelled, or failed permanently.
3. Mark as `queued`.
4. Send through provider adapter.
5. Save provider message ID and mark `sent`.
6. On provider failure, retry according to policy.

## 3. Retry Policy

- Attempts: 5.
- Backoff: exponential, starting at 30 seconds.
- Permanent validation errors are not retried.
- Provider timeout and 5xx responses are retried.

## 4. Idempotency

- Job ID equals message ID for SMS send.
- Message state is checked before dispatch.
- Provider idempotency key is message ID when supported.

## 5. Campaign Fan-Out

- Batch size: 500 recipients.
- Each batch creates SMS message rows and queue jobs in a transaction.
- Campaign progress is calculated from recipient and message statuses.

## 6. Monitoring

- Queue depth.
- Job duration.
- Retry count.
- Dead-letter count.
- Provider error rate.
- Worker liveness.
