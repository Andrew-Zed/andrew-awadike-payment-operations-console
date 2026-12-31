import { useState } from 'react'
import { Bell, LockKeyhole, ShieldCheck, Users } from 'lucide-react'

export function SettingsPage() {
  const [tab, setTab] = useState('General')
  const [alerts, setAlerts] = useState(true)
  const [mfa, setMfa] = useState(true)
  return (
    <div className="page">
      <div className="page-heading"><div><p>ADMINISTRATION</p><h1>Settings</h1><span>Configure workspace preferences, team access, notifications, and security.</span></div></div>
      <div className="settings-layout">
        <aside className="panel settings-nav">{['General','Team & roles','Notifications','Security'].map((item) => <button type="button" key={item} onClick={() => setTab(item)} className={tab === item ? 'active' : ''}>{item === 'General' ? <ShieldCheck size={16}/> : item === 'Team & roles' ? <Users size={16}/> : item === 'Notifications' ? <Bell size={16}/> : <LockKeyhole size={16}/>} {item}</button>)}</aside>
        <section className="panel settings-content"><h2>{tab}</h2><p>Workspace configuration for the PayOps production environment.</p>
          <div className="setting-row"><div><strong>Operational alert notifications</strong><span>Receive critical provider, fraud, and reconciliation alerts.</span></div><button type="button" className={alerts ? 'toggle active' : 'toggle'} onClick={() => setAlerts((value) => !value)}><i/></button></div>
          <div className="setting-row"><div><strong>Require multi-factor authentication</strong><span>All operators must verify identity for privileged actions.</span></div><button type="button" className={mfa ? 'toggle active' : 'toggle'} onClick={() => setMfa((value) => !value)}><i/></button></div>
          <div className="setting-row"><div><strong>Production environment</strong><span>Active workspace for live payment operations.</span></div><span className="environment-badge">PRODUCTION</span></div>
          <div className="settings-team"><h3>Team access</h3><div><span>AA</span><div><strong>Andrew Awadike</strong><small>Operations Admin</small></div><b>OWNER</b></div><div><span>MB</span><div><strong>Musa Bello</strong><small>Fraud Analyst</small></div><b>ANALYST</b></div><div><span>OH</span><div><strong>Olivia Hart</strong><small>Finance Operations</small></div><b>OPERATOR</b></div></div>
        </section>
      </div>
    </div>
  )
}
