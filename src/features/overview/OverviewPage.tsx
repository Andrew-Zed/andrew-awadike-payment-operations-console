import { useQuery } from '@tanstack/react-query'
import { ArrowDownRight, ArrowUpRight, CircleAlert, CircleCheck, Clock3, WalletCards } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { apiClient } from '../../services/apiClient'

const formatNgn = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value)

export function OverviewPage() {
  const { data, isLoading } = useQuery({ queryKey: ['summary'], queryFn: apiClient.getSummary })
  if (isLoading || !data) return <div className="loading-state">Loading operations telemetry...</div>

  const cards = [
    { label: 'Transaction volume', value: data.volume.toLocaleString(), change: '+12.4%', icon: WalletCards, positive: true },
    { label: 'Success rate', value: `${data.successRate}%`, change: '+0.8%', icon: CircleCheck, positive: true },
    { label: 'Processed value', value: formatNgn(data.totalAmount), change: '+8.2%', icon: ArrowUpRight, positive: true },
    { label: 'Open fraud cases', value: data.openFraudCases.toString(), change: '+3 new', icon: CircleAlert, positive: false },
  ]

  return (
    <div className="page">
      <div className="page-heading">
        <div><p>OPERATIONS OVERVIEW</p><h1>Good morning, Andrew.</h1><span>Live payment operations across 5 providers and 4 channels.</span></div>
        <div className="live-indicator"><i /> LIVE · UPDATED JUST NOW</div>
      </div>
      <div className="metric-grid">
        {cards.map(({ label, value, change, icon: Icon, positive }) => (
          <article className="metric-card" key={label}>
            <div><span>{label}</span><Icon size={19} /></div>
            <strong>{value}</strong>
            <small className={positive ? 'positive' : 'negative'}>{positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{change} vs yesterday</small>
          </article>
        ))}
      </div>
      <div className="overview-grid">
        <section className="panel chart-panel">
          <div className="panel-heading"><div><h2>Transaction throughput</h2><span>Last 24 hours · volume vs successful</span></div><button type="button">24 HOURS</button></div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.volumeSeries}>
                <defs><linearGradient id="volume" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6d5dfc" stopOpacity={0.25}/><stop offset="95%" stopColor="#6d5dfc" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid stroke="#e7e9ef" vertical={false} />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#89909d' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#89909d' }} />
                <Tooltip />
                <Area type="monotone" dataKey="volume" stroke="#6d5dfc" strokeWidth={2.5} fill="url(#volume)" />
                <Area type="monotone" dataKey="success" stroke="#17b26a" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel action-panel">
          <div className="panel-heading"><div><h2>Attention required</h2><span>Exceptions needing operator action</span></div></div>
          <div className="attention-item"><span className="attention-icon red"><CircleAlert size={18}/></span><div><strong>{data.reconciliationExceptions} reconciliation exceptions</strong><small>12 missing provider records</small></div><button type="button">Review</button></div>
          <div className="attention-item"><span className="attention-icon amber"><ShieldIcon /></span><div><strong>{data.openFraudCases} open fraud cases</strong><small>3 critical priority cases</small></div><button type="button">Investigate</button></div>
          <div className="attention-item"><span className="attention-icon blue"><Clock3 size={18}/></span><div><strong>{data.pendingSettlements} pending settlements</strong><small>Expected within 4 hours</small></div><button type="button">View</button></div>
        </section>
      </div>
    </div>
  )
}

function ShieldIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></svg>
}
