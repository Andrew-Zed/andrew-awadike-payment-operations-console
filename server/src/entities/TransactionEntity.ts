import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('transactions')
export class TransactionEntity {
  @PrimaryColumn({ type: 'varchar' }) id!: string
  @Column({ type: 'varchar', unique: true }) reference!: string
  @Column({ type: 'varchar' }) customer!: string
  @Column('decimal', { precision: 14, scale: 2 }) amount!: number
  @Column({ type: 'varchar', default: 'NGN' }) currency!: string
  @Column({ type: 'varchar' }) channel!: string
  @Column({ type: 'varchar' }) provider!: string
  @Column({ type: 'varchar' }) status!: string
  @Column({ type: 'varchar' }) createdAt!: string
  @Column('int') riskScore!: number
}
