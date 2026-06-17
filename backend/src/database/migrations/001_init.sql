CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE tenants (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name varchar(255) NOT NULL,
  code varchar(80) NOT NULL UNIQUE,
  status varchar(30) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'disabled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE permissions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  code varchar(160) NOT NULL UNIQUE,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE roles (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id uuid REFERENCES tenants(id),
  name varchar(120) NOT NULL,
  code varchar(120) NOT NULL,
  is_system boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, code)
);

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id uuid REFERENCES tenants(id),
  email citext NOT NULL,
  password_hash text NOT NULL,
  full_name varchar(255) NOT NULL,
  phone varchar(30),
  status varchar(30) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'locked')),
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE (tenant_id, email)
);

CREATE TABLE role_permissions (
  role_id uuid NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id uuid NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE user_roles (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE refresh_tokens (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_refresh_tokens_user_expiry ON refresh_tokens(user_id, expires_at);

CREATE TABLE password_reset_tokens (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_password_reset_tokens_user_expiry ON password_reset_tokens(user_id, expires_at);

CREATE TABLE brandnames (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  name varchar(80) NOT NULL,
  status varchar(30) NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
  owner_user_id uuid REFERENCES users(id),
  approved_by uuid REFERENCES users(id),
  approved_at timestamptz,
  rejection_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE (tenant_id, name)
);

CREATE INDEX idx_brandnames_tenant_status ON brandnames(tenant_id, status);

CREATE TABLE brandname_history (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  brandname_id uuid NOT NULL REFERENCES brandnames(id),
  from_status varchar(30),
  to_status varchar(30) NOT NULL,
  reason text,
  changed_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE customers (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  full_name varchar(255) NOT NULL,
  phone_number varchar(30) NOT NULL CHECK (length(phone_number) BETWEEN 8 AND 20),
  email citext,
  company varchar(255),
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE (tenant_id, phone_number)
);

CREATE INDEX idx_customers_tenant_name_trgm ON customers USING gin (full_name gin_trgm_ops);

CREATE TABLE customer_groups (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  name varchar(160) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, name)
);

CREATE TABLE customer_group_members (
  group_id uuid NOT NULL REFERENCES customer_groups(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  PRIMARY KEY (group_id, customer_id)
);

CREATE TABLE tags (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  name varchar(120) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, name)
);

CREATE TABLE customer_tags (
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (customer_id, tag_id)
);

CREATE TABLE sms_templates (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  name varchar(160) NOT NULL,
  content text NOT NULL,
  variables jsonb NOT NULL DEFAULT '[]',
  status varchar(30) NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
  approved_by uuid REFERENCES users(id),
  approved_at timestamptz,
  created_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, name)
);

CREATE INDEX idx_sms_templates_tenant_status ON sms_templates(tenant_id, status);

CREATE TABLE campaigns (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  name varchar(255) NOT NULL,
  brandname_id uuid NOT NULL REFERENCES brandnames(id),
  template_id uuid REFERENCES sms_templates(id),
  status varchar(30) NOT NULL CHECK (status IN ('draft', 'pending', 'running', 'completed', 'failed', 'cancelled')),
  scheduled_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  created_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_campaigns_tenant_status_schedule ON campaigns(tenant_id, status, scheduled_at);

CREATE TABLE sms_messages (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  brandname_id uuid NOT NULL REFERENCES brandnames(id),
  campaign_id uuid REFERENCES campaigns(id),
  customer_id uuid REFERENCES customers(id),
  receiver_number varchar(30) NOT NULL CHECK (length(receiver_number) BETWEEN 8 AND 20),
  content text NOT NULL,
  status varchar(30) NOT NULL CHECK (status IN ('pending', 'queued', 'sent', 'delivered', 'failed', 'cancelled')),
  scheduled_at timestamptz,
  sent_at timestamptz,
  delivered_at timestamptz,
  failed_at timestamptz,
  provider_message_id varchar(160),
  error_code varchar(80),
  error_message text,
  created_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE sms_messages_2026_06 PARTITION OF sms_messages
  FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');

CREATE INDEX idx_sms_messages_tenant_created ON sms_messages(tenant_id, created_at DESC);
CREATE INDEX idx_sms_messages_tenant_status_schedule ON sms_messages(tenant_id, status, scheduled_at);
CREATE INDEX idx_sms_messages_provider_id ON sms_messages(provider_message_id) WHERE provider_message_id IS NOT NULL;

CREATE TABLE campaign_recipients (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id uuid NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  customer_id uuid REFERENCES customers(id),
  phone_number varchar(30) NOT NULL,
  variables jsonb NOT NULL DEFAULT '{}',
  sms_message_id uuid,
  status varchar(30) NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  tenant_id uuid REFERENCES tenants(id),
  user_id uuid REFERENCES users(id),
  action varchar(160) NOT NULL,
  entity_type varchar(120),
  entity_id uuid,
  ip_address inet,
  user_agent text,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE audit_logs_2026_06 PARTITION OF audit_logs
  FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');

CREATE INDEX idx_audit_logs_tenant_created ON audit_logs(tenant_id, created_at DESC);

CREATE TABLE api_access_logs (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  tenant_id uuid REFERENCES tenants(id),
  user_id uuid REFERENCES users(id),
  method varchar(10) NOT NULL,
  path text NOT NULL,
  status_code int NOT NULL,
  duration_ms int NOT NULL,
  ip_address inet,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE api_access_logs_2026_06 PARTITION OF api_access_logs
  FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');

CREATE INDEX idx_api_access_logs_created ON api_access_logs(created_at DESC);

CREATE TABLE login_history (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id uuid REFERENCES tenants(id),
  user_id uuid REFERENCES users(id),
  success boolean NOT NULL,
  ip_address inet,
  user_agent text,
  failure_reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO permissions (code, description) VALUES
  ('tenants.manage', 'Manage tenants'),
  ('users.manage', 'Manage users'),
  ('roles.manage', 'Manage roles'),
  ('permissions.view', 'View permissions'),
  ('brandnames.create', 'Create brandnames'),
  ('brandnames.approve', 'Approve brandnames'),
  ('brandnames.view', 'View brandnames'),
  ('templates.create', 'Create templates'),
  ('templates.approve', 'Approve templates'),
  ('templates.view', 'View templates'),
  ('customers.manage', 'Manage customers'),
  ('customers.view', 'View customers'),
  ('sms.send', 'Send SMS'),
  ('sms.view', 'View SMS'),
  ('campaigns.manage', 'Manage campaigns'),
  ('campaigns.view', 'View campaigns'),
  ('reports.view', 'View reports'),
  ('reports.export', 'Export reports'),
  ('audit.view', 'View audit logs'),
  ('system.monitor', 'Monitor system')
ON CONFLICT (code) DO NOTHING;
