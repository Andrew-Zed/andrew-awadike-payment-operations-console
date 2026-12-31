import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'

const OverviewPage = lazy(() => import('./features/overview/OverviewPage').then((module) => ({ default: module.OverviewPage })))
const TransactionsPage = lazy(() => import('./features/transactions/TransactionsPage').then((module) => ({ default: module.TransactionsPage })))
const FraudPage = lazy(() => import('./features/fraud/FraudPage').then((module) => ({ default: module.FraudPage })))
const ReconciliationPage = lazy(() => import('./features/reconciliation/ReconciliationPage').then((module) => ({ default: module.ReconciliationPage })))

function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Suspense fallback={<div className="loading-state">Loading overview...</div>}><OverviewPage /></Suspense>} />
        <Route path="transactions" element={<Suspense fallback={<div className="loading-state">Loading transactions...</div>}><TransactionsPage /></Suspense>} />
        <Route path="fraud" element={<Suspense fallback={<div className="loading-state">Loading fraud queue...</div>}><FraudPage /></Suspense>} />
        <Route path="reconciliation" element={<Suspense fallback={<div className="loading-state">Loading reconciliation...</div>}><ReconciliationPage /></Suspense>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
