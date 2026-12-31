import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BellRing, CheckCircle, CircleAlert, Filter } from 'lucide-react'
import { apiClient } from '../../services/apiClient'
import type { AlertStatus } from '../../types/domain'

export function AlertsPage() {
  const queryClient = useQueryClient()
  const { data = [], isLoading } = useQuery({ queryKey: ['alerts'], queryFn: apiClient.getAlerts })
  const mutation = useMutation({ mutationFn: ({ id, status }: { id: string; status: AlertStatus }) => apiClient.updateAlert(id, status), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['alerts'] }) })
  return (
    <div className="page">
      <div className="page-heading"><div><p>OPERATIONS CONTROL</p><h1>Alerts & incidents</h1><span>Prioritize operational alerts across providers, reconciliation, and settlement systems.</span></div><button className="secondary-button"><BellRing size={16}/> Create alert</button></div>
      <div className="alert-summary"><div><CircleAlert size={18}/><span>Critical open</span><strong>{data.filter((item) => item.severity === 'CRITICAL' && item.status === 'OPEN').length}</strong></div><div><Filter size={18}/><span>Active alerts</span><strong>{data.filter((item) => item.status !== 'RESOLVED').length}</strong></div><div><CheckCircle size={18}/><span>Resolved today</span><strong>{data.filter((item) => item.status === 'RESOLVED').length}</strong></div></div>
      <section className="panel table-panel">
        <div className="panel-heading"><div><h2>Alert queue</h2><span>Operational notifications requiring triage</span></div></div>
        {isLoading ? <div className="loading-state">Loading alerts...</div> : <div className="table-scroll"><table><thead><tr><th>Alert</th><th>Severity</th><th>Source</th><th>Assignee</th><th>Created</th><th>Status</th><th>Action</th></tr></thead><tbody>{data.map((item) => <tr key={item.id}><td><strong>{item.title}</strong><small>{item.id} · {item.description}</small></td><td><span className={`severity ${item.severity.toLowerCase()}`}>{item.severity}</span></td><td>{item.source}</td><td>{item.assignee}</td><td>{new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td><td><span className={`status alert-${item.status.toLowerCase()}`}>{item.status}</span></td><td>{item.status === 'RESOLVED' ? <span className="matched"><CheckCircle size={14}/> Resolved</span> : <button className="resolve-button" onClick={() => mutation.mutate({ id: item.id, status: 'RESOLVED' })}>Resolve</button>}</td></tr>)}</tbody></table></div>}
      </section>
    </div>
  )
}
