import { dataSource } from './config/dataSource.js'
import { TransactionEntity } from './entities/TransactionEntity.js'
import { FraudCaseEntity } from './entities/FraudCaseEntity.js'
import { ReconciliationEntity } from './entities/ReconciliationEntity.js'
import { AuditEntity } from './entities/AuditEntity.js'

const customers = ['Adebayo Johnson', 'Ngozi Eze', 'Tunde Bakare', 'Fatima Bello', 'Chidi Okafor']
const providers = ['Paystack', 'Flutterwave', 'Interswitch', 'Providus', 'Wema']
const channels = ['CARD', 'BANK_TRANSFER', 'USSD', 'WALLET']
const statuses = ['SUCCESS', 'SUCCESS', 'SUCCESS', 'FAILED', 'PENDING']

export async function seed() {
  const transactionRepo = dataSource.getRepository(TransactionEntity)
  if (await transactionRepo.count()) return
  await transactionRepo.save(Array.from({ length: 36 }, (_, index) => {
    const transaction = new TransactionEntity()
    transaction.id = `TX-${String(48210 - index).padStart(6, '0')}`
    transaction.reference = `PAY-${String(829104 + index).padStart(8, '0')}`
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
  const fraudRepo = dataSource.getRepository(FraudCaseEntity)
  const fraud = new FraudCaseEntity()
  fraud.id = 'FC-1042'; fraud.transactionId = 'TX-048210'; fraud.customer = 'Adebayo Johnson'
  fraud.amount = 250000; fraud.currency = 'NGN'; fraud.severity = 'CRITICAL'; fraud.status = 'OPEN'
  fraud.riskScore = 96; fraud.reason = 'Velocity anomaly across 4 devices'
  fraud.signals = ['New device', 'IP velocity', 'Unusual amount', 'Night transaction']
  fraud.createdAt = new Date().toISOString(); fraud.assignee = 'Olivia Hart'
  await fraudRepo.save(fraud)
  const reconRepo = dataSource.getRepository(ReconciliationEntity)
  const recon = new ReconciliationEntity()
  recon.id = 'REC-9001'; recon.providerReference = 'PS_882901'; recon.internalReference = 'PAY-829104'
  recon.providerAmount = 12500; recon.internalAmount = 12500; recon.currency = 'NGN'
  recon.provider = 'Paystack'; recon.status = 'MATCHED'; recon.date = '2026-12-31'; recon.difference = 0
  await reconRepo.save(recon)
  const auditRepo = dataSource.getRepository(AuditEntity)
  const audit = new AuditEntity()
  audit.id = 'AU-9011'; audit.actor = 'Andrew Awadike'; audit.action = 'Escalated fraud case'
  audit.resource = 'FC-1042'; audit.timestamp = new Date().toISOString(); audit.ipAddress = '102.89.44.12'
  audit.status = 'SUCCESS'; audit.correlationId = 'demo-correlation'
  await auditRepo.save(audit)
}
