import { Injectable } from '@nestjs/common';

@Injectable()
export class AdvancedRulesService {
  // ==================== EXISTING + NEW ADVANCED RULES ====================

  analyzeFridaDetection(strings: string[]): any[] {
    const findings: any[] = [];
    const frida = ['frida', 'frida-gadget', 'gum-js-loop', 'frida-agent', 'libfrida'];
    for (const str of strings) {
      if (frida.some(f => str.toLowerCase().includes(f))) {
        findings.push(this.makeFinding('Anti-Tampering', 'HIGH', 'classes.dex', 
          'Frida detection / anti-hooking strings found',
          `String: ${str}`, 
          'Frida can be used to bypass client-side checks. Detection itself is often weak.',
          'Use multiple layers + native anti-Frida + Play Integrity API. Never trust client for security decisions.'));
        break;
      }
    }
    return findings;
  }

  analyzeSSLPinningDeep(strings: string[], manifest: any): any[] {
    const findings: any[] = [];
    const hasPinning = strings.some(s => s.includes('CertificatePinner') || s.includes('pin-sha256'));
    const hasNSC = JSON.stringify(manifest).includes('networkSecurityConfig');

    if (!hasPinning && !hasNSC) {
      findings.push(this.makeFinding('Network', 'CRITICAL', 'classes.dex + AndroidManifest.xml',
        'No Certificate Pinning detected (deep scan)',
        'Neither OkHttp pinning nor Network Security Config pins found.',
        'MITM attacks possible on all network traffic.',
        'Implement strong pinning (OkHttp + NSC) with backup pins.'));
    }
    return findings;
  }

  analyzeRootDetectionStrength(strings: string[]): any[] {
    const checks = strings.filter(s => s.includes('isRooted') || s.includes('RootBeer') || s.includes('su '));
    if (checks.length > 0 && checks.length < 3) {
      return [this.makeFinding('Anti-Tampering', 'MEDIUM', 'classes.dex',
        'Weak root detection',
        `Only ${checks.length} root checks found.`,
        'Easy to bypass with Magisk + modules.',
        'Use Play Integrity API + multiple native + Java checks.')];
    }
    return [];
  }

  analyzeObfuscationQuality(strings: string[]): any[] {
    const hasR8 = strings.some(s => s.includes('R8') || s.includes('ProGuard'));
    if (!hasR8) {
      return [this.makeFinding('Obfuscation', 'MEDIUM', 'classes.dex',
        'Weak or missing obfuscation',
        'No strong R8/ProGuard evidence.',
        'Reverse engineering is trivial.',
        'Enable full R8 obfuscation + minify + shrinkResources in release.')];
    }
    return [];
  }

  analyzeExportedProviders(strings: string[], manifest: any): any[] {
    if (JSON.stringify(manifest).includes('ContentProvider') && 
        JSON.stringify(manifest).includes('android:exported="true"')) {
      return [this.makeFinding('Component', 'HIGH', 'AndroidManifest.xml',
        'Exported ContentProvider without protection',
        'ContentProvider is exported.',
        'Data leakage or injection possible.',
        'Protect with signature permissions or set exported=false.')];
    }
    return [];
  }

  // ==================== NEW RULES REQUESTED ====================

  analyzeAntiDebug(strings: string[]): any[] {
    const patterns = ['isDebuggerConnected', 'Debug.isDebuggerConnected', 'waitForDebugger', 'android:debuggable'];
    for (const str of strings) {
      if (patterns.some(p => str.includes(p))) {
        return [this.makeFinding('Anti-Debug', 'MEDIUM', 'classes.dex',
          'Anti-debug logic detected',
          `Pattern: ${str}`,
          'Bypassable with Frida or debugger attachment.',
          'Combine native + Java checks. Move critical logic to server. Never rely only on anti-debug for security.')];
      }
    }
    return [];
  }

  analyzeEmulatorDetection(strings: string[]): any[] {
    const indicators = ['emulator', 'goldfish', 'ranchu', 'genymotion', 'sdk_gphone', 'Build.FINGERPRINT'];
    let count = 0;
    for (const str of strings) {
      if (indicators.some(i => str.toLowerCase().includes(i.toLowerCase()))) count++;
    }
    if (count > 0 && count < 4) {
      return [this.makeFinding('Anti-Emulator', 'MEDIUM', 'classes.dex',
        'Weak emulator detection',
        `Only ${count} indicators found.`,
        'Emulators widely used for reversing and automated attacks.',
        'Use layered checks + Play Integrity API.')];
    }
    return [];
  }

  analyzePremiumBypassVulnerabilities(strings: string[]): any[] {
    const findings: any[] = [];

    const patterns = [
      { regex: /isPremium|isVIP|isPro|hasPremium|premiumUser|isUnlocked/i, name: 'Premium flag check' },
      { regex: /return\s+true;?\s*\/\/\s*(premium|vip|unlock|pro)/i, name: 'Hardcoded return true' },
      { regex: /(premium|vip|unlocked|pro)\s*=\s*(true|1)/i, name: 'Hardcoded boolean' },
      { regex: /if\s*\(\s*(true|1\s*==\s*1|0x1)\s*\)/i, name: 'Always-true condition' },
      { regex: /getBoolean\s*\(\s*"[^"]*(premium|vip|pro)/i, name: 'SharedPreferences premium check' },
    ];

    for (const str of strings) {
      for (const p of patterns) {
        if (p.regex.test(str)) {
          findings.push(this.makeFinding('Premium Bypass', 'CRITICAL', 'classes.dex',
            `Weak ${p.name} — easily bypassable`,
            `Found: "${str.substring(0, 80)}..."`,
            'Can be bypassed instantly with Smali patch or Frida:\n• Change const/4 v0, 0x1 to 0x0\n• Hook: isPremium = () => true',
            'CRITICAL: Move ALL premium logic to backend.\n' +
            '- Validate Google Play purchase tokens on your server.\n' +
            '- Never trust client-side booleans.\n' +
            '- Re-check subscription status on every premium action.'));
          break;
        }
      }
    }

    // Direct dangerous return true
    if (strings.some(s => /return true/.test(s) && /(premium|vip|pro|unlock)/i.test(s))) {
      findings.push(this.makeFinding('Premium Bypass', 'CRITICAL', 'classes.dex',
        'Method directly returns true for premium/VIP',
        'Extremely common and trivial to patch.',
        'Bypassable in < 30 seconds.',
        'Remove the method. All premium features must be server-validated.'));
    }

    return findings;
  }

  analyzeTamperingRisks(strings: string[]): any[] {
    if (strings.some(s => s.includes('getPackageManager') || s.includes('verifySignature'))) {
      return [this.makeFinding('Anti-Tampering', 'MEDIUM', 'classes.dex',
        'Signature/installer verification present',
        'Common but often weak implementation.',
        'Easily bypassed with patched APK or Frida.',
        'Move verification to server + use Play Integrity API + native checks.')];
    }
    return [];
  }

  analyzeInsecureRandomForLicense(strings: string[]): any[] {
    if (strings.some(s => (s.includes('Random') || s.includes('Math.random')) && 
                          (s.includes('license') || s.includes('premium') || s.includes('vip')))) {
      return [this.makeFinding('Premium Bypass', 'HIGH', 'classes.dex',
        'Insecure random used for premium decision',
        'Client-side randomness for licensing.',
        'Predictable or forceable premium state.',
        'All licensing decisions must be made on the server with cryptographic signatures.')];
    }
    return [];
  }

  // Helper
  private makeFinding(category: string, severity: string, file: string, desc: string, tech: string, impact: string, mitigation: string) {
    return {
      category,
      severity,
      confidence: 85,
      filePath: file,
      description: desc,
      technicalExplanation: tech,
      securityImpact: impact,
      mitigation,
      cwe: 'CWE-693',
      owasp: 'M4',
      references: ['https://owasp.org/www-project-mobile-top-10/']
    };
  }
}
