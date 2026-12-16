import { DataSource } from 'typeorm';
export declare class DashboardService {
    private dataSource;
    constructor(dataSource: DataSource);
    getKpi(userRole: string, userSchool: string): Promise<{
        kpi: {
            totalLeads: number;
            trials: number;
            enrollments: number;
            lost: number;
            conversionRate: number;
            targetConversionRate: number;
            highChurnCount: number;
            alertCount: number;
            ltv: number;
            revenueImpact: number;
        };
        funnel: {
            stage: string;
            count: number;
            rate: number;
        }[];
    }>;
    getBenchmark(): Promise<{
        schools: {
            name: string;
            leads: number;
            trials: number;
            enrollments: number;
            conversionRate: number;
            churnRate: number;
        }[];
        monthlyTrend: {
            month: string;
            leads: number;
            enrollments: number;
        }[];
    }>;
}
