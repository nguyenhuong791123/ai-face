import { Repository, DataSource } from 'typeorm';
import { Deal } from './deal.entity';
export declare class DealsService {
    private dealRepo;
    private dataSource;
    constructor(dealRepo: Repository<Deal>, dataSource: DataSource);
    findAll(userRole: string, userSchool: string): Promise<any>;
    getPipelineData(userRole: string, userSchool: string): Promise<Record<string, any[]>>;
    updateStatus(id: string, status: string): Promise<{
        success: boolean;
        id: string;
        status: string;
    }>;
    create(data: any): Promise<Deal[]>;
    update(id: string, data: any): Promise<Deal>;
}
