import { AppError } from '../errors/AppError.js'
import { operationsRepository } from '../repositories/operationsRepository.js'

export function fraudCases() {
  return operationsRepository.fraudCases()
}

export async function updateFraudCase(id: string, status: string) {
  const item = await operationsRepository.updateFraudCase(id, status)
  if (!item) throw new AppError(404, 'NOT_FOUND', 'Fraud case not found')
  return item
}
