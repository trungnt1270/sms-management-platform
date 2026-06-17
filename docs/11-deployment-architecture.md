# Deployment Architecture

## 1. Docker Compose Services

- `nginx`: public entry point.
- `frontend`: React build served internally.
- `api`: NestJS REST API.
- `worker`: NestJS queue worker.
- `postgres`: PostgreSQL database.
- `redis`: Redis cache and queue broker.

## 2. Network Flow

```mermaid
flowchart TB
  Browser --> Nginx
  Nginx --> Frontend
  Nginx --> API
  API --> Postgres
  API --> Redis
  Worker --> Redis
  Worker --> Postgres
  Worker --> Provider["SMS Provider"]
```

## 3. Production Recommendations

- Terminate TLS at Nginx or cloud load balancer.
- Run API and worker as separate scalable deployments.
- Use managed PostgreSQL with PITR.
- Use managed Redis with persistence enabled for queue reliability.
- Store secrets in a secrets manager.
- Use CI/CD with migration gates and rollback strategy.
- Enable centralized logs, metrics, and tracing.

## 4. Health Checks

- API: `/api/v1/health`.
- Nginx: HTTP 200 static check.
- Worker: queue heartbeat metric.
- PostgreSQL: TCP and SQL readiness.
- Redis: ping readiness.
