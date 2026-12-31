import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { AppError } from '../errors/AppError.js'
import { randomUUID } from 'node:crypto'

export type Role = 'VIEWER' | 'FRAUD_ANALYST' | 'FINANCE_OPERATOR' | 'ADMIN'
export type AuthUser = { sub: string; name: string; role: Role; jti?: string }

const jwtSecret = process.env.JWT_SECRET ?? 'development-only-change-me'
const loginSchema = z.object({ email: z.email(), password: z.string().min(8) })
const demoUsers = [
  { email: 'admin@payops.local', password: 'PayOps123!', name: 'Andrew Awadike', role: 'ADMIN' as Role },
  { email: 'fraud@payops.local', password: 'PayOps123!', name: 'Musa Bello', role: 'FRAUD_ANALYST' as Role },
  { email: 'finance@payops.local', password: 'PayOps123!', name: 'Olivia Hart', role: 'FINANCE_OPERATOR' as Role },
]
const revokedJtis = new Set<string>()
const failedAttempts = new Map<string, number>()
const lockouts = new Map<string, number>()

export function login(email: string, password: string) {
  const parsed = loginSchema.safeParse({ email, password })
  if (!parsed.success) return null
  const lockedUntil = lockouts.get(email) ?? 0
  if (Date.now() < lockedUntil) return null
  const user = demoUsers.find((entry) => entry.email === email && entry.password === password)
  if (!user) {
    const attempts = (failedAttempts.get(email) ?? 0) + 1
    failedAttempts.set(email, attempts)
    if (attempts >= 5) lockouts.set(email, Date.now() + 15 * 60_000)
    return null
  }
  failedAttempts.delete(email)
  lockouts.delete(email)
  const payload: AuthUser = { sub: user.email, name: user.name, role: user.role }
  return { token: issueToken(payload), user: payload }
}

export function issueToken(user: AuthUser) {
  const { iat: _iat, exp: _exp, jti: _jti, ...clean } = user as AuthUser & { iat?: number; exp?: number }
  return jwt.sign(clean, jwtSecret, { expiresIn: '8h', jwtid: randomUUID() })
}

export function issueStepUpToken(user: AuthUser) {
  const { iat: _iat, exp: _exp, jti: _jti, ...clean } = user as AuthUser & { iat?: number; exp?: number }
  return jwt.sign({ ...clean, purpose: 'step_up' }, jwtSecret, { expiresIn: '10m', jwtid: randomUUID() })
}

export function revokeToken(token: string) {
  try {
    const payload = jwt.verify(token, jwtSecret) as AuthUser
    if (payload.jti) revokedJtis.add(payload.jti)
  } catch {
    return
  }
}

export function isRevoked(payload: { jti?: string }) {
  return Boolean(payload.jti && revokedJtis.has(payload.jti))
}

export function requireStepUp(req: Request, _res: Response, next: NextFunction) {
  const token = req.header('x-step-up-token')
  if (!token) return next(new AppError(403, 'STEP_UP_REQUIRED', 'Step-up verification is required'))
  try {
    const payload = jwt.verify(token, jwtSecret) as AuthUser & { purpose?: string }
    if (payload.purpose !== 'step_up' || payload.sub !== req.auth?.sub) {
      return next(new AppError(403, 'STEP_UP_INVALID', 'Step-up verification is invalid'))
    }
    next()
  } catch {
    next(new AppError(403, 'STEP_UP_INVALID', 'Step-up verification is invalid or expired'))
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  const queryToken = typeof req.query.access_token === 'string' ? req.query.access_token : undefined
  const token = header?.startsWith('Bearer ') ? header.slice(7) : queryToken
  if (!token) return next(new AppError(401, 'AUTH_REQUIRED', 'Bearer authentication is required'))
  try {
    const payload = jwt.verify(token, jwtSecret) as AuthUser
    if (isRevoked(payload)) return next(new AppError(401, 'TOKEN_REVOKED', 'Access token has been revoked'))
    req.auth = payload
    next()
  } catch {
    next(new AppError(401, 'INVALID_TOKEN', 'Access token is invalid or expired'))
  }
}

export function authorize(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.auth || !roles.includes(req.auth.role)) return next(new AppError(403, 'FORBIDDEN', 'Role does not have permission for this action'))
    next()
  }
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthUser
    }
  }
}
