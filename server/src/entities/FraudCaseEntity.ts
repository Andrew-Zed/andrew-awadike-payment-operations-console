import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('fraud_cases')
export class FraudCaseEntity {
  @PrimaryColumn({ type: 'varchar' }) id!: string
  @Column({ type: 'varchar' }) transactionId!: string
  @Column({ type: 'varchar' }) customer!: string
  @Column('decimal', { precision: 14, scale: 2 }) amount!: number
  @Column({ type: 'varchar', default: 'NGN' }) currency!: string
  @Column({ type: 'varchar' }) severity!: string
  @Column({ type: 'varchar' }) status!: string
  @Column('int') riskScore!: number
  @Column({ type: 'varchar' }) reason!: string
  @Column({ type: 'simple-json' }) signals!: string[]
  @Column({ type: 'varchar' }) createdAt!: string
  @Column({ type: 'varchar' }) assignee!: string
}
