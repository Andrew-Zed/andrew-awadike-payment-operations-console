import 'reflect-metadata'
import cors from 'cors'
import express from 'express'
import swaggerUi from 'swagger-ui-express'
import { z } from 'zod'
import { dataSource } from './config/dataSource.js'
import { TransactionEntity } from './entities/TransactionEntity.js'
import { FraudCaseEntity } from './entities/FraudCaseEntity.js'
import { ReconciliationEntity } from './entities/ReconciliationEntity.js'
import { AuditEntity } from './entities/AuditEntity.js'
import { SettlementEntity } from './entities/SettlementEntity.js'
import { ProviderHealthEntity } from './entities/ProviderHealthEntity.js'
import { OperationsAlertEntity } from './entities/OperationsAlertEntity.js'
import { ReportEntity } from './entities/ReportEntity.js'
import { CustomerEntity } from './entities/CustomerEntity.js'
import { SettingsEntity } from './entities/SettingsEntity.js'
import { seed } from './seed.js'
import { authenticate, authorize, login } from './security/auth.js'

const app = express()
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://127.0.0.1:4173' }))
app.use(express.json({ limit: '100kb' }))

const openApi = {
  openapi: '3.0.3',
  info: { title: 'PayOps Operations API', version: '1.0.0' },
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  security: [{ bearerAuth: [] }],
  paths: {
    '/auth/login': { post: { summary: 'Login with demo operator credentials', responses: { 200: { description: 'JWT token' } } } },
    '/api/v1/transactions': { get: { summary: 'Paginated transaction operations', responses: { 200: { description: 'Transaction page' } } } },
    '/api/v1/fraud-cases': { get: { summary: 'Fraud case queue', responses: { 200: { description: 'Fraud cases' } } } },
    '/api/v1/reconciliation': { get: { summary: 'Reconciliation items', responses: { 200: { description: 'Reconciliation items' } } } },
  },
}
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApi))

app.post('/auth/login', (req, res) => {
  const parsed = z.object({ email: z.email(), password: z.string().min(8) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_CREDENTIALS' })
  const result = login(parsed.data.email, parsed.data.password)
  if (!result) return res.status(401).json({ error: 'INVALID_CREDENTIALS' })
  res.json(result)
})

app.use('/api/v1', authenticate)

app.get('/api/v1/transactions', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25))
  const status = typeof req.query.status === 'string' ? req.query.status : undefined
  const query = dataSource.getRepository(TransactionEntity).createQueryBuilder('transaction')
  if (status && status !== 'ALL') query.andWhere('transaction.status = :status', { status })
  const [items, total] = await query.orderBy('transaction.createdAt', 'DESC').skip((page - 1) * limit).take(limit).getManyAndCount()
  res.json({ items, page, limit, total, totalPages: Math.ceil(total / limit) })
})

app.get('/api/v1/fraud-cases', authorize('VIEWER', 'FRAUD_ANALYST', 'ADMIN'), async (_req, res) => {
  res.json(await dataSource.getRepository(FraudCaseEntity).find({ order: { riskScore: 'DESC' } }))
})

app.patch('/api/v1/fraud-cases/:id/status', authorize('FRAUD_ANALYST', 'ADMIN'), async (req, res) => {
  const parsed = z.object({ status: z.enum(['OPEN', 'INVESTIGATING', 'ESCALATED', 'CLEARED']) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_STATUS' })
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
  if (!id) return res.status(400).json({ error: 'INVALID_ID' })
  const repo = dataSource.getRepository(FraudCaseEntity)
  const item = await repo.findOneBy({ id })
  if (!item) return res.status(404).json({ error: 'NOT_FOUND' })
  item.status = parsed.data.status
  await repo.save(item)
  res.json(item)
})

app.get('/api/v1/reconciliation', authorize('VIEWER', 'FINANCE_OPERATOR', 'ADMIN'), async (_req, res) => {
  res.json(await dataSource.getRepository(ReconciliationEntity).find())
})

app.patch('/api/v1/reconciliation/:id/status', authorize('FINANCE_OPERATOR', 'ADMIN'), async (req, res) => {
  const parsed = z.object({ status: z.enum(['MATCHED', 'MISMATCH', 'MISSING_INTERNAL', 'MISSING_PROVIDER']) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_STATUS' })
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
  if (!id) return res.status(400).json({ error: 'INVALID_ID' })
  const repo = dataSource.getRepository(ReconciliationEntity)
  const item = await repo.findOneBy({ id })
  if (!item) return res.status(404).json({ error: 'NOT_FOUND' })
  item.status = parsed.data.status
  await repo.save(item)
  res.json(item)
})

app.get('/api/v1/audit', authorize('ADMIN'), async (_req, res) => {
  res.json(await dataSource.getRepository(AuditEntity).find({ order: { timestamp: 'DESC' } }))
})

app.get('/api/v1/summary', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), async (_req, res) => {
  const transactionRepo = dataSource.getRepository(TransactionEntity)
  const volume = await transactionRepo.count()
  const successful = await transactionRepo.countBy({ status: 'SUCCESS' })
  const raw = await transactionRepo.createQueryBuilder('transaction').select('SUM(transaction.amount)', 'total').getRawOne<{ total: string }>()
  const openFraudCases = await dataSource.getRepository(FraudCaseEntity).countBy({ status: 'OPEN' })
  const reconciliationExceptions = await dataSource.getRepository(ReconciliationEntity).countBy({ status: 'MISMATCH' })
  const pendingSettlements = await dataSource.getRepository(SettlementEntity).countBy({ status: 'PENDING' })
  res.json({
    volume, successRate: volume ? Number(((successful / volume) * 100).toFixed(2)) : 0,
    totalAmount: Number(raw?.total ?? 0), openFraudCases, reconciliationExceptions, pendingSettlements,
    volumeSeries: [
      { time: '00:00', volume: 920, success: 900 }, { time: '04:00', volume: 1240, success: 1200 },
      { time: '08:00', volume: 2380, success: 2310 }, { time: '12:00', volume: 3820, success: 3740 },
      { time: '16:00', volume: 4680, success: 4590 }, { time: '20:00', volume: 4210, success: 4130 },
      { time: '23:59', volume: 3690, success: 3620 },
    ],
  })
})

app.get('/api/v1/settlements', authorize('VIEWER', 'FINANCE_OPERATOR', 'ADMIN'), async (_req, res) => {
  res.json(await dataSource.getRepository(SettlementEntity).find({ order: { expectedDate: 'DESC' } }))
})
app.get('/api/v1/providers', authorize('VIEWER', 'FINANCE_OPERATOR', 'ADMIN'), async (_req, res) => {
  res.json(await dataSource.getRepository(ProviderHealthEntity).find())
})
app.get('/api/v1/alerts', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), async (_req, res) => {
  res.json(await dataSource.getRepository(OperationsAlertEntity).find({ order: { createdAt: 'DESC' } }))
})
app.patch('/api/v1/alerts/:id/status', authorize('FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), async (req, res) => {
  const parsed = z.object({ status: z.enum(['OPEN', 'ACKNOWLEDGED', 'RESOLVED']) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_STATUS' })
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
  if (!id) return res.status(400).json({ error: 'INVALID_ID' })
  const repo = dataSource.getRepository(OperationsAlertEntity)
  const item = await repo.findOneBy({ id })
  if (!item) return res.status(404).json({ error: 'NOT_FOUND' })
  item.status = parsed.data.status
  await repo.save(item)
  res.json(item)
})
app.get('/api/v1/reports', authorize('VIEWER', 'FINANCE_OPERATOR', 'ADMIN'), async (_req, res) => {
  res.json(await dataSource.getRepository(ReportEntity).find({ order: { generatedAt: 'DESC' } }))
})
app.get('/api/v1/customers/:id', authorize('VIEWER', 'FRAUD_ANALYST', 'FINANCE_OPERATOR', 'ADMIN'), async (req, res) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
  if (!id) return res.status(400).json({ error: 'INVALID_ID' })
  const item = await dataSource.getRepository(CustomerEntity).findOneBy({ id })
  if (!item) return res.status(404).json({ error: 'NOT_FOUND' })
  res.json(item)
})
app.get('/api/v1/settings/workspace', authorize('ADMIN'), async (_req, res) => {
  const item = await dataSource.getRepository(SettingsEntity).findOneBy({ key: 'workspace' })
  res.json(item?.value ?? {})
})
app.patch('/api/v1/settings/workspace', authorize('ADMIN'), async (req, res) => {
  const parsed = z.record(z.string(), z.unknown()).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_SETTINGS' })
  const repo = dataSource.getRepository(SettingsEntity)
  const item = await repo.findOneBy({ key: 'workspace' })
  const value = { ...(item?.value ?? {}), ...parsed.data }
  await repo.save({ key: 'workspace', value } as SettingsEntity)
  res.json(value)
})

app.use((_req, res) => res.status(404).json({ error: 'NOT_FOUND' }))

const port = Number(process.env.PORT) || 4000
await dataSource.initialize()
await seed()
app.listen(port, () => console.log(`PayOps API listening on http://127.0.0.1:${port}`))
