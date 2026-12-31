import { Router } from 'express'
import { metricsSnapshot } from '../observability/metrics.js'

export const metricsRouter = Router()
metricsRouter.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }))
metricsRouter.get('/metrics', (_req, res) => res.json(metricsSnapshot()))
