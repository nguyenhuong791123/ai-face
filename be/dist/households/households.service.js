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
exports.HouseholdsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const household_entity_1 = require("./household.entity");
let HouseholdsService = class HouseholdsService {
    constructor(householdRepo, dataSource) {
        this.householdRepo = householdRepo;
        this.dataSource = dataSource;
    }
    async findAll(userRole, userSchool) {
        const query = this.dataSource
            .createQueryBuilder()
            .select('h.*')
            .from('households', 'h');
        if (userRole !== 'admin' && userRole !== 'executive' && userSchool) {
            query.where('h.school = :school', { school: userSchool });
        }
        return query.getRawMany();
    }
    async findOne(id) {
        const household = await this.dataSource.query(`SELECT h.*, 
        json_agg(DISTINCT jsonb_build_object('id', p.id, 'name', p.name, 'email', p.email, 'phone', p.phone, 'lineId', p.line_id, 'role', p.role)) as parents,
        json_agg(DISTINCT jsonb_build_object('id', s.id, 'name', s.name, 'grade', s.grade, 'brand', s.brand, 'status', s.status)) as students
       FROM households h
       LEFT JOIN parents p ON p.household_id = h.id
       LEFT JOIN students s ON s.household_id = h.id
       WHERE h.id = $1
       GROUP BY h.id`, [id]);
        if (!household.length)
            return null;
        const hh = household[0];
        const deals = await this.dataSource.query(`SELECT d.*, 
        json_agg(jsonb_build_object('id', c.id, 'type', c.type, 'content', c.content, 'staffName', c.staff_name, 'createdAt', c.created_at) ORDER BY c.created_at DESC) as contacts
       FROM deals d
       LEFT JOIN contacts c ON c.deal_id = d.id
       WHERE d.household_id = $1
       GROUP BY d.id
       ORDER BY d.created_at DESC`, [id]);
        const tasks = await this.dataSource.query(`SELECT * FROM tasks WHERE household_id = $1 ORDER BY due_date ASC`, [id]);
        const timeline = await this.dataSource.query(`SELECT 'contact' as type, c.id, c.type as sub_type, c.content, c.staff_name, c.created_at
       FROM contacts c WHERE c.household_id = $1
       UNION ALL
       SELECT 'task' as type, t.id, t.priority as sub_type, t.title as content, t.assigned_to as staff_name, t.created_at
       FROM tasks t WHERE t.household_id = $1
       ORDER BY created_at DESC LIMIT 20`, [id]);
        return { ...hh, deals, tasks, timeline };
    }
    async create(data) {
        const household = this.householdRepo.create(data);
        return this.householdRepo.save(household);
    }
    async update(id, data) {
        await this.householdRepo.update(id, data);
        return this.findOne(id);
    }
};
exports.HouseholdsService = HouseholdsService;
exports.HouseholdsService = HouseholdsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(household_entity_1.Household)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.DataSource])
], HouseholdsService);
//# sourceMappingURL=households.service.js.map