import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import * as cookieParser from 'cookie-parser';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());
  app.use(cookieParser());

  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
    credentials: true,
  });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // === SWAGGER DOCUMENTATION ===
  const config = new DocumentBuilder()
    .setTitle('APKSec Enterprise API')
    .setDescription('Production-grade Android APK Static Security Analysis Platform')
    .setVersion('3.4.2')
    .addBearerAuth()
    .addTag('auth', 'Authentication & Authorization')
    .addTag('scans', 'APK Scanning & Analysis')
    .addTag('findings', 'Security Findings')
    .addTag('projects', 'Project Management')
    .addTag('reports', 'Report Generation')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = process.env.PORT || 4000;
  await app.listen(port);
  console.log(`🚀 APKSec Enterprise Backend running on port ${port}`);
  console.log(`📚 Swagger docs: http://localhost:${port}/api/docs`);
}
bootstrap();
