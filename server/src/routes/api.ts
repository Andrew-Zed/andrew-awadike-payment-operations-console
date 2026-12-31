import { Router } from 'express'
import { z } from 'zod'
import { AppError } from '../errors/AppError.js'
import { authorize } from '../security/auth.js'
import { idempotency, requireIdempotency } from '../middleware/idempotency.js'
import { operationsService } from '../services/operationsService.js'

const asyncRoute = (handler: (req: any, res: any, next: any) => Promise<void>) => (req: any, res: any, next: any) => Promise.resolve(handler(req, res, next)).catch(next)
export const apiRouter = Router()

apiRouter.get('/transactions', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25))
  const status = typeof req.query.status === 'string' ? req.query.status : undefined
  res.json(await operationsService.transactions(page, limit, status))
}))
apiRouter.get('/fraud-cases', authorize('VIEWER', 'FRAUD_ANALYST', 'ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.fraudCases())))
apiRouter.patch('/fraud-cases/:id/status', authorize('FRAUD_ANALYST', 'ADMIN'), requireIdempotency, idempotency, asyncRoute(async (req, res) => {
  const parsed = z.object({ status: z.enum(['OPEN', 'INVESTIGATING', 'ESCALATED', 'CLEARED']) }).safeParse(req.body)
  if (!parsed.success) throw new AppError(400, 'INVALID_STATUS', 'Invalid fraud case status', parsed.error.flatten())
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
  if (!id) throw new AppError(400, 'INVALID_ID', 'Fraud case id is required')
  res.json(await operationsService.updateFraudCase(id, parsed.data.status))
}))
apiRouter.get('/reconciliation', authorize('VIEWER', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.reconciliation())))
apiRouter.patch('/reconciliation/:id/status', authorize('FINANCE_OPERATOR', 'ADMIN'), requireIdempotency, idempotency, asyncRoute(async (req, res) => {
  const parsed = z.object({ status: z.enum(['MATCHED', 'MISMATCH', 'MISSING_INTERNAL', 'MISSING_PROVIDER']) }).safeParse(req.body)
  if (!parsed.success) throw new AppError(400, 'INVALID_STATUS', 'Invalid reconciliation status', parsed.error.flatten())
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
  if (!id) throw new AppError(400, 'INVALID_ID', 'Reconciliation id is required')
  res.json(await operationsService.updateReconciliation(id, parsed.data.status))
}))
apiRouter.get('/audit', authorize('ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.audit())))
apiRouter.get('/summary', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.summary())))
apiRouter.get('/settlements', authorize('VIEWER', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.settlements())))
apiRouter.get('/providers', authorize('VIEWER', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.providers())))
apiRouter.get('/alerts', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.alerts())))
apiRouter.patch('/alerts/:id/status', authorize('FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), requireIdempotency, idempotency, asyncRoute(async (req, res) => {
  const parsed = z.object({ status: z.enum(['OPEN', 'ACKNOWLEDGED', 'RESOLVED']) }).safeParse(req.body)
  if (!parsed.success) throw new AppError(400, 'INVALID_STATUS', 'Invalid alert status', parsed.error.flatten())
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
  if (!id) throw new AppError(400, 'INVALID_ID', 'Alert id is required')
  res.json(await operationsService.updateAlert(id, parsed.data.status))
}))
apiRouter.get('/reports', authorize('VIEWER', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.reports())))
apiRouter.get('/customers/:id', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (req, res) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
  if (!id) throw new AppError(400, 'INVALID_ID', 'Customer id is required')
  res.json(await operationsService.customer(id))
}))
apiRouter.get('/settings/workspace', authorize('ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.settings())))
apiRouter.patch('/settings/workspace', authorize('ADMIN'), requireIdempotency, idempotency, asyncRoute(async (req, res) => {
  const parsed = z.record(z.string(), z.unknown()).safeParse(req.body)
  if (!parsed.success) throw new AppError(400, 'INVALID_SETTINGS', 'Invalid settings payload', parsed.error.flatten())
  res.json(await operationsService.updateSettings(parsed.data))
}))
