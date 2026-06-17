# Security Design

## 1. Authentication

- JWT access tokens with short expiration.
- Refresh token rotation.
- Refresh tokens stored as hashes.
- Passwords hashed with bcrypt.
- Forgot-password tokens are short-lived and single-use.

## 2. Authorization

- Permission-based RBAC.
- Route-level permission decorators.
- Tenant-scoped repository queries.
- Super Admin cross-tenant access is explicit.

## 3. API Protection

- Input validation on all DTOs.
- Rate limiting on auth and send endpoints.
- Request size limits.
- CORS allowlist.
- Helmet security headers.
- Structured error responses without sensitive stack traces.

## 4. Data Protection

- TLS in transit.
- Database encryption at rest through infrastructure.
- Secrets stored outside source code.
- Audit logs for sensitive operations.
- Soft delete for recoverable master data.

## 5. SMS Abuse Prevention

- Approved brandnames only.
- Approved templates where required by tenant policy.
- Message length validation.
- Recipient normalization.
- Optional tenant quotas and daily rate limits.
- Suspicious activity alerts.

## 6. Compliance

- Immutable audit logs.
- Login history.
- API access logs.
- Export activity tracked.
- Data retention policy by partition.
