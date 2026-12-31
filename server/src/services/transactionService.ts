import { operationsRepository } from '../repositories/operationsRepository.js'

export function transactions(page: number, limit: number, status?: string) {
  return operationsRepository.transactions(page, limit, status)
}
