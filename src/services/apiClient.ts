import type {
  AlertStatus,
  DashboardSummary,
  FraudCase,
  FraudCaseStatus,
  OperationsAlert,
  ProviderHealth,
  ReconciliationItem,
  ReconciliationStatus,
  Report,
  Settlement,
  Transaction,
} from '../types/domain'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:4000'

type LoginResponse = {
  token?: string
  user: { sub: string; name: string; role: 'VIEWER' | 'FRAUD_ANALYST' | 'FINANCE_OPERATOR' | 'ADMIN' }
}

export type Customer = {
  id: string
  name: string
  email: string
  phone: string
  status: string
  lifetimeVolume: number
  transactionCount: number
  riskScore: number
  tags: string[]
  recentTransactions?: Array<{ reference: string; createdAt: string; channel: string; provider: string; amount: number; status: string }>
}

async function request<T>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.method && options.method !== 'GET' ? { 'x-csrf-token': document.cookie.split('; ').find((entry) => entry.startsWith('csrf_token='))?.split('=')[1] ?? '' } : {}),
      ...options.headers,
    },
  })
  if (!response.ok) {
    if (response.status === 401 && retry && path !== '/auth/login' && path !== '/auth/refresh') {
      await request<LoginResponse>('/auth/refresh', { method: 'POST' }, false)
      return request<T>(path, options, false)
    }
    const body = await response.json().catch(() => ({ error: 'REQUEST_FAILED' }))
    const error = body.error
    throw new Error(typeof error === 'string' ? error : error?.message ?? `HTTP_${response.status}`)
  }

  return response.json() as Promise<T>
}

async function ensureStepUp(): Promise<string> {
  const stored = sessionStorage.getItem('payops_step_up')
  if (stored) return stored
  const code = window.prompt('Enter your 6-digit MFA code (demo: 123456)')
  if (!code) throw new Error('STEP_UP_CANCELLED')
  const response = await request<{ stepUpToken: string }>('/auth/mfa/verify', {
    method: 'POST',
    body: JSON.stringify({ code }),
  })
  sessionStorage.setItem('payops_step_up', response.stepUpToken)
  return response.stepUpToken
}

async function privilegedRequest<T>(path: string, options: RequestInit): Promise<T> {
  const stepUpToken = await ensureStepUp()
  return request<T>(path, {
    ...options,
    headers: { ...options.headers, 'x-step-up-token': stepUpToken },
  })
}

export const apiClient = {
  login(email: string, password: string) {
    return request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  },
  refresh() {
    return request<LoginResponse>('/auth/refresh', { method: 'POST' })
  },
  logout() {
    return request<{ loggedOut: boolean }>('/auth/logout', { method: 'POST' })
  },
  async getTransactions(status = 'ALL') {
    const query = status === 'ALL' ? '' : `&status=${encodeURIComponent(status)}`
    return request<{ items: Transaction[]; total: number; page: number; limit: number; totalPages: number }>(
      `/api/v1/transactions?page=1&limit=100${query}`,
    )
  },
  createExport(type: 'transactions' | 'fraud' | 'reconciliation' | 'audit') {
    return request<{ id: string; type: string; status: string }>('/api/v1/exports', {
      method: 'POST',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify({ type }),
    })
  },
  getExport(id: string) {
    return request<{ id: string; type: string; status: string; downloadUrl?: string }>(`/api/v1/exports/${id}`)
  },
  getFraudCases() {
    return request<FraudCase[]>('/api/v1/fraud-cases')
  },
  updateFraudCase(id: string, status: FraudCaseStatus) {
    return privilegedRequest<FraudCase>(`/api/v1/fraud-cases/${id}/status`, {
      method: 'PATCH',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify({ status }),
    })
  },
  getReconciliationItems() {
    return request<ReconciliationItem[]>('/api/v1/reconciliation')
  },
  runReconciliation(provider: string) {
    return privilegedRequest<{ runId: string; processed: number; matched: number; exceptions: number; reasonCodes: Record<string, number> }>(
      '/api/v1/reconciliation/runs',
      { method: 'POST', headers: { 'Idempotency-Key': crypto.randomUUID() }, body: JSON.stringify({ provider }) },
    )
  },
  evaluateFraudRules(transactionId: string) {
    return privilegedRequest<{ score: number; triggered: string[] }>(
      '/api/v1/fraud/rules/evaluate',
      { method: 'POST', headers: { 'Idempotency-Key': crypto.randomUUID() }, body: JSON.stringify({ transactionId }) },
    )
  },
  resolveReconciliation(id: string, status: ReconciliationStatus) {
    return privilegedRequest<ReconciliationItem>(`/api/v1/reconciliation/${id}/status`, {
      method: 'PATCH',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify({ status }),
    })
  },
  getAuditEntries() {
    return request<Array<{ id: string; actor: string; action: string; resource: string; timestamp: string; ipAddress: string; status: 'SUCCESS' | 'DENIED' }>>('/api/v1/audit')
  },
  getSummary() {
    return request<DashboardSummary>('/api/v1/summary')
  },
  getSettlements() {
    return request<Settlement[]>('/api/v1/settlements')
  },
  getProviders() {
    return request<ProviderHealth[]>('/api/v1/providers')
  },
  getAlerts() {
    return request<OperationsAlert[]>('/api/v1/alerts')
  },
  updateAlert(id: string, status: AlertStatus) {
    return privilegedRequest<OperationsAlert>(`/api/v1/alerts/${id}/status`, {
      method: 'PATCH',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify({ status }),
    })
  },
  getReports() {
    return request<Report[]>('/api/v1/reports')
  },
  scheduleReport(type: 'FINANCE' | 'RISK' | 'OPERATIONS' | 'COMPLIANCE', cron: string) {
    return privilegedRequest<{ id: string; type: string; cron: string; enabled: boolean }>('/api/v1/reports/schedule', {
      method: 'POST',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify({ type, cron }),
    })
  },
  getCustomer(id: string) {
    return request<Customer>(`/api/v1/customers/${id}`)
  },
  getSettings() {
    return request<Record<string, unknown>>('/api/v1/settings/workspace')
  },
  updateSettings(value: Record<string, unknown>) {
    return privilegedRequest<Record<string, unknown>>('/api/v1/settings/workspace', {
      method: 'PATCH',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify(value),
    })
  },
}
