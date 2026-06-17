# Step 1: Requirement Analysis - SRS

## 1. Purpose

The SMS Management Platform is a multi-tenant enterprise web application for managing SMS brandnames, customers, templates, quick sends, campaigns, delivery tracking, reporting, auditability, and user permissions.

## 2. Architecture Choice

Backend selected: **NodeJS with NestJS**.

NestJS is the preferred option for this platform because it provides:

- First-class modular architecture for Clean Architecture boundaries.
- Built-in dependency injection for service, repository, guard, and adapter isolation.
- Strong DTO validation with `class-validator` and `class-transformer`.
- Native Swagger/OpenAPI generation.
- Guard/interceptor/filter patterns for JWT authentication, RBAC, logging, audit, and exception handling.
- Excellent Redis queue integration through BullMQ.
- Good fit for a React-driven enterprise admin platform and real-time delivery status workflows.

Laravel is also production-capable, but NestJS better matches the requested TypeScript fullstack architecture and provides stronger compile-time contract reuse across backend and frontend.

## 3. Scope

In scope:

- JWT and refresh-token authentication.
- Multi-tenant organization isolation.
- Role and permission management.
- Quick SMS send, bulk SMS send, and scheduled SMS.
- Campaign lifecycle management.
- Brandname approval workflow.
- Customer, group, tag, import, and export management.
- SMS template approval and variable rendering.
- Dashboard and reports.
- Audit logging, API access logging, login history, and error tracking hooks.
- Dockerized deployment with Nginx, PostgreSQL, Redis, backend, frontend, and worker.
- Swagger/OpenAPI documentation.

Out of scope for the initial scaffold:

- Direct integration with a real telecom/SMPP provider.
- Billing settlement with external payment systems.
- Production SSO integrations.

These are represented by adapter interfaces so they can be added without changing core business logic.

## 4. Stakeholders

- Super Admin: manages all tenants and platform configuration.
- Tenant Admin: manages users, brandnames, templates, customers, and campaigns for one tenant.
- Operator: operates campaigns and SMS workflows within assigned permissions.
- Customer: views own usage, reports, and allowed message operations.
- Compliance/Audit team: reviews activity, access, and delivery history.
- Operations team: monitors queues, logs, backups, and service health.

## 5. Functional Requirements

### Authentication & Authorization

- Users can log in with email and password.
- Users can log out and invalidate refresh tokens.
- Users can refresh access tokens.
- Users can change password.
- Users can request forgot-password reset tokens.
- Users can view and update profile.
- Admins can manage users, roles, and permissions.
- Access is restricted by tenant and permissions.

### SMS Quick Send

- Users can send one SMS.
- Users can submit bulk SMS requests.
- Users can schedule messages.
- System validates receiver number, brandname status, message content, and schedule time.
- System creates message records and queue jobs.
- System tracks delivery status and provider reference.

### Campaign Management

- Users can create draft campaigns.
- Users can upload CSV/XLSX recipients.
- Users can select approved templates.
- Users can map personalization variables.
- Users can schedule, cancel, and view campaign progress.
- System computes campaign statistics.

### Brandname Management

- Users can create brandname requests.
- Admins can approve, reject, suspend, or restore brandnames.
- System stores ownership and status history.

### Customer Management

- Users can create, read, update, delete, import, export, search, filter, group, and tag customers.
- Phone number is unique per tenant.

### SMS Template Management

- Users can create and edit templates.
- Admins approve or reject templates.
- Templates support variables such as `{{customer_name}}`.

### Reports & Dashboard

- Dashboard shows sent today, sent this month, delivery rate, failed rate, top customers, and top brandnames.
- Reports include traffic, campaign, customer usage, revenue, and delivery.
- Exports support CSV, XLSX, and PDF.

### Audit & Monitoring

- System logs user actions.
- System logs API access metadata.
- System records login history.
- System exposes health checks and structured logs for external monitoring.

## 6. Non-Functional Requirements

- Availability target: 99.9% for core API.
- Data isolation: tenant-scoped by database constraints and application guards.
- Performance: API p95 under 300 ms for common reads under nominal load.
- Queue throughput: horizontally scalable workers.
- Security: JWT, refresh token rotation, hashed passwords, least privilege RBAC.
- Observability: structured JSON logs, audit logs, access logs, health endpoints.
- Maintainability: Clean Architecture, SOLID, repository pattern, service layer, DTO validation.
- Portability: Docker Compose baseline, production-ready for Kubernetes migration.

## 7. Assumptions

- PostgreSQL is the system of record.
- Redis is used for queueing, cache, idempotency, rate limits, and temporary tokens.
- An SMS provider adapter will be configured per deployment.
- Tenant data is stored in shared tables with `tenant_id` and strict indexes.

## 8. Acceptance Criteria

- All requested design documents exist under `/docs`.
- Backend exposes authenticated REST APIs with Swagger.
- Frontend provides an AdminLTE React shell and functional modules for key workflows.
- Docker Compose starts database, Redis, API, worker, frontend, and Nginx.
- Migrations define tables, constraints, indexes, and partitioning foundations.
- Tests cover representative authentication, RBAC, and SMS service behavior.
