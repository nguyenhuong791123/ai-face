import { DataSource } from 'typeorm';
export declare class LeadsService {
    private dataSource;
    constructor(dataSource: DataSource);
    createFromWebForm(data: any): Promise<{
        success: boolean;
        householdId: string;
        isDuplicate: boolean;
        message: string;
    }>;
}
