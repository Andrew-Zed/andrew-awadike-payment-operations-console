import { Navigate, Outlet } from 'react-router-dom'
import { hasRole } from './authContext'
import type { Role } from './authContext'
import { useAuth } from './useAuth'

export function RequireRole({ roles }: { roles: Role[] }) {
  const { user } = useAuth()
  if (!hasRole(user, roles)) return <Navigate to="/" replace />
  return <Outlet />
}
