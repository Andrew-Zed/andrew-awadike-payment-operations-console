import { describe, expect, it } from 'vitest'
import { matchReconciliationItem } from '../services/reconciliationEngine.js'
import { ReconciliationEntity } from '../entities/ReconciliationEntity.js'
import { ReconciliationRuleEntity } from '../entities/ReconciliationRuleEntity.js'

function item(providerAmount: number, internalAmount: number) {
  const value = new ReconciliationEntity()
  value.providerAmount = providerAmount
  value.internalAmount = internalAmount
  return value
}

function rule(mode: 'EXACT' | 'FUZZY', tolerance = 0) {
  const value = new ReconciliationRuleEntity()
  value.matchMode = mode
  value.amountTolerance = tolerance
  return value
}

describe('reconciliation matching', () => {
  it('matches exact provider and internal amounts', () => {
    expect(matchReconciliationItem(item(12500, 12500), [rule('EXACT')])).toEqual({ status: 'MATCHED', difference: 0 })
  })

  it('matches fuzzy amounts within tolerance', () => {
    expect(matchReconciliationItem(item(12500, 12450), [rule('FUZZY', 100)])).toEqual({ status: 'MATCHED', difference: 0 })
  })

  it('returns missing internal reason code', () => {
    expect(matchReconciliationItem(item(12500, 0), [rule('EXACT')])).toEqual({
      status: 'MISSING_INTERNAL', difference: 12500, reasonCode: 'MISSING_INTERNAL',
    })
  })

  it('returns amount mismatch reason code', () => {
    expect(matchReconciliationItem(item(12500, 12000), [rule('EXACT')])).toEqual({
      status: 'MISMATCH', difference: 500, reasonCode: 'AMOUNT_MISMATCH',
    })
  })
})
