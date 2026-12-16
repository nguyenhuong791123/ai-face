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
exports.LeadsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
let LeadsService = class LeadsService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async createFromWebForm(data) {
        const existing = await this.dataSource.query(`SELECT p.id, p.household_id FROM parents p 
       WHERE p.email = $1 OR p.phone = $2 LIMIT 1`, [data.email, data.phone]);
        let householdId;
        let isDuplicate = false;
        if (existing.length > 0) {
            householdId = existing[0].household_id;
            isDuplicate = true;
        }
        else {
            const [household] = await this.dataSource.query(`INSERT INTO households (brand, school, lifecycle_stage) VALUES ($1, $2, 'lead') RETURNING id`, [data.brand || 'J PREP', data.school || '渋谷校']);
            householdId = household.id;
            await this.dataSource.query(`INSERT INTO parents (household_id, name, email, phone, role) VALUES ($1, $2, $3, $4, 'primary')`, [householdId, data.parentName, data.email, data.phone]);
            const [student] = await this.dataSource.query(`INSERT INTO students (household_id, name, grade, brand, school, status) VALUES ($1, $2, $3, $4, $5, 'lead') RETURNING id`, [householdId, data.studentName, data.grade, data.brand || 'J PREP', data.school || '渋谷校']);
            await this.dataSource.query(`INSERT INTO deals (household_id, student_id, status, channel, assigned_school, notes, last_contact_at)
         VALUES ($1, $2, 'lead', 'web_form', $3, $4, NOW())`, [householdId, student.id, data.school || '渋谷校', data.message || 'Webフォームからの問い合わせ']);
            await this.dataSource.query(`INSERT INTO tasks (household_id, title, description, due_date, status, priority)
         VALUES ($1, '新規リード対応', 'Webフォームから新規問い合わせがありました。24時間以内に連絡してください。', NOW() + INTERVAL '24 hours', 'pending', 'high')`, [householdId]);
        }
        return {
            success: true,
            householdId,
            isDuplicate,
            message: isDuplicate ? '既存世帯と名寄せされました' : '新規リードとして登録されました',
        };
    }
};
exports.LeadsService = LeadsService;
exports.LeadsService = LeadsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], LeadsService);
//# sourceMappingURL=leads.service.js.map