import { dataSource } from '../config/dataSource.js'
import { TransactionEntity } from '../entities/TransactionEntity.js'

export async function transactions(page: number, limit: number, status?: string) {
  const query = dataSource.getRepository(TransactionEntity).createQueryBuilder('transaction')
  if (status && status !== 'ALL') query.andWhere('transaction.status = :status', { status })
  const [items, total] = await query.orderBy('transaction.createdAt', 'DESC').skip((page - 1) * limit).take(limit).getManyAndCount()
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) }
}
