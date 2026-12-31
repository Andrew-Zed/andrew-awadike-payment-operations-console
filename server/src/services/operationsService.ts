import { AppError } from '../errors/AppError.js'
import { operationsRepository } from '../repositories/operationsRepository.js'

export const operationsService = {
  transactions(page: number, limit: number, status?: string) {
    return operationsRepository.transactions(page, limit, status)
  },
  fraudCases() { return operationsRepository.fraudCases() },
  async updateFraudCase(id: string, status: string) {
    const item = await operationsRepository.updateFraudCase(id, status)
    if (!item) throw new AppError(404, 'NOT_FOUND', 'Fraud case not found')
    return item
  },
  reconciliation() { return operationsRepository.reconciliation() },
  async updateReconciliation(id: string, status: string) {
    const item = await operationsRepository.updateReconciliation(id, status)
    if (!item) throw new AppError(404, 'NOT_FOUND', 'Reconciliation item not found')
    return item
  },
  audit() { return operationsRepository.audit() },
  summary() { return operationsRepository.summary() },
  settlements() { return operationsRepository.settlements() },
  providers() { return operationsRepository.providers() },
  alerts() { return operationsRepository.alerts() },
  async updateAlert(id: string, status: string) {
    const item = await operationsRepository.updateAlert(id, status)
    if (!item) throw new AppError(404, 'NOT_FOUND', 'Alert not found')
    return item
  },
  reports() { return operationsRepository.reports() },
  async customer(id: string) {
    const item = await operationsRepository.customer(id)
    if (!item) throw new AppError(404, 'NOT_FOUND', 'Customer not found')
    return item
  },
  async settings() {
    const item = await operationsRepository.settings()
    return item?.value ?? {}
  },
  updateSettings(value: Record<string, unknown>) {
    return operationsRepository.updateSettings(value)
  },
}
