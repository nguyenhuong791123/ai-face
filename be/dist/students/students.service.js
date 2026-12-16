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
exports.StudentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
let StudentsService = class StudentsService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async findAll(userRole, userSchool) {
        let query = `
      SELECT s.*, h.brand as household_brand, h.school as household_school,
        p.name as parent_name, p.phone as parent_phone, p.email as parent_email
      FROM students s
      LEFT JOIN households h ON h.id = s.household_id
      LEFT JOIN parents p ON p.household_id = s.household_id AND p.role = 'primary'
    `;
        const params = [];
        if (userRole !== 'admin' && userRole !== 'executive' && userSchool) {
            query += ` WHERE s.school = $1`;
            params.push(userSchool);
        }
        query += ` ORDER BY s.created_at DESC`;
        return this.dataSource.query(query, params);
    }
    async findTrials(userRole, userSchool) {
        let query = `
      SELECT t.*, s.name as student_name, s.grade,
        h.brand, d.channel, d.assigned_staff,
        p.name as parent_name, p.phone as parent_phone
      FROM trials t
      LEFT JOIN students s ON s.id = t.student_id
      LEFT JOIN households h ON h.id = s.household_id
      LEFT JOIN parents p ON p.household_id = s.household_id AND p.role = 'primary'
      LEFT JOIN deals d ON d.id = t.deal_id
    `;
        const params = [];
        if (userRole !== 'admin' && userRole !== 'executive' && userSchool) {
            query += ` WHERE t.school = $1`;
            params.push(userSchool);
        }
        query += ` ORDER BY t.trial_date DESC`;
        return this.dataSource.query(query, params);
    }
    async createTrial(data, userRole, userSchool) {
        if (userRole !== 'admin' && userRole !== 'executive' && userSchool) {
            if (data.school !== userSchool) {
                throw new common_1.ForbiddenException('他校舎のデータは操作できません');
            }
        }
        const result = await this.dataSource.query(`INSERT INTO trials (student_id, deal_id, trial_date, school, instructor, status) 
       VALUES ($1, $2, $3, $4, $5, 'scheduled') RETURNING *`, [data.studentId, data.dealId, data.trialDate, data.school, data.instructor]);
        await this.dataSource.query(`INSERT INTO tasks (household_id, deal_id, title, description, due_date, status, priority, assigned_to)
       SELECT d.household_id, d.id, 'Day0 LINEお礼配信', '体験後のLINEお礼メッセージを送信する', NOW(), 'pending', 'high', d.assigned_staff
       FROM deals d WHERE d.id = $1`, [data.dealId]);
        return result[0];
    }
};
exports.StudentsService = StudentsService;
exports.StudentsService = StudentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], StudentsService);
//# sourceMappingURL=students.service.js.map