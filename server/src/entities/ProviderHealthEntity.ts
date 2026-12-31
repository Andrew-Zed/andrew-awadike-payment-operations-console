import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('provider_health')
export class ProviderHealthEntity {
  @PrimaryColumn({ type: 'varchar' }) name!: string
  @Column({ type: 'varchar' }) status!: string
  @Column('decimal', { precision: 5, scale: 2 }) uptime!: number
  @Column('int') latency!: number
  @Column('decimal', { precision: 5, scale: 2 }) successRate!: number
  @Column({ type: 'varchar' }) lastCheck!: string
  @Column({ type: 'varchar' }) webhookHealth!: string
}
