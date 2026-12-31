import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth'

export function LoginPage() {
  const auth = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('admin@payops.local')
  const [password, setPassword] = useState('PayOps123!')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const token = params.get('oidc_token')
    const user = params.get('oidc_user')
    if (token && user) {
      localStorage.setItem('payops_token', token)
      localStorage.setItem('payops_user', user)
      window.location.replace('/')
    }
  }, [])
  if (auth.user) return <Navigate to="/" replace />

  async function submit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      await auth.login(email, password)
    } catch {
      setError('Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <section className="login-brand"><span>P/O</span><h1>PayOps</h1><p>Payment operations control center</p></section>
      <section className="login-panel">
        <div><p>PRODUCTION ACCESS</p><h2>Operator sign in</h2><span>Use a demo operator account to enter the console.</span></div>
        <form onSubmit={submit}>
          <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          {error && <small className="login-error">{error}</small>}
          <button disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
        </form>
        <a className="oidc-button" href="http://127.0.0.1:4000/auth/oidc/login">Sign in with organization OIDC</a>
        <div className="demo-accounts"><strong>Demo accounts</strong><span>admin@payops.local · ADMIN</span><span>fraud@payops.local · FRAUD_ANALYST</span><span>finance@payops.local · FINANCE_OPERATOR</span><small>Password: PayOps123!</small></div>
        {location.state && <small>Authentication required.</small>}
      </section>
    </div>
  )
}
