import type { NextFunction, Request, Response } from 'express'
import { randomUUID } from 'node:crypto'

export function requestContext(req: Request, res: Response, next: NextFunction) {
  const requestId = req.header('x-request-id') ?? randomUUID()
  const correlationId = req.header('x-correlation-id') ?? requestId
  res.locals.requestId = requestId
  res.locals.correlationId = correlationId
  res.setHeader('x-request-id', requestId)
  res.setHeader('x-correlation-id', correlationId)
  next()
}
