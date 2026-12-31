import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from './App'

function renderApp(route = '/') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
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
    renderApp('/transactions')
    await screen.findByText('PAY-829104', {}, { timeout: 3000 })
    await user.selectOptions(screen.getByRole('combobox', { name: 'Filter transaction status' }), 'FAILED')
    expect(screen.getByText('PAY-829108')).toBeInTheDocument()
    expect(screen.queryByText('PAY-829104')).not.toBeInTheDocument()
  })
})
