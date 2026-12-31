import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('reports')
export class ReportEntity {
  @PrimaryColumn({ type: 'varchar' }) id!: string
  @Column({ type: 'varchar' }) name!: string
  @Column({ type: 'varchar' }) type!: string
  @Column({ type: 'varchar' }) period!: string
  @Column({ type: 'varchar' }) generatedAt!: string
  @Column({ type: 'varchar' }) status!: string
}
