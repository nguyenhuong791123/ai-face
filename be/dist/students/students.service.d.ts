import { DataSource } from 'typeorm';
export declare class StudentsService {
    private dataSource;
    constructor(dataSource: DataSource);
    findAll(userRole: string, userSchool: string): Promise<any>;
    findTrials(userRole: string, userSchool: string): Promise<any>;
    createTrial(data: any, userRole: string, userSchool: string): Promise<any>;
}
