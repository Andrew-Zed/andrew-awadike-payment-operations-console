import { useQuery } from '@tanstack/react-query'
import { Activity, Gauge, RadioTower, RotateCw } from 'lucide-react'
import { apiClient } from '../../services/apiClient'

export function ProvidersPage() {
  const { data = [], isLoading } = useQuery({ queryKey: ['providers'], queryFn: apiClient.getProviders })
  return (
    <div className="page">
      <div className="page-heading"><div><p>INTEGRATION OPERATIONS</p><h1>Provider health</h1><span>Monitor API availability, latency, success rate, and webhook delivery.</span></div><button className="secondary-button"><RotateCw size={16}/> Refresh checks</button></div>
      {isLoading ? <div className="loading-state">Checking providers...</div> : <>
        <div className="provider-grid">{data.map((provider) => <article className="panel provider-card" key={provider.name}><div className="provider-header"><div><span className={`provider-dot ${provider.status.toLowerCase()}`}/><h2>{provider.name}</h2></div><span className={`status provider-${provider.status.toLowerCase()}`}>{provider.status}</span></div><div className="provider-metrics"><div><Activity size={15}/><span>Uptime</span><strong>{provider.uptime}%</strong></div><div><Gauge size={15}/><span>Latency</span><strong>{provider.latency ? `${provider.latency} ms` : 'N/A'}</strong></div><div><RadioTower size={15}/><span>Success</span><strong>{provider.successRate}%</strong></div></div><div className="provider-footer"><span>Webhook: <strong>{provider.webhookHealth}</strong></span><small>Checked {provider.lastCheck}</small></div></article>)}</div>
        <section className="panel table-panel"><div className="panel-heading"><div><h2>Health event log</h2><span>Latest provider checks and operational signals</span></div></div><div className="table-scroll"><table><thead><tr><th>Provider</th><th>Status</th><th>Uptime</th><th>Latency</th><th>Success rate</th><th>Webhook</th><th>Last check</th></tr></thead><tbody>{data.map((provider) => <tr key={provider.name}><td><strong>{provider.name}</strong></td><td><span className={`status provider-${provider.status.toLowerCase()}`}>{provider.status}</span></td><td>{provider.uptime}%</td><td>{provider.latency ? `${provider.latency} ms` : '—'}</td><td>{provider.successRate}%</td><td>{provider.webhookHealth}</td><td>{provider.lastCheck}</td></tr>)}</tbody></table></div></section>
      </>}
    </div>
  )
}
