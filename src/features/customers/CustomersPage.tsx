import { UserRound, WalletCards, ShieldAlert, Clock3, Mail, Phone } from 'lucide-react'

const ngn = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value)

export function CustomersPage() {
  return (
    <div className="page">
      <div className="page-heading"><div><p>CUSTOMER OPERATIONS</p><h1>Customer 360</h1><span>Transaction history, risk profile, and support context for a single customer.</span></div><button className="secondary-button"><UserRound size={16}/> Search customer</button></div>
      <div className="customer-layout">
        <section className="panel customer-profile"><div className="customer-avatar">AJ</div><h2>Adebayo Johnson</h2><p>Customer ID CUST-88421 · Verified</p><div><span><Mail size={14}/> adebayo.j@example.com</span><span><Phone size={14}/> +234 803 *** 9012</span></div><div className="customer-tags"><span>VIP</span><span>Verified</span><span>Low risk</span></div></section>
        <section className="panel customer-stats"><div><WalletCards size={18}/><span>Lifetime volume</span><strong>{ngn(2845000)}</strong></div><div><Clock3 size={18}/><span>Transactions</span><strong>142</strong></div><div><ShieldAlert size={18}/><span>Risk score</span><strong>18 / 100</strong></div></section>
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
