import { spawn } from 'node:child_process'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const port = 4100
const baseUrl = `http://127.0.0.1:${port}`
let server: ReturnType<typeof spawn>

beforeAll(async () => {
  server = spawn(process.execPath, ['node_modules/tsx/dist/cli.mjs', 'src/index.ts'], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(port), DB_TYPE: 'sqljs', JWT_SECRET: 'integration-test-secret' },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  server.stderr?.on('data', (chunk) => console.error(String(chunk)))
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('API server did not start')), 15_000)
    server.stdout?.on('data', (chunk) => {
      if (String(chunk).includes('PayOps API listening')) {
        clearTimeout(timeout)
        resolve()
      }
    })
    server.once('error', reject)
  })
}, 20_000)

afterAll(() => {
  server?.kill('SIGTERM')
})

describe('PayOps API integration', () => {
  it('logs in and returns a JWT', async () => {
    const response = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@payops.local', password: 'PayOps123!' }),
    })
    expect(response.status).toBe(200)
    expect((await response.json()).token).toBeTypeOf('string')
  })

  it('rejects unauthenticated transaction access', async () => {
    const response = await fetch(`${baseUrl}/api/v1/transactions`)
    expect(response.status).toBe(401)
    expect((await response.json()).error.code).toBe('AUTH_REQUIRED')
  })

  it('enforces role authorization', async () => {
    const login = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'fraud@payops.local', password: 'PayOps123!' }),
    })
    const token = (await login.json()).token as string
    const response = await fetch(`${baseUrl}/api/v1/audit`, { headers: { Authorization: `Bearer ${token}` } })
    expect(response.status).toBe(403)
    expect((await response.json()).error.code).toBe('FORBIDDEN')
  })

  it('returns server-paginated transactions', async () => {
    const login = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@payops.local', password: 'PayOps123!' }),
    })
    const token = (await login.json()).token as string
    const response = await fetch(`${baseUrl}/api/v1/transactions?page=1&limit=5`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const body = await response.json()
    expect(response.status).toBe(200)
    expect(body.items).toHaveLength(5)
    expect(body.total).toBe(36)
  })

  it('verifies MFA and returns a step-up token', async () => {
    const login = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@payops.local', password: 'PayOps123!' }),
    })
    const token = (await login.json()).token as string
    const response = await fetch(`${baseUrl}/auth/mfa/verify`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: '123456' }),
    })
    const body = await response.json()
    expect(response.status, JSON.stringify(body)).toBe(200)
    expect(body.stepUpToken).toBeTypeOf('string')
  })
})
