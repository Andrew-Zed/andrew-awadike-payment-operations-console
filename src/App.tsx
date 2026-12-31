import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage } from './auth/LoginPage'
import { RequireAuth } from './auth/RequireAuth'
import { RequireRole } from './auth/RequireRole'
import { AppShell } from './components/AppShell'

const OverviewPage = lazy(() => import('./features/overview/OverviewPage').then((module) => ({ default: module.OverviewPage })))
const TransactionsPage = lazy(() => import('./features/transactions/TransactionsPage').then((module) => ({ default: module.TransactionsPage })))
const FraudPage = lazy(() => import('./features/fraud/FraudPage').then((module) => ({ default: module.FraudPage })))
const ReconciliationPage = lazy(() => import('./features/reconciliation/ReconciliationPage').then((module) => ({ default: module.ReconciliationPage })))
const SettlementsPage = lazy(() => import('./features/settlements/SettlementsPage').then((module) => ({ default: module.SettlementsPage })))
const ProvidersPage = lazy(() => import('./features/providers/ProvidersPage').then((module) => ({ default: module.ProvidersPage })))
const AlertsPage = lazy(() => import('./features/alerts/AlertsPage').then((module) => ({ default: module.AlertsPage })))
const AuditPage = lazy(() => import('./features/audit/AuditPage').then((module) => ({ default: module.AuditPage })))
const ReportsPage = lazy(() => import('./features/reports/ReportsPage').then((module) => ({ default: module.ReportsPage })))
const CustomersPage = lazy(() => import('./features/customers/CustomersPage').then((module) => ({ default: module.CustomersPage })))
const SettingsPage = lazy(() => import('./features/settings/SettingsPage').then((module) => ({ default: module.SettingsPage })))

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
        <Route index element={<Suspense fallback={<div className="loading-state">Loading overview...</div>}><OverviewPage /></Suspense>} />
        <Route path="transactions" element={<Suspense fallback={<div className="loading-state">Loading transactions...</div>}><TransactionsPage /></Suspense>} />
        <Route element={<RequireRole roles={['FRAUD_ANALYST', 'ADMIN']} />}>
          <Route path="fraud" element={<Suspense fallback={<div className="loading-state">Loading fraud queue...</div>}><FraudPage /></Suspense>} />
        </Route>
        <Route element={<RequireRole roles={['FINANCE_OPERATOR', 'ADMIN']} />}>
          <Route path="reconciliation" element={<Suspense fallback={<div className="loading-state">Loading reconciliation...</div>}><ReconciliationPage /></Suspense>} />
          <Route path="settlements" element={<Suspense fallback={<div className="loading-state">Loading settlements...</div>}><SettlementsPage /></Suspense>} />
          <Route path="providers" element={<Suspense fallback={<div className="loading-state">Loading provider health...</div>}><ProvidersPage /></Suspense>} />
          <Route path="reports" element={<Suspense fallback={<div className="loading-state">Loading reports...</div>}><ReportsPage /></Suspense>} />
        </Route>
        <Route element={<RequireRole roles={['FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN']} />}>
          <Route path="alerts" element={<Suspense fallback={<div className="loading-state">Loading alerts...</div>}><AlertsPage /></Suspense>} />
        </Route>
        <Route element={<RequireRole roles={['ADMIN']} />}>
          <Route path="audit" element={<Suspense fallback={<div className="loading-state">Loading audit trail...</div>}><AuditPage /></Suspense>} />
          <Route path="settings" element={<Suspense fallback={<div className="loading-state">Loading settings...</div>}><SettingsPage /></Suspense>} />
        </Route>
        <Route path="customers" element={<Suspense fallback={<div className="loading-state">Loading customer...</div>}><CustomersPage /></Suspense>} />
        <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
