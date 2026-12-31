# PayOps API

TypeScript Express API for the PayOps Payment Operations Console.

The server uses controller routes, service orchestration, repository persistence,
request/correlation context, standardized error envelopes, and idempotency middleware.

## Run

```bash
npm install
npm run dev
```

The API listens on `http://127.0.0.1:4000`. Swagger UI is available at
`http://127.0.0.1:4000/docs`.

## Demo login

- `admin@payops.local` / `PayOps123!` — ADMIN
- `fraud@payops.local` / `PayOps123!` — FRAUD_ANALYST
- `finance@payops.local` / `PayOps123!` — FINANCE_OPERATOR

## Persistence

Local development uses an in-memory SQL.js data source and seeds demo records.
For PostgreSQL production:

```bash
DB_TYPE=postgres DATABASE_URL=postgresql://... npm run start
```

Production uses `synchronize: false`. Run the initial migration in
`src/migrations/InitialSchema.ts` before deployment.

From the repository root:

```bash
docker compose up -d postgres
cd server
npm run migration:run
npm run db:seed
```

Use `npm run migration:revert`, `migration:show`, `db:reset`, and `db:seed`
for migration and local database lifecycle management.

Privileged PATCH actions require `Idempotency-Key`. API errors use a standard
`error` envelope with code, message, request ID, correlation ID, path, and details.
