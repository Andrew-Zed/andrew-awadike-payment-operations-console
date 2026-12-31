import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth'

export function RequireAuth() {
  const auth = useAuth()
  const location = useLocation()
  if (!auth.user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}
