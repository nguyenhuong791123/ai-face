import { Controller, Get, Post, Body, UseGuards, Request, UsePipes, ValidationPipe } from '@nestjs/common';
import { IsString, IsNotEmpty, IsOptional, IsDateString, IsNumber } from 'class-validator';
import { StudentsService } from './students.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

export class CreateTrialDto {
  @IsNumber()
  @IsNotEmpty()
  studentId: number;

  @IsNumber()
  @IsNotEmpty()
  dealId: number;

  @IsDateString()
  @IsNotEmpty()
  trialDate: string;

  @IsString()
  @IsNotEmpty()
  school: string;

  @IsString()
  @IsOptional()
  instructor?: string;
}

@Controller('students')
@UseGuards(JwtAuthGuard)
export class StudentsController {
  constructor(private studentsService: StudentsService) {}

  @Get()
  findAll(@Request() req) {
    return this.studentsService.findAll(req.user.role, req.user.school);
  }

  @Get('trials')
  findTrials(@Request() req) {
    return this.studentsService.findTrials(req.user.role, req.user.school);
  }

  @Post('trials')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  createTrial(@Body() body: CreateTrialDto, @Request() req) {
    return this.studentsService.createTrial(body, req.user.role, req.user.school);
  }
}
