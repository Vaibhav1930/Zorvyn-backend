# Finance Dashboard Backend

A professional backend take-home project for a finance dashboard system with user management, role-based access control, financial records CRUD, dashboard analytics, validation, and tests.

## Tech stack

- Node.js + TypeScript + Express
- Prisma ORM
- SQLite for persistence
- JWT authentication
- Zod validation
- Jest + Supertest for integration tests

## Why this design

This project is implemented as a modular monolith so the code stays easy to understand while still showing clean separation of concerns across auth, users, records, and dashboard analytics.

The design goals were:
- correctness
- clarity
- maintainability
- strong backend fundamentals

## Features

- Login with JWT
- User creation and management
- Role-based access control for Viewer, Analyst, and Admin
- Financial record CRUD
- Record filtering, pagination, and sorting
- Dashboard summary APIs
- Soft delete for records
- Centralized error handling
- Input validation with structured error responses
- Seed data for quick demo
- Integration tests

## Roles and permissions

### Viewer
- Read records
- Read dashboard summaries
- Cannot create or update records
- Cannot manage users

### Analyst
- Read records
- Read dashboard summaries
- Cannot manage users
- Cannot mutate records in this implementation

### Admin
- Full access to users
- Full access to records
- Full dashboard access

## Project structure

```txt
src/
  config/
  middleware/
  modules/
    auth/
    users/
    records/
    dashboard/
  utils/
  app.ts
  server.ts
prisma/
  schema.prisma
  seed.ts
tests/
```

## Setup

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

Server starts on `http://localhost:4000` by default.

## Environment variables

```env
PORT=4000
NODE_ENV=development
DATABASE_URL="file:./dev.db"
JWT_SECRET="super-secret-change-me"
JWT_EXPIRES_IN="1d"
```

## Demo credentials

After running the seed script:

- Admin: `admin@example.com` / `password123`
- Analyst: `analyst@example.com` / `password123`
- Viewer: `viewer@example.com` / `password123`

## API overview

### Auth
- `POST /api/auth/login`

### Users (Admin only)
- `POST /api/users`
- `GET /api/users`
- `GET /api/users/:id`
- `PATCH /api/users/:id`

### Records
- `GET /api/records`
- `GET /api/records/:id`
- `POST /api/records` (Admin only)
- `PATCH /api/records/:id` (Admin only)
- `DELETE /api/records/:id` (Admin only, soft delete)

### Dashboard
- `GET /api/dashboard/summary`
- `GET /api/dashboard/category-breakdown`
- `GET /api/dashboard/recent-activity`
- `GET /api/dashboard/trends`

## Sample requests

### Login

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

### Create record

```bash
curl -X POST http://localhost:4000/api/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -d '{
    "amount": 1200,
    "type": "INCOME",
    "category": "Consulting",
    "recordDate": "2026-03-10T00:00:00.000Z",
    "notes": "Client payment"
  }'
```

### List filtered records

```bash
curl "http://localhost:4000/api/records?type=EXPENSE&category=Food&page=1&limit=10" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

## Validation and error handling

The backend includes:
- Zod-based request validation
- 400 for invalid input
- 401 for unauthenticated requests
- 403 for unauthorized access
- 404 for missing resources
- 409 for conflicts such as duplicate email
- centralized error responses

## Assumptions and trade-offs

- SQLite is used for simplicity and quick local setup.
- Analyst is read-only in this implementation.
- Records are soft deleted rather than hard deleted.
- Authentication is JWT-based with a local seeded user store.
- Swagger was intentionally skipped to keep the submission compact and focused on core backend quality.

## Testing

```bash
npm test
```

The test suite covers:
- login failure
- admin record creation
- viewer authorization restrictions
- record listing
- dashboard summary
- soft delete

## Future enhancements

- refresh tokens
- audit logs
- OpenAPI docs
- rate limiting
- search by notes
- category master table
- stronger analytics filters
