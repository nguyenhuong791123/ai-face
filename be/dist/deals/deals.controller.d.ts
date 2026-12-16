import { DealsService } from './deals.service';
export declare class DealsController {
    private dealsService;
    constructor(dealsService: DealsService);
    findAll(req: any): Promise<any>;
    getPipeline(req: any): Promise<Record<string, any[]>>;
    create(body: any): Promise<import("./deal.entity").Deal[]>;
    update(id: string, body: any): Promise<import("./deal.entity").Deal>;
    updateStatus(id: string, body: {
        status: string;
    }): Promise<{
        success: boolean;
        id: string;
        status: string;
    }>;
}
