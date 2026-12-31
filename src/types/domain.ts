export type TransactionStatus = 'SUCCESS' | 'FAILED' | 'PENDING' | 'REVERSED'
export type Channel = 'CARD' | 'BANK_TRANSFER' | 'USSD' | 'WALLET'
export type FraudSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
export type FraudCaseStatus = 'OPEN' | 'INVESTIGATING' | 'ESCALATED' | 'CLEARED'
export type ReconciliationStatus = 'MATCHED' | 'MISMATCH' | 'MISSING_INTERNAL' | 'MISSING_PROVIDER'

export type Transaction = {
  id: string
  reference: string
  customer: string
  amount: number
  currency: 'NGN'
  channel: Channel
  provider: string
  status: TransactionStatus
  createdAt: string
  riskScore: number
}

export type FraudCase = {
  id: string
  transactionId: string
  customer: string
  amount: number
  currency: 'NGN'
  severity: FraudSeverity
  status: FraudCaseStatus
  riskScore: number
  reason: string
  signals: string[]
  createdAt: string
  assignee: string
}

export type ReconciliationItem = {
  id: string
  providerReference: string
  internalReference: string
  providerAmount: number
  internalAmount: number
  currency: 'NGN'
  provider: string
  status: ReconciliationStatus
  date: string
  difference: number
}

export type DashboardSummary = {
  volume: number
  successRate: number
  totalAmount: number
  openFraudCases: number
  reconciliationExceptions: number
  pendingSettlements: number
  volumeSeries: Array<{ time: string; volume: number; success: number }>
}
