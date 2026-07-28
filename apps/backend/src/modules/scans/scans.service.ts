import { Injectable, Inject } from '@nestjs/common';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ScansService {
  constructor(
    @InjectQueue('apk-analysis') private analysisQueue: Queue,
    private prisma: PrismaService,
  ) {}

  async createScan(apkId: string, userId?: string) {
    const scan = await this.prisma.scan.create({
      data: {
        apkId,
        status: 'PENDING',
        userId,
      },
    });
    return scan;
  }

  async enqueueAnalysis(scanId: string, apkPath: string) {
    await this.analysisQueue.add(
      'analyze-apk',
      { scanId, apkPath },
      { attempts: 2, backoff: { type: 'exponential', delay: 5000 } },
    );

    await this.prisma.scan.update({
      where: { id: scanId },
      data: { status: 'PROCESSING' },
    });

    return { message: 'Analysis job queued', scanId };
  }

  async getScan(scanId: string) {
    return this.prisma.scan.findUnique({
      where: { id: scanId },
      include: { findings: true, report: true },
    });
  }

  async getAllScans() {
    return this.prisma.scan.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { apk: true },
    });
  }
}
