import { Controller, Get, Post, Put, Param, Body, UseGuards, Request } from '@nestjs/common';
import { HouseholdsService } from './households.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('households')
@UseGuards(JwtAuthGuard)
export class HouseholdsController {
  constructor(private householdsService: HouseholdsService) {}

  @Get()
  findAll(@Request() req) {
    return this.householdsService.findAll(req.user.role, req.user.school);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.householdsService.findOne(id);
  }

  @Post()
  create(@Body() body: any) {
    return this.householdsService.create(body);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.householdsService.update(id, body);
  }
}