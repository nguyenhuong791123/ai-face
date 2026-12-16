"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChurnModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const churn_controller_1 = require("./churn.controller");
const churn_service_1 = require("./churn.service");
const auth_module_1 = require("../auth/auth.module");
let ChurnModule = class ChurnModule {
};
exports.ChurnModule = ChurnModule;
exports.ChurnModule = ChurnModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([]), auth_module_1.AuthModule],
        controllers: [churn_controller_1.ChurnController],
        providers: [churn_service_1.ChurnService],
        exports: [churn_service_1.ChurnService],
    })
], ChurnModule);
//# sourceMappingURL=churn.module.js.map