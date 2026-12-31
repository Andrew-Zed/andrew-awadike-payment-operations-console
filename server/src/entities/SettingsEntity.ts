import { Entity, PrimaryColumn, Column } from 'typeorm'

@Entity('settings')
export class SettingsEntity {
  @PrimaryColumn({ type: 'varchar' }) key!: string
  @Column({ type: 'simple-json' }) value!: Record<string, unknown>
}
