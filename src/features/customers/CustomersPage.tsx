import { UserRound, WalletCards, ShieldAlert, Clock3, Mail, Phone } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../services/apiClient'

const ngn = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value)

export function CustomersPage() {
  const { data, isLoading } = useQuery({ queryKey: ['customer', 'CUST-88421'], queryFn: () => apiClient.getCustomer('CUST-88421') })
  if (isLoading || !data) return <div className="page"><div className="loading-state">Loading customer 360...</div></div>
  return (
    <div className="page">
      <div className="page-heading"><div><p>CUSTOMER OPERATIONS</p><h1>Customer 360</h1><span>Transaction history, risk profile, and support context for a single customer.</span></div><button className="secondary-button"><UserRound size={16}/> Search customer</button></div>
      <div className="customer-layout">
        <section className="panel customer-profile"><div className="customer-avatar">{data.name.split(' ').map((part) => part[0]).join('').slice(0,2)}</div><h2>{data.name}</h2><p>Customer ID {data.id} · {data.status}</p><div><span><Mail size={14}/> {data.email}</span><span><Phone size={14}/> {data.phone}</span></div><div className="customer-tags">{data.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></section>
        <section className="panel customer-stats"><div><WalletCards size={18}/><span>Lifetime volume</span><strong>{ngn(data.lifetimeVolume)}</strong></div><div><Clock3 size={18}/><span>Transactions</span><strong>{data.transactionCount}</strong></div><div><ShieldAlert size={18}/><span>Risk score</span><strong>{data.riskScore} / 100</strong></div></section>
      </div>
      <section className="panel table-panel"><div className="panel-heading"><div><h2>Recent transactions</h2><span>Customer activity across channels and providers</span></div></div><div className="table-scroll"><table><thead><tr><th>Reference</th><th>Date</th><th>Channel</th><th>Provider</th><th>Amount</th><th>Status</th></tr></thead><tbody>{[
        ['PAY-829104','31 Dec 2026 · 10:42','CARD','Paystack',12500,'SUCCESS'],
        ['PAY-828882','30 Dec 2026 · 18:13','BANK TRANSFER','Flutterwave',45000,'SUCCESS'],
        ['PAY-828401','28 Dec 2026 · 09:28','WALLET','Interswitch',8750,'FAILED'],
        ['PAY-827998','26 Dec 2026 · 21:07','USSD','Wema',250000,'SUCCESS'],
      ].map((row) => <tr key={row[0]}><td><strong>{row[0]}</strong></td><td>{row[1]}</td><td>{row[2]}</td><td>{row[3]}</td><td><strong>{ngn(Number(row[4]))}</strong></td><td><span className={`status ${String(row[5]).toLowerCase()}`}>{row[5]}</span></td></tr>)}</tbody></table></div></section>
    </div>
  )
}
