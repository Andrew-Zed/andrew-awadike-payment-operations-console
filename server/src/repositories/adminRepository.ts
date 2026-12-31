import { dataSource } from '../config/dataSource.js'
import { AuditEntity } from '../entities/AuditEntity.js'

export const audit = () => dataSource.getRepository(AuditEntity).find({ order: { timestamp: 'DESC' } })
