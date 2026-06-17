# ERD Diagram

```mermaid
erDiagram
  TENANTS ||--o{ USERS : owns
  TENANTS ||--o{ ROLES : owns
  ROLES ||--o{ ROLE_PERMISSIONS : has
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : grants
  USERS ||--o{ USER_ROLES : assigned
  ROLES ||--o{ USER_ROLES : assigned
  USERS ||--o{ REFRESH_TOKENS : has
  TENANTS ||--o{ BRANDNAMES : owns
  BRANDNAMES ||--o{ BRANDNAME_HISTORY : records
  TENANTS ||--o{ CUSTOMERS : owns
  CUSTOMERS ||--o{ CUSTOMER_GROUP_MEMBERS : member
  CUSTOMER_GROUPS ||--o{ CUSTOMER_GROUP_MEMBERS : contains
  CUSTOMERS ||--o{ CUSTOMER_TAGS : tagged
  TAGS ||--o{ CUSTOMER_TAGS : labels
  TENANTS ||--o{ SMS_TEMPLATES : owns
  TENANTS ||--o{ CAMPAIGNS : owns
  BRANDNAMES ||--o{ CAMPAIGNS : used_by
  SMS_TEMPLATES ||--o{ CAMPAIGNS : selected
  CAMPAIGNS ||--o{ CAMPAIGN_RECIPIENTS : contains
  TENANTS ||--o{ SMS_MESSAGES : owns
  BRANDNAMES ||--o{ SMS_MESSAGES : sends
  CAMPAIGNS ||--o{ SMS_MESSAGES : creates
  CUSTOMERS ||--o{ SMS_MESSAGES : receives
  TENANTS ||--o{ AUDIT_LOGS : records
  TENANTS ||--o{ API_ACCESS_LOGS : records
  USERS ||--o{ LOGIN_HISTORY : logs
```
