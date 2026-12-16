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
exports.ChurnController = void 0;
const common_1 = require("@nestjs/common");
const churn_service_1 = require("./churn.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let ChurnController = class ChurnController {
    constructor(churnService) {
        this.churnService = churnService;
    }
    getChurnList(req) {
        return this.churnService.getChurnList(req.user.role, req.user.school);
    }
    predict(body, req) {
        return this.churnService.predict(body.studentId, req.user.role);
    }
    predictGet(studentId, req) {
        return this.churnService.predict(studentId, req.user.role);
    }
};
exports.ChurnController = ChurnController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ChurnController.prototype, "getChurnList", null);
__decorate([
    (0, common_1.Post)('predict'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ChurnController.prototype, "predict", null);
__decorate([
    (0, common_1.Get)('predict/:studentId'),
    __param(0, (0, common_1.Param)('studentId')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ChurnController.prototype, "predictGet", null);
exports.ChurnController = ChurnController = __decorate([
    (0, common_1.Controller)('churn'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [churn_service_1.ChurnService])
], ChurnController);
//# sourceMappingURL=churn.controller.js.map