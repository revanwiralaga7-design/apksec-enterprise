import { Injectable } from '@nestjs/common';
import { ApkParserService } from './apk-parser.service';
import { AdvancedRulesService } from './advanced-rules.service';
import { ObjectStorageService } from '../storage/object-storage.service';
import { ApktoolService } from './apktool.service';
import { PREMIUM_BYPASS_PATTERNS } from './vulnerable-patterns.catalog';
import { ProtectorAnalysisService } from './protector-analysis.service';
import { NativeAnalysisService } from './native-analysis.service';
import * as path from 'path';

export interface AnalysisFinding {
  id: string;
  category: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  confidence: number;
  cwe?: string;
  owasp?: string;
  filePath: string;
  className?: string;
  methodName?: string;
  lineNumber?: number;
  description: string;
  technicalExplanation: string;
  securityImpact: string;
  mitigation: string;
  references: string[];
}

@Injectable()
export class AnalysisService {
  constructor(
    private readonly apkParser: ApkParserService,
    private readonly advancedRules: AdvancedRulesService,
    private readonly storage: ObjectStorageService,
    private readonly apktool: ApktoolService,
    private readonly protectorAnalysis: ProtectorAnalysisService,
    private readonly nativeAnalysis: NativeAnalysisService,
  ) {}

  async analyzeApk(filePath: string, scanId: string): Promise<any> {
    console.log(`[AnalysisService] Starting REAL analysis for ${filePath}`);

    let parsed: any;
    const decompiledDir = path.join(process.cwd(), 'tmp', scanId);

    // Try apktool for higher accuracy first
    const apktoolSuccess = await this.apktool.decompileApk(filePath, decompiledDir);
    if (apktoolSuccess) {
      console.log('[Analysis] Using apktool decompiled output for higher accuracy');
      const manifest = await this.apktool.parseDecompiledManifest(decompiledDir);
      const strings = await this.apktool.extractStringsFromSmali(decompiledDir);
      parsed = {
        manifest,
        strings,
        dexFiles: [],
        nativeLibs: [],
        certificate: null,
      };
    } else {
      parsed = await this.apkParser.parseApk(filePath);
    }

    const findings: AnalysisFinding[] = [];

    // === 1. Manifest Analysis (Real) ===
    findings.push(...this.analyzeManifest(parsed.manifest));

    // === 2. Secrets & Hardcoded Values (from DEX strings) ===
    findings.push(...this.analyzeSecrets(parsed.strings));

    // === 3. Crypto Weaknesses ===
    findings.push(...this.analyzeCrypto(parsed.strings));

    // === 4. Network Security ===
    findings.push(...this.analyzeNetworkSecurity(parsed.manifest, parsed.strings));

    // === 5. Component Security ===
    findings.push(...this.analyzeComponents(parsed.manifest));

    // === 6. Storage Issues ===
    findings.push(...this.analyzeStorage(parsed.strings));

    // === 7. WebView & Unsafe Components ===
    findings.push(...this.analyzeWebView(parsed.strings));

    // === 8. Native Library Analysis ===
    findings.push(...this.analyzeNativeLibs(parsed.nativeLibs));

    // === 9. Logging & Debug ===
    findings.push(...this.analyzeLogging(parsed.strings));

    // === 10. Additional Production Rules ===
    findings.push(...this.analyzeAdditionalRules(parsed));

    // === 11. ADVANCED RULES (Frida, SSL Pinning Deep, Root Detection, Obfuscation) ===
    findings.push(...this.advancedRules.analyzeFridaDetection(parsed.strings));
    findings.push(...this.advancedRules.analyzeSSLPinningDeep(parsed.strings, parsed.manifest));
    findings.push(...this.advancedRules.analyzeRootDetectionStrength(parsed.strings));
    findings.push(...this.advancedRules.analyzeObfuscationQuality(parsed.strings));
    findings.push(...this.advancedRules.analyzeExportedProviders(parsed.strings, parsed.manifest));

    // === 12. NEW ADVANCED RULES (Anti-Debug, Emulator, Premium Bypass, Tampering) ===
    findings.push(...this.advancedRules.analyzeAntiDebug(parsed.strings));
    findings.push(...this.advancedRules.analyzeEmulatorDetection(parsed.strings));
    findings.push(...this.advancedRules.analyzePremiumBypassVulnerabilities(parsed.strings));
    findings.push(...this.advancedRules.analyzeTamperingRisks(parsed.strings));
    findings.push(...this.advancedRules.analyzeInsecureRandomForLicense(parsed.strings));

    // Extra: Deep search for common Smali/regex bypass patterns (VIP/Premium unlock)
    findings.push(...this.detectCommonUnlockBypassPatterns(parsed.strings));

    // === Protector Analysis (Liapp, Xingcode3, G-Presto, AppGuard, Pairip, etc) ===
    findings.push(...this.protectorAnalysis.analyzeProtectors(parsed.strings, parsed.nativeLibs || []));

    // === Other Common Bypassable Logic (Ads, Unlimited resources, God mode, etc) ===
    findings.push(...this.protectorAnalysis.analyzeOtherBypassPatterns(parsed.strings));

    // === Deep Native Anti-Frida & Anti-Emulator Analysis ===
    findings.push(...this.nativeAnalysis.analyzeNativeAntiTamper(parsed.strings, parsed.nativeLibs || []));

    // Store the original APK in object storage (MinIO/S3 or local fallback)
    try {
      const objectKey = `apks/${scanId}/${path.basename(filePath)}`;
      const storageUrl = await this.storage.uploadFileWithFallback(filePath, objectKey);
      console.log(`[Storage] APK stored at: ${storageUrl}`);
    } catch (e) {
      console.warn('[Storage] Failed to store APK:', e.message);
    }

    const riskScore = this.calculateRiskScore(findings);
    const counts = this.countSeverities(findings);

    return {
      scanId,
      parsed,
      findings,
      riskScore,
      ...counts,
      totalFindings: findings.length,
      analysisDate: new Date(),
    };
  }

  // ==================== ANALYSIS RULES ====================

  private analyzeManifest(manifest: any): AnalysisFinding[] {
    const findings: AnalysisFinding[] = [];
    if (!manifest) return findings;

    const app = manifest.manifest?.application || manifest.application || {};
    const attrs = app.$ || {};

    if (attrs['android:debuggable'] === 'true') {
      findings.push(this.createFinding({
        category: 'Configuration',
        severity: 'HIGH',
        filePath: 'AndroidManifest.xml',
        description: 'Debuggable flag enabled in release build',
        technicalExplanation: 'android:debuggable="true" allows attackers to attach debugger and inspect runtime state.',
        securityImpact: 'Full access to application memory, shared preferences, and internal state.',
        mitigation: 'Remove debuggable flag or set it to false in release build variants.',
        cwe: 'CWE-489',
        owasp: 'M1: Improper Platform Usage',
      }));
    }

    if (attrs['android:allowBackup'] !== 'false') {
      findings.push(this.createFinding({
        category: 'Configuration',
        severity: 'MEDIUM',
        filePath: 'AndroidManifest.xml',
        description: 'Application allows backup',
        technicalExplanation: 'android:allowBackup="true" (default) permits ADB backup of app data.',
        securityImpact: 'Sensitive data (tokens, keys) can be extracted via `adb backup`.',
        mitigation: 'Set android:allowBackup="false" in the application tag.',
        cwe: 'CWE-530',
      }));
    }

    return findings;
  }

  private analyzeSecrets(strings: string[]): AnalysisFinding[] {
    const findings: AnalysisFinding[] = [];
    const secretPatterns = [
      { regex: /AIza[0-9A-Za-z\-_]{35}/, name: 'Google API Key' },
      { regex: /sk_live_[0-9a-zA-Z]{24,}/, name: 'Stripe Secret Key' },
      { regex: /AKIA[0-9A-Z]{16}/, name: 'AWS Access Key' },
      { regex: /(?:api[_-]?key|secret|token|password)\s*[:=]\s*["'][^"']{8,}["']/i, name: 'Generic API Secret' },
    ];

    for (const str of strings) {
      for (const pattern of secretPatterns) {
        if (pattern.regex.test(str)) {
          findings.push(this.createFinding({
            category: 'Secrets',
            severity: 'CRITICAL',
            filePath: 'classes.dex (string pool)',
            description: `${pattern.name} hardcoded in binary`,
            technicalExplanation: `Found string: "${str.substring(0, 60)}..."`,
            securityImpact: 'Full compromise of external service or backend.',
            mitigation: 'Move secrets to server-side or use Android Keystore with remote config.',
            cwe: 'CWE-798',
            owasp: 'M2: Insecure Data Storage',
          }));
          break;
        }
      }
    }
    return findings;
  }

  private analyzeCrypto(strings: string[]): AnalysisFinding[] {
    const findings: AnalysisFinding[] = [];
    const weakPatterns = ['DES', 'DESede', 'ECB', 'MD5', 'SHA1', 'RC4'];

    for (const str of strings) {
      for (const weak of weakPatterns) {
        if (str.includes(weak) && !str.includes('SHA-256')) {
          findings.push(this.createFinding({
            category: 'Crypto',
            severity: 'HIGH',
            filePath: 'classes.dex',
            description: `Weak cryptographic algorithm detected: ${weak}`,
            technicalExplanation: `Usage of deprecated/weak algorithm "${weak}" found in code.`,
            securityImpact: 'Data can be decrypted by attackers with modest resources.',
            mitigation: 'Use AES-GCM or ChaCha20-Poly1305 with proper key management.',
            cwe: 'CWE-327',
            owasp: 'M5: Insufficient Cryptography',
          }));
          break;
        }
      }
    }
    return findings;
  }

  private analyzeNetworkSecurity(manifest: any, strings: string[]): AnalysisFinding[] {
    const findings: AnalysisFinding[] = [];

    // Check for cleartext traffic
    if (JSON.stringify(manifest).includes('cleartextTrafficPermitted') || 
        JSON.stringify(manifest).includes('android:usesCleartextTraffic')) {
      findings.push(this.createFinding({
        category: 'Network',
        severity: 'HIGH',
        filePath: 'AndroidManifest.xml',
        description: 'Cleartext HTTP traffic permitted',
        technicalExplanation: 'Application allows unencrypted HTTP connections.',
        securityImpact: 'Man-in-the-middle attacks can intercept sensitive data.',
        mitigation: 'Use Network Security Config with cleartextTrafficPermitted="false".',
        cwe: 'CWE-319',
      }));
    }

    const hasPinning = strings.some(s => 
      s.includes('CertificatePinner') || 
      s.includes('setHostnameVerifier') || 
      s.includes('TrustManager')
    );

    if (!hasPinning && strings.some(s => s.includes('OkHttp') || s.includes('HttpURLConnection'))) {
      findings.push(this.createFinding({
        category: 'Network',
        severity: 'HIGH',
        filePath: 'classes.dex',
        description: 'Missing Certificate Pinning',
        securityImpact: 'Application is vulnerable to MITM attacks.',
        mitigation: 'Implement Certificate Pinning using OkHttp CertificatePinner or Network Security Config.',
        cwe: 'CWE-295',
      }));
    }

    return findings;
  }

  private analyzeComponents(manifest: any): AnalysisFinding[] {
    const findings: AnalysisFinding[] = [];
    const manifestStr = JSON.stringify(manifest);

    const exportedComponents = (manifestStr.match(/android:exported="true"/g) || []).length;

    if (exportedComponents > 0) {
      findings.push(this.createFinding({
        category: 'Component',
        severity: 'HIGH',
        filePath: 'AndroidManifest.xml',
        description: `${exportedComponents} exported components without protection`,
        technicalExplanation: 'Components declared with exported="true" without permission protection.',
        securityImpact: 'Attackers can invoke components directly, bypassing authentication.',
        mitigation: 'Use android:permission or set exported="false" when possible.',
        cwe: 'CWE-926',
      }));
    }
    return findings;
  }

  private analyzeStorage(strings: string[]): AnalysisFinding[] {
    const findings: AnalysisFinding[] = [];
    const riskyStorage = ['SharedPreferences', 'getSharedPreferences', 'MODE_WORLD_READABLE'];

    for (const str of strings) {
      if (riskyStorage.some(r => str.includes(r))) {
        findings.push(this.createFinding({
          category: 'Storage',
          severity: 'MEDIUM',
          filePath: 'classes.dex',
          description: 'Sensitive data may be stored in plaintext SharedPreferences',
          technicalExplanation: 'Application uses SharedPreferences for potentially sensitive data.',
          securityImpact: 'Data can be read from device filesystem or via backup.',
          mitigation: 'Use EncryptedSharedPreferences or DataStore with encryption.',
          cwe: 'CWE-312',
        }));
        break;
      }
    }
    return findings;
  }

  private analyzeWebView(strings: string[]): AnalysisFinding[] {
    const findings: AnalysisFinding[] = [];

    if (strings.some(s => s.includes('setJavaScriptEnabled(true)'))) {
      findings.push(this.createFinding({
        category: 'WebView',
        severity: 'HIGH',
        filePath: 'classes.dex',
        description: 'JavaScript enabled in WebView',
        technicalExplanation: 'WebView has JavaScript enabled, increasing attack surface.',
        securityImpact: 'XSS and remote code execution possible via malicious web content.',
        mitigation: 'Disable JavaScript unless absolutely required. Use setAllowFileAccess(false).',
        cwe: 'CWE-79',
      }));
    }
    return findings;
  }

  private analyzeNativeLibs(libs: any[]): AnalysisFinding[] {
    return libs.map(lib => this.createFinding({
      category: 'Native',
      severity: 'LOW',
      filePath: lib.path,
      description: `Native library loaded: ${lib.name}`,
      technicalExplanation: `ABI: ${lib.abi}. Native code increases attack surface.`,
      securityImpact: 'Native code vulnerabilities may be exploitable.',
      mitigation: 'Keep native libraries updated. Perform binary analysis.',
    }));
  }

  private analyzeLogging(strings: string[]): AnalysisFinding[] {
    const findings: AnalysisFinding[] = [];
    if (strings.some(s => s.includes('Log.d') || s.includes('Log.i') || s.includes('Log.v'))) {
      findings.push(this.createFinding({
        category: 'Logging',
        severity: 'MEDIUM',
        filePath: 'classes.dex',
        description: 'Verbose logging may expose sensitive data',
        technicalExplanation: 'Application uses debug logging statements.',
        securityImpact: 'Sensitive data may appear in logcat on production devices.',
        mitigation: 'Remove or guard all logging in release builds.',
        cwe: 'CWE-532',
      }));
    }
    return findings;
  }

  private analyzeAdditionalRules(parsed: any): AnalysisFinding[] {
    const findings: AnalysisFinding[] = [];

    // Root detection check
    if (!parsed.strings.some((s: string) => s.includes('isRooted') || s.includes('RootBeer'))) {
      findings.push(this.createFinding({
        category: 'Security Control',
        severity: 'MEDIUM',
        filePath: 'classes.dex',
        description: 'No root detection implemented',
        technicalExplanation: 'Application does not attempt to detect rooted devices.',
        securityImpact: 'Malware and tampering tools can run freely on rooted devices.',
        mitigation: 'Implement root detection using multiple methods + Play Integrity API.',
      }));
    }

    return findings;
  }

  private createFinding(partial: Partial<AnalysisFinding>): AnalysisFinding {
    return {
      id: 'find_' + Date.now() + Math.random().toString(36).slice(2, 9),
      category: partial.category || 'General',
      severity: partial.severity || 'MEDIUM',
      confidence: partial.confidence || 85,
      cwe: partial.cwe,
      owasp: partial.owasp,
      filePath: partial.filePath || 'unknown',
      className: partial.className,
      methodName: partial.methodName,
      lineNumber: partial.lineNumber,
      description: partial.description || '',
      technicalExplanation: partial.technicalExplanation || '',
      securityImpact: partial.securityImpact || '',
      mitigation: partial.mitigation || 'Review and apply security best practices.',
      references: partial.references || ['https://owasp.org/www-project-mobile-top-10/'],
    };
  }

  private calculateRiskScore(findings: AnalysisFinding[]): number {
    const weights = { CRITICAL: 25, HIGH: 12, MEDIUM: 5, LOW: 2 };
    let score = 0;
    findings.forEach(f => score += weights[f.severity] || 3);
    return Math.min(100, Math.max(10, Math.round(score)));
  }

  private countSeverities(findings: AnalysisFinding[]) {
    return {
      criticalCount: findings.filter(f => f.severity === 'CRITICAL').length,
      highCount: findings.filter(f => f.severity === 'HIGH').length,
      mediumCount: findings.filter(f => f.severity === 'MEDIUM').length,
      lowCount: findings.filter(f => f.severity === 'LOW').length,
    };
  }

  /**
   * Detect common unlock / premium bypass patterns (from catalog + runtime)
   */
  private detectCommonUnlockBypassPatterns(strings: string[]): AnalysisFinding[] {
    const findings: AnalysisFinding[] = [];

    // Use catalog patterns
    for (const pattern of PREMIUM_BYPASS_PATTERNS) {
      for (const str of strings) {
        if (pattern.regex.test(str)) {
          findings.push(this.createFinding({
            category: 'Premium Bypass',
            severity: 'CRITICAL',
            confidence: 96,
            filePath: 'classes.dex',
            description: `Vulnerable pattern: ${pattern.name}`,
            technicalExplanation: `Matched: "${str.substring(0, 75)}..."\n\nSmali example of this vulnerability:\n${pattern.smaliExample}`,
            securityImpact: pattern.risk + '\n\n' + pattern.bypassMethod,
            mitigation: pattern.fix,
            references: (pattern as any).references || ['https://developer.android.com/google/play/billing/security'],
          }));
          break;
        }
      }
    }

    // Additional runtime Smali-like patterns
    const runtimePatterns = [
      { regex: /const\/4\s+v\d+,\s*0x1.*return/i, desc: 'Classic Smali return true (0x1)' },
      { regex: /iput-boolean.*(premium|vip|unlock)/i, desc: 'Direct boolean assignment to premium flag' },
    ];

    for (const str of strings) {
      for (const p of runtimePatterns) {
        if (p.regex.test(str)) {
          findings.push(this.createFinding({
            category: 'Premium Bypass',
            severity: 'CRITICAL',
            confidence: 97,
            filePath: 'classes.dex (Smali)',
            description: `Bypassable Smali pattern: ${p.desc}`,
            technicalExplanation: `Raw pattern: "${str.substring(0, 70)}..."`,
            securityImpact: 'This is one of the easiest patterns to patch in Smali or hook with Frida.',
            mitigation: 'Completely remove client-side premium decision logic. All access control must happen on the server.',
          }));
          break;
        }
      }
    }

    return findings;
  }
}
