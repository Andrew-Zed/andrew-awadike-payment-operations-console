import { Activity, Bell, BellRing, CalendarClock, ChevronDown, CircleHelp, FileBarChart, FileLock, LayoutDashboard, Search, Settings, ShieldAlert, SlidersHorizontal, UserRound, WalletCards } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'

const navigation = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: WalletCards },
  { to: '/fraud', label: 'Fraud investigation', icon: ShieldAlert },
  { to: '/reconciliation', label: 'Reconciliation', icon: SlidersHorizontal },
  { to: '/settlements', label: 'Settlements', icon: CalendarClock },
  { to: '/providers', label: 'Provider health', icon: Activity },
  { to: '/alerts', label: 'Alerts & incidents', icon: BellRing },
  { to: '/customers', label: 'Customer 360', icon: UserRound },
  { to: '/audit', label: 'Audit trail', icon: FileLock },
  { to: '/reports', label: 'Reports', icon: FileBarChart },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function AppShell() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">P/O</span>
          <div><strong>PayOps</strong><small>CONTROL CENTER</small></div>
        </div>
        <nav aria-label="Primary navigation">
          <span className="nav-label">WORKSPACE</span>
          {navigation.map(({ to, label, icon: Icon }) => (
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
          <div className="global-search"><Search size={17} /><input aria-label="Global search" placeholder="Search transaction, customer, reference..." /></div>
          <div className="topbar-actions">
            <button type="button" aria-label="Notifications"><Bell size={19} /><i /></button>
            <div className="operator"><span>AA</span><div><strong>Andrew Awadike</strong><small>Operations Admin</small></div><ChevronDown size={15} /></div>
          </div>
        </header>
        <main><Outlet /></main>
      </div>
    </div>
  )
}
