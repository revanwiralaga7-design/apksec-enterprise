import { Controller, Post, Get, Param, UseGuards, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ScansService } from './scans.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import * as path from 'path';
import * as fs from 'fs';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('scans')
@UseGuards(JwtAuthGuard)
export class ScansController {
  constructor(
    private readonly scansService: ScansService,
    private readonly prisma: PrismaService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async createScan(@UploadedFile() file: any) {
    if (!file) throw new Error('No APK file uploaded');

    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

    const fileName = `${Date.now()}-${file.originalname}`;
    const filePath = path.join(uploadsDir, fileName);
    fs.writeFileSync(filePath, file.buffer);

    // Create APK record
    const apk = await this.prisma.aPK.create({
      data: {
        projectId: 'proj_001',
        version: '1.0',
        fileName,
        fileSize: file.size,
        sha256: 'sha256-' + Date.now(),
      },
    });

    const scan = await this.scansService.createScan(apk.id);

    await this.scansService.enqueueAnalysis(scan.id, filePath);

    return { scanId: scan.id, status: 'queued' };
  }

  @Get()
  async getScans() {
    return this.scansService.getAllScans();
  }

  @Get(':id')
  async getScan(@Param('id') id: string) {
    return this.scansService.getScan(id);
  }
}
