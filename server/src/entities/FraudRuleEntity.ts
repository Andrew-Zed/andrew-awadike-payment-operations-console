import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('fraud_rules')
export class FraudRuleEntity {
  @PrimaryColumn({ type: 'varchar' }) id!: string
  @Column({ type: 'varchar' }) name!: string
  @Column({ type: 'varchar' }) type!: string
  @Column({ type: 'varchar' }) mode!: string
  @Column('int') threshold!: number
  @Column('int') score!: number
  @Column({ type: 'varchar' }) version!: string
  @Column({ type: 'boolean', default: true }) enabled!: boolean
  @Column({ type: 'simple-json' }) config!: Record<string, unknown>
}
