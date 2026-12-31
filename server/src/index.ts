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

app.use((_req, res) => res.status(404).json({ error: 'NOT_FOUND' }))

const port = Number(process.env.PORT) || 4000
await dataSource.initialize()
await seed()
app.listen(port, () => console.log(`PayOps API listening on http://127.0.0.1:${port}`))
