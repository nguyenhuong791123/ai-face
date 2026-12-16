import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class TasksService {
  constructor(private dataSource: DataSource) {}

  async findAll(userRole: string, userSchool: string) {
    let query = `
      SELECT t.*, h.brand, h.school,
        p.name as parent_name
      FROM tasks t
      LEFT JOIN households h ON h.id = t.household_id
      LEFT JOIN parents p ON p.household_id = t.household_id AND p.role = 'primary'
    `;
    
    const params: any[] = [];
    if (userRole !== 'admin' && userRole !== 'executive' && userSchool) {
      query += ` WHERE h.school = $1`;
      params.push(userSchool);
    }
    query += ` ORDER BY t.due_date ASC`;
    
    return this.dataSource.query(query, params);
  }

  async getAlerts(userRole: string, userSchool: string) {
    let query = `
      SELECT d.id, d.household_id, d.last_contact_at, d.status, d.assigned_school,
        p.name as parent_name, s.name as student_name, h.brand,
        EXTRACT(EPOCH FROM (NOW() - d.last_contact_at)) / 3600 as hours_since_contact
      FROM deals d
      LEFT JOIN households h ON h.id = d.household_id
      LEFT JOIN parents p ON p.household_id = d.household_id AND p.role = 'primary'
      LEFT JOIN students s ON s.id = d.student_id
      WHERE d.last_contact_at < NOW() - INTERVAL '24 hours'
        AND d.status NOT IN ('lost', 'enrollment')
    `;
    
    const params: any[] = [];
    if (userRole !== 'admin' && userRole !== 'executive' && userSchool) {
      query += ` AND d.assigned_school = $1`;
      params.push(userSchool);
    }
    query += ` ORDER BY d.last_contact_at ASC`;
    
    return this.dataSource.query(query, params);
  }

  async create(data: any) {
    const result = await this.dataSource.query(
      `INSERT INTO tasks (household_id, deal_id, title, description, due_date, status, priority, assigned_to)
       VALUES ($1, $2, $3, $4, $5, 'pending', $6, $7) RETURNING *`,
      [data.householdId, data.dealId, data.title, data.description, data.dueDate, data.priority || 'normal', data.assignedTo]
    );
    return result[0];
  }

  async updateStatus(id: string, status: string) {
    await this.dataSource.query(
      `UPDATE tasks SET status = $1 WHERE id = $2`,
      [status, id]
    );
    return { success: true };
  }
}