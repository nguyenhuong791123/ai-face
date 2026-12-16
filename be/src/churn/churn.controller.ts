import { Controller, Get, Post, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ChurnService } from './churn.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('churn')
@UseGuards(JwtAuthGuard)
export class ChurnController {
  constructor(private churnService: ChurnService) {}

  @Get()
  getChurnList(@Request() req) {
    return this.churnService.getChurnList(req.user.role, req.user.school);
  }

  @Post('predict')
  predict(@Body() body: { studentId: string }, @Request() req) {
    return this.churnService.predict(body.studentId, req.user.role);
  }

  @Get('predict/:studentId')
  predictGet(@Param('studentId') studentId: string, @Request() req) {
    return this.churnService.predict(studentId, req.user.role);
  }
}