import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('reconciliation_items')
export class ReconciliationEntity {
  @PrimaryColumn({ type: 'varchar' }) id!: string
  @Column({ type: 'varchar' }) providerReference!: string
  @Column({ type: 'varchar' }) internalReference!: string
  @Column('decimal', { precision: 14, scale: 2 }) providerAmount!: number
  @Column('decimal', { precision: 14, scale: 2 }) internalAmount!: number
  @Column({ type: 'varchar', default: 'NGN' }) currency!: string
  @Column({ type: 'varchar' }) provider!: string
  @Column({ type: 'varchar' }) status!: string
  @Column({ type: 'varchar' }) date!: string
  @Column('decimal', { precision: 14, scale: 2 }) difference!: number
}
