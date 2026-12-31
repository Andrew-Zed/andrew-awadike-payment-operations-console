import type { NextFunction, Request, Response } from 'express'
import { randomUUID } from 'node:crypto'
import { startSpan, endSpan } from '../observability/tracing.js'
import { metrics } from '../observability/metrics.js'

export function requestContext(req: Request, res: Response, next: NextFunction) {
  const requestId = req.header('x-request-id') ?? randomUUID()
  const correlationId = req.header('x-correlation-id') ?? requestId
  res.locals.requestId = requestId
  res.locals.correlationId = correlationId
  res.setHeader('x-request-id', requestId)
  res.setHeader('x-correlation-id', correlationId)
  metrics.requests += 1
  const span = startSpan(`${req.method} ${req.path}`, {
    'http.method': req.method,
    'http.route': req.path,
    'http.request_id': requestId,
    'http.correlation_id': correlationId,
  })
  res.on('finish', () => {
    if (res.statusCode >= 400) metrics.errors += 1
    void endSpan(span, res.statusCode)
  })
  next()
}
