import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('customers')
export class CustomerEntity {
  @PrimaryColumn({ type: 'varchar' }) id!: string
  @Column({ type: 'varchar' }) name!: string
  @Column({ type: 'varchar' }) email!: string
  @Column({ type: 'varchar' }) phone!: string
  @Column({ type: 'varchar' }) status!: string
  @Column('decimal', { precision: 14, scale: 2 }) lifetimeVolume!: number
  @Column('int') transactionCount!: number
  @Column('int') riskScore!: number
  @Column({ type: 'simple-json' }) tags!: string[]
}
