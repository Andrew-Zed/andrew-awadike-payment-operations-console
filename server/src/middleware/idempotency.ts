import type { NextFunction, Request, Response } from 'express'
import { AppError } from '../errors/AppError.js'

const cache = new Map<string, { status: number; body: unknown }>()

export function idempotency(req: Request, res: Response, next: NextFunction) {
  const key = req.header('idempotency-key')
  if (!key) return next()
  const cacheKey = `${req.auth?.sub ?? 'anonymous'}:${req.method}:${req.path}:${key}`
  const cached = cache.get(cacheKey)
  if (cached) return res.status(cached.status).json(cached.body)
  const originalJson = res.json.bind(res)
  res.json = ((body: unknown) => {
    cache.set(cacheKey, { status: res.statusCode, body })
    return originalJson(body)
  }) as Response['json']
  next()
}

export function requireIdempotency(req: Request, _res: Response, next: NextFunction) {
  if (!req.header('idempotency-key')) return next(new AppError(400, 'IDEMPOTENCY_KEY_REQUIRED', 'Idempotency-Key header is required'))
  next()
}
