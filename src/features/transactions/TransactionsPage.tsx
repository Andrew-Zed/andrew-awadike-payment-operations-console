import { useQuery } from '@tanstack/react-query'
import { Download, Filter, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { apiClient } from '../../services/apiClient'

const formatNgn = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value)

export function TransactionsPage() {
  const { data = [], isLoading } = useQuery({ queryKey: ['transactions'], queryFn: async () => (await apiClient.getTransactions()).items })
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('ALL')
  const [selected, setSelected] = useState<(typeof data)[number] | null>(null)
  const [exportStatus, setExportStatus] = useState('')
  const filtered = useMemo(() => data.filter((item) => {
    const matchQuery = `${item.reference} ${item.customer} ${item.id}`.toLowerCase().includes(query.toLowerCase())
    return matchQuery && (status === 'ALL' || item.status === status)
  }), [data, query, status])

  return (
    <div className="page">
      <div className="page-heading"><div><p>PAYMENT OPERATIONS</p><h1>Transactions</h1><span>Search, filter, and investigate live payment activity.</span></div><button className="secondary-button" onClick={async () => {
        setExportStatus('Queueing...')
        const job = await apiClient.createExport('transactions')
        setExportStatus(`Queued ${job.id}`)
        setTimeout(async () => {
          const ready = await apiClient.getExport(job.id)
          setExportStatus(ready.status === 'READY' ? `Ready: ${job.id}` : `Status: ${ready.status}`)
        }, 1100)
      }}><Download size={16}/> {exportStatus || 'Export CSV'}</button></div>
      <section className="panel table-panel">
        <div className="table-toolbar">
          <div className="table-search"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reference, customer, or transaction ID..." /></div>
          <div className="filter-control"><Filter size={15}/><select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter transaction status"><option>ALL</option><option>SUCCESS</option><option>FAILED</option><option>PENDING</option><option>REVERSED</option></select></div>
        </div>
        {isLoading ? <div className="loading-state">Loading transactions...</div> : (
          <div className="table-scroll"><table><thead><tr><th>Transaction</th><th>Customer</th><th>Channel</th><th>Provider</th><th>Amount</th><th>Risk</th><th>Status</th></tr></thead><tbody>
            {filtered.map((item) => <tr key={item.id} onClick={() => setSelected(item)} className="clickable-row"><td><strong>{item.reference}</strong><small>{item.id} · {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small></td><td>{item.customer}</td><td>{item.channel.replace('_', ' ')}</td><td>{item.provider}</td><td><strong>{formatNgn(item.amount)}</strong></td><td><span className={item.riskScore >= 70 ? 'risk high' : item.riskScore >= 40 ? 'risk medium' : 'risk low'}>{item.riskScore}</span></td><td><span className={`status ${item.status.toLowerCase()}`}>{item.status}</span></td></tr>)}
          </tbody></table></div>
        )}
        <div className="table-footer"><span>{filtered.length} results</span><div><button disabled>Previous</button><button>Next</button></div></div>
      </section>
      {selected && <div className="drawer-backdrop" onMouseDown={() => setSelected(null)}><aside className="detail-drawer" onMouseDown={(event) => event.stopPropagation()}><button className="drawer-close" onClick={() => setSelected(null)}>×</button><p>TRANSACTION DETAIL</p><h2>{selected.reference}</h2><div><span>Customer</span><strong>{selected.customer}</strong></div><div><span>Amount</span><strong>{formatNgn(selected.amount)}</strong></div><div><span>Provider</span><strong>{selected.provider}</strong></div><div><span>Channel</span><strong>{selected.channel.replace('_', ' ')}</strong></div><div><span>Risk score</span><strong>{selected.riskScore}/100</strong></div><div><span>Status</span><strong>{selected.status}</strong></div><div><span>Created</span><strong>{new Date(selected.createdAt).toLocaleString()}</strong></div></aside></div>}
    </div>
  )
}
