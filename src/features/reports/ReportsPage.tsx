import { useQuery } from '@tanstack/react-query'
import { Download, FileBarChart, Plus, RefreshCw } from 'lucide-react'
import { apiClient } from '../../services/apiClient'
import { useState } from 'react'

export function ReportsPage() {
  const { data = [], isLoading } = useQuery({ queryKey: ['reports'], queryFn: apiClient.getReports })
  const [scheduleStatus, setScheduleStatus] = useState('')
  return (
    <div className="page">
      <div className="page-heading"><div><p>ANALYTICS & COMPLIANCE</p><h1>Reports</h1><span>Generate finance, risk, operations, and compliance exports.</span></div><button className="secondary-button" onClick={async () => {
        const schedule = await apiClient.scheduleReport('FINANCE', '0 0 * * *')
        setScheduleStatus(`Scheduled ${schedule.id}`)
      }}><Plus size={16}/> {scheduleStatus || 'Schedule daily report'}</button></div>
      <div className="report-grid">{['FINANCE','RISK','OPERATIONS','COMPLIANCE'].map((type) => <article className="panel report-card" key={type}><FileBarChart size={22}/><h2>{type}</h2><p>{type === 'FINANCE' ? 'Settlement, volume, and revenue exports.' : type === 'RISK' ? 'Fraud cases, signals, and decisions.' : type === 'OPERATIONS' ? 'Provider, throughput, and SLA review.' : 'AML, audit, and suspicious activity evidence.'}</p><button type="button"><RefreshCw size={14}/> Generate</button></article>)}</div>
      <section className="panel table-panel"><div className="panel-heading"><div><h2>Generated reports</h2><span>Recent exports and scheduled report runs</span></div></div>{isLoading ? <div className="loading-state">Loading reports...</div> : <div className="table-scroll"><table><thead><tr><th>Report</th><th>Type</th><th>Period</th><th>Generated</th><th>Status</th><th>Action</th></tr></thead><tbody>{data.map((item) => <tr key={item.id}><td><strong>{item.name}</strong><small>{item.id}</small></td><td>{item.type}</td><td>{item.period}</td><td>{new Date(item.generatedAt).toLocaleString()}</td><td><span className={`status report-${item.status.toLowerCase()}`}>{item.status}</span></td><td>{item.status === 'READY' ? <button className="resolve-button"><Download size={14}/> Download</button> : '—'}</td></tr>)}</tbody></table></div>}</section>
    </div>
  )
}
