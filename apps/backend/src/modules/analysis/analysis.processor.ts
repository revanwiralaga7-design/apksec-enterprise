import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { AnalysisService } from './analysis.service';
import { ReportGeneratorService } from './report-generator.service';
import { PrismaService } from '../../prisma/prisma.service';

@Processor('apk-analysis')
export class AnalysisProcessor extends WorkerHost {
  constructor(
    private readonly analysisService: AnalysisService,
    private readonly reportGenerator: ReportGeneratorService,
    private readonly prisma: PrismaService,
  ) {
    super();
  }

  async process(job: Job<{ scanId: string; apkPath: string }>) {
    const { scanId, apkPath } = job.data;

    console.log(`[BullMQ] Processing scan ${scanId}`);

    try {
      await this.prisma.scan.update({
        where: { id: scanId },
        data: { status: 'PROCESSING', startedAt: new Date() },
      });

      const result = await this.analysisService.analyzeApk(apkPath, scanId);

      // Save findings
      for (const finding of result.findings) {
        await this.prisma.finding.create({
          data: {
            scanId,
            category: finding.category,
            severity: finding.severity,
            confidence: finding.confidence,
            cwe: finding.cwe,
            owasp: finding.owasp,
            filePath: finding.filePath,
            className: finding.className,
            methodName: finding.methodName,
            lineNumber: finding.lineNumber,
            description: finding.description,
            technicalExplanation: finding.technicalExplanation,
            securityImpact: finding.securityImpact,
            mitigation: finding.mitigation,
            references: finding.references,
          },
        });
      }

      const reportUrl = await this.reportGenerator.generateReport(scanId, result);

      await this.prisma.scan.update({
        where: { id: scanId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
          durationMs: Date.now() - new Date().getTime(),
          riskScore: result.riskScore,
          totalFindings: result.totalFindings,
          criticalCount: result.criticalCount,
          highCount: result.highCount,
          mediumCount: result.mediumCount,
          lowCount: result.lowCount,
        },
      });

      return { success: true, findings: result.totalFindings, reportUrl };
    } catch (error) {
      await this.prisma.scan.update({
        where: { id: scanId },
        data: { status: 'FAILED' },
      });
      throw error;
    }
  }
}
