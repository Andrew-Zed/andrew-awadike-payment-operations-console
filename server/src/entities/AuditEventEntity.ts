import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('audit_events')
export class AuditEventEntity {
  @PrimaryColumn({ type: 'varchar' }) id!: string
  @Column({ type: 'varchar' }) actor!: string
  @Column({ type: 'varchar' }) role!: string
  @Column({ type: 'varchar' }) action!: string
  @Column({ type: 'varchar' }) resource!: string
  @Column({ type: 'varchar' }) beforeValue!: string
  @Column({ type: 'varchar' }) afterValue!: string
  @Column({ type: 'varchar' }) reason!: string
  @Column({ type: 'varchar' }) requestId!: string
  @Column({ type: 'varchar' }) correlationId!: string
  @Column({ type: 'varchar' }) timestamp!: string
  @Column({ type: 'varchar' }) hash!: string
  @Column({ type: 'varchar', nullable: true }) previousHash?: string
}
