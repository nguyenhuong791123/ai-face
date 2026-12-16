import { Repository, DataSource } from 'typeorm';
import { Household } from './household.entity';
export declare class HouseholdsService {
    private householdRepo;
    private dataSource;
    constructor(householdRepo: Repository<Household>, dataSource: DataSource);
    findAll(userRole: string, userSchool: string): Promise<any[]>;
    findOne(id: string): Promise<any>;
    create(data: any): Promise<Household[]>;
    update(id: string, data: any): Promise<any>;
}
