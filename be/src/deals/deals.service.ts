import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Deal } from './deal.entity';

@Injectable()
export class DealsService {
  constructor(
    @InjectRepository(Deal)
    private dealRepo: Repository<Deal>,
    private dataSource: DataSource,
  ) {}

  async findAll(userRole: string, userSchool: string) {
    let query = `
      SELECT d.*, 
        p.name as parent_name, p.phone as parent_phone,
        s.name as student_name, s.grade,
        h.brand
      FROM deals d
      LEFT JOIN households h ON h.id = d.household_id
      LEFT JOIN parents p ON p.household_id = d.household_id AND p.role = 'primary'
      LEFT JOIN students s ON s.id = d.student_id
    `;
    
    const params: any[] = [];
    if (userRole !== 'admin' && userRole !== 'executive' && userSchool) {
      query += ` WHERE d.assigned_school = $1`;
      params.push(userSchool);
    }
    query += ` ORDER BY d.created_at DESC`;
    
    return this.dataSource.query(query, params);
  }

  async getPipelineData(userRole: string, userSchool: string) {
    const deals = await this.findAll(userRole, userSchool);
    const pipeline: Record<string, any[]> = {
      lead: [],
      trial: [],
      enrollment: [],
      lost: [],
    };
    
    deals.forEach((deal: any) => {
      if (pipeline[deal.status]) {
        pipeline[deal.status].push(deal);
      }
    });
    
    return pipeline;
  }

  async updateStatus(id: string, status: string) {
    await this.dealRepo.update(id, { status, updatedAt: new Date() });
    return { success: true, id, status };
  }

  async create(data: any) {
    const deal = this.dealRepo.create({
      ...data,
      lastContactAt: new Date(),
    });
    return this.dealRepo.save(deal);
  }

  async update(id: string, data: any) {
    await this.dealRepo.update(id, data);
    return this.dealRepo.findOne({ where: { id } });
  }
}