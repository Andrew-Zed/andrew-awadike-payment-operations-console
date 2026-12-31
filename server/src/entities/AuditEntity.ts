import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('audit_entries')
export class AuditEntity {
  @PrimaryColumn({ type: 'varchar' }) id!: string
  @Column({ type: 'varchar' }) actor!: string
  @Column({ type: 'varchar' }) action!: string
  @Column({ type: 'varchar' }) resource!: string
  @Column({ type: 'varchar' }) timestamp!: string
  @Column({ type: 'varchar' }) ipAddress!: string
  @Column({ type: 'varchar' }) status!: string
  @Column({ type: 'varchar', nullable: true }) correlationId?: string
}
