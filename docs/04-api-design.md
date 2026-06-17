# Step 4: API Design

## 1. REST Conventions

- Base path: `/api/v1`.
- Authentication: `Authorization: Bearer <access_token>`.
- Refresh token is stored client-side securely and rotated through `/auth/refresh`.
- Response format:

```json
{
  "data": {},
  "meta": {},
  "error": null
}
```

Error format:

```json
{
  "data": null,
  "meta": {},
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": []
  }
}
```

## 2. Authentication

- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/refresh`
- `POST /auth/change-password`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `GET /auth/profile`
- `PATCH /auth/profile`

## 3. RBAC

- `GET /roles`
- `POST /roles`
- `GET /roles/:id`
- `PATCH /roles/:id`
- `DELETE /roles/:id`
- `GET /permissions`
- `PUT /roles/:id/permissions`
- `PUT /users/:id/roles`

## 4. Users and Tenants

- `GET /tenants`
- `POST /tenants`
- `GET /tenants/:id`
- `PATCH /tenants/:id`
- `GET /users`
- `POST /users`
- `GET /users/:id`
- `PATCH /users/:id`
- `DELETE /users/:id`

## 5. SMS Quick Send

- `POST /sms/quick-send`
- `POST /sms/bulk-send`
- `GET /sms/messages`
- `GET /sms/messages/:id`
- `POST /sms/messages/:id/cancel`
- `POST /sms/provider-webhooks/delivery`

Example quick-send request:

```json
{
  "brandnameId": "uuid",
  "receiverNumber": "+84901234567",
  "content": "Hello customer",
  "scheduleTime": "2026-07-01T08:00:00Z"
}
```

## 6. Campaigns

- `GET /campaigns`
- `POST /campaigns`
- `GET /campaigns/:id`
- `PATCH /campaigns/:id`
- `POST /campaigns/:id/upload-recipients`
- `POST /campaigns/:id/schedule`
- `POST /campaigns/:id/cancel`
- `GET /campaigns/:id/statistics`

## 7. Brandnames

- `GET /brandnames`
- `POST /brandnames`
- `GET /brandnames/:id`
- `PATCH /brandnames/:id`
- `POST /brandnames/:id/approve`
- `POST /brandnames/:id/reject`
- `POST /brandnames/:id/suspend`
- `GET /brandnames/:id/history`

## 8. Customers

- `GET /customers`
- `POST /customers`
- `GET /customers/:id`
- `PATCH /customers/:id`
- `DELETE /customers/:id`
- `POST /customers/import`
- `GET /customers/export`
- `GET /customer-groups`
- `POST /customer-groups`
- `PUT /customer-groups/:id/members`
- `GET /tags`
- `POST /tags`

## 9. Templates

- `GET /templates`
- `POST /templates`
- `GET /templates/:id`
- `PATCH /templates/:id`
- `POST /templates/:id/approve`
- `POST /templates/:id/reject`
- `POST /templates/:id/preview`

## 10. Reports

- `GET /dashboard`
- `GET /reports/sms-traffic`
- `GET /reports/campaigns`
- `GET /reports/customer-usage`
- `GET /reports/revenue`
- `GET /reports/delivery`
- `GET /reports/:type/export?format=csv|xlsx|pdf`

## 11. Audit

- `GET /audit/user-activity`
- `GET /audit/api-access`
- `GET /audit/login-history`
- `GET /health`

## 12. OpenAPI

Swagger UI is exposed at `/docs` in non-production and can be protected in production. The OpenAPI JSON is exposed at `/docs-json`.
