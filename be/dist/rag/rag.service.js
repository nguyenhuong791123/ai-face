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
exports.RagService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
let RagService = class RagService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async search(query) {
        const keywords = query.toLowerCase().split(/\s+/);
        const docs = await this.dataSource.query(`SELECT id, title, content, category FROM knowledge_docs ORDER BY created_at ASC`);
        const scored = docs.map((doc) => {
            const text = (doc.title + ' ' + doc.content).toLowerCase();
            const score = keywords.reduce((acc, kw) => {
                const count = (text.match(new RegExp(kw, 'g')) || []).length;
                return acc + count;
            }, 0);
            return { ...doc, score };
        });
        const results = scored
            .filter((d) => d.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 3);
        if (!results.length) {
            return {
                query,
                answer: '該当するドキュメントが見つかりませんでした。別のキーワードで検索してください。',
                sources: [],
                confidence: 0,
                responseTime: 0.3,
            };
        }
        const topDoc = results[0];
        const answer = this.generateAnswer(query, topDoc.content);
        return {
            query,
            answer,
            sources: results.map((r) => ({
                id: r.id,
                title: r.title,
                excerpt: r.content.substring(0, 150) + '...',
                category: r.category,
                relevanceScore: Math.min(r.score / 10, 1).toFixed(2),
            })),
            confidence: 0.92,
            responseTime: 0.8,
        };
    }
    generateAnswer(query, content) {
        const sentences = content.split('。').filter(s => s.length > 10);
        const q = query.toLowerCase();
        const relevant = sentences.filter(s => {
            const keywords = q.split(/\s+/);
            return keywords.some(kw => s.toLowerCase().includes(kw));
        });
        if (relevant.length > 0) {
            return relevant.slice(0, 2).join('。') + '。';
        }
        return sentences.slice(0, 2).join('。') + '。';
    }
};
exports.RagService = RagService;
exports.RagService = RagService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], RagService);
//# sourceMappingURL=rag.service.js.map