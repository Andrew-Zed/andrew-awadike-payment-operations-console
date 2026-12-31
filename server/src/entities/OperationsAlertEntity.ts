import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('operations_alerts')
export class OperationsAlertEntity {
  @PrimaryColumn({ type: 'varchar' }) id!: string
  @Column({ type: 'varchar' }) severity!: string
  @Column({ type: 'varchar' }) status!: string
  @Column({ type: 'varchar' }) title!: string
  @Column({ type: 'varchar' }) source!: string
  @Column({ type: 'varchar' }) createdAt!: string
  @Column({ type: 'varchar' }) assignee!: string
  @Column({ type: 'varchar' }) description!: string
}
