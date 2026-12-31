# PayOps — Payment Operations Console

A production-style React + TypeScript dashboard for payment operations, fraud investigation,
and transaction reconciliation. The application uses typed domain models and a mock API
layer that can be replaced with real payment, risk, and settlement services.

## Workspaces

- **Overview** — live volume, success rate, processed value, throughput, fraud, and reconciliation alerts
- **Transactions** — searchable and filterable payment activity
- **Fraud investigation** — priority queue, risk signals, case detail, and decision actions
- **Reconciliation** — provider/internal record matching, exception queue, and resolve actions
- **Settlements** — provider settlement batches, expected dates, and exception monitoring
- **Provider health** — API availability, latency, success rate, webhook health, and provider event log
- **Alerts & incidents** — severity queue, triage, assignee, and resolve actions
- **Customer 360** — verified customer context, lifetime volume, risk profile, and recent activity
- **Audit trail** — searchable operator actions, resource changes, IP addresses, and access decisions
- **Reports** — finance, risk, operations, and compliance report generation/download
- **Settings** — workspace preferences, team roles, notifications, MFA, and environment controls

## Commands

- `npm run dev` — local development server
- `npm test` — component tests
- `npm run lint` — Oxlint source checks
- `npm run build` — type-check and production build
- `npm run preview` — preview production build

## Architecture

- React 19 + TypeScript + Vite
- React Router for workspace navigation
- TanStack Query for async server state
- Lazy-loaded routes for workspace-level code splitting
- Zustand available for future client state
- Recharts for throughput visualization
- Lucide for accessible interface icons
- Typed mock API with async loading and mutation behavior
- Vitest + Testing Library component coverage
- GitHub Actions CI for lint, test, and build
- Repository-local Vite/Vitest and TypeScript build caches

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
