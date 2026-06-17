# SMS Management Platform

Production-ready scaffold for an enterprise SMS management platform.

## Stack

- Backend: NestJS, REST, Swagger, JWT, RBAC, BullMQ
- Frontend: ReactJS, AdminLTE, Vite
- Database: PostgreSQL
- Queue/cache: Redis
- Proxy: Nginx
- Deployment: Docker Compose

## Quick Start

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

Open:

- Frontend: `http://localhost`
- API Swagger: `http://localhost/api/docs`
- API health: `http://localhost/api/v1/health`

## Default Seed

The migration includes schema and permission seed data. Create the first Super Admin through a secure operational seed process before production go-live.

## Documents

Architecture and delivery documents are in `/docs` in the requested order.
