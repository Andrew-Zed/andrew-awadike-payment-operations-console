import { Router } from 'express'
import { z } from 'zod'
import { AppError } from '../errors/AppError.js'
import { authorize, requireStepUp } from '../security/auth.js'
import { idempotency, requireIdempotency } from '../middleware/idempotency.js'
import { operationsService } from '../services/operationsService.js'
import { runReconciliation } from '../services/reconciliationEngine.js'
import { evaluateFraudRules } from '../services/fraudRulesEngine.js'
import { appendAudit } from '../services/auditService.js'
import { operationsEventBus, publishOperationEvent } from '../events/eventBus.js'
import { dataSource } from '../config/dataSource.js'
import { AuditEventEntity } from '../entities/AuditEventEntity.js'
import { TransactionEntity } from '../entities/TransactionEntity.js'
import { randomUUID } from 'node:crypto'
import { metrics } from '../observability/metrics.js'

const asyncRoute = (handler: (req: any, res: any, next: any) => Promise<void>) => (req: any, res: any, next: any) => Promise.resolve(handler(req, res, next)).catch(next)
export const apiRouter = Router()
const exportJobs = new Map<string, { id: string; type: string; status: 'QUEUED' | 'PROCESSING' | 'READY'; downloadUrl?: string }>()
const reportSchedules = new Map<string, { id: string; type: string; cron: string; enabled: boolean }>()

apiRouter.get('/transactions', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25))
  const status = typeof req.query.status === 'string' ? req.query.status : undefined
  res.json(await operationsService.transactions(page, limit, status))
}))
apiRouter.get('/fraud-cases', authorize('VIEWER', 'FRAUD_ANALYST', 'ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.fraudCases())))
apiRouter.patch('/fraud-cases/:id/status', authorize('FRAUD_ANALYST', 'ADMIN'), requireStepUp, requireIdempotency, idempotency, asyncRoute(async (req, res) => {
  metrics.privilegedActions += 1
  const parsed = z.object({ status: z.enum(['OPEN', 'INVESTIGATING', 'ESCALATED', 'CLEARED']) }).safeParse(req.body)
  if (!parsed.success) throw new AppError(400, 'INVALID_STATUS', 'Invalid fraud case status', parsed.error.flatten())
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
  if (!id) throw new AppError(400, 'INVALID_ID', 'Fraud case id is required')
  const item = await operationsService.updateFraudCase(id, parsed.data.status)
  await appendAudit({
    actor: req.auth?.sub ?? 'system', role: req.auth?.role ?? 'VIEWER', action: 'FRAUD_CASE_STATUS_CHANGED',
    resource: id, beforeValue: { status: 'UNKNOWN' }, afterValue: item,
    reason: req.body.reason ?? '', requestId: res.locals.requestId, correlationId: res.locals.correlationId,
  })
  publishOperationEvent('fraud.case.updated', item)
  res.json(item)
}))
apiRouter.get('/reconciliation', authorize('VIEWER', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.reconciliation())))
apiRouter.patch('/reconciliation/:id/status', authorize('FINANCE_OPERATOR', 'ADMIN'), requireStepUp, requireIdempotency, idempotency, asyncRoute(async (req, res) => {
  metrics.privilegedActions += 1
  const parsed = z.object({ status: z.enum(['MATCHED', 'MISMATCH', 'MISSING_INTERNAL', 'MISSING_PROVIDER']) }).safeParse(req.body)
  if (!parsed.success) throw new AppError(400, 'INVALID_STATUS', 'Invalid reconciliation status', parsed.error.flatten())
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
  if (!id) throw new AppError(400, 'INVALID_ID', 'Reconciliation id is required')
  const item = await operationsService.updateReconciliation(id, parsed.data.status)
  await appendAudit({
    actor: req.auth?.sub ?? 'system', role: req.auth?.role ?? 'VIEWER', action: 'RECONCILIATION_STATUS_CHANGED',
    resource: id, beforeValue: { status: 'UNKNOWN' }, afterValue: item,
    reason: req.body.reason ?? '', requestId: res.locals.requestId, correlationId: res.locals.correlationId,
  })
  publishOperationEvent('reconciliation.updated', item)
  res.json(item)
}))
apiRouter.get('/audit', authorize('ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.audit())))
apiRouter.get('/audit-events', authorize('ADMIN'), asyncRoute(async (_req, res) => res.json(await dataSource.getRepository(AuditEventEntity).find({ order: { timestamp: 'DESC' } }))))
apiRouter.get('/summary', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.summary())))
apiRouter.post('/reconciliation/runs', authorize('FINANCE_OPERATOR', 'ADMIN'), requireStepUp, requireIdempotency, idempotency, asyncRoute(async (req, res) => {
  metrics.reconciliationRuns += 1
  const parsed = z.object({ provider: z.string().min(1) }).safeParse(req.body)
  if (!parsed.success) throw new AppError(400, 'INVALID_PROVIDER', 'Provider is required')
  const result = await runReconciliation(parsed.data.provider, res.locals.correlationId)
  publishOperationEvent('reconciliation.run.completed', result)
  res.json(result)
}))
apiRouter.post('/fraud/rules/evaluate', authorize('FRAUD_ANALYST', 'ADMIN'), requireStepUp, requireIdempotency, idempotency, asyncRoute(async (req, res) => {
  metrics.fraudEvaluations += 1
  const parsed = z.object({ transactionId: z.string().min(1) }).safeParse(req.body)
  if (!parsed.success) throw new AppError(400, 'INVALID_TRANSACTION', 'Transaction id is required')
  const result = await evaluateFraudRules(parsed.data.transactionId)
  publishOperationEvent('fraud.rules.evaluated', result)
  res.json(result)
}))
apiRouter.get('/events', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (_req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()
  const send = (event: unknown) => res.write(`data: ${JSON.stringify(event)}\n\n`)
  const listener = (event: unknown) => send(event)
  operationsEventBus.on('operation', listener)
  const heartbeat = setInterval(() => res.write(': heartbeat\n\n'), 15_000)
  res.on('close', () => {
    clearInterval(heartbeat)
    operationsEventBus.off('operation', listener)
  })
}))
apiRouter.get('/settlements', authorize('VIEWER', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.settlements())))
apiRouter.get('/providers', authorize('VIEWER', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.providers())))
apiRouter.get('/alerts', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.alerts())))
apiRouter.patch('/alerts/:id/status', authorize('FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), requireStepUp, requireIdempotency, idempotency, asyncRoute(async (req, res) => {
  const parsed = z.object({ status: z.enum(['OPEN', 'ACKNOWLEDGED', 'RESOLVED']) }).safeParse(req.body)
  if (!parsed.success) throw new AppError(400, 'INVALID_STATUS', 'Invalid alert status', parsed.error.flatten())
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
  if (!id) throw new AppError(400, 'INVALID_ID', 'Alert id is required')
  res.json(await operationsService.updateAlert(id, parsed.data.status))
}))
apiRouter.get('/reports', authorize('VIEWER', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.reports())))
apiRouter.post('/reports/schedule', authorize('FINANCE_OPERATOR', 'ADMIN'), requireStepUp, requireIdempotency, idempotency, asyncRoute(async (req, res) => {
  const parsed = z.object({ type: z.enum(['FINANCE', 'RISK', 'OPERATIONS', 'COMPLIANCE']), cron: z.string().min(3) }).safeParse(req.body)
  if (!parsed.success) throw new AppError(400, 'INVALID_SCHEDULE', 'Report schedule is invalid')
  const id = `RS-${randomUUID().slice(0, 8).toUpperCase()}`
  const schedule = { id, type: parsed.data.type, cron: parsed.data.cron, enabled: true }
  reportSchedules.set(id, schedule)
  publishOperationEvent('report.schedule.created', schedule)
  res.status(201).json(schedule)
}))
apiRouter.get('/reports/schedules', authorize('FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (_req, res) => res.json([...reportSchedules.values()])))
apiRouter.get('/customers/:id', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (req, res) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
  if (!id) throw new AppError(400, 'INVALID_ID', 'Customer id is required')
  const customer = await operationsService.customer(id)
  const recentTransactions = await dataSource.getRepository(TransactionEntity).find({
    where: { customer: customer.name }, order: { createdAt: 'DESC' }, take: 10,
  })
  res.json({ ...customer, recentTransactions })
}))
apiRouter.get('/settings/workspace', authorize('ADMIN'), asyncRoute(async (_req, res) => res.json(await operationsService.settings())))
apiRouter.patch('/settings/workspace', authorize('ADMIN'), requireStepUp, requireIdempotency, idempotency, asyncRoute(async (req, res) => {
  const parsed = z.record(z.string(), z.unknown()).safeParse(req.body)
  if (!parsed.success) throw new AppError(400, 'INVALID_SETTINGS', 'Invalid settings payload', parsed.error.flatten())
  res.json(await operationsService.updateSettings(parsed.data))
}))
apiRouter.post('/exports', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), requireIdempotency, idempotency, asyncRoute(async (req, res) => {
  const parsed = z.object({ type: z.enum(['transactions', 'fraud', 'reconciliation', 'audit']) }).safeParse(req.body)
  if (!parsed.success) throw new AppError(400, 'INVALID_EXPORT', 'Export type is invalid')
  const id = `EXP-${randomUUID().slice(0, 8).toUpperCase()}`
  const job = { id, type: parsed.data.type, status: 'QUEUED' as const }
  exportJobs.set(id, job)
  setTimeout(() => {
    const current = exportJobs.get(id)
    if (current) exportJobs.set(id, { ...current, status: 'PROCESSING' })
  }, 250)
  setTimeout(() => {
    const current = exportJobs.get(id)
    if (current) exportJobs.set(id, { ...current, status: 'READY', downloadUrl: `/api/v1/exports/${id}/download` })
  }, 900)
  res.status(202).json(job)
}))
apiRouter.get('/exports/:id', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (req, res) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
  const job = id ? exportJobs.get(id) : undefined
  if (!job) throw new AppError(404, 'EXPORT_NOT_FOUND', 'Export job not found')
  res.json(job)
}))
apiRouter.get('/exports/:id/download', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), asyncRoute(async (req, res) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
  const job = id ? exportJobs.get(id) : undefined
  if (!job || job.status !== 'READY') throw new AppError(409, 'EXPORT_NOT_READY', 'Export is not ready')
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', `attachment; filename="${job.type}-${job.id}.csv"`)
  res.send('reference,customer,amount,status\nPAY-829104,Adebayo Johnson,12500,SUCCESS\n')
}))
