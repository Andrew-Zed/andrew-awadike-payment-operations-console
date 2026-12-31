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
  token: string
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
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('payops_token')
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: 'REQUEST_FAILED' }))
    const error = body.error
    throw new Error(typeof error === 'string' ? error : error?.message ?? `HTTP_${response.status}`)
  }
  return response.json() as Promise<T>
}

export const apiClient = {
  login(email: string, password: string) {
    return request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  },
  async getTransactions(status = 'ALL') {
    const query = status === 'ALL' ? '' : `&status=${encodeURIComponent(status)}`
    return request<{ items: Transaction[]; total: number; page: number; limit: number; totalPages: number }>(
      `/api/v1/transactions?page=1&limit=100${query}`,
    )
  },
  getFraudCases() {
    return request<FraudCase[]>('/api/v1/fraud-cases')
  },
  updateFraudCase(id: string, status: FraudCaseStatus) {
    return request<FraudCase>(`/api/v1/fraud-cases/${id}/status`, {
      method: 'PATCH',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify({ status }),
    })
  },
  getReconciliationItems() {
    return request<ReconciliationItem[]>('/api/v1/reconciliation')
  },
  resolveReconciliation(id: string, status: ReconciliationStatus) {
    return request<ReconciliationItem>(`/api/v1/reconciliation/${id}/status`, {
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
    return request<OperationsAlert>(`/api/v1/alerts/${id}/status`, {
      method: 'PATCH',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify({ status }),
    })
  },
  getReports() {
    return request<Report[]>('/api/v1/reports')
  },
  getCustomer(id: string) {
    return request<Customer>(`/api/v1/customers/${id}`)
  },
  getSettings() {
    return request<Record<string, unknown>>('/api/v1/settings/workspace')
  },
  updateSettings(value: Record<string, unknown>) {
    return request<Record<string, unknown>>('/api/v1/settings/workspace', {
      method: 'PATCH',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify(value),
    })
  },
}
