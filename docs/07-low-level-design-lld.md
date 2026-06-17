# Low Level Design

## 1. Auth Module

Classes:

- `AuthController`: exposes login, logout, refresh, profile, password endpoints.
- `AuthService`: validates credentials, issues tokens, rotates refresh tokens.
- `TokenService`: signs and verifies JWTs.
- `PasswordService`: hashes and verifies passwords.
- `RefreshTokenRepository`: persists token hashes.

Key rules:

- Passwords use bcrypt.
- Refresh tokens are stored as hashes.
- Token rotation revokes the previous refresh token.
- Login attempts are recorded in `login_history`.

## 2. RBAC Module

Classes:

- `PermissionsGuard`: checks route permissions.
- `CurrentUser` decorator: exposes user context.
- `RequirePermissions` decorator: declares needed permissions.
- `RbacService`: loads effective permissions.

Effective permissions are cached in Redis with a short TTL and invalidated when role assignments change.

## 3. SMS Module

Classes:

- `SmsController`: quick send, bulk send, message listing.
- `SmsService`: validates and creates message records.
- `SmsRepository`: persists messages and status changes.
- `SmsQueueProducer`: enqueues send jobs.
- `SmsWorkerProcessor`: consumes send jobs.
- `SmsProvider`: interface for provider adapters.

State transitions:

- `pending -> queued -> sent -> delivered`
- `pending -> cancelled`
- `queued -> failed`
- `sent -> failed`

## 4. Campaign Module

Classes:

- `CampaignController`
- `CampaignService`
- `CampaignRepository`
- `CampaignRecipientRepository`
- `CampaignQueueProducer`
- `CampaignWorkerProcessor`

Campaign fan-out is processed in batches to avoid large transactions and memory pressure.

## 5. Approval Workflows

Brandnames and templates use explicit status transitions:

- Brandname: `pending`, `approved`, `rejected`, `suspended`.
- Template: `pending`, `approved`, `rejected`.

Only users with approval permissions can approve or reject.

## 6. Audit

Audit events are created by:

- Explicit service calls for important business events.
- HTTP interceptor for access logs.
- Auth service for login history.

Audit logs are immutable and append-only.

## 7. Validation

DTOs enforce:

- Required fields.
- UUID format.
- Phone number format.
- SMS content length.
- Enum values.
- ISO datetime schedule fields.

Business validation is handled by services because it needs database state.
