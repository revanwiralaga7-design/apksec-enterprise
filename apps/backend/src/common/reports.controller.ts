import { Controller, Get, Param, Res } from '@nestjs/common';
import { Response } from 'express';
import * as path from 'path';
import * as fs from 'fs';

@Controller('reports')
export class ReportsController {
  @Get(':filename')
  getReport(@Param('filename') filename: string, @Res() res: Response) {
    const filePath = path.join(process.cwd(), 'reports', filename);
    if (fs.existsSync(filePath)) {
      return res.sendFile(filePath);
    }
    return res.status(404).send('Report not found');
  }
}
