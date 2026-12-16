import { LeadsService } from './leads.service';
export declare class LeadsController {
    private leadsService;
    constructor(leadsService: LeadsService);
    create(body: any): Promise<{
        success: boolean;
        householdId: string;
        isDuplicate: boolean;
        message: string;
    }>;
}
