import { dataSource } from '../config/dataSource.js'
import { SettlementEntity } from '../entities/SettlementEntity.js'
import { ProviderHealthEntity } from '../entities/ProviderHealthEntity.js'
import { OperationsAlertEntity } from '../entities/OperationsAlertEntity.js'
import { ReportEntity } from '../entities/ReportEntity.js'
import { CustomerEntity } from '../entities/CustomerEntity.js'
import { SettingsEntity } from '../entities/SettingsEntity.js'

export const settlements = () => dataSource.getRepository(SettlementEntity).find({ order: { expectedDate: 'DESC' } })
export const providers = () => dataSource.getRepository(ProviderHealthEntity).find()
export const alerts = () => dataSource.getRepository(OperationsAlertEntity).find({ order: { createdAt: 'DESC' } })
export async function updateAlert(id: string, status: string) {
  const repo = dataSource.getRepository(OperationsAlertEntity)
  const item = await repo.findOneBy({ id })
  if (!item) return null
  item.status = status
  await repo.save(item)
  return item
}
export const reports = () => dataSource.getRepository(ReportEntity).find({ order: { generatedAt: 'DESC' } })
export const customer = (id: string) => dataSource.getRepository(CustomerEntity).findOneBy({ id })
export const settings = () => dataSource.getRepository(SettingsEntity).findOneBy({ key: 'workspace' })
export async function updateSettings(value: Record<string, unknown>) {
  const repo = dataSource.getRepository(SettingsEntity)
  const item = await repo.findOneBy({ key: 'workspace' })
  const next = { ...(item?.value ?? {}), ...value }
  await repo.save({ key: 'workspace', value: next } as SettingsEntity)
  return next
}
