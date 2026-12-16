import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('kpi')
  getKpi(@Request() req) {
    return this.dashboardService.getKpi(req.user.role, req.user.school);
  }

  @Get('benchmark')
  getBenchmark() {
    return this.dashboardService.getBenchmark();
  }
}