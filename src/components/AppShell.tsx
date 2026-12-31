import { Activity, Bell, BellRing, CalendarClock, ChevronDown, CircleHelp, FileBarChart, FileLock, LayoutDashboard, Search, Settings, ShieldAlert, SlidersHorizontal, UserRound, WalletCards } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { hasRole } from '../auth/authContext'
import { CommandPalette } from './CommandPalette'

const navigation = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, roles: ['VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'] },
  { to: '/transactions', label: 'Transactions', icon: WalletCards, roles: ['VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'] },
  { to: '/fraud', label: 'Fraud investigation', icon: ShieldAlert, roles: ['FRAUD_ANALYST', 'ADMIN'] },
  { to: '/reconciliation', label: 'Reconciliation', icon: SlidersHorizontal, roles: ['FINANCE_OPERATOR', 'ADMIN'] },
  { to: '/settlements', label: 'Settlements', icon: CalendarClock, roles: ['FINANCE_OPERATOR', 'ADMIN'] },
  { to: '/providers', label: 'Provider health', icon: Activity, roles: ['FINANCE_OPERATOR', 'ADMIN'] },
  { to: '/alerts', label: 'Alerts & incidents', icon: BellRing, roles: ['FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'] },
  { to: '/customers', label: 'Customer 360', icon: UserRound, roles: ['VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'] },
  { to: '/audit', label: 'Audit trail', icon: FileLock, roles: ['ADMIN'] },
  { to: '/reports', label: 'Reports', icon: FileBarChart, roles: ['FINANCE_OPERATOR', 'ADMIN'] },
  { to: '/settings', label: 'Settings', icon: Settings, roles: ['ADMIN'] },
]

export function AppShell() {
  const { user } = useAuth()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [liveEvent, setLiveEvent] = useState('LIVE')
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => {
    const token = localStorage.getItem('payops_token')
    if (!token || typeof EventSource === 'undefined') return
    const source = new EventSource(`http://127.0.0.1:4000/api/v1/events?access_token=${encodeURIComponent(token)}`)
    source.onmessage = (event) => {
      const data = JSON.parse(event.data) as { type?: string }
      setLiveEvent(data.type ?? 'LIVE')
    }
    return () => source.close()
  }, [])
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">P/O</span>
          <div><strong>PayOps</strong><small>CONTROL CENTER</small></div>
        </div>
        <nav aria-label="Primary navigation">
          <span className="nav-label">WORKSPACE</span>
          {navigation.filter((item) => hasRole(user, item.roles as Parameters<typeof hasRole>[1])).map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              <Icon size={18} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button type="button"><CircleHelp size={18} /> Help & support</button>
          <div className="environment"><i /> Production <ChevronDown size={14} /></div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="global-search"><Search size={17} /><input aria-label="Global search" placeholder="Search transaction, customer, reference..." onFocus={() => setPaletteOpen(true)} /></div>
          <div className="topbar-actions">
            <span className="live-event">{liveEvent}</span>
            <button type="button" aria-label="Notifications"><Bell size={19} /><i /></button>
            <div className="operator"><span>AA</span><div><strong>Andrew Awadike</strong><small>Operations Admin</small></div><ChevronDown size={15} /></div>
          </div>
        </header>
        <main><Outlet /></main>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  )
}
