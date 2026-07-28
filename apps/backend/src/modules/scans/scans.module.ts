import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ScansController } from './scans.controller';
import { ScansService } from './scans.service';
import { PrismaService } from '../../prisma/prisma.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'apk-analysis',
    }),
  ],
  controllers: [ScansController],
  providers: [ScansService, PrismaService],
  exports: [ScansService],
})
export class ScansModule {}
