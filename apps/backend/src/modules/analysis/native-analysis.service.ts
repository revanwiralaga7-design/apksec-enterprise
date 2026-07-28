import { Injectable } from '@nestjs/common';

@Injectable()
export class NativeAnalysisService {
  /**
   * Deep detection for Anti-Frida, Anti-Emulator, and other native anti-tamper techniques.
   */
  analyzeNativeAntiTamper(strings: string[], nativeLibs: any[]): any[] {
    const findings: any[] = [];
    const allText = (strings.join(' ') + ' ' + nativeLibs.map((l: any) => l.name || '').join(' ')).toLowerCase();

    // === ADVANCED ANTI-FRIDA DETECTION ===
    const fridaPatterns = [
      'frida', 'frida-gadget', 'gum-js-loop', 'frida-agent', 'libfrida',
      'frida-server', 'gumscript', 'frida-trace', 'frida-inject',
      '/data/local/tmp/frida', 'frida-helper', 'stetho', 'xposed'
    ];
    const fridaMatches = fridaPatterns.filter(p => allText.includes(p)).length;

    if (fridaMatches >= 1) {
      findings.push({
        category: 'Native Anti-Frida',
        severity: fridaMatches >= 3 ? 'HIGH' : 'MEDIUM',
        confidence: 85,
        filePath: 'lib/*.so + strings',
        description: `Anti-Frida / dynamic instrumentation detection (${fridaMatches} indicators)`,
        technicalExplanation: `Detected common Frida artifacts in native libraries or strings.`,
        securityImpact: 'Frida is the primary tool used to bypass commercial protectors and client-side checks.',
        mitigation: 
          'Implement multi-layered native anti-Frida:\n' +
          '• Check /proc/self/maps and /proc/self/status for frida\n' +
          '• Use ptrace self-tracing + anti-ptrace bypass protection\n' +
          '• Detect frida-gadget in JNI_OnLoad\n' +
          '• Add timing-based and thread-count checks\n' +
          '• Combine with Play Integrity API (MEETS_STRONG_INTEGRITY)',
        knownBypasses: ['Advanced Frida scripts', 'Custom gadget renaming', 'Memory patching']
      });
    }

    // === ADVANCED ANTI-EMULATOR NATIVE ===
    const emuPatterns = [
      'qemu', 'goldfish', 'ranchu', 'emulator', 'genymotion', 'sdk_gphone',
      'android_x86', 'vbox', 'virtualbox', 'bluestacks', 'nox', 'memu',
      'ro.kernel.qemu', 'ro.hardware', 'ro.product.device'
    ];
    const emuMatches = emuPatterns.filter(p => allText.includes(p)).length;

    if (emuMatches >= 1) {
      findings.push({
        category: 'Native Anti-Emulator',
        severity: 'MEDIUM',
        confidence: 80,
        filePath: 'Native code',
        description: `Native-level emulator / VM detection (${emuMatches} signatures)`,
        technicalExplanation: 'Multiple emulator indicators found in native layer.',
        securityImpact: 'Emulators are heavily used for automated testing and reverse engineering.',
        mitigation: 
          'Use layered native checks:\n' +
          '• Read /proc/cpuinfo, /proc/self/status\n' +
          '• Check sensor availability and values\n' +
          '• Validate telephony manager properties\n' +
          '• Use Play Integrity API instead of (or in addition to) custom checks',
      });
    }

    // === WEAK OR MISSING NATIVE PROTECTION ===
    const hasNativeProtection = allText.includes('anti') || allText.includes('detect') || 
                                allText.includes('ptrace') || allText.includes('integrity');
    if (!hasNativeProtection && nativeLibs.length > 0) {
      findings.push({
        category: 'Native Protection',
        severity: 'LOW',
        confidence: 60,
        filePath: 'Native libraries',
        description: 'Native libraries present but no obvious anti-tamper protection detected',
        technicalExplanation: 'App ships native code without visible hardening.',
        securityImpact: 'Native code is easier to analyze and patch.',
        mitigation: 'Add native anti-tamper, obfuscation (e.g. O-LLVM or commercial), and runtime integrity checks.',
      });
    }

    return findings;
  }
}
