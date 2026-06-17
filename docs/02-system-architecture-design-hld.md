# Step 2: System Architecture Design - HLD

## 1. Overview

The platform uses a modular monolith backend with clear internal boundaries. This keeps operational complexity low for the first production release while preserving the ability to extract high-throughput components, such as SMS dispatching and reporting, into separate services later.

## 2. Components

- ReactJS + AdminLTE frontend: enterprise administration UI.
- Nginx: reverse proxy, TLS termination, static frontend serving, API routing.
- NestJS API: REST API, authentication, RBAC, business workflows, Swagger.
- NestJS worker: Redis queue consumers for SMS dispatch, campaign fan-out, reports, imports, exports.
- PostgreSQL: transactional system of record.
- Redis: queue, cache, refresh token session metadata, rate limiting, idempotency keys.
- External SMS Provider: telecom gateway adapter.
- Object storage: optional future storage for uploaded/import/export files.
- Observability stack: log aggregation, metrics, tracing, alerting.

## 3. Architectural Style

- Clean Architecture inside each domain module.
- Controllers own HTTP concerns only.
- DTOs validate input and shape API contracts.
- Services contain business use cases.
- Repositories isolate persistence.
- Adapters isolate provider, cache, queue, file, and notification integrations.
- Guards enforce authentication and permissions.
- Interceptors produce audit and access logs.

## 4. Backend Modules

- `auth`: login, logout, refresh, password change, forgot password.
- `users`: user profile and user administration.
- `tenants`: tenant management.
- `rbac`: roles, permissions, and role assignments.
- `brandnames`: ownership and approval workflow.
- `customers`: customers, groups, tags, imports, exports.
- `templates`: template CRUD, variable parsing, approval workflow.
- `sms`: quick send, bulk send, validation, tracking.
- `campaigns`: campaign creation, scheduling, fan-out, statistics.
- `reports`: dashboards and exports.
- `audit`: audit log, API access log, login history.
- `queue`: BullMQ producers and consumers.
- `common`: filters, logging, config, database, decorators, guards.

## 5. Data Flow: Quick Send

1. User submits quick-send API request.
2. JWT guard validates identity.
3. Permission guard checks `sms.send`.
4. Tenant guard scopes brandname lookup.
5. SMS service validates phone, message, brandname, schedule time.
6. API stores `sms_messages` row.
7. API enqueues immediate or scheduled `sms.send` job.
8. Worker dispatches to provider adapter.
9. Worker updates status and provider reference.
10. Delivery webhook updates final delivery result.

## 6. Data Flow: Campaign

1. User creates campaign in draft.
2. User uploads recipients or selects customer group.
3. System validates template variables and recipient fields.
4. User schedules campaign.
5. Worker creates per-recipient SMS message records in batches.
6. Worker enqueues dispatch jobs.
7. Dashboard aggregates progress and delivery metrics.

## 7. Tenancy Model

The first production version uses shared tables with `tenant_id` on tenant-owned entities. This provides efficient operations and lower deployment complexity.

Controls:

- Every tenant-owned table includes `tenant_id`.
- Composite unique constraints include `tenant_id`.
- Repository methods require tenant scope.
- PostgreSQL row-level security can be enabled for defense in depth.
- Super Admin permissions are explicitly checked for cross-tenant access.

## 8. Scalability

- API instances are stateless and horizontally scalable.
- Workers are horizontally scalable by queue type.
- Redis queues support backoff, retries, and dead-letter handling.
- Large tables use indexes, time partitioning, and rollup tables.
- Reports use aggregate tables where needed.

## 9. Reliability

- SMS jobs are idempotent by message ID.
- Provider calls use retry with exponential backoff.
- Failed jobs land in a dead-letter queue.
- Outbound state transitions are persisted.
- Database migrations are versioned.
- Backups and restore drills are required.

## 10. Deployment Architecture

```mermaid
flowchart LR
  U["Enterprise Users"] --> N["Nginx Reverse Proxy"]
  N --> F["React AdminLTE Frontend"]
  N --> A["NestJS API"]
  A --> P[("PostgreSQL")]
  A --> R[("Redis")]
  A --> Q["BullMQ Producers"]
  W["NestJS Worker"] --> R
  W --> P
  W --> S["SMS Provider Adapter"]
  S --> T["Telecom Gateway"]
```
