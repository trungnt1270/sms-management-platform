import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('campaign_recipients')
export class CampaignRecipient {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'campaign_id', type: 'uuid' })
  campaignId!: string;

  @Column({ name: 'customer_id', type: 'uuid', nullable: true })
  customerId!: string | null;

  @Column({ name: 'phone_number', length: 30 })
  phoneNumber!: string;

  @Column({ type: 'jsonb', default: {} })
  variables!: Record<string, string>;

  @Column({ name: 'sms_message_id', type: 'uuid', nullable: true })
  smsMessageId!: string | null;

  @Column({ length: 30, default: 'pending' })
  status!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
