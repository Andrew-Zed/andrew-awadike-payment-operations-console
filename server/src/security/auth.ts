import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { z } from 'zod'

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

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ error: 'AUTH_REQUIRED' })
  try {
    req.auth = jwt.verify(header.slice(7), jwtSecret) as AuthUser
    next()
  } catch {
    res.status(401).json({ error: 'INVALID_TOKEN' })
  }
}

export function authorize(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.auth || !roles.includes(req.auth.role)) return res.status(403).json({ error: 'FORBIDDEN' })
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
