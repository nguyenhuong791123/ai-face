import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { StudentsService } from './students.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('students')
@UseGuards(JwtAuthGuard)
export class StudentsController {
  constructor(private studentsService: StudentsService) {}

  @Get()
  findAll(@Request() req) {
    return this.studentsService.findAll(req.user.role, req.user.school);
  }

  @Get('trials')
  findTrials() {
    return this.studentsService.findTrials();
  }

  @Post('trials')
  createTrial(@Body() body: any) {
    return this.studentsService.createTrial(body);
  }
}