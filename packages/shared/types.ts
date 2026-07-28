export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'SECURITY_ANALYST' | 'DEVELOPER' | 'VIEWER';
}

export interface Finding {
  id: string;
  category: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  confidence: number;
  filePath: string;
  className?: string;
  methodName?: string;
  lineNumber?: number;
  description: string;
  technicalExplanation: string;
  securityImpact: string;
  mitigation: string;
  cwe?: string;
  owasp?: string;
}

export interface Scan {
  id: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  riskScore: number;
  totalFindings: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
}

export interface Project {
  id: string;
  name: string;
  slug: string;
  description?: string;
}
