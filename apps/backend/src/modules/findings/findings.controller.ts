import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { FindingsService } from './findings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('findings')
@UseGuards(JwtAuthGuard)
export class FindingsController {
  constructor(private readonly findingsService: FindingsService) {}

  @Get()
  async getFindings(@Query() query: any) {
    return this.findingsService.getFindings(query);
  }

  @Get(':id')
  async getFinding(@Param('id') id: string) {
    return this.findingsService.getFindingById(id);
  }
}
