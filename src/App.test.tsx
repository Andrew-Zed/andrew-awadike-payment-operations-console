import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { AuthProvider } from './auth/AuthProvider'
import { apiClient } from './services/apiClient'

beforeEach(() => {
  vi.spyOn(apiClient, 'refresh').mockResolvedValue({
    user: { sub: 'admin@payops.local', name: 'Andrew Awadike', role: 'ADMIN' },
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})
import type { Transaction } from './types/domain'

function renderApp(route = '/', transactions?: Transaction[], audit = false) {
  document.cookie = `payops_user=${encodeURIComponent(JSON.stringify({ sub: 'admin@payops.local', name: 'Andrew Awadike', role: 'ADMIN' }))}; path=/`
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } })
  if (transactions) queryClient.setQueryData(['transactions'], transactions)
  if (audit) queryClient.setQueryData(['audit'], [{ id: 'AU-1', actor: 'Andrew Awadike', action: 'Escalated fraud case', resource: 'FC-1042', timestamp: '2026-12-31T10:00:00Z', ipAddress: '102.89.44.12', status: 'SUCCESS' }])
  if (route === '/') queryClient.setQueryData(['summary'], {
    volume: 28472, successRate: 98.42, totalAmount: 128420000, openFraudCases: 12,
    reconciliationExceptions: 47, pendingSettlements: 18,
    volumeSeries: [{ time: '00:00', volume: 920, success: 900 }],
  })
  if (route === '/customers') queryClient.setQueryData(['customer', 'CUST-88421'], {
    id: 'CUST-88421', name: 'Adebayo Johnson', email: 'adebayo.j@example.com',
    phone: '+234 803 *** 9012', status: 'VERIFIED', lifetimeVolume: 2845000,
    transactionCount: 142, riskScore: 18, tags: ['VIP', 'Verified', 'Low risk'],
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={[route]}>
          <App />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  )
}

describe('payment operations console', () => {
  it('renders the operations overview', async () => {
    const summarySpy = vi.spyOn(apiClient, 'getSummary').mockResolvedValue({
      volume: 28472, successRate: 98.42, totalAmount: 128420000, openFraudCases: 12,
      reconciliationExceptions: 47, pendingSettlements: 18,
      volumeSeries: [{ time: '00:00', volume: 920, success: 900 }],
    })
    renderApp()
    expect(await screen.findByRole('heading', { name: 'Good morning, Andrew.' })).toBeInTheDocument()
    expect(screen.getByText('Transaction throughput')).toBeInTheDocument()
    summarySpy.mockRestore()
  })

  it('navigates to transaction operations', async () => {
    const user = userEvent.setup()
    renderApp('/', [{ id: 'TX-1', reference: 'PAY-001', customer: 'Ada Nwosu', amount: 12500, currency: 'NGN', channel: 'CARD', provider: 'Paystack', status: 'SUCCESS', createdAt: '2026-12-31T10:00:00Z', riskScore: 12 }])
    await user.click(await screen.findByRole('link', { name: 'Transactions' }))
    expect(await screen.findByRole('heading', { name: 'Transactions' })).toBeInTheDocument()
  })

  it('filters transactions by status', async () => {
    const user = userEvent.setup()
    const transactions: Transaction[] = [
      { id: 'TX-1', reference: 'PAY-001', customer: 'Ada Nwosu', amount: 12500, currency: 'NGN', channel: 'CARD', provider: 'Paystack', status: 'SUCCESS', createdAt: '2026-12-31T10:00:00Z', riskScore: 12 },
      { id: 'TX-2', reference: 'PAY-002', customer: 'Chidi Okafor', amount: 45000, currency: 'NGN', channel: 'BANK_TRANSFER', provider: 'Flutterwave', status: 'FAILED', createdAt: '2026-12-31T10:01:00Z', riskScore: 91 },
    ]
    renderApp('/transactions', transactions)
    await user.selectOptions(screen.getByRole('combobox', { name: 'Filter transaction status' }), 'FAILED')
    expect(screen.getByText('PAY-002')).toBeInTheDocument()
    expect(screen.queryByText('PAY-001')).not.toBeInTheDocument()
  })

  it.each([
    ['/settlements', 'Settlements'],
    ['/providers', 'Provider health'],
    ['/alerts', 'Alerts & incidents'],
    ['/audit', 'Audit trail'],
    ['/reports', 'Reports'],
    ['/customers', 'Customer 360'],
    ['/settings', 'Settings'],
  ])('renders the complete %s workspace', async (route, heading) => {
    renderApp(route, undefined, route === '/audit')
    expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument()
  })
})
