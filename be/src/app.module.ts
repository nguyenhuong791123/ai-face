import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthModule } from './auth/auth.module';
import { HouseholdsModule } from './households/households.module';
import { DealsModule } from './deals/deals.module';
import { StudentsModule } from './students/students.module';
import { TasksModule } from './tasks/tasks.module';
import { ChurnModule } from './churn/churn.module';
import { RagModule } from './rag/rag.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { LeadsModule } from './leads/leads.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL || 'postgresql://jprep:jprep_secret@localhost:5432/jprep_crm',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: false,
      logging: false,
    }),
    PassportModule,
    AuthModule,
    HouseholdsModule,
    DealsModule,
    StudentsModule,
    TasksModule,
    ChurnModule,
    RagModule,
    DashboardModule,
    LeadsModule,
  ],
})
export class AppModule {}