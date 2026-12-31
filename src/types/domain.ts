export type TransactionStatus = 'SUCCESS' | 'FAILED' | 'PENDING' | 'REVERSED'
export type Channel = 'CARD' | 'BANK_TRANSFER' | 'USSD' | 'WALLET'
export type FraudSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
export type FraudCaseStatus = 'OPEN' | 'INVESTIGATING' | 'ESCALATED' | 'CLEARED'
export type ReconciliationStatus = 'MATCHED' | 'MISMATCH' | 'MISSING_INTERNAL' | 'MISSING_PROVIDER'
export type SettlementStatus = 'PENDING' | 'PROCESSING' | 'SETTLED' | 'FAILED'
export type ProviderStatus = 'HEALTHY' | 'DEGRADED' | 'OUTAGE'
export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
export type AlertStatus = 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED'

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

export type Settlement = {
  id: string
  batchReference: string
  provider: string
  amount: number
  currency: 'NGN'
  status: SettlementStatus
  expectedDate: string
  transactions: number
}

export type ProviderHealth = {
  name: string
  status: ProviderStatus
  uptime: number
  latency: number
  successRate: number
  lastCheck: string
  webhookHealth: 'HEALTHY' | 'DELAYED' | 'FAILED'
}

export type OperationsAlert = {
  id: string
  severity: AlertSeverity
  status: AlertStatus
  title: string
  source: string
  createdAt: string
  assignee: string
  description: string
}

export type AuditEntry = {
  id: string
  actor: string
  action: string
  resource: string
  timestamp: string
  ipAddress: string
  status: 'SUCCESS' | 'DENIED'
}

export type Report = {
  id: string
  name: string
  type: 'FINANCE' | 'RISK' | 'OPERATIONS' | 'COMPLIANCE'
  period: string
  generatedAt: string
  status: 'READY' | 'GENERATING' | 'FAILED'
}
