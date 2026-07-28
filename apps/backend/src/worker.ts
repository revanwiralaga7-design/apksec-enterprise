import { NestFactory } from '@nestjs/core';
import { AnalysisModule } from './modules/analysis/analysis.module';

async function bootstrapWorker() {
  const app = await NestFactory.createApplicationContext(AnalysisModule);
  console.log('✅ APKSec Analysis Worker started');
  console.log('Listening for APK analysis jobs via BullMQ...');
  
  // Keep process alive
  setInterval(() => {}, 1000 * 60 * 60);
}
bootstrapWorker();
