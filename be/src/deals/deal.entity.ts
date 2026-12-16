import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('deals')
export class Deal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'household_id' })
  householdId: string;

  @Column({ name: 'student_id', nullable: true })
  studentId: string;

  @Column({ default: 'lead' })
  status: string;

  @Column({ default: 'web' })
  channel: string;

  @Column({ name: 'assigned_school', nullable: true })
  assignedSchool: string;

  @Column({ name: 'assigned_staff', nullable: true })
  assignedStaff: string;

  @Column({ nullable: true })
  notes: string;

  @Column({ name: 'last_contact_at', nullable: true })
  lastContactAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}