import type { NextFunction, Request, Response } from 'express'
import { AppError } from '../errors/AppError.js'

export function errorHandler(error: unknown, req: Request, res: Response, _next: NextFunction) {
  if (!(error instanceof AppError)) console.error(error)
  const appError = error instanceof AppError ? error : new AppError(500, 'INTERNAL_ERROR', 'Unexpected server error')
  res.status(appError.status).json({
    error: {
      code: appError.code,
      message: appError.message,
      details: appError.details,
      requestId: res.locals.requestId,
      correlationId: res.locals.correlationId,
      path: req.path,
    },
  })
}
