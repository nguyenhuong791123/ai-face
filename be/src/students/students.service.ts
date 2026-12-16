import { Injectable, ForbiddenException } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class StudentsService {
  constructor(private dataSource: DataSource) {}

  async findAll(userRole: string, userSchool: string) {
    let query = `
      SELECT s.*, h.brand as household_brand, h.school as household_school,
        p.name as parent_name, p.phone as parent_phone, p.email as parent_email
      FROM students s
      LEFT JOIN households h ON h.id = s.household_id
      LEFT JOIN parents p ON p.household_id = s.household_id AND p.role = 'primary'
    `;
    
    const params: any[] = [];
    if (userRole !== 'admin' && userRole !== 'executive' && userSchool) {
      query += ` WHERE s.school = $1`;
      params.push(userSchool);
    }
    query += ` ORDER BY s.created_at DESC`;
    
    return this.dataSource.query(query, params);
  }

  async findTrials(userRole: string, userSchool: string) {
    let query = `
      SELECT t.*, s.name as student_name, s.grade,
        h.brand, d.channel, d.assigned_staff,
        p.name as parent_name, p.phone as parent_phone
      FROM trials t
      LEFT JOIN students s ON s.id = t.student_id
      LEFT JOIN households h ON h.id = s.household_id
      LEFT JOIN parents p ON p.household_id = s.household_id AND p.role = 'primary'
      LEFT JOIN deals d ON d.id = t.deal_id
    `;

    const params: any[] = [];
    if (userRole !== 'admin' && userRole !== 'executive' && userSchool) {
      query += ` WHERE t.school = $1`;
      params.push(userSchool);
    }
    query += ` ORDER BY t.trial_date DESC`;

    return this.dataSource.query(query, params);
  }

  async createTrial(data: any, userRole: string, userSchool: string) {
    // 校舎管理者は自校舎のデータのみ作成可能
    if (userRole !== 'admin' && userRole !== 'executive' && userSchool) {
      if (data.school !== userSchool) {
        throw new ForbiddenException('他校舎のデータは操作できません');
      }
    }

    const result = await this.dataSource.query(
      `INSERT INTO trials (student_id, deal_id, trial_date, school, instructor, status) 
       VALUES ($1, $2, $3, $4, $5, 'scheduled') RETURNING *`,
      [data.studentId, data.dealId, data.trialDate, data.school, data.instructor]
    );
    
    // Create Day0 follow-up task
    await this.dataSource.query(
      `INSERT INTO tasks (household_id, deal_id, title, description, due_date, status, priority, assigned_to)
       SELECT d.household_id, d.id, 'Day0 LINEお礼配信', '体験後のLINEお礼メッセージを送信する', NOW(), 'pending', 'high', d.assigned_staff
       FROM deals d WHERE d.id = $1`,
      [data.dealId]
    );
    
    return result[0];
  }
}
