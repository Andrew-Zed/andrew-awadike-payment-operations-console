import { operationsRepository } from '../repositories/operationsRepository.js'
import * as transactionService from './transactionService.js'
import * as fraudService from './fraudService.js'
import * as reconciliationService from './reconciliationService.js'
import * as financeService from './financeService.js'
import * as adminService from './adminService.js'

export const operationsService = {
  transactions: transactionService.transactions,
  fraudCases: fraudService.fraudCases,
  updateFraudCase: fraudService.updateFraudCase,
  reconciliation: reconciliationService.reconciliation,
  updateReconciliation: reconciliationService.updateReconciliation,
  audit: adminService.audit,
  summary() { return operationsRepository.summary() },
  settlements: financeService.settlements,
  providers: financeService.providers,
  alerts: financeService.alerts,
  updateAlert: financeService.updateAlert,
  reports: financeService.reports,
  customer: financeService.customer,
  settings: financeService.settings,
  updateSettings: financeService.updateSettings,
}
