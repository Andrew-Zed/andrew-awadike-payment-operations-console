import { describe, expect, it } from 'vitest'
import { issueStepUpToken, issueToken, isRevoked, login, revokeToken } from '../security/auth.js'

describe('authentication', () => {
  it('logs in a valid demo operator', () => {
    const result = login('admin@payops.local', 'PayOps123!')
    expect(result?.user.role).toBe('ADMIN')
    expect(result?.token).toBeTypeOf('string')
  })

  it('rejects invalid credentials', () => {
    expect(login('admin@payops.local', 'wrong-password')).toBeNull()
  })

  it('revokes a signed access token', () => {
    const token = issueToken({ sub: 'admin@payops.local', name: 'Andrew Awadike', role: 'ADMIN' })
    revokeToken(token)
    const payload = JSON.parse(Buffer.from(token.split('.')[1]!, 'base64url').toString()) as { jti?: string }
    expect(isRevoked(payload)).toBe(true)
  })

  it('issues a short-lived step-up token', () => {
    const token = issueStepUpToken({ sub: 'admin@payops.local', name: 'Andrew Awadike', role: 'ADMIN' })
    expect(token).toBeTypeOf('string')
  })
})
