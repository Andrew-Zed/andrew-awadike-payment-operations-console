import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from './App'
import type { Transaction } from './types/domain'

function renderApp(route = '/', transactions?: Transaction[]) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  if (transactions) queryClient.setQueryData(['transactions'], transactions)
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('payment operations console', () => {
  it('renders the operations overview', async () => {
    renderApp()
    expect(await screen.findByRole('heading', { name: 'Good morning, Andrew.' })).toBeInTheDocument()
    expect(screen.getByText('Transaction throughput')).toBeInTheDocument()
  })

  it('navigates to transaction operations', async () => {
    const user = userEvent.setup()
    renderApp()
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
    renderApp(route)
    expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument()
  })
})
