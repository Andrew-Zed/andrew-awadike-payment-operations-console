import { dataSource } from './config/dataSource.js'
import type { DataSource } from 'typeorm'
import { TransactionEntity } from './entities/TransactionEntity.js'
import { FraudCaseEntity } from './entities/FraudCaseEntity.js'
import { ReconciliationEntity } from './entities/ReconciliationEntity.js'
import { AuditEntity } from './entities/AuditEntity.js'
import { SettlementEntity } from './entities/SettlementEntity.js'
import { ProviderHealthEntity } from './entities/ProviderHealthEntity.js'
import { OperationsAlertEntity } from './entities/OperationsAlertEntity.js'
import { ReportEntity } from './entities/ReportEntity.js'
import { CustomerEntity } from './entities/CustomerEntity.js'
import { SettingsEntity } from './entities/SettingsEntity.js'
import { ReconciliationRuleEntity } from './entities/ReconciliationRuleEntity.js'
import { FraudRuleEntity } from './entities/FraudRuleEntity.js'

const customers = ['Adebayo Johnson', 'Ngozi Eze', 'Tunde Bakare', 'Fatima Bello', 'Chidi Okafor']
const providers = ['Paystack', 'Flutterwave', 'Interswitch', 'Providus', 'Wema']
const channels = ['CARD', 'BANK_TRANSFER', 'USSD', 'WALLET']
const statuses = ['SUCCESS', 'SUCCESS', 'SUCCESS', 'FAILED', 'PENDING']

export async function seed(database: DataSource = dataSource) {
  const transactionRepo = database.getRepository(TransactionEntity)
  if (await transactionRepo.count()) return
  await transactionRepo.save(Array.from({ length: 36 }, (_, index) => {
    const transaction = new TransactionEntity()
    transaction.id = `TX-${String(48210 - index).padStart(6, '0')}`
    transaction.reference = `PAY-${String(829104 + index).padStart(6, '0')}`
    transaction.customer = customers[index % customers.length]!
    transaction.amount = [12500, 45000, 8750, 250000, 3200][index % 5]!
    transaction.currency = 'NGN'
    transaction.channel = channels[index % channels.length]!
    transaction.provider = providers[index % providers.length]!
    transaction.status = statuses[index % statuses.length]!
    transaction.createdAt = new Date(Date.now() - index * 11 * 60_000).toISOString()
    transaction.riskScore = [12, 28, 46, 74, 91][index % 5]!
    return transaction
  }))
  const fraudRepo = database.getRepository(FraudCaseEntity)
  const fraud = new FraudCaseEntity()
  fraud.id = 'FC-1042'; fraud.transactionId = 'TX-048210'; fraud.customer = 'Adebayo Johnson'
  fraud.amount = 250000; fraud.currency = 'NGN'; fraud.severity = 'CRITICAL'; fraud.status = 'OPEN'
  fraud.riskScore = 96; fraud.reason = 'Velocity anomaly across 4 devices'
  fraud.signals = ['New device', 'IP velocity', 'Unusual amount', 'Night transaction']
  fraud.createdAt = new Date().toISOString(); fraud.assignee = 'Olivia Hart'
  await fraudRepo.save(fraud)
  const reconRepo = database.getRepository(ReconciliationEntity)
  const recon = new ReconciliationEntity()
  recon.id = 'REC-9001'; recon.providerReference = 'PS_882901'; recon.internalReference = 'PAY-829104'
  recon.providerAmount = 12500; recon.internalAmount = 12500; recon.currency = 'NGN'
  recon.provider = 'Paystack'; recon.status = 'MATCHED'; recon.date = '2026-12-31'; recon.difference = 0
  await reconRepo.save(recon)
  const auditRepo = database.getRepository(AuditEntity)
  const audit = new AuditEntity()
  audit.id = 'AU-9011'; audit.actor = 'Andrew Awadike'; audit.action = 'Escalated fraud case'
  audit.resource = 'FC-1042'; audit.timestamp = new Date().toISOString(); audit.ipAddress = '102.89.44.12'
  audit.status = 'SUCCESS'; audit.correlationId = 'demo-correlation'
  await auditRepo.save(audit)
  const settlementRepo = database.getRepository(SettlementEntity)
  await settlementRepo.save([
    { id: 'ST-5101', batchReference: 'SET-20261231-01', provider: 'Paystack', amount: 42850000, currency: 'NGN', status: 'SETTLED', expectedDate: '2026-12-31', transactions: 1248 },
    { id: 'ST-5102', batchReference: 'SET-20261231-02', provider: 'Flutterwave', amount: 31740000, currency: 'NGN', status: 'PROCESSING', expectedDate: '2026-12-31', transactions: 982 },
    { id: 'ST-5103', batchReference: 'SET-20261231-03', provider: 'Interswitch', amount: 18925000, currency: 'NGN', status: 'PENDING', expectedDate: '2027-01-02', transactions: 713 },
  ] as SettlementEntity[])
  const providerRepo = database.getRepository(ProviderHealthEntity)
  await providerRepo.save([
    { name: 'Paystack', status: 'HEALTHY', uptime: 99.99, latency: 142, successRate: 99.8, lastCheck: 'Just now', webhookHealth: 'HEALTHY' },
    { name: 'Flutterwave', status: 'HEALTHY', uptime: 99.96, latency: 188, successRate: 99.5, lastCheck: '18 sec ago', webhookHealth: 'HEALTHY' },
    { name: 'Interswitch', status: 'DEGRADED', uptime: 98.72, latency: 684, successRate: 97.9, lastCheck: '42 sec ago', webhookHealth: 'DELAYED' },
    { name: 'Providus', status: 'OUTAGE', uptime: 94.31, latency: 0, successRate: 91.2, lastCheck: '1 min ago', webhookHealth: 'FAILED' },
  ] as ProviderHealthEntity[])
  const alertRepo = database.getRepository(OperationsAlertEntity)
  await alertRepo.save([
    { id: 'AL-2281', severity: 'CRITICAL', status: 'OPEN', title: 'Providus API outage', source: 'Provider health', createdAt: new Date().toISOString(), assignee: 'On-call', description: 'Authentication endpoint returning HTTP 503.' },
    { id: 'AL-2280', severity: 'HIGH', status: 'ACKNOWLEDGED', title: 'Reconciliation exception spike', source: 'Reconciliation engine', createdAt: new Date().toISOString(), assignee: 'Musa Bello', description: 'Missing provider records increased above baseline.' },
  ] as OperationsAlertEntity[])
  const reportRepo = database.getRepository(ReportEntity)
  await reportRepo.save([
    { id: 'RP-301', name: 'Daily transaction settlement', type: 'FINANCE', period: '31 Dec 2026', generatedAt: new Date().toISOString(), status: 'READY' },
    { id: 'RP-302', name: 'Fraud investigation summary', type: 'RISK', period: 'Dec 2026', generatedAt: new Date().toISOString(), status: 'READY' },
  ] as ReportEntity[])
  const customerRepo = database.getRepository(CustomerEntity)
  await customerRepo.save({ id: 'CUST-88421', name: 'Adebayo Johnson', email: 'adebayo.j@example.com', phone: '+234 803 *** 9012', status: 'VERIFIED', lifetimeVolume: 2845000, transactionCount: 142, riskScore: 18, tags: ['VIP', 'Verified', 'Low risk'] } as CustomerEntity)
  const settingsRepo = database.getRepository(SettingsEntity)
  await settingsRepo.save({ key: 'workspace', value: { operationalAlerts: true, mfaRequired: true, environment: 'PRODUCTION' } } as SettingsEntity)
  const reconRuleRepo = database.getRepository(ReconciliationRuleEntity)
  await reconRuleRepo.save([
    { id: 'RR-EXACT', provider: 'Paystack', name: 'Exact reference and amount', priority: 1, matchMode: 'EXACT', amountTolerance: 0, dateToleranceDays: 0, enabled: true } as ReconciliationRuleEntity,
    { id: 'RR-FUZZY', provider: 'Paystack', name: 'Amount tolerance', priority: 2, matchMode: 'FUZZY', amountTolerance: 100, dateToleranceDays: 1, enabled: true } as ReconciliationRuleEntity,
  ])
  const fraudRuleRepo = database.getRepository(FraudRuleEntity)
  await fraudRuleRepo.save([
    { id: 'FR-AMOUNT', name: 'High amount', type: 'AMOUNT', mode: 'ACTIVE', threshold: 200000, score: 35, version: '1.0', enabled: true, config: { currency: 'NGN' } } as FraudRuleEntity,
    { id: 'FR-RISK', name: 'Elevated risk score', type: 'RISK_SCORE', mode: 'ACTIVE', threshold: 70, score: 45, version: '1.0', enabled: true, config: {} } as FraudRuleEntity,
    { id: 'FR-VELOCITY', name: 'Velocity anomaly', type: 'VELOCITY', mode: 'SHADOW', threshold: 60, score: 20, version: '1.0', enabled: true, config: { windowMinutes: 10 } } as FraudRuleEntity,
  ])
}
