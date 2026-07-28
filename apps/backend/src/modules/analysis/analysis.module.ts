import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { AnalysisService } from './analysis.service';
import { AnalysisProcessor } from './analysis.processor';
import { ApkParserService } from './apk-parser.service';
import { ReportGeneratorService } from './report-generator.service';
import { StorageModule } from '../storage/storage.module';
import { AdvancedRulesService } from './advanced-rules.service';
import { ApktoolService } from './apktool.service';
import { ProtectorAnalysisService } from './protector-analysis.service';
import { NativeAnalysisService } from './native-analysis.service';

@Module({
  imports: [
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    }),
    BullModule.registerQueue({ name: 'apk-analysis' }),
    StorageModule,
  ],
  providers: [
    AnalysisService,
    AnalysisProcessor,
    ApkParserService,
    ReportGeneratorService,
    AdvancedRulesService,
    ApktoolService,
    ProtectorAnalysisService,
    NativeAnalysisService,
  ],
  exports: [AnalysisService, ApkParserService, ProtectorAnalysisService, NativeAnalysisService],
})
export class AnalysisModule {}
