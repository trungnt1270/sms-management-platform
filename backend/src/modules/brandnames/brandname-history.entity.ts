import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('brandname_history')
export class BrandnameHistory {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'brandname_id', type: 'uuid' })
  brandnameId!: string;

  @Column({ name: 'from_status', length: 30, nullable: true })
  fromStatus!: string | null;

  @Column({ name: 'to_status', length: 30 })
  toStatus!: string;

  @Column({ type: 'text', nullable: true })
  reason!: string | null;

  @Column({ name: 'changed_by', type: 'uuid', nullable: true })
  changedBy!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
