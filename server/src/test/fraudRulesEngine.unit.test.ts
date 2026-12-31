import { describe, expect, it } from 'vitest'
import { evaluateRule } from '../services/fraudRulesEngine.js'
import { FraudRuleEntity } from '../entities/FraudRuleEntity.js'
import { TransactionEntity } from '../entities/TransactionEntity.js'

function rule(type: string, threshold: number) {
  const value = new FraudRuleEntity()
  value.type = type
  value.threshold = threshold
  return value
}

function transaction(amount: number, riskScore: number) {
  const value = new TransactionEntity()
  value.amount = amount
  value.riskScore = riskScore
  return value
}

describe('fraud rule evaluation', () => {
  it('triggers amount rule at threshold', () => {
    expect(evaluateRule(rule('AMOUNT', 200000), transaction(200000, 10))).toBe(true)
  })

  it('does not trigger amount rule below threshold', () => {
    expect(evaluateRule(rule('AMOUNT', 200000), transaction(199999, 10))).toBe(false)
  })

  it('triggers risk score rule at threshold', () => {
    expect(evaluateRule(rule('RISK_SCORE', 70), transaction(100, 70))).toBe(true)
  })

  it('ignores unknown rule type', () => {
    expect(evaluateRule(rule('UNKNOWN', 70), transaction(100, 90))).toBe(false)
  })
})
