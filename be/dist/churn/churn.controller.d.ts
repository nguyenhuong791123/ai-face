import { ChurnService } from './churn.service';
export declare class ChurnController {
    private churnService;
    constructor(churnService: ChurnService);
    getChurnList(req: any): Promise<any>;
    predict(body: {
        studentId: string;
    }, req: any): Promise<{
        studentId: string;
        studentName: any;
        churnScore: any;
        churnLevel: string;
        shapReason: any;
        nbaActions: any[];
        updatedAt: Date;
    }>;
    predictGet(studentId: string, req: any): Promise<{
        studentId: string;
        studentName: any;
        churnScore: any;
        churnLevel: string;
        shapReason: any;
        nbaActions: any[];
        updatedAt: Date;
    }>;
}
