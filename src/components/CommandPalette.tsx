import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'

const destinations = [
  ['Overview', '/'], ['Transactions', '/transactions'], ['Fraud investigation', '/fraud'],
  ['Reconciliation', '/reconciliation'], ['Settlements', '/settlements'], ['Provider health', '/providers'],
  ['Alerts & incidents', '/alerts'], ['Customer 360', '/customers'], ['Audit trail', '/audit'],
  ['Reports', '/reports'], ['Settings', '/settings'],
] as const

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => destinations.filter(([label]) => label.toLowerCase().includes(query.toLowerCase())), [query])
  if (!open) return null
  return (
    <div className="command-backdrop" onMouseDown={onClose}>
      <div className="command-palette" onMouseDown={(event) => event.stopPropagation()}>
        <div><Search size={18}/><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search workspaces..." /></div>
        {filtered.map(([label, path]) => <button type="button" key={path} onClick={() => { navigate(path); onClose() }}>{label}<span>{path}</span></button>)}
      </div>
    </div>
  )
}
