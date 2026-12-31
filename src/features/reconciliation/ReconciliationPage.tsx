import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle, CircleAlert, RefreshCw } from 'lucide-react'
import { apiClient } from '../../services/apiClient'
import type { ReconciliationStatus } from '../../types/domain'
import { useState } from 'react'

const formatNgn = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value)

export function ReconciliationPage() {
  const queryClient = useQueryClient()
  const { data = [], isLoading } = useQuery({ queryKey: ['reconciliation'], queryFn: apiClient.getReconciliationItems })
  const mutation = useMutation({ mutationFn: ({ id, status }: { id: string; status: ReconciliationStatus }) => apiClient.resolveReconciliation(id, status), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reconciliation'] }) })
  const [runResult, setRunResult] = useState<{ runId: string; processed: number; matched: number; exceptions: number } | null>(null)
  const [running, setRunning] = useState(false)
  const exceptions = data.filter((item) => item.status !== 'MATCHED')

  return (
    <div className="page">
      <div className="page-heading"><div><p>FINANCE OPERATIONS</p><h1>Transaction reconciliation</h1><span>Match internal records against provider settlement files.</span></div><button className="secondary-button" disabled={running} onClick={async () => {
        setRunning(true)
        try {
          const result = await apiClient.runReconciliation('Paystack')
          setRunResult(result)
          await queryClient.invalidateQueries({ queryKey: ['reconciliation'] })
        } finally {
          setRunning(false)
        }
      }}><RefreshCw size={16}/> {running ? 'Running...' : 'Run reconciliation'}</button></div>
      <div className="recon-summary"><div><span>Run status</span><strong><i/> {runResult ? `Run ${runResult.runId} completed` : 'Completed 6 minutes ago'}</strong></div><div><span>Records processed</span><strong>{runResult?.processed ?? 18_492}</strong></div><div><span>Exceptions</span><strong>{runResult?.exceptions ?? exceptions.length}</strong></div><div><span>Match rate</span><strong>{runResult ? `${((runResult.matched / Math.max(runResult.processed, 1)) * 100).toFixed(2)}%` : '99.74%'}</strong></div></div>
      <section className="panel table-panel">
        <div className="panel-heading recon-heading"><div><h2>Exception queue</h2><span>Provider and internal records requiring resolution</span></div></div>
        {isLoading ? <div className="loading-state">Loading reconciliation data...</div> : <div className="table-scroll"><table><thead><tr><th>Provider / reference</th><th>Internal reference</th><th>Provider amount</th><th>Internal amount</th><th>Difference</th><th>Status</th><th>Action</th></tr></thead><tbody>
          {data.map((item) => <tr key={item.id}><td><strong>{item.provider}</strong><small>{item.providerReference}</small></td><td><strong>{item.internalReference}</strong><small>{item.date}</small></td><td>{formatNgn(item.providerAmount)}</td><td>{formatNgn(item.internalAmount)}</td><td className={item.difference === 0 ? '' : 'difference'}>{item.difference === 0 ? '—' : formatNgn(Math.abs(item.difference))}</td><td><span className={`status recon-${item.status.toLowerCase()}`}>{item.status.replace('_', ' ')}</span></td><td>{item.status === 'MATCHED' ? <span className="matched"><CheckCircle size={15}/> Matched</span> : <button className="resolve-button" onClick={() => mutation.mutate({ id: item.id, status: 'MATCHED' })}><CircleAlert size={14}/> Resolve</button>}</td></tr>)}
        </tbody></table></div>}
      </section>
    </div>
  )
}
