import { Injectable } from '@nestjs/common';
import * as Minio from 'minio';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ObjectStorageService {
  private minioClient: Minio.Client;
  private bucketName = process.env.S3_BUCKET || 'apksec-uploads';

  constructor() {
    this.minioClient = new Minio.Client({
      endPoint: process.env.S3_ENDPOINT?.replace('http://', '').replace('https://', '') || 'localhost',
      port: parseInt(process.env.S3_PORT || '9000'),
      useSSL: process.env.S3_USE_SSL === 'true',
      accessKey: process.env.S3_ACCESS_KEY || 'minioadmin',
      secretKey: process.env.S3_SECRET_KEY || 'minioadmin',
    });
  }

  async ensureBucket() {
    const exists = await this.minioClient.bucketExists(this.bucketName);
    if (!exists) {
      await this.minioClient.makeBucket(this.bucketName);
      console.log(`✅ Created bucket: ${this.bucketName}`);
    }
  }

  async uploadFile(localPath: string, objectName: string): Promise<string> {
    await this.ensureBucket();
    
    const fileStream = fs.createReadStream(localPath);
    const stats = fs.statSync(localPath);

    await this.minioClient.putObject(
      this.bucketName,
      objectName,
      fileStream,
      stats.size,
      { 'Content-Type': 'application/vnd.android.package-archive' }
    );

    return `s3://${this.bucketName}/${objectName}`;
  }

  async getPresignedUrl(objectName: string, expiry = 3600): Promise<string> {
    return await this.minioClient.presignedGetObject(this.bucketName, objectName, expiry);
  }

  async downloadToLocal(objectName: string, localPath: string): Promise<string> {
    await this.minioClient.fGetObject(this.bucketName, objectName, localPath);
    return localPath;
  }

  // Fallback to local storage if MinIO is not available
  async uploadFileWithFallback(localPath: string, objectName: string): Promise<string> {
    try {
      return await this.uploadFile(localPath, objectName);
    } catch (error) {
      console.warn('[Storage] MinIO unavailable, falling back to local storage');
      const uploadsDir = path.join(process.cwd(), 'uploads');
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
      
      const destPath = path.join(uploadsDir, objectName);
      fs.copyFileSync(localPath, destPath);
      return `local://${destPath}`;
    }
  }
}
