import { randomUUID } from 'node:crypto'
import { dataSource } from '../config/dataSource.js'
import { ReconciliationEntity } from '../entities/ReconciliationEntity.js'
import { ReconciliationRunEntity } from '../entities/ReconciliationRunEntity.js'
import { ReconciliationRuleEntity } from '../entities/ReconciliationRuleEntity.js'

export type ReconciliationRunResult = {
  runId: string
  processed: number
  matched: number
  exceptions: number
  reasonCodes: Record<string, number>
}

export async function runReconciliation(provider: string, correlationId: string): Promise<ReconciliationRunResult> {
  const runId = `RR-${randomUUID().slice(0, 8).toUpperCase()}`
  const runRepo = dataSource.getRepository(ReconciliationRunEntity)
  const ruleRepo = dataSource.getRepository(ReconciliationRuleEntity)
  const itemRepo = dataSource.getRepository(ReconciliationEntity)
  const rules = await ruleRepo.find({ where: { provider, enabled: true }, order: { priority: 'ASC' } })
  const items = await itemRepo.find({ where: { provider } })
  const run = runRepo.create({ id: runId, provider, status: 'RUNNING', startedAt: new Date().toISOString(), processed: 0, matched: 0, exceptions: 0, correlationId })
  await runRepo.save(run)
  let matched = 0
  const reasonCodes: Record<string, number> = {}
  for (const item of items) {
    const exact = rules.find((rule) => rule.matchMode === 'EXACT' && item.providerAmount === item.internalAmount)
    const fuzzy = rules.find((rule) => rule.matchMode === 'FUZZY' && Math.abs(item.providerAmount - item.internalAmount) <= Number(rule.amountTolerance))
    if (exact || fuzzy) {
      item.status = 'MATCHED'
      item.difference = 0
      matched += 1
    } else {
      item.status = item.internalAmount === 0 ? 'MISSING_INTERNAL' : item.providerAmount === 0 ? 'MISSING_PROVIDER' : 'MISMATCH'
      const code = item.status === 'MISSING_INTERNAL' ? 'MISSING_INTERNAL' : item.status === 'MISSING_PROVIDER' ? 'MISSING_PROVIDER' : 'AMOUNT_MISMATCH'
      reasonCodes[code] = (reasonCodes[code] ?? 0) + 1
    }
  }
  await itemRepo.save(items)
  run.status = 'COMPLETED'
  run.completedAt = new Date().toISOString()
  run.processed = items.length
  run.matched = matched
  run.exceptions = items.length - matched
  await runRepo.save(run)
  return { runId, processed: items.length, matched, exceptions: items.length - matched, reasonCodes }
}
