# Step 3: Database Design

## 1. Database Principles

- PostgreSQL is the source of truth.
- All tenant-owned business tables include `tenant_id`.
- UUID primary keys are used for public-safe identifiers.
- Timestamps use `timestamptz`.
- Soft delete is applied to user-facing master data.
- SMS message history is append-heavy and partition-ready.
- Audit tables are immutable.

## 2. Core Tables

### tenants

- `id uuid primary key`
- `name varchar(255) not null`
- `code varchar(80) not null unique`
- `status varchar(30) not null default 'active'`
- `created_at timestamptz not null`
- `updated_at timestamptz not null`

### users

- `id uuid primary key`
- `tenant_id uuid references tenants(id)`
- `email citext not null`
- `password_hash text not null`
- `full_name varchar(255) not null`
- `phone varchar(30)`
- `status varchar(30) not null default 'active'`
- `last_login_at timestamptz`
- `created_at timestamptz not null`
- `updated_at timestamptz not null`
- `deleted_at timestamptz`

Unique: `(tenant_id, email)`.

### roles

- `id uuid primary key`
- `tenant_id uuid references tenants(id)`
- `name varchar(120) not null`
- `code varchar(120) not null`
- `is_system boolean not null default false`
- `created_at timestamptz not null`
- `updated_at timestamptz not null`

Unique: `(tenant_id, code)`.

### permissions

- `id uuid primary key`
- `code varchar(160) not null unique`
- `description text`
- `created_at timestamptz not null`

### role_permissions

- `role_id uuid references roles(id) on delete cascade`
- `permission_id uuid references permissions(id) on delete cascade`
- Primary key: `(role_id, permission_id)`.

### user_roles

- `user_id uuid references users(id) on delete cascade`
- `role_id uuid references roles(id) on delete cascade`
- Primary key: `(user_id, role_id)`.

### refresh_tokens

- `id uuid primary key`
- `user_id uuid references users(id) on delete cascade`
- `token_hash text not null`
- `expires_at timestamptz not null`
- `revoked_at timestamptz`
- `created_at timestamptz not null`

Index: `(user_id, expires_at)`.

### brandnames

- `id uuid primary key`
- `tenant_id uuid not null references tenants(id)`
- `name varchar(80) not null`
- `status varchar(30) not null`
- `owner_user_id uuid references users(id)`
- `approved_by uuid references users(id)`
- `approved_at timestamptz`
- `rejection_reason text`
- `created_at timestamptz not null`
- `updated_at timestamptz not null`
- `deleted_at timestamptz`

Unique: `(tenant_id, name)`.

### brandname_history

- `id uuid primary key`
- `brandname_id uuid not null references brandnames(id)`
- `from_status varchar(30)`
- `to_status varchar(30) not null`
- `reason text`
- `changed_by uuid references users(id)`
- `created_at timestamptz not null`

### customers

- `id uuid primary key`
- `tenant_id uuid not null references tenants(id)`
- `full_name varchar(255) not null`
- `phone_number varchar(30) not null`
- `email citext`
- `company varchar(255)`
- `metadata jsonb not null default '{}'`
- `created_at timestamptz not null`
- `updated_at timestamptz not null`
- `deleted_at timestamptz`

Unique: `(tenant_id, phone_number)`.

### customer_groups

- `id uuid primary key`
- `tenant_id uuid not null references tenants(id)`
- `name varchar(160) not null`
- `created_at timestamptz not null`
- `updated_at timestamptz not null`

Unique: `(tenant_id, name)`.

### customer_group_members

- `group_id uuid references customer_groups(id) on delete cascade`
- `customer_id uuid references customers(id) on delete cascade`
- Primary key: `(group_id, customer_id)`.

### tags

- `id uuid primary key`
- `tenant_id uuid not null references tenants(id)`
- `name varchar(120) not null`
- `created_at timestamptz not null`

Unique: `(tenant_id, name)`.

### customer_tags

- `customer_id uuid references customers(id) on delete cascade`
- `tag_id uuid references tags(id) on delete cascade`
- Primary key: `(customer_id, tag_id)`.

### sms_templates

- `id uuid primary key`
- `tenant_id uuid not null references tenants(id)`
- `name varchar(160) not null`
- `content text not null`
- `variables jsonb not null default '[]'`
- `status varchar(30) not null`
- `approved_by uuid references users(id)`
- `approved_at timestamptz`
- `created_by uuid references users(id)`
- `created_at timestamptz not null`
- `updated_at timestamptz not null`

Unique: `(tenant_id, name)`.

### sms_messages

- `id uuid not null`
- `tenant_id uuid not null references tenants(id)`
- `brandname_id uuid not null references brandnames(id)`
- `campaign_id uuid`
- `customer_id uuid references customers(id)`
- `receiver_number varchar(30) not null`
- `content text not null`
- `status varchar(30) not null`
- `scheduled_at timestamptz`
- `sent_at timestamptz`
- `delivered_at timestamptz`
- `failed_at timestamptz`
- `provider_message_id varchar(160)`
- `error_code varchar(80)`
- `error_message text`
- `created_by uuid references users(id)`
- `created_at timestamptz not null`
- Primary key: `(id, created_at)`

Partition by range on `created_at`.

### campaigns

- `id uuid primary key`
- `tenant_id uuid not null references tenants(id)`
- `name varchar(255) not null`
- `brandname_id uuid not null references brandnames(id)`
- `template_id uuid references sms_templates(id)`
- `status varchar(30) not null`
- `scheduled_at timestamptz`
- `started_at timestamptz`
- `completed_at timestamptz`
- `created_by uuid references users(id)`
- `created_at timestamptz not null`
- `updated_at timestamptz not null`

### campaign_recipients

- `id uuid primary key`
- `campaign_id uuid not null references campaigns(id) on delete cascade`
- `customer_id uuid references customers(id)`
- `phone_number varchar(30) not null`
- `variables jsonb not null default '{}'`
- `sms_message_id uuid`
- `status varchar(30) not null default 'pending'`
- `created_at timestamptz not null`

### audit_logs

- `id uuid primary key`
- `tenant_id uuid references tenants(id)`
- `user_id uuid references users(id)`
- `action varchar(160) not null`
- `entity_type varchar(120)`
- `entity_id uuid`
- `ip_address inet`
- `user_agent text`
- `metadata jsonb not null default '{}'`
- `created_at timestamptz not null`

### api_access_logs

- `id uuid primary key`
- `tenant_id uuid references tenants(id)`
- `user_id uuid references users(id)`
- `method varchar(10) not null`
- `path text not null`
- `status_code int not null`
- `duration_ms int not null`
- `ip_address inet`
- `created_at timestamptz not null`

### login_history

- `id uuid primary key`
- `tenant_id uuid references tenants(id)`
- `user_id uuid references users(id)`
- `success boolean not null`
- `ip_address inet`
- `user_agent text`
- `failure_reason text`
- `created_at timestamptz not null`

## 3. Index Strategy

- `users(tenant_id, email)` unique.
- `users(tenant_id, status)` for admin listing.
- `brandnames(tenant_id, status)`.
- `customers(tenant_id, phone_number)` unique.
- `customers(tenant_id, full_name gin_trgm_ops)` for search.
- `sms_templates(tenant_id, status)`.
- `campaigns(tenant_id, status, scheduled_at)`.
- `sms_messages(tenant_id, created_at desc)`.
- `sms_messages(tenant_id, status, scheduled_at)`.
- `sms_messages(provider_message_id)` where not null.
- `audit_logs(tenant_id, created_at desc)`.
- `api_access_logs(created_at desc)`.

## 4. Constraints

- Status fields use check constraints.
- Phone number length is constrained to 8-20 characters after normalization.
- Scheduled send time must be null or future during submission.
- Tenant-owned child records reference tenant-owned parents at the service layer and can be reinforced with composite foreign keys if needed.

## 5. Partitioning Strategy

Partition `sms_messages`, `audit_logs`, and `api_access_logs` monthly by `created_at`.

Benefits:

- Faster report queries by time range.
- Lower index bloat.
- Efficient retention and archival.
- Lower maintenance windows for vacuum and reindex.

## 6. Performance Recommendations

- Use keyset pagination for large lists.
- Use materialized rollup tables for dashboard metrics.
- Batch campaign recipient creation.
- Keep SMS dispatch jobs small and idempotent.
- Use read replicas for heavy reporting.
- Archive old partitions to cheaper storage.
- Enable `pg_stat_statements` and track slow queries.
