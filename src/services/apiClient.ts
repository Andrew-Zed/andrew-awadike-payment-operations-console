import type { FraudCase, FraudCaseStatus, ReconciliationItem, ReconciliationStatus, Transaction } from '../types/domain'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:4000'

type LoginResponse = {
  token: string
  user: { sub: string; name: string; role: 'VIEWER' | 'FRAUD_ANALYST' | 'FINANCE_OPERATOR' | 'ADMIN' }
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
    throw new Error(body.error ?? `HTTP_${response.status}`)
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
      body: JSON.stringify({ status }),
    })
  },
  getReconciliationItems() {
    return request<ReconciliationItem[]>('/api/v1/reconciliation')
  },
  resolveReconciliation(id: string, status: ReconciliationStatus) {
    return request<ReconciliationItem>(`/api/v1/reconciliation/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
  },
  getAuditEntries() {
    return request<Array<{ id: string; actor: string; action: string; resource: string; timestamp: string; ipAddress: string; status: 'SUCCESS' | 'DENIED' }>>('/api/v1/audit')
  },
}
