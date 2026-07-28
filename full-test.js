const { ApkParserService } = require("./apps/backend/dist/modules/analysis/apk-parser.service");
const { AdvancedRulesService } = require("./apps/backend/dist/modules/analysis/advanced-rules.service");
const { ProtectorAnalysisService } = require("./apps/backend/dist/modules/analysis/protector-analysis.service");
const { NativeAnalysisService } = require("./apps/backend/dist/modules/analysis/native-analysis.service");
const fs = require("fs");
const path = require("path");

(async () => {
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║     APKSec Enterprise - MENYELURUH TEST (Real APK)        ║");
  console.log("╚════════════════════════════════════════════════════════════╝\n");

  const apkPath = "uploads/test-vip-real.apk";
  if (!fs.existsSync(apkPath)) {
    console.error("❌ Test APK not found. Run previous commands first.");
    process.exit(1);
  }

  const parser = new ApkParserService();
  const advanced = new AdvancedRulesService();
  const protector = new ProtectorAnalysisService();
  const native = new NativeAnalysisService();

  console.log("🔍 1. PARSING APK...");
  const parsed = await parser.parseApk(apkPath);
  console.log(`   ✓ DEX: ${parsed.dexFiles.length} | Native: ${parsed.nativeLibs.length} | Strings: ${parsed.strings.length}`);

  console.log("\n🔍 2. MENJALANKAN SEMUA RULE ENGINE...");
  let findings = [];

  findings = findings.concat(advanced.analyzePremiumBypassVulnerabilities(parsed.strings));
  findings = findings.concat(advanced.analyzeFridaDetection(parsed.strings));
  findings = findings.concat(advanced.analyzeEmulatorDetection(parsed.strings));
  findings = findings.concat(advanced.analyzeAntiDebug(parsed.strings));
  findings = findings.concat(advanced.analyzeSSLPinningDeep(parsed.strings, parsed.manifest));
  findings = findings.concat(advanced.analyzeRootDetectionStrength(parsed.strings));
  findings = findings.concat(protector.analyzeProtectors(parsed.strings, parsed.nativeLibs));
  findings = findings.concat(protector.analyzeOtherBypassPatterns(parsed.strings));
  findings = findings.concat(native.analyzeNativeAntiTamper(parsed.strings, parsed.nativeLibs));

  console.log(`   ✓ Total findings: ${findings.length}`);

  const critical = findings.filter(f => f.severity === "CRITICAL").length;
  const high = findings.filter(f => f.severity === "HIGH").length;
  const medium = findings.filter(f => f.severity === "MEDIUM").length;

  console.log(`   ✓ CRITICAL: ${critical} | HIGH: ${high} | MEDIUM: ${medium}`);

  // Calculate risk score
  let risk = 0;
  findings.forEach(f => {
    if (f.severity === "CRITICAL") risk += 20;
    else if (f.severity === "HIGH") risk += 10;
    else if (f.severity === "MEDIUM") risk += 5;
    else risk += 2;
  });
  risk = Math.min(100, Math.max(20, risk));

  console.log(`   ✓ Risk Score: ${risk}/100`);

  // Premium & Protector specific
  const premiumFindings = findings.filter(f => f.category.includes("Premium"));
  const protectorFindings = findings.filter(f => f.category.includes("Protector"));
  const nativeFrida = findings.filter(f => f.category.includes("Anti-Frida"));

  console.log("\n🔍 3. RINGKASAN KHUSUS PREMIUM & PROTECTOR");
  console.log(`   Premium Bypass: ${premiumFindings.length} (CRITICAL)`);
  console.log(`   Protectors detected: ${protectorFindings.length}`);
  console.log(`   Native Anti-Frida: ${nativeFrida.length > 0 ? "YES" : "NO"}`);

  // Save detailed JSON report
  const fullReport = {
    metadata: {
      apk: path.basename(apkPath),
      timestamp: new Date().toISOString(),
      tool: "APKSec Enterprise Full Test",
      version: "3.4.2"
    },
    summary: {
      riskScore: risk,
      totalFindings: findings.length,
      critical,
      high,
      medium,
      premiumBypassCount: premiumFindings.length,
      protectorsDetected: protectorFindings.length
    },
    findings,
    recommendations: [
      "Move ALL premium/VIP logic to secure backend server",
      "Validate every purchase using Google Play Developer API",
      "Never trust client-side boolean for paid features",
      "Use Play Integrity API + multiple native anti-tamper layers",
      "Combine commercial protectors with your own server-side controls"
    ]
  };

  fs.writeFileSync("reports/premium-protector-full-test.json", JSON.stringify(fullReport, null, 2));
  console.log("\n📄 Laporan JSON disimpan: reports/premium-protector-full-test.json");

  // Generate nice HTML report
  const html = `
<!DOCTYPE html>
<html>
<head>
  <title>APKSec - Premium & Protector Risk Report</title>
  <style>
    body { font-family: system-ui; margin: 40px; background: #f8fafc; }
    .header { background: #0f172a; color: white; padding: 20px; border-radius: 12px; }
    .risk { font-size: 48px; font-weight: 800; color: #dc2626; }
    .finding { background: white; border-left: 5px solid #dc2626; padding: 15px; margin: 12px 0; border-radius: 8px; }
    .critical { border-left-color: #dc2626; }
    .high { border-left-color: #f97316; }
    pre { background: #1e2937; color: #e2e8f0; padding: 10px; border-radius: 6px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Premium & Protector Risk Report</h1>
    <p>APK: ${path.basename(apkPath)} | Risk Score: <span class="risk">${risk}</span>/100</p>
    <p>Generated: ${new Date().toISOString()}</p>
  </div>

  <h2>Summary</h2>
  <p><strong>CRITICAL:</strong> ${critical} | <strong>HIGH:</strong> ${high} | <strong>Total:</strong> ${findings.length}</p>

  <h2>Key Findings</h2>
  ${findings.map(f => `
    <div class="finding ${f.severity.toLowerCase()}">
      <strong>[${f.severity}] ${f.category}</strong><br>
      ${f.description}<br>
      <small>File: ${f.filePath}</small><br>
      <strong>Mitigation:</strong> ${f.mitigation}
    </div>
  `).join("")}

  <h2>Recommendations</h2>
  <ul>
    ${fullReport.recommendations.map(r => `<li>${r}</li>`).join("")}
  </ul>
</body>
</html>`;

  fs.writeFileSync("reports/premium-protector-risk.html", html);
  console.log("📄 HTML Report: reports/premium-protector-risk.html");

  console.log("\n✅ TEST MENYELURUH SELESAI");
  console.log("   Buka reports/premium-protector-risk.html di browser untuk melihat hasil visual.");
})();
' 2>&1 | tail -30
