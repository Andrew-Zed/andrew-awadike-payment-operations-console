import { dataSource } from '../config/dataSource.js'
import { TransactionEntity } from '../entities/TransactionEntity.js'
import { FraudCaseEntity } from '../entities/FraudCaseEntity.js'
import { ReconciliationEntity } from '../entities/ReconciliationEntity.js'
import { AuditEntity } from '../entities/AuditEntity.js'
import { SettlementEntity } from '../entities/SettlementEntity.js'
import { ProviderHealthEntity } from '../entities/ProviderHealthEntity.js'
import { OperationsAlertEntity } from '../entities/OperationsAlertEntity.js'
import { ReportEntity } from '../entities/ReportEntity.js'
import { CustomerEntity } from '../entities/CustomerEntity.js'
import { SettingsEntity } from '../entities/SettingsEntity.js'

export const operationsRepository = {
  async transactions(page: number, limit: number, status?: string) {
    const query = dataSource.getRepository(TransactionEntity).createQueryBuilder('transaction')
    if (status && status !== 'ALL') query.andWhere('transaction.status = :status', { status })
    const [items, total] = await query.orderBy('transaction.createdAt', 'DESC').skip((page - 1) * limit).take(limit).getManyAndCount()
    return { items, page, limit, total, totalPages: Math.ceil(total / limit) }
  },
  fraudCases() { return dataSource.getRepository(FraudCaseEntity).find({ order: { riskScore: 'DESC' } }) },
  async updateFraudCase(id: string, status: string) {
    const repo = dataSource.getRepository(FraudCaseEntity)
    const item = await repo.findOneBy({ id })
    if (!item) return null
    item.status = status
    await repo.save(item)
    return item
  },
  reconciliation() { return dataSource.getRepository(ReconciliationEntity).find() },
  async updateReconciliation(id: string, status: string) {
    const repo = dataSource.getRepository(ReconciliationEntity)
    const item = await repo.findOneBy({ id })
    if (!item) return null
    item.status = status
    await repo.save(item)
    return item
  },
  audit() { return dataSource.getRepository(AuditEntity).find({ order: { timestamp: 'DESC' } }) },
  async summary() {
    const transactionRepo = dataSource.getRepository(TransactionEntity)
    const volume = await transactionRepo.count()
    const successful = await transactionRepo.countBy({ status: 'SUCCESS' })
    const raw = await transactionRepo.createQueryBuilder('transaction').select('SUM(transaction.amount)', 'total').getRawOne<{ total: string }>()
    return {
      volume,
      successRate: volume ? Number(((successful / volume) * 100).toFixed(2)) : 0,
      totalAmount: Number(raw?.total ?? 0),
      openFraudCases: await dataSource.getRepository(FraudCaseEntity).countBy({ status: 'OPEN' }),
      reconciliationExceptions: await dataSource.getRepository(ReconciliationEntity).countBy({ status: 'MISMATCH' }),
      pendingSettlements: await dataSource.getRepository(SettlementEntity).countBy({ status: 'PENDING' }),
      volumeSeries: [
        { time: '00:00', volume: 920, success: 900 }, { time: '04:00', volume: 1240, success: 1200 },
        { time: '08:00', volume: 2380, success: 2310 }, { time: '12:00', volume: 3820, success: 3740 },
        { time: '16:00', volume: 4680, success: 4590 }, { time: '20:00', volume: 4210, success: 4130 },
        { time: '23:59', volume: 3690, success: 3620 },
      ],
    }
  },
  settlements() { return dataSource.getRepository(SettlementEntity).find({ order: { expectedDate: 'DESC' } }) },
  providers() { return dataSource.getRepository(ProviderHealthEntity).find() },
  alerts() { return dataSource.getRepository(OperationsAlertEntity).find({ order: { createdAt: 'DESC' } }) },
  async updateAlert(id: string, status: string) {
    const repo = dataSource.getRepository(OperationsAlertEntity)
    const item = await repo.findOneBy({ id })
    if (!item) return null
    item.status = status
    await repo.save(item)
    return item
  },
  reports() { return dataSource.getRepository(ReportEntity).find({ order: { generatedAt: 'DESC' } }) },
  customer(id: string) { return dataSource.getRepository(CustomerEntity).findOneBy({ id }) },
  settings() { return dataSource.getRepository(SettingsEntity).findOneBy({ key: 'workspace' }) },
  async updateSettings(value: Record<string, unknown>) {
    const repo = dataSource.getRepository(SettingsEntity)
    const item = await repo.findOneBy({ key: 'workspace' })
    const next = { ...(item?.value ?? {}), ...value }
    await repo.save({ key: 'workspace', value: next } as SettingsEntity)
    return next
  },
}
