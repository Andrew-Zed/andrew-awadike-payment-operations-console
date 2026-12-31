import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { dataSource } from '../config/dataSource.js'
import { seed } from '../seed.js'
import { TransactionEntity } from '../entities/TransactionEntity.js'

beforeAll(async () => {
  await dataSource.initialize()
  await seed(dataSource)
})

afterAll(async () => {
  await dataSource.destroy()
})

describe('database persistence', () => {
  it('seeds transaction records into the local data source', async () => {
    const count = await dataSource.getRepository(TransactionEntity).count()
    expect(count).toBe(36)
  })

  it('stores a transaction reference uniquely', async () => {
    const item = await dataSource.getRepository(TransactionEntity).findOneBy({ reference: 'PAY-829104' })
    expect(item?.id).toBe('TX-048210')
  })
})
