import { Injectable } from '@nestjs/common';

@Injectable()
export class ProtectorAnalysisService {
  analyzeProtectors(strings: string[], nativeLibs: any[]): any[] {
    const findings: any[] = [];
    const allText = [...strings, ...nativeLibs.map((l: any) => l.name || '')].join(' ').toLowerCase();

    const protectors = [
      {
        name: 'Liapp',
        signatures: ['liapp', 'liappprotect', 'com.liapp'],
        bypassDifficulty: 'Medium',
        knownBypasses: ['Frida hook on native checks', 'Patch libliapp.so', 'Xposed/LSPosed', 'Memory dump after decryption'],
        hardening: 'Use latest version + combine with server-side validation + strong anti-Frida native + Play Integrity API.'
      },
      {
        name: 'XingCode3',
        signatures: ['xingcode', 'com.xingcode', 'libxingcode'],
        bypassDifficulty: 'High',
        knownBypasses: ['Advanced Frida native scripts', 'Emulator + custom kernel', 'Memory dumping + repack'],
        hardening: 'Keep updated. Combine with Play Integrity + custom native anti-tamper + server validation.'
      },
      {
        name: 'G-Presto (NHN)',
        signatures: ['gpresto', 'nhn', 'com.nhn.gpresto'],
        bypassDifficulty: 'Medium-High',
        knownBypasses: ['Frida + native hook', 'Patch protection library', 'Custom Frida gadget'],
        hardening: 'Server-side feature flags + strong obfuscation + runtime integrity + anti-Frida.'
      },
      {
        name: 'NHN AppGuard',
        signatures: ['appguard', 'nhn.appguard', 'libappguard'],
        bypassDifficulty: 'Medium',
        knownBypasses: ['Magisk + modules', 'Public Frida scripts', 'Static analysis + patch'],
        hardening: 'Combine with other layers. Always validate critical actions on server.'
      },
      {
        name: 'Pairip',
        signatures: ['pairip', 'com.pairip', 'libpairipcore'],
        bypassDifficulty: 'High (recent versions)',
        knownBypasses: ['Advanced memory dumping', 'Custom loaders (older versions)'],
        hardening: "Google's protection. Still combine with your own server-side checks + Play Integrity."
      }
    ];

    for (const p of protectors) {
      const detected = p.signatures.some(sig => allText.includes(sig));
      if (detected) {
        findings.push({
          category: 'Protector Detection',
          severity: 'LOW',
          confidence: 88,
          filePath: 'Native + Strings',
          description: `${p.name} protector detected`,
          technicalExplanation: `Signatures matched for ${p.name}.`,
          securityImpact: `Bypass difficulty: ${p.bypassDifficulty}. Multiple public bypass techniques exist.`,
          mitigation: p.hardening,
          knownBypasses: p.knownBypasses,
          protectorName: p.name
        });
      }
    }
    return findings;
  }

  analyzeOtherBypassPatterns(strings: string[]): any[] {
    const findings: any[] = [];
    const patterns = [
      { regex: /removeAds|disableAds|adsRemoved/i, name: 'Ads Removal Logic', severity: 'HIGH' },
      { regex: /unlimited|infiniteMoney|unlimitedCoins/i, name: 'Unlimited Resources Logic', severity: 'CRITICAL' },
      { regex: /godMode|invincible|noDamage/i, name: 'God Mode / Cheat Logic', severity: 'HIGH' },
      { regex: /unlockAll|allLevels|fullVersion/i, name: 'Full Unlock Logic', severity: 'CRITICAL' },
    ];

    for (const str of strings) {
      for (const p of patterns) {
        if (p.regex.test(str)) {
          findings.push({
            category: 'Bypassable Game Logic',
            severity: p.severity,
            confidence: 85,
            filePath: 'classes.dex',
            description: `Weak ${p.name} detected`,
            technicalExplanation: `Pattern: "${str.substring(0, 65)}..."`,
            securityImpact: 'Client-side only logic that is trivial to hook or patch.',
            mitigation: 'All progression, economy, and unlock logic must be controlled and validated on the server.'
          });
          break;
        }
      }
    }
    return findings;
  }
}
