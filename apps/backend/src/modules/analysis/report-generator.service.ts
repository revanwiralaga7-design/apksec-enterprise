import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import puppeteer from 'puppeteer';

@Injectable()
export class ReportGeneratorService {
  async generateReport(scanId: string, analysisResult: any): Promise<string> {
    const reportsDir = path.join(process.cwd(), 'reports');
    if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir, { recursive: true });

    const baseName = `report-${scanId}`;

    // 1. Generate JSON
    const jsonPath = path.join(reportsDir, `${baseName}.json`);
    fs.writeFileSync(jsonPath, JSON.stringify(analysisResult, null, 2));

    // 2. Generate HTML
    const htmlPath = path.join(reportsDir, `${baseName}.html`);
    const htmlContent = this.generateHtmlReport(analysisResult);
    fs.writeFileSync(htmlPath, htmlContent);

    // 3. Generate PDF using Puppeteer (realistic production PDF)
    const pdfPath = path.join(reportsDir, `${baseName}.pdf`);
    await this.generatePdfReport(htmlContent, pdfPath);

    return `/reports/${baseName}.pdf`;
  }

  private generateHtmlReport(result: any): string {
    const { parsed, findings, riskScore, totalFindings } = result;

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>APKSec Enterprise Security Report</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 40px; color: #1e2937; }
    h1 { color: #0f172a; }
    .header { border-bottom: 3px solid #0f172a; padding-bottom: 20px; margin-bottom: 30px; }
    .risk { font-size: 42px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e2e8f0; }
    .critical { color: #b91c1c; font-weight: bold; }
    .high { color: #c2410c; }
    .finding { margin-bottom: 25px; padding: 15px; background: #f8fafc; border-left: 4px solid #64748b; }
  </style>
</head>
<body>
  <div class="header">
    <h1>APKSec Enterprise - Security Audit Report</h1>
    <p>Generated: ${new Date().toISOString()}</p>
    <p><strong>Risk Score:</strong> <span class="risk">${riskScore}</span>/100</p>
    <p>Total Findings: <strong>${totalFindings}</strong></p>
  </div>

  <h2>Summary</h2>
  <p>Critical: ${result.criticalCount} | High: ${result.highCount} | Medium: ${result.mediumCount} | Low: ${result.lowCount}</p>

  <h2>Key Findings</h2>
  ${findings.map((f: any) => `
    <div class="finding">
      <h3>[${f.severity}] ${f.description}</h3>
      <p><strong>File:</strong> ${f.filePath}</p>
      <p><strong>Impact:</strong> ${f.securityImpact}</p>
      <p><strong>Mitigation:</strong> ${f.mitigation}</p>
      <p><small>CWE: ${f.cwe || 'N/A'} | OWASP: ${f.owasp || 'N/A'}</small></p>
    </div>
  `).join('')}

  <h2>Technical Details</h2>
  <pre>${JSON.stringify(parsed.manifest || {}, null, 2)}</pre>
</body>
</html>`;
  }

  private async generatePdfReport(html: string, outputPath: string) {
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'] 
    });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    await page.pdf({ 
      path: outputPath, 
      format: 'A4',
      printBackground: true,
      margin: { top: '20mm', right: '15mm', bottom: '20mm', left: '15mm' }
    });
    await browser.close();
  }
}
