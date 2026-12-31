import { useQuery } from '@tanstack/react-query'
import { CalendarClock, CheckCircle, CircleAlert, Download, RefreshCw } from 'lucide-react'
import { apiClient } from '../../services/apiClient'

const ngn = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value)

export function SettlementsPage() {
  const { data = [], isLoading } = useQuery({ queryKey: ['settlements'], queryFn: apiClient.getSettlements })
  const settled = data.filter((item) => item.status === 'SETTLED')
  return (
    <div className="page">
      <div className="page-heading"><div><p>FINANCE OPERATIONS</p><h1>Settlements</h1><span>Monitor provider batches, expected dates, and settlement exceptions.</span></div><button className="secondary-button"><RefreshCw size={16}/> Run settlement</button></div>
      <div className="metric-grid compact">
        <article className="metric-card"><div><span>Settled today</span><CheckCircle size={18}/></div><strong>{ngn(settled.reduce((sum, item) => sum + item.amount, 0))}</strong><small className="positive">{settled.length} completed batches</small></article>
        <article className="metric-card"><div><span>Processing</span><RefreshCw size={18}/></div><strong>{data.filter((item) => item.status === 'PROCESSING').length}</strong><small>Active provider batches</small></article>
        <article className="metric-card"><div><span>Pending</span><CalendarClock size={18}/></div><strong>{data.filter((item) => item.status === 'PENDING').length}</strong><small>Expected within 48 hours</small></article>
        <article className="metric-card"><div><span>Failed</span><CircleAlert size={18}/></div><strong>{data.filter((item) => item.status === 'FAILED').length}</strong><small className="negative">Needs operator action</small></article>
      </div>
      <section className="panel table-panel">
        <div className="panel-heading"><div><h2>Settlement batches</h2><span>Latest provider settlement activity</span></div><button className="secondary-button"><Download size={15}/> Export</button></div>
        {isLoading ? <div className="loading-state">Loading settlements...</div> : <div className="table-scroll"><table><thead><tr><th>Batch</th><th>Provider</th><th>Transactions</th><th>Amount</th><th>Expected date</th><th>Status</th></tr></thead><tbody>{data.map((item) => <tr key={item.id}><td><strong>{item.batchReference}</strong><small>{item.id}</small></td><td>{item.provider}</td><td>{item.transactions.toLocaleString()}</td><td><strong>{ngn(item.amount)}</strong></td><td>{item.expectedDate}</td><td><span className={`status settlement-${item.status.toLowerCase()}`}>{item.status}</span></td></tr>)}</tbody></table></div>}
      </section>
    </div>
  )
}
