import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { TimestampedEntity } from '../../common/entities/base.entity';

@Entity('sms_templates')
@Index(['tenantId', 'name'], { unique: true })
export class SmsTemplate extends TimestampedEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId!: string;

  @Column({ length: 160 })
  name!: string;

  @Column({ type: 'text' })
  content!: string;

  @Column({ type: 'jsonb', default: [] })
  variables!: string[];

  @Column({ length: 30 })
  status!: 'pending' | 'approved' | 'rejected';
}
