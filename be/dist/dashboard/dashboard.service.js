"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
let DashboardService = class DashboardService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async getKpi(userRole, userSchool) {
        const filter = userRole !== 'admin' && userRole !== 'executive' && userSchool
            ? ` WHERE d.assigned_school = '${userSchool}'`
            : '';
        const [totalLeads] = await this.dataSource.query(`SELECT COUNT(*) as count FROM deals d ${filter}`);
        const [trials] = await this.dataSource.query(`SELECT COUNT(*) as count FROM deals d WHERE d.status = 'trial' ${filter ? 'AND' + filter.replace('WHERE', '') : ''}`);
        const [enrollments] = await this.dataSource.query(`SELECT COUNT(*) as count FROM deals d WHERE d.status = 'enrollment' ${filter ? 'AND' + filter.replace('WHERE', '') : ''}`);
        const [lost] = await this.dataSource.query(`SELECT COUNT(*) as count FROM deals d WHERE d.status = 'lost' ${filter ? 'AND' + filter.replace('WHERE', '') : ''}`);
        const [highChurn] = await this.dataSource.query(`SELECT COUNT(*) as count FROM retentions WHERE churn_level = 'HIGH'`);
        const [alerts] = await this.dataSource.query(`SELECT COUNT(*) as count FROM deals d 
       WHERE d.last_contact_at < NOW() - INTERVAL '24 hours' 
       AND d.status NOT IN ('lost', 'enrollment') ${filter ? 'AND' + filter.replace('WHERE', '') : ''}`);
        const totalCount = parseInt(totalLeads.count);
        const enrollCount = parseInt(enrollments.count);
        const conversionRate = totalCount > 0 ? ((enrollCount / totalCount) * 100).toFixed(1) : '0.0';
        return {
            kpi: {
                totalLeads: totalCount,
                trials: parseInt(trials.count),
                enrollments: enrollCount,
                lost: parseInt(lost.count),
                conversionRate: parseFloat(conversionRate),
                targetConversionRate: 75,
                highChurnCount: parseInt(highChurn.count),
                alertCount: parseInt(alerts.count),
                ltv: 1850000,
                revenueImpact: 37000000,
            },
            funnel: [
                { stage: 'リード', count: totalCount, rate: 100 },
                { stage: '体験', count: parseInt(trials.count), rate: totalCount > 0 ? Math.round((parseInt(trials.count) / totalCount) * 100) : 0 },
                { stage: '入塾', count: enrollCount, rate: totalCount > 0 ? Math.round((enrollCount / totalCount) * 100) : 0 },
            ],
        };
    }
    async getBenchmark() {
        return {
            schools: [
                { name: '渋谷校', leads: 42, trials: 28, enrollments: 20, conversionRate: 71.4, churnRate: 18 },
                { name: '新宿校', leads: 35, trials: 22, enrollments: 15, conversionRate: 68.2, churnRate: 23 },
                { name: '池袋校', leads: 28, trials: 19, enrollments: 14, conversionRate: 73.7, churnRate: 15 },
                { name: '品川校', leads: 20, trials: 13, enrollments: 9, conversionRate: 69.2, churnRate: 20 },
            ],
            monthlyTrend: [
                { month: '7月', leads: 45, enrollments: 28 },
                { month: '8月', leads: 52, enrollments: 33 },
                { month: '9月', leads: 38, enrollments: 25 },
                { month: '10月', leads: 48, enrollments: 31 },
                { month: '11月', leads: 55, enrollments: 38 },
                { month: '12月', leads: 60, enrollments: 42 },
            ],
        };
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map