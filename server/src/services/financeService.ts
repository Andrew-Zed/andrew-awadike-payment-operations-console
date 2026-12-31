import { AppError } from '../errors/AppError.js'
import { operationsRepository } from '../repositories/operationsRepository.js'

export const settlements = () => operationsRepository.settlements()
export const providers = () => operationsRepository.providers()
export const alerts = () => operationsRepository.alerts()
export async function updateAlert(id: string, status: string) {
  const item = await operationsRepository.updateAlert(id, status)
  if (!item) throw new AppError(404, 'NOT_FOUND', 'Alert not found')
  return item
}
export const reports = () => operationsRepository.reports()
export async function customer(id: string) {
  const item = await operationsRepository.customer(id)
  if (!item) throw new AppError(404, 'NOT_FOUND', 'Customer not found')
  return item
}
export async function settings() {
  const item = await operationsRepository.settings()
  return item?.value ?? {}
}
export const updateSettings = (value: Record<string, unknown>) => operationsRepository.updateSettings(value)
