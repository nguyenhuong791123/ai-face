import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class LeadsService {
  constructor(private dataSource: DataSource) {}

  async createFromWebForm(data: any) {
    // Duplicate check
    const existing = await this.dataSource.query(
      `SELECT p.id, p.household_id FROM parents p 
       WHERE p.email = $1 OR p.phone = $2 LIMIT 1`,
      [data.email, data.phone]
    );

    let householdId: string;
    let isDuplicate = false;

    if (existing.length > 0) {
      householdId = existing[0].household_id;
      isDuplicate = true;
    } else {
      // Create new household
      const [household] = await this.dataSource.query(
        `INSERT INTO households (brand, school, lifecycle_stage) VALUES ($1, $2, 'lead') RETURNING id`,
        [data.brand || 'J PREP', data.school || '渋谷校']
      );
      householdId = household.id;

      // Create parent
      await this.dataSource.query(
        `INSERT INTO parents (household_id, name, email, phone, role) VALUES ($1, $2, $3, $4, 'primary')`,
        [householdId, data.parentName, data.email, data.phone]
      );

      // Create student
      const [student] = await this.dataSource.query(
        `INSERT INTO students (household_id, name, grade, brand, school, status) VALUES ($1, $2, $3, $4, $5, 'lead') RETURNING id`,
        [householdId, data.studentName, data.grade, data.brand || 'J PREP', data.school || '渋谷校']
      );

      // Create deal
      await this.dataSource.query(
        `INSERT INTO deals (household_id, student_id, status, channel, assigned_school, notes, last_contact_at)
         VALUES ($1, $2, 'lead', 'web_form', $3, $4, NOW())`,
        [householdId, student.id, data.school || '渋谷校', data.message || 'Webフォームからの問い合わせ']
      );

      // Create alert task
      await this.dataSource.query(
        `INSERT INTO tasks (household_id, title, description, due_date, status, priority)
         VALUES ($1, '新規リード対応', 'Webフォームから新規問い合わせがありました。24時間以内に連絡してください。', NOW() + INTERVAL '24 hours', 'pending', 'high')`,
        [householdId]
      );
    }

    return {
      success: true,
      householdId,
      isDuplicate,
      message: isDuplicate ? '既存世帯と名寄せされました' : '新規リードとして登録されました',
    };
  }
}