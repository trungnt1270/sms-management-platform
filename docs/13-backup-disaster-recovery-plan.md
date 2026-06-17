# Backup and Disaster Recovery Plan

## 1. Recovery Objectives

- RPO: 15 minutes for production database.
- RTO: 2 hours for core API restoration.
- Queue RPO: best effort with Redis AOF or managed queue persistence.

## 2. PostgreSQL Backup

- Daily full backups.
- Continuous WAL archiving for point-in-time recovery.
- Monthly restore drills.
- Backup encryption at rest.
- Backup access restricted to operations roles.

## 3. Redis Backup

- Enable AOF for production Redis queues.
- Snapshot Redis where supported.
- Design SMS jobs as idempotent so failed recovery can safely re-enqueue pending messages.

## 4. Application Recovery

- Immutable Docker images.
- Infrastructure definitions stored in version control.
- Secrets restored from secrets manager.
- Migrations applied through deployment pipeline.

## 5. Disaster Scenarios

- Database corruption: restore latest backup and WAL to target time.
- Redis loss: re-enqueue messages in `pending` or `queued` states that have no final status.
- Provider outage: pause SMS queue and retry after recovery.
- Region outage: restore database to standby region and redeploy containers.

## 6. Runbooks

- Database restore.
- Queue replay.
- Provider failover.
- Credential rotation.
- Incident communication.
