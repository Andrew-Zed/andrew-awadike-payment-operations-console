import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('settlements')
export class SettlementEntity {
  @PrimaryColumn({ type: 'varchar' }) id!: string
  @Column({ type: 'varchar' }) batchReference!: string
  @Column({ type: 'varchar' }) provider!: string
  @Column('decimal', { precision: 14, scale: 2 }) amount!: number
  @Column({ type: 'varchar', default: 'NGN' }) currency!: string
  @Column({ type: 'varchar' }) status!: string
  @Column({ type: 'varchar' }) expectedDate!: string
  @Column('int') transactions!: number
}
