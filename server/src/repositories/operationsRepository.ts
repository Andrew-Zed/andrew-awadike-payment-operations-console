import { dataSource } from '../config/dataSource.js'
import { TransactionEntity } from '../entities/TransactionEntity.js'
import { FraudCaseEntity } from '../entities/FraudCaseEntity.js'
import { ReconciliationEntity } from '../entities/ReconciliationEntity.js'
import { SettlementEntity } from '../entities/SettlementEntity.js'
import * as transactionRepository from './transactionRepository.js'
import * as fraudRepository from './fraudRepository.js'
import * as reconciliationRepository from './reconciliationRepository.js'
import * as financeRepository from './financeRepository.js'
import * as adminRepository from './adminRepository.js'

export const operationsRepository = {
  transactions: transactionRepository.transactions,
  fraudCases: fraudRepository.fraudCases,
  updateFraudCase: fraudRepository.updateFraudCase,
  reconciliation: reconciliationRepository.reconciliation,
  updateReconciliation: reconciliationRepository.updateReconciliation,
  audit: adminRepository.audit,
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
  settlements: financeRepository.settlements,
  providers: financeRepository.providers,
  alerts: financeRepository.alerts,
  updateAlert: financeRepository.updateAlert,
  reports: financeRepository.reports,
  customer: financeRepository.customer,
  settings: financeRepository.settings,
  updateSettings: financeRepository.updateSettings,
}
