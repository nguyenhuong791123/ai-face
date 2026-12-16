"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const passport_1 = require("@nestjs/passport");
const auth_module_1 = require("./auth/auth.module");
const households_module_1 = require("./households/households.module");
const deals_module_1 = require("./deals/deals.module");
const students_module_1 = require("./students/students.module");
const tasks_module_1 = require("./tasks/tasks.module");
const churn_module_1 = require("./churn/churn.module");
const rag_module_1 = require("./rag/rag.module");
const dashboard_module_1 = require("./dashboard/dashboard.module");
const leads_module_1 = require("./leads/leads.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forRoot({
                type: 'postgres',
                url: process.env.DATABASE_URL || 'postgresql://jprep:jprep_secret@localhost:5432/jprep_crm',
                entities: [__dirname + '/**/*.entity{.ts,.js}'],
                synchronize: false,
                logging: false,
            }),
            passport_1.PassportModule,
            auth_module_1.AuthModule,
            households_module_1.HouseholdsModule,
            deals_module_1.DealsModule,
            students_module_1.StudentsModule,
            tasks_module_1.TasksModule,
            churn_module_1.ChurnModule,
            rag_module_1.RagModule,
            dashboard_module_1.DashboardModule,
            leads_module_1.LeadsModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map