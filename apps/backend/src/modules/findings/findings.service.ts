import { Injectable } from '@nestjs/common';

@Injectable()
export class FindingsService {
  private findings = [
    {
      id: 'f1',
      scanId: 'scan_001',
      category: 'Secrets',
      severity: 'CRITICAL',
      confidence: 97,
      cwe: 'CWE-798',
      owasp: 'M2: Insecure Data Storage',
      filePath: 'com/company/app/api/ApiClient.kt',
      className: 'ApiClient',
      methodName: 'init()',
      lineNumber: 47,
      description: 'Hardcoded API Key detected',
      technicalExplanation: 'API key found hardcoded as string literal in decompiled bytecode.',
      securityImpact: 'Attackers can extract the key and abuse backend APIs.',
      mitigation: 'Use Android Keystore or secure remote configuration for API keys.',
      references: ['https://owasp.org/www-project-mobile-top-10/'],
    },
  ];

  async getFindings(filters: any) {
    return this.findings;
  }

  async getFindingById(id: string) {
    return this.findings.find(f => f.id === id);
  }
}
