import { createContext } from 'react'

export type Role = 'VIEWER' | 'FRAUD_ANALYST' | 'FINANCE_OPERATOR' | 'ADMIN'
export type AuthUser = { sub: string; name: string; role: Role }
export type AuthContextValue = {
  user: AuthUser | null
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export function hasRole(user: AuthUser | null, roles: Role[]) {
  return Boolean(user && roles.includes(user.role))
}

export const AuthContext = createContext<AuthContextValue | null>(null)
