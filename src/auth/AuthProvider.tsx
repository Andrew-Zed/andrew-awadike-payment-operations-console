import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { apiClient } from '../services/apiClient'
import { AuthContext } from './authContext'
import type { AuthContextValue, AuthUser } from './authContext'

function storedUser(): AuthUser | null {
  try {
    const value = localStorage.getItem('payops_user')
    return value ? JSON.parse(value) as AuthUser : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(storedUser)
  const value = useMemo<AuthContextValue>(() => ({
    user,
    async login(email, password) {
      const response = await apiClient.login(email, password)
      localStorage.setItem('payops_token', response.token)
      localStorage.setItem('payops_user', JSON.stringify(response.user))
      setUser(response.user)
    },
    async logout() {
      await apiClient.logout().catch(() => undefined)
      localStorage.removeItem('payops_token')
      localStorage.removeItem('payops_user')
      setUser(null)
    },
  }), [user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
