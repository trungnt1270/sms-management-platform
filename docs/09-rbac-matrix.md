# RBAC Matrix

| Permission | Super Admin | Admin | Operator | Customer |
| --- | --- | --- | --- | --- |
| tenants.manage | Yes | No | No | No |
| users.manage | Yes | Yes | No | No |
| roles.manage | Yes | Yes | No | No |
| permissions.view | Yes | Yes | No | No |
| brandnames.create | Yes | Yes | No | No |
| brandnames.approve | Yes | Yes | No | No |
| brandnames.view | Yes | Yes | Yes | Yes |
| templates.create | Yes | Yes | Yes | No |
| templates.approve | Yes | Yes | No | No |
| templates.view | Yes | Yes | Yes | Yes |
| customers.manage | Yes | Yes | Yes | No |
| customers.view | Yes | Yes | Yes | Yes |
| sms.send | Yes | Yes | Yes | Yes |
| sms.view | Yes | Yes | Yes | Yes |
| campaigns.manage | Yes | Yes | Yes | No |
| campaigns.view | Yes | Yes | Yes | Yes |
| reports.view | Yes | Yes | Yes | Yes |
| reports.export | Yes | Yes | Yes | No |
| audit.view | Yes | Yes | No | No |
| system.monitor | Yes | No | No | No |

## Notes

- Super Admin can access all tenants.
- Admin, Operator, and Customer are tenant-scoped.
- Route access requires both authentication and permission match.
- Data access also requires tenant ownership unless the user is Super Admin.
