import type {
  DashboardSummary,
  FraudCase,
  FraudCaseStatus,
  ReconciliationItem,
  ReconciliationStatus,
  Transaction,
} from '../types/domain'

const wait = (ms = 420) => new Promise((resolve) => setTimeout(resolve, ms))

const customers = ['Adebayo Johnson', 'Ngozi Eze', 'Tunde Bakare', 'Fatima Bello', 'Chidi Okafor', 'Ada Nwosu', 'Yusuf Abdullahi', 'Grace Daniels']
const providers = ['Paystack', 'Flutterwave', 'Interswitch', 'Providus', 'Wema']
const channels = ['CARD', 'BANK_TRANSFER', 'USSD', 'WALLET'] as const
const statuses = ['SUCCESS', 'SUCCESS', 'SUCCESS', 'SUCCESS', 'FAILED', 'PENDING', 'REVERSED'] as const

const transactions: Transaction[] = Array.from({ length: 36 }, (_, index) => {
  const status = statuses[index % statuses.length]
  return {
    id: `TX-${String(48210 - index).padStart(6, '0')}`,
    reference: `PAY-${String(829104 + index).padStart(8, '0')}`,
    customer: customers[index % customers.length],
    amount: [12500, 45000, 8750, 250000, 3200, 98000, 56000][index % 7],
    currency: 'NGN',
    channel: channels[index % channels.length],
    provider: providers[index % providers.length],
    status,
    createdAt: new Date(Date.now() - index * 11 * 60_000).toISOString(),
    riskScore: [12, 28, 46, 74, 91, 63, 22][index % 7],
  }
})

const fraudCases: FraudCase[] = [
  { id: 'FC-1042', transactionId: 'TX-048210', customer: 'Adebayo Johnson', amount: 250000, currency: 'NGN', severity: 'CRITICAL', status: 'OPEN', riskScore: 96, reason: 'Velocity anomaly across 4 devices', signals: ['New device', 'IP velocity', 'Unusual amount', 'Night transaction'], createdAt: new Date(Date.now() - 12 * 60_000).toISOString(), assignee: 'Olivia Hart' },
  { id: 'FC-1041', transactionId: 'TX-048209', customer: 'Ngozi Eze', amount: 98000, currency: 'NGN', severity: 'HIGH', status: 'INVESTIGATING', riskScore: 88, reason: 'Impossible travel pattern', signals: ['Geo mismatch', 'Rapid location change', 'New beneficiary'], createdAt: new Date(Date.now() - 38 * 60_000).toISOString(), assignee: 'Musa Bello' },
  { id: 'FC-1039', transactionId: 'TX-048207', customer: 'Fatima Bello', amount: 45000, currency: 'NGN', severity: 'HIGH', status: 'ESCALATED', riskScore: 84, reason: 'Multiple failed authorization attempts', signals: ['Card testing', 'Repeated declines', 'Proxy IP'], createdAt: new Date(Date.now() - 74 * 60_000).toISOString(), assignee: 'Olivia Hart' },
  { id: 'FC-1037', transactionId: 'TX-048205', customer: 'Chidi Okafor', amount: 8750, currency: 'NGN', severity: 'MEDIUM', status: 'OPEN', riskScore: 71, reason: 'Beneficiary account recently changed', signals: ['Beneficiary change', 'First-time payee'], createdAt: new Date(Date.now() - 96 * 60_000).toISOString(), assignee: 'Unassigned' },
  { id: 'FC-1035', transactionId: 'TX-048203', customer: 'Ada Nwosu', amount: 56000, currency: 'NGN', severity: 'MEDIUM', status: 'INVESTIGATING', riskScore: 68, reason: 'Device fingerprint mismatch', signals: ['Device mismatch', 'Browser anomaly'], createdAt: new Date(Date.now() - 128 * 60_000).toISOString(), assignee: 'Musa Bello' },
  { id: 'FC-1032', transactionId: 'TX-048200', customer: 'Yusuf Abdullahi', amount: 3200, currency: 'NGN', severity: 'LOW', status: 'CLEARED', riskScore: 42, reason: 'First transaction from a new city', signals: ['Geo change', 'New city'], createdAt: new Date(Date.now() - 183 * 60_000).toISOString(), assignee: 'Olivia Hart' },
]

const reconciliationItems: ReconciliationItem[] = [
  { id: 'REC-9001', providerReference: 'PS_882901', internalReference: 'PAY-829104', providerAmount: 12500, internalAmount: 12500, currency: 'NGN', provider: 'Paystack', status: 'MATCHED', date: '2026-12-31', difference: 0 },
  { id: 'REC-9002', providerReference: 'FW_115802', internalReference: 'PAY-829105', providerAmount: 45000, internalAmount: 44950, currency: 'NGN', provider: 'Flutterwave', status: 'MISMATCH', date: '2026-12-31', difference: 50 },
  { id: 'REC-9003', providerReference: 'IS_339112', internalReference: 'PAY-829106', providerAmount: 8750, internalAmount: 8750, currency: 'NGN', provider: 'Interswitch', status: 'MATCHED', date: '2026-12-31', difference: 0 },
  { id: 'REC-9004', providerReference: 'PR_774210', internalReference: 'PAY-829107', providerAmount: 250000, internalAmount: 0, currency: 'NGN', provider: 'Providus', status: 'MISSING_INTERNAL', date: '2026-12-31', difference: 250000 },
  { id: 'REC-9005', providerReference: 'WM_441093', internalReference: 'PAY-829108', providerAmount: 0, internalAmount: 3200, currency: 'NGN', provider: 'Wema', status: 'MISSING_PROVIDER', date: '2026-12-31', difference: -3200 },
  { id: 'REC-9006', providerReference: 'PS_882907', internalReference: 'PAY-829109', providerAmount: 98000, internalAmount: 98000, currency: 'NGN', provider: 'Paystack', status: 'MATCHED', date: '2026-12-31', difference: 0 },
  { id: 'REC-9007', providerReference: 'FW_115808', internalReference: 'PAY-829110', providerAmount: 56000, internalAmount: 55900, currency: 'NGN', provider: 'Flutterwave', status: 'MISMATCH', date: '2026-12-31', difference: 100 },
  { id: 'REC-9008', providerReference: 'IS_339118', internalReference: 'PAY-829111', providerAmount: 12500, internalAmount: 0, currency: 'NGN', provider: 'Interswitch', status: 'MISSING_INTERNAL', date: '2026-12-31', difference: 12500 },
]

const summary: DashboardSummary = {
  volume: 28472,
  successRate: 98.42,
  totalAmount: 128420000,
  openFraudCases: 12,
  reconciliationExceptions: 47,
  pendingSettlements: 18,
  volumeSeries: [
    { time: '00:00', volume: 920, success: 900 },
    { time: '04:00', volume: 1240, success: 1200 },
    { time: '08:00', volume: 2380, success: 2310 },
    { time: '12:00', volume: 3820, success: 3740 },
    { time: '16:00', volume: 4680, success: 4590 },
    { time: '20:00', volume: 4210, success: 4130 },
    { time: '23:59', volume: 3690, success: 3620 },
  ],
}

export const mockApi = {
  async getSummary() {
    await wait()
    return summary
  },
  async getTransactions() {
    await wait()
    return [...transactions]
  },
  async getFraudCases() {
    await wait()
    return [...fraudCases]
  },
  async getReconciliationItems() {
    await wait()
    return [...reconciliationItems]
  },
  async updateFraudCase(id: string, status: FraudCaseStatus) {
    await wait(280)
    const item = fraudCases.find((entry) => entry.id === id)
    if (item) item.status = status
    return item
  },
  async resolveReconciliation(id: string, status: ReconciliationStatus) {
    await wait(280)
    const item = reconciliationItems.find((entry) => entry.id === id)
    if (item) item.status = status
    return item
  },
}
