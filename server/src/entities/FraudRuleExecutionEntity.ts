import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('fraud_rule_executions')
export class FraudRuleExecutionEntity {
  @PrimaryColumn({ type: 'varchar' }) id!: string
  @Column({ type: 'varchar' }) transactionId!: string
  @Column({ type: 'varchar' }) ruleId!: string
  @Column({ type: 'varchar' }) ruleVersion!: string
  @Column({ type: 'varchar' }) result!: string
  @Column('int') score!: number
  @Column({ type: 'varchar' }) executedAt!: string
  @Column({ type: 'simple-json' }) evidence!: Record<string, unknown>
}
