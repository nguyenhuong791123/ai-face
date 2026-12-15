import { Controller, Get, Post, Put, Patch, Param, Body, UseGuards, Request } from '@nestjs/common';
import { DealsService } from './deals.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('pipeline')
@UseGuards(JwtAuthGuard)
export class DealsController {
  constructor(private dealsService: DealsService) {}

  @Get('deals')
  findAll(@Request() req) {
    return this.dealsService.findAll(req.user.role, req.user.school);
  }

  @Get('kanban')
  getPipeline(@Request() req) {
    return this.dealsService.getPipelineData(req.user.role, req.user.school);
  }

  @Post('deals')
  create(@Body() body: any) {
    return this.dealsService.create(body);
  }

  @Put('deals/:id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.dealsService.update(id, body);
  }

  @Patch('deals/:id/status')
  updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.dealsService.updateStatus(id, body.status);
  }
}