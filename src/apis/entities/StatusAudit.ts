import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index,
} from 'typeorm';

@Entity('status_audits')
export class StatusAudit {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid', name: 'submission_id' })
  submissionId!: string;

  @Column({ type: 'text', name: 'old_status' })
  oldStatus!: string;

  @Column({ type: 'text', name: 'new_status' })
  newStatus!: string;

  @Column({ type: 'text', name: 'changed_by' })
  changedBy!: string;

  @CreateDateColumn({ name: 'changed_at', type: 'timestamptz', precision: 3 })
  changedAt!: Date;
}