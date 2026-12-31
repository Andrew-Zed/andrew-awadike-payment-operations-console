import { AppError } from '../errors/AppError.js'
import { operationsRepository } from '../repositories/operationsRepository.js'

export function reconciliation() {
  return operationsRepository.reconciliation()
}

export async function updateReconciliation(id: string, status: string) {
  const item = await operationsRepository.updateReconciliation(id, status)
  if (!item) throw new AppError(404, 'NOT_FOUND', 'Reconciliation item not found')
  return item
}
