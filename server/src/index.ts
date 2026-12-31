import 'reflect-metadata'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import express from 'express'
import swaggerUi from 'swagger-ui-express'
import { z } from 'zod'
import { dataSource } from './config/dataSource.js'
import { AppError } from './errors/AppError.js'
import { errorHandler } from './middleware/errorHandler.js'
import { requestContext } from './middleware/requestContext.js'
import { apiRouter } from './routes/api.js'
import { seed } from './seed.js'
import { authenticate, login, issueStepUpToken, issueToken, revokeToken } from './security/auth.js'
import { discovery, buildAuthorizationUrl, authorizationCodeGrant } from 'openid-client'
import { randomUUID } from 'node:crypto'
import { metricsRouter } from './routes/metrics.js'
import { log } from './observability/logger.js'

const app = express()
app.use(requestContext)
app.use('/system', metricsRouter)
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://127.0.0.1:4173' }))
app.use(cookieParser())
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

app.post('/auth/mfa/verify', authenticate, (req, res, next) => {
  const parsed = z.object({ code: z.string().regex(/^\d{6}$/) }).safeParse(req.body)
  if (!parsed.success || parsed.data.code !== '123456') {
    return next(new AppError(401, 'MFA_INVALID', 'MFA code is invalid'))
  }
  if (!req.auth) return next(new AppError(401, 'AUTH_REQUIRED', 'Authentication is required'))
  res.json({ stepUpToken: issueStepUpToken(req.auth), expiresIn: 600 })
})

app.post('/auth/refresh', authenticate, (req, res, next) => {
  if (!req.auth) return next(new AppError(401, 'AUTH_REQUIRED', 'Authentication is required'))
  const header = req.headers.authorization
  if (header?.startsWith('Bearer ')) revokeToken(header.slice(7))
  res.json({ token: issueToken(req.auth), user: req.auth })
})

app.post('/auth/logout', authenticate, (req, res) => {
  const header = req.headers.authorization
  if (header?.startsWith('Bearer ')) revokeToken(header.slice(7))
  res.json({ loggedOut: true })
})

app.get('/auth/oidc/login', async (_req, res, next) => {
  try {
    const issuer = process.env.OIDC_ISSUER
    const clientId = process.env.OIDC_CLIENT_ID
    if (!issuer || !clientId) throw new AppError(501, 'OIDC_NOT_CONFIGURED', 'OIDC provider is not configured')
    const config = await discovery(new URL(issuer), clientId, process.env.OIDC_CLIENT_SECRET)
    const state = randomUUID()
    const nonce = randomUUID()
    const redirectUri = process.env.OIDC_REDIRECT_URI ?? 'http://127.0.0.1:4000/auth/oidc/callback'
    const url = buildAuthorizationUrl(config, { redirect_uri: redirectUri, scope: 'openid profile email', state, nonce })
    res.cookie('oidc_state', state, { httpOnly: true, sameSite: 'lax' })
    res.cookie('oidc_nonce', nonce, { httpOnly: true, sameSite: 'lax' })
    res.redirect(url.toString())
  } catch (error) {
    next(error)
  }
})

app.get('/auth/oidc/callback', async (req, res, next) => {
  try {
    const issuer = process.env.OIDC_ISSUER
    const clientId = process.env.OIDC_CLIENT_ID
    if (!issuer || !clientId) throw new AppError(501, 'OIDC_NOT_CONFIGURED', 'OIDC provider is not configured')
    const config = await discovery(new URL(issuer), clientId, process.env.OIDC_CLIENT_SECRET)
    const tokens = await authorizationCodeGrant(config, new URL(req.originalUrl, 'http://127.0.0.1:4000'), {
      expectedState: req.cookies?.oidc_state,
      expectedNonce: req.cookies?.oidc_nonce,
    })
    const claims = tokens.claims()
    const role = Array.isArray(claims?.groups) && claims.groups.includes('payops-admin') ? 'ADMIN' : 'VIEWER'
    const user = { sub: claims?.sub ?? 'oidc-user', name: String(claims?.name ?? claims?.email ?? 'OIDC Operator'), role: role as 'ADMIN' | 'VIEWER' }
    const token = issueToken(user)
    const client = process.env.CLIENT_ORIGIN ?? 'http://127.0.0.1:4173'
    res.redirect(`${client}/login?oidc_token=${encodeURIComponent(token)}&oidc_user=${encodeURIComponent(JSON.stringify(user))}`)
  } catch (error) {
    next(error)
  }
})

app.use('/api/v1', authenticate, apiRouter)
app.use((_req, _res, next) => next(new AppError(404, 'NOT_FOUND', 'Route not found')))
app.use(errorHandler)

const port = Number(process.env.PORT) || 4000
await dataSource.initialize()
await seed()
app.listen(port, () => log('info', 'PayOps API listening', { port }))
