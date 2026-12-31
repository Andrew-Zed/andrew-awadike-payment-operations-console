import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { AppError } from '../errors/AppError.js'

export type Role = 'VIEWER' | 'FRAUD_ANALYST' | 'FINANCE_OPERATOR' | 'ADMIN'
export type AuthUser = { sub: string; name: string; role: Role }

const jwtSecret = process.env.JWT_SECRET ?? 'development-only-change-me'
const loginSchema = z.object({ email: z.email(), password: z.string().min(8) })
const demoUsers = [
  { email: 'admin@payops.local', password: 'PayOps123!', name: 'Andrew Awadike', role: 'ADMIN' as Role },
  { email: 'fraud@payops.local', password: 'PayOps123!', name: 'Musa Bello', role: 'FRAUD_ANALYST' as Role },
  { email: 'finance@payops.local', password: 'PayOps123!', name: 'Olivia Hart', role: 'FINANCE_OPERATOR' as Role },
]

export function login(email: string, password: string) {
  const parsed = loginSchema.safeParse({ email, password })
  if (!parsed.success) return null
  const user = demoUsers.find((entry) => entry.email === email && entry.password === password)
  if (!user) return null
  const payload: AuthUser = { sub: user.email, name: user.name, role: user.role }
  return { token: jwt.sign(payload, jwtSecret, { expiresIn: '8h' }), user: payload }
}

export function issueToken(user: AuthUser) {
  return jwt.sign(user, jwtSecret, { expiresIn: '8h' })
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) return next(new AppError(401, 'AUTH_REQUIRED', 'Bearer authentication is required'))
  try {
    req.auth = jwt.verify(header.slice(7), jwtSecret) as AuthUser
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
