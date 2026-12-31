import 'reflect-metadata'
import cors from 'cors'
import express from 'express'
import swaggerUi from 'swagger-ui-express'
import { z } from 'zod'
import { dataSource } from './config/dataSource.js'
import { AppError } from './errors/AppError.js'
import { errorHandler } from './middleware/errorHandler.js'
import { requestContext } from './middleware/requestContext.js'
import { apiRouter } from './routes/api.js'
import { seed } from './seed.js'
import { authenticate, login } from './security/auth.js'

const app = express()
app.use(requestContext)
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://127.0.0.1:4173' }))
app.use(express.json({ limit: '100kb' }))

const openApi = {
  openapi: '3.0.3',
  info: { title: 'PayOps Operations API', version: '1.0.0' },
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  security: [{ bearerAuth: [] }],
  paths: {
    '/auth/login': { post: { summary: 'Login with demo operator credentials', responses: { 200: { description: 'JWT token' } } } },
    '/api/v1/summary': { get: { summary: 'Operations summary', responses: { 200: { description: 'Summary' } } } },
    '/api/v1/transactions': { get: { summary: 'Paginated transaction operations', responses: { 200: { description: 'Transaction page' } } } },
    '/api/v1/fraud-cases': { get: { summary: 'Fraud case queue', responses: { 200: { description: 'Fraud cases' } } } },
    '/api/v1/reconciliation': { get: { summary: 'Reconciliation items', responses: { 200: { description: 'Reconciliation items' } } } },
  },
}
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApi))

app.post('/auth/login', (req, res, next) => {
  const parsed = z.object({ email: z.email(), password: z.string().min(8) }).safeParse(req.body)
  if (!parsed.success) return next(new AppError(400, 'INVALID_CREDENTIALS', 'Email and password are required'))
  const result = login(parsed.data.email, parsed.data.password)
  if (!result) return next(new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is invalid'))
  res.json(result)
})

app.use('/api/v1', authenticate, apiRouter)
app.use((_req, _res, next) => next(new AppError(404, 'NOT_FOUND', 'Route not found')))
app.use(errorHandler)

const port = Number(process.env.PORT) || 4000
await dataSource.initialize()
await seed()
app.listen(port, () => console.log(`PayOps API listening on http://127.0.0.1:${port}`))
