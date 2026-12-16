import { DataSource } from 'typeorm';
export declare class ChurnService {
    private dataSource;
    constructor(dataSource: DataSource);
    private canViewChurn;
    getChurnList(userRole: string, userSchool: string): Promise<any>;
    predict(studentId: string, userRole: string): Promise<{
        studentId: string;
        studentName: any;
        churnScore: any;
        churnLevel: string;
        shapReason: any;
        nbaActions: any[];
        updatedAt: Date;
    }>;
    private generateShapReason;
    private generateNBA;
}
