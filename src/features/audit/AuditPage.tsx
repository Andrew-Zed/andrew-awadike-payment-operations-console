import { useQuery } from '@tanstack/react-query'
import { Download, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { apiClient } from '../../services/apiClient'

export function AuditPage() {
  const { data = [], isLoading } = useQuery({ queryKey: ['audit'], queryFn: apiClient.getAuditEntries })
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => data.filter((item) => `${item.actor} ${item.action} ${item.resource}`.toLowerCase().includes(query.toLowerCase())), [data, query])
  return (
    <div className="page">
      <div className="page-heading"><div><p>SECURITY & COMPLIANCE</p><h1>Audit trail</h1><span>Immutable operator actions, resource changes, access decisions, and system events.</span></div><button className="secondary-button"><Download size={16}/> Export audit log</button></div>
      <section className="panel table-panel">
        <div className="table-toolbar"><div className="table-search"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search actor, action, or resource..." /></div></div>
        {isLoading ? <div className="loading-state">Loading audit trail...</div> : <div className="table-scroll"><table><thead><tr><th>Timestamp</th><th>Actor</th><th>Action</th><th>Resource</th><th>IP address</th><th>Result</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><strong>{new Date(item.timestamp).toLocaleString()}</strong><small>{item.id}</small></td><td>{item.actor}</td><td>{item.action}</td><td><strong>{item.resource}</strong></td><td>{item.ipAddress}</td><td><span className={`status audit-${item.status.toLowerCase()}`}>{item.status}</span></td></tr>)}</tbody></table></div>}
      </section>
    </div>
  )
}
