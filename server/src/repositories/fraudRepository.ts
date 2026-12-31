import { dataSource } from '../config/dataSource.js'
import { FraudCaseEntity } from '../entities/FraudCaseEntity.js'

export function fraudCases() {
  return dataSource.getRepository(FraudCaseEntity).find({ order: { riskScore: 'DESC' } })
}

export async function updateFraudCase(id: string, status: string) {
  const repo = dataSource.getRepository(FraudCaseEntity)
  const item = await repo.findOneBy({ id })
  if (!item) return null
  item.status = status
  await repo.save(item)
  return item
}
