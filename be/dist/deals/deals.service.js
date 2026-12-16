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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DealsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const deal_entity_1 = require("./deal.entity");
let DealsService = class DealsService {
    constructor(dealRepo, dataSource) {
        this.dealRepo = dealRepo;
        this.dataSource = dataSource;
    }
    async findAll(userRole, userSchool) {
        let query = `
      SELECT d.*, 
        p.name as parent_name, p.phone as parent_phone,
        s.name as student_name, s.grade,
        h.brand
      FROM deals d
      LEFT JOIN households h ON h.id = d.household_id
      LEFT JOIN parents p ON p.household_id = d.household_id AND p.role = 'primary'
      LEFT JOIN students s ON s.id = d.student_id
    `;
        const params = [];
        if (userRole !== 'admin' && userRole !== 'executive' && userSchool) {
            query += ` WHERE d.assigned_school = $1`;
            params.push(userSchool);
        }
        query += ` ORDER BY d.created_at DESC`;
        return this.dataSource.query(query, params);
    }
    async getPipelineData(userRole, userSchool) {
        const deals = await this.findAll(userRole, userSchool);
        const pipeline = {
            lead: [],
            trial: [],
            enrollment: [],
            lost: [],
        };
        deals.forEach((deal) => {
            if (pipeline[deal.status]) {
                pipeline[deal.status].push(deal);
            }
        });
        return pipeline;
    }
    async updateStatus(id, status) {
        await this.dealRepo.update(id, { status, updatedAt: new Date() });
        return { success: true, id, status };
    }
    async create(data) {
        const deal = this.dealRepo.create({
            ...data,
            lastContactAt: new Date(),
        });
        return this.dealRepo.save(deal);
    }
    async update(id, data) {
        await this.dealRepo.update(id, data);
        return this.dealRepo.findOne({ where: { id } });
    }
};
exports.DealsService = DealsService;
exports.DealsService = DealsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(deal_entity_1.Deal)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.DataSource])
], DealsService);
//# sourceMappingURL=deals.service.js.map