import { HouseholdsService } from './households.service';
export declare class HouseholdsController {
    private householdsService;
    constructor(householdsService: HouseholdsService);
    findAll(req: any): Promise<any[]>;
    findOne(id: string): Promise<any>;
    create(body: any): Promise<import("./household.entity").Household[]>;
    update(id: string, body: any): Promise<any>;
}
