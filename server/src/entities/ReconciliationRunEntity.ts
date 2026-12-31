import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('reconciliation_runs')
export class ReconciliationRunEntity {
  @PrimaryColumn({ type: 'varchar' }) id!: string
  @Column({ type: 'varchar' }) provider!: string
  @Column({ type: 'varchar' }) status!: string
  @Column({ type: 'varchar' }) startedAt!: string
  @Column({ type: 'varchar', nullable: true }) completedAt?: string
  @Column('int') processed!: number
  @Column('int') matched!: number
  @Column('int') exceptions!: number
  @Column({ type: 'varchar' }) correlationId!: string
  @Column({ type: 'varchar', nullable: true }) error?: string
}
