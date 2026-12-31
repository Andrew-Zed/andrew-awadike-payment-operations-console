import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('reconciliation_rules')
export class ReconciliationRuleEntity {
  @PrimaryColumn({ type: 'varchar' }) id!: string
  @Column({ type: 'varchar' }) provider!: string
  @Column({ type: 'varchar' }) name!: string
  @Column('int') priority!: number
  @Column({ type: 'varchar' }) matchMode!: string
  @Column('decimal', { precision: 14, scale: 2 }) amountTolerance!: number
  @Column('int') dateToleranceDays!: number
  @Column({ type: 'boolean', default: true }) enabled!: boolean
}
