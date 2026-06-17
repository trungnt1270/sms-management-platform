# Step 5: Folder Structure

```text
.
├── backend
│   ├── src
│   │   ├── app.module.ts
│   │   ├── main.ts
│   │   ├── common
│   │   │   ├── decorators
│   │   │   ├── filters
│   │   │   ├── guards
│   │   │   ├── interceptors
│   │   │   └── logger
│   │   ├── config
│   │   ├── database
│   │   │   ├── migrations
│   │   │   └── seeds
│   │   ├── modules
│   │   │   ├── auth
│   │   │   ├── rbac
│   │   │   ├── tenants
│   │   │   ├── users
│   │   │   ├── brandnames
│   │   │   ├── customers
│   │   │   ├── templates
│   │   │   ├── sms
│   │   │   ├── campaigns
│   │   │   ├── reports
│   │   │   ├── audit
│   │   │   └── queue
│   │   └── workers
│   ├── test
│   ├── Dockerfile
│   └── package.json
├── frontend
│   ├── src
│   │   ├── api
│   │   ├── components
│   │   ├── layouts
│   │   ├── pages
│   │   ├── routes
│   │   └── styles
│   ├── Dockerfile
│   └── package.json
├── nginx
│   └── nginx.conf
├── docs
├── docker-compose.yml
└── README.md
```

## Backend Layering

- Controller: HTTP and Swagger metadata.
- DTO: validation and request contracts.
- Service: use cases and business rules.
- Repository: database queries and persistence.
- Entity/schema: database mapping.
- Queue producer/consumer: async processing.
- Provider adapter: external SMS gateway integration.

## Frontend Layering

- API clients isolate HTTP calls.
- Layouts provide AdminLTE shell.
- Pages map to business modules.
- Components are small and reusable.
- Route guards enforce authenticated navigation.
