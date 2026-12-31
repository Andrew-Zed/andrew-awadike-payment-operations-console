import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, LockKeyhole, ShieldCheck, Users } from 'lucide-react'
import { apiClient } from '../../services/apiClient'

export function SettingsPage() {
  const queryClient = useQueryClient()
  const { data } = useQuery({ queryKey: ['settings'], queryFn: apiClient.getSettings })
  const mutation = useMutation({ mutationFn: apiClient.updateSettings, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['settings'] }) })
  const [tab, setTab] = useState('General')
  const [alertsOverride, setAlertsOverride] = useState<boolean | null>(null)
  const [mfaOverride, setMfaOverride] = useState<boolean | null>(null)
  const alerts = alertsOverride ?? (typeof data?.operationalAlerts === 'boolean' ? data.operationalAlerts : true)
  const mfa = mfaOverride ?? (typeof data?.mfaRequired === 'boolean' ? data.mfaRequired : true)
  function toggleAlerts() {
    const value = !alerts
    setAlertsOverride(value)
    mutation.mutate({ operationalAlerts: value })
  }
  function toggleMfa() {
    const value = !mfa
    setMfaOverride(value)
    mutation.mutate({ mfaRequired: value })
  }
  return (
    <div className="page">
      <div className="page-heading"><div><p>ADMINISTRATION</p><h1>Settings</h1><span>Configure workspace preferences, team access, notifications, and security.</span></div></div>
      <div className="settings-layout">
        <aside className="panel settings-nav">{['General','Team & roles','Notifications','Security'].map((item) => <button type="button" key={item} onClick={() => setTab(item)} className={tab === item ? 'active' : ''}>{item === 'General' ? <ShieldCheck size={16}/> : item === 'Team & roles' ? <Users size={16}/> : item === 'Notifications' ? <Bell size={16}/> : <LockKeyhole size={16}/>} {item}</button>)}</aside>
        <section className="panel settings-content"><h2>{tab}</h2><p>Workspace configuration for the PayOps production environment.</p>
          <div className="setting-row"><div><strong>Operational alert notifications</strong><span>Receive critical provider, fraud, and reconciliation alerts.</span></div><button type="button" className={alerts ? 'toggle active' : 'toggle'} onClick={toggleAlerts}><i/></button></div>
          <div className="setting-row"><div><strong>Require multi-factor authentication</strong><span>All operators must verify identity for privileged actions.</span></div><button type="button" className={mfa ? 'toggle active' : 'toggle'} onClick={toggleMfa}><i/></button></div>
          <div className="setting-row"><div><strong>Production environment</strong><span>Active workspace for live payment operations.</span></div><span className="environment-badge">PRODUCTION</span></div>
          <div className="settings-team"><h3>Team access</h3><div><span>AA</span><div><strong>Andrew Awadike</strong><small>Operations Admin</small></div><b>OWNER</b></div><div><span>MB</span><div><strong>Musa Bello</strong><small>Fraud Analyst</small></div><b>ANALYST</b></div><div><span>OH</span><div><strong>Olivia Hart</strong><small>Finance Operations</small></div><b>OPERATOR</b></div></div>
        </section>
      </div>
    </div>
  )
}
