import { randomUUID } from 'node:crypto'
import { dataSource } from '../config/dataSource.js'
import { FraudRuleEntity } from '../entities/FraudRuleEntity.js'
import { FraudRuleExecutionEntity } from '../entities/FraudRuleExecutionEntity.js'
import { TransactionEntity } from '../entities/TransactionEntity.js'

export async function evaluateFraudRules(transactionId: string): Promise<{ score: number; triggered: string[] }> {
  const transaction = await dataSource.getRepository(TransactionEntity).findOneBy({ id: transactionId })
  if (!transaction) return { score: 0, triggered: [] }
  const rules = await dataSource.getRepository(FraudRuleEntity).find({ where: { enabled: true } })
  const executions = dataSource.getRepository(FraudRuleExecutionEntity)
  let score = 0
  const triggered: string[] = []
  for (const rule of rules) {
    const matched = evaluateRule(rule, transaction)
    if (matched) {
      score += rule.score
      triggered.push(rule.id)
    }

    await executions.save(executions.create({
      id: `FRE-${randomUUID().slice(0, 8).toUpperCase()}`,
      transactionId,
      ruleId: rule.id,
      ruleVersion: rule.version,
      result: matched ? 'TRIGGERED' : 'NOT_TRIGGERED',
      score: matched ? rule.score : 0,
      executedAt: new Date().toISOString(),
      evidence: { amount: transaction.amount, riskScore: transaction.riskScore, threshold: rule.threshold },
    }))
  }
  return { score: Math.min(100, score), triggered }
}

export function evaluateRule(rule: FraudRuleEntity, transaction: TransactionEntity): boolean {
  if (rule.type === 'AMOUNT') return transaction.amount >= rule.threshold
  if (rule.type === 'RISK_SCORE') return transaction.riskScore >= rule.threshold
  if (rule.type === 'VELOCITY') return transaction.riskScore >= rule.threshold
  return false
}
