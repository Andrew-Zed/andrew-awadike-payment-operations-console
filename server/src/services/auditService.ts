import { createHash, randomUUID } from 'node:crypto'
import { dataSource } from '../config/dataSource.js'
import { AuditEventEntity } from '../entities/AuditEventEntity.js'

export type AuditInput = {
  actor: string
  role: string
  action: string
  resource: string
  beforeValue: unknown
  afterValue: unknown
  reason?: string
  requestId: string
  correlationId: string
}

export async function appendAudit(input: AuditInput) {
  const repo = dataSource.getRepository(AuditEventEntity)
  const previous = await repo.findOne({ where: {}, order: { timestamp: 'DESC' } })
  const timestamp = new Date().toISOString()
  const previousHash = previous?.hash
  const base = JSON.stringify({ ...input, timestamp, previousHash })
  const hash = createHash('sha256').update(base).digest('hex')
  const event = repo.create({
    id: `AE-${randomUUID().slice(0, 12).toUpperCase()}`,
    actor: input.actor,
    role: input.role,
    action: input.action,
    resource: input.resource,
    beforeValue: JSON.stringify(input.beforeValue),
    afterValue: JSON.stringify(input.afterValue),
    reason: input.reason ?? '',
    requestId: input.requestId,
    correlationId: input.correlationId,
    timestamp,
    hash,
    previousHash,
  })
  await repo.save(event)
  return event
}
