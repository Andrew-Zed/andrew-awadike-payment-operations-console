# PayOps — Payment Operations Console

A production-style React + TypeScript dashboard for payment operations, fraud investigation,
transaction reconciliation, settlements, provider health, alerts, customer 360, audit,
reports, and settings.

## Workspaces

- Overview — live volume, success rate, processed value, throughput, and attention queue
- Transactions — searchable/filterable payment activity
- Fraud investigation — priority queue, risk signals, case detail, and decision actions
- Reconciliation — provider/internal matching, exception queue, and resolve actions
- Settlements — provider batch monitoring and settlement exceptions
- Provider health — API availability, latency, success rate, and webhook health
- Alerts & incidents — severity queue, triage, assignee, and resolve actions
- Customer 360 — verified customer context, lifetime volume, risk profile, and activity
- Audit trail — searchable operator actions and access decisions
- Reports — finance, risk, operations, and compliance exports
- Settings — workspace preferences, team roles, notifications, MFA, and environment controls

## Architecture

- React 19 + TypeScript + Vite
- Express + TypeScript backend with JWT authentication and role authorization
- Modular routes, service, and repository layers
- Request/correlation IDs, standard error envelopes, and idempotency middleware
- TypeORM with SQL.js local validation and PostgreSQL production configuration
- OpenAPI/Swagger documentation at `/docs`
- Typed frontend API client for every workspace
- React Router, TanStack Query, Recharts, Lucide, and lazy-loaded routes
- Vitest + Testing Library component coverage
- GitHub Actions CI for lint, test, and build
- Repository-local Vite/Vitest and TypeScript build caches

## Commands

```bash
npm run dev       # frontend at 127.0.0.1:4173
npm test          # component tests
npm run lint      # Oxlint
npm run build     # type-check and production build
```

Backend:

```bash
cd server
npm run dev       # API at 127.0.0.1:4000
npm run build     # backend TypeScript build
npm run start     # compiled API
npm run migration:run
npm run migration:revert
npm run migration:show
npm run db:seed
npm run db:reset
```

Swagger UI is available at `http://127.0.0.1:4000/docs`.

## Demo login

- `admin@payops.local` / `PayOps123!` — ADMIN
- `fraud@payops.local` / `PayOps123!` — FRAUD_ANALYST
- `finance@payops.local` / `PayOps123!` — FINANCE_OPERATOR

## API boundary

- `POST /auth/login`
- `GET /api/v1/summary`
- `GET /api/v1/transactions?page=&limit=&status=`
- `GET /api/v1/fraud-cases`
- `PATCH /api/v1/fraud-cases/:id/status`
- `GET /api/v1/reconciliation`
- `PATCH /api/v1/reconciliation/:id/status`
- `GET /api/v1/audit`
- `GET /api/v1/settlements`
- `GET /api/v1/providers`
- `GET /api/v1/alerts`
- `PATCH /api/v1/alerts/:id/status`
- `GET /api/v1/reports`
- `GET /api/v1/customers/:id`
- `GET /api/v1/settings/workspace`
- `PATCH /api/v1/settings/workspace`

Privileged PATCH actions require an `Idempotency-Key` header. API errors use a standard
`error` envelope with code, message, request ID, correlation ID, path, and details.

Local development uses an in-memory SQL.js data source and seeds demo records.
Set `DB_TYPE=postgres` and `DATABASE_URL` for PostgreSQL production persistence.
The initial PostgreSQL migration is in `server/src/migrations/InitialSchema.ts`.
Run `docker compose up -d postgres` from the repository root for local PostgreSQL.
