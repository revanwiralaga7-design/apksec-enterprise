import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { ScansModule } from './modules/scans/scans.module';
import { FindingsModule } from './modules/findings/findings.module';
import { AnalysisModule } from './modules/analysis/analysis.module';
import { ReportsModule } from './modules/reports/reports.module';
import { HealthController } from './common/health.controller';
import { ReportsController } from './common/reports.controller';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    ProjectsModule,
    ScansModule,
    FindingsModule,
    AnalysisModule,
    ReportsModule,
  ],
  controllers: [HealthController, ReportsController],
})
export class AppModule {}
