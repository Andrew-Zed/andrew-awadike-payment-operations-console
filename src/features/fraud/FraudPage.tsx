import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle, ChevronRight, FileWarning, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { apiClient } from '../../services/apiClient'
import type { FraudCaseStatus } from '../../types/domain'

const formatNgn = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value)

export function FraudPage() {
  const queryClient = useQueryClient()
  const { data = [], isLoading } = useQuery({ queryKey: ['fraud'], queryFn: apiClient.getFraudCases })
  const [selectedId, setSelectedId] = useState('FC-1042')
  const selected = data.find((item) => item.id === selectedId) ?? data[0]
  const mutation = useMutation({ mutationFn: ({ id, status }: { id: string; status: FraudCaseStatus }) => apiClient.updateFraudCase(id, status), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fraud'] }) })
  const [ruleResult, setRuleResult] = useState<{ score: number; triggered: string[] } | null>(null)
  const [evaluating, setEvaluating] = useState(false)

  return (
    <div className="page">
      <div className="page-heading"><div><p>RISK OPERATIONS</p><h1>Fraud investigation</h1><span>Prioritize alerts, inspect signals, and document decisions.</span></div><button className="secondary-button" disabled={evaluating || !selected} onClick={async () => {
        if (!selected) return
        setEvaluating(true)
        try {
          setRuleResult(await apiClient.evaluateFraudRules(selected.transactionId))
        } finally {
          setEvaluating(false)
        }
      }}><FileWarning size={16}/> {evaluating ? 'Evaluating...' : 'Evaluate rules'}</button></div>
      {isLoading ? <div className="loading-state">Loading fraud queue...</div> : (
        <div className="investigation-layout">
          <section className="panel case-list">
            <div className="panel-heading"><div><h2>Case queue</h2><span>{data.filter((item) => item.status !== 'CLEARED').length} active cases</span></div></div>
            {data.map((item) => <button type="button" key={item.id} onClick={() => setSelectedId(item.id)} className={selected?.id === item.id ? 'case-row selected' : 'case-row'}><span className={`severity ${item.severity.toLowerCase()}`}>{item.severity}</span><div><strong>{item.id} · {item.customer}</strong><small>{item.reason}</small></div><span className="case-score">{item.riskScore}</span><ChevronRight size={16}/></button>)}
          </section>
          {selected && <section className="panel case-detail">
            <div className="detail-header"><div><span className={`severity ${selected.severity.toLowerCase()}`}>{selected.severity}</span><h2>{selected.id}</h2><p>{selected.reason}</p></div><span className="case-status">{selected.status}</span></div>
            <div className="detail-metrics"><div><span>Transaction</span><strong>{selected.transactionId}</strong></div><div><span>Amount</span><strong>{formatNgn(selected.amount)}</strong></div><div><span>Risk score</span><strong>{selected.riskScore}/100</strong></div><div><span>Assignee</span><strong>{selected.assignee}</strong></div></div>
            <div className="signal-block"><h3>Risk signals</h3><div>{selected.signals.map((signal) => <span key={signal}><ShieldAlert size={14}/>{signal}</span>)}</div></div>
            {ruleResult && <div className="signal-block"><h3>Rule evaluation</h3><p>Composite score: <strong>{ruleResult.score}/100</strong>. Triggered rules: {ruleResult.triggered.join(', ') || 'None'}.</p></div>}
            <div className="decision-block"><h3>Decision</h3><p>Record an investigation decision. This action updates the case status and audit trail.</p><div><button type="button" onClick={() => mutation.mutate({ id: selected.id, status: 'CLEARED' })}><CheckCircle size={16}/> Clear case</button><button type="button" className="danger" onClick={() => mutation.mutate({ id: selected.id, status: 'ESCALATED' })}><ShieldAlert size={16}/> Escalate</button></div></div>
          </section>}
        </div>
      )}
    </div>
  )
}
