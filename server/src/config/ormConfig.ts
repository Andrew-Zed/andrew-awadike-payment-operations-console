import { DataSource } from 'typeorm'
import { TransactionEntity } from '../entities/TransactionEntity.js'
import { FraudCaseEntity } from '../entities/FraudCaseEntity.js'
import { ReconciliationEntity } from '../entities/ReconciliationEntity.js'
import { AuditEntity } from '../entities/AuditEntity.js'
import { SettlementEntity } from '../entities/SettlementEntity.js'
import { ProviderHealthEntity } from '../entities/ProviderHealthEntity.js'
import { OperationsAlertEntity } from '../entities/OperationsAlertEntity.js'
import { ReportEntity } from '../entities/ReportEntity.js'
import { CustomerEntity } from '../entities/CustomerEntity.js'
import { SettingsEntity } from '../entities/SettingsEntity.js'

export const ormConfig = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL ?? 'postgresql://payops:payops@127.0.0.1:5432/payops',
  synchronize: false,
  logging: false,
  entities: [TransactionEntity, FraudCaseEntity, ReconciliationEntity, AuditEntity, SettlementEntity, ProviderHealthEntity, OperationsAlertEntity, ReportEntity, CustomerEntity, SettingsEntity],
  migrations: ['src/migrations/*.ts'],
})
