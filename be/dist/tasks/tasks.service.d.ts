import { DataSource } from 'typeorm';
export declare class TasksService {
    private dataSource;
    constructor(dataSource: DataSource);
    findAll(userRole: string, userSchool: string): Promise<any>;
    getAlerts(userRole: string, userSchool: string): Promise<any>;
    create(data: any): Promise<any>;
    updateStatus(id: string, status: string): Promise<{
        success: boolean;
    }>;
}
