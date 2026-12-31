import { dataSource } from '../config/dataSource.js'
import { ReconciliationEntity } from '../entities/ReconciliationEntity.js'

export function reconciliation() {
  return dataSource.getRepository(ReconciliationEntity).find()
}

export async function updateReconciliation(id: string, status: string) {
  const repo = dataSource.getRepository(ReconciliationEntity)
  const item = await repo.findOneBy({ id })
  if (!item) return null
  item.status = status
  await repo.save(item)
  return item
}
