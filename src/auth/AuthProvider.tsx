import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { apiClient } from '../services/apiClient'
import { AuthContext } from './authContext'
import type { AuthContextValue, AuthUser } from './authContext'

function storedUser(): AuthUser | null {
  try {
    const value = document.cookie.split('; ').find((entry) => entry.startsWith('payops_user='))?.split('=')[1]
    return value ? JSON.parse(decodeURIComponent(value)) as AuthUser : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(storedUser)
  useEffect(() => {
    if (!storedUser()) return
    apiClient.refresh().then((response) => setUser(response.user)).catch(() => setUser(null))
  }, [])
  const value = useMemo<AuthContextValue>(() => ({
    user,
    async login(email, password) {
      const response = await apiClient.login(email, password)
      setUser(response.user)
    },
    async logout() {
      await apiClient.logout().catch(() => undefined)
      setUser(null)
    },
  }), [user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
