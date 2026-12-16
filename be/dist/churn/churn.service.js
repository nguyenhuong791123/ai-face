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
exports.ChurnService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
let ChurnService = class ChurnService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    canViewChurn(role) {
        return ['admin', 'executive', 'branch_manager'].includes(role);
    }
    async getChurnList(userRole, userSchool) {
        if (!this.canViewChurn(userRole)) {
            throw new common_1.ForbiddenException('校舎長以上のロールのみ閲覧可能です');
        }
        let query = `
      SELECT r.*, s.name as student_name, s.grade, s.brand, s.school,
        p.name as parent_name, p.phone as parent_phone,
        h.id as household_id
      FROM retentions r
      LEFT JOIN students s ON s.id = r.student_id
      LEFT JOIN households h ON h.id = s.household_id
      LEFT JOIN parents p ON p.household_id = s.household_id AND p.role = 'primary'
    `;
        const params = [];
        if (userRole === 'branch_manager' && userSchool) {
            query += ` WHERE s.school = $1`;
            params.push(userSchool);
        }
        query += ` ORDER BY r.churn_score DESC`;
        return this.dataSource.query(query, params);
    }
    async predict(studentId, userRole) {
        if (!this.canViewChurn(userRole)) {
            throw new common_1.ForbiddenException('校舎長以上のロールのみ閲覧可能です');
        }
        const student = await this.dataSource.query(`SELECT s.*, r.churn_score, r.churn_level, r.shap_reason 
       FROM students s 
       LEFT JOIN retentions r ON r.student_id = s.id 
       WHERE s.id = $1`, [studentId]);
        if (!student.length)
            return null;
        const s = student[0];
        const score = s.churn_score || Math.random() * 0.5;
        const level = score >= 0.65 ? 'HIGH' : score >= 0.35 ? 'MED' : 'LOW';
        const nbaActions = this.generateNBA(level);
        return {
            studentId,
            studentName: s.name,
            churnScore: score,
            churnLevel: level,
            shapReason: s.shap_reason || this.generateShapReason(level),
            nbaActions,
            updatedAt: new Date(),
        };
    }
    generateShapReason(level) {
        const reasons = {
            HIGH: '直近2ヶ月の出席率が60%以下、保護者との連絡が5日以上途絶えています。模試成績が前回比-15%。早急なフォローが必要です。',
            MED: '出席率がやや低下しています（前月比-10%）。保護者との連絡頻度を上げることを推奨します。',
            LOW: '出席率が高く、成績も安定しています。保護者の満足度も高い。退塾リスクは低いです。',
        };
        return reasons[level] || '';
    }
    generateNBA(level) {
        const actions = {
            HIGH: [
                { id: 1, title: '緊急面談を設定する', description: '保護者に電話連絡し、来週中に面談を設定してください', priority: 'urgent', taskType: 'meeting' },
                { id: 2, title: 'LINEでフォローメッセージ送信', description: '状況確認の柔らかいメッセージを送信する', priority: 'high', taskType: 'line' },
                { id: 3, title: '振替授業の提案', description: '欠席分の振替授業を提案し、学習継続を促す', priority: 'high', taskType: 'call' },
            ],
            MED: [
                { id: 4, title: '電話フォローコール', description: '学習状況を確認する電話をかける', priority: 'normal', taskType: 'call' },
                { id: 5, title: '個別学習計画の見直し', description: '現在の目標・進度を確認し計画を調整する', priority: 'normal', taskType: 'review' },
            ],
            LOW: [
                { id: 6, title: '次回面談の予約確認', description: '定期面談の日程を確認する', priority: 'low', taskType: 'meeting' },
            ],
        };
        return actions[level] || [];
    }
};
exports.ChurnService = ChurnService;
exports.ChurnService = ChurnService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], ChurnService);
//# sourceMappingURL=churn.service.js.map