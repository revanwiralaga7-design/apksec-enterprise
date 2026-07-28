/**
 * Vulnerable Patterns Catalog - Expanded
 * Covers Premium, Ads, Resources, Cheats, and common bypass targets.
 */

export const PREMIUM_BYPASS_PATTERNS = [
  {
    name: "Direct return true for premium",
    regex: /return\s+true;?\s*\/\/\s*(premium|vip|pro|unlock|paid)/i,
    smaliExample: `const/4 v0, 0x1\nreturn v0`,
    risk: "CRITICAL",
    bypassMethod: "Smali patch (0x1 → 0x0) or Frida",
    fix: "Move all premium checks to server + validate purchase tokens.",
    references: ["https://developer.android.com/google/play/billing/security"]
  },
  {
    name: "Hardcoded boolean premium flag",
    regex: /(premium|vip|isPro|unlocked|purchased|licensed)\s*=\s*(true|1)/i,
    smaliExample: `iput-boolean v0, p0, ...;->isPremium:Z`,
    risk: "CRITICAL",
    bypassMethod: "Memory patch or static edit",
    fix: "Never trust client-side flags. Re-validate on server.",
    references: ["https://owasp.org/www-project-mobile-top-10/"]
  },
  {
    name: "Weak SharedPreferences / DataStore premium check",
    regex: /getBoolean.*(premium|vip|pro|unlock)|"isPremium"/i,
    risk: "HIGH",
    bypassMethod: "ADB, root editor, backup modification",
    fix: "Do not use local storage for access control decisions.",
    references: []
  },
  {
    name: "Always-true condition for paid feature",
    regex: /if\s*\(\s*(true|1\s*==\s*1|0x1)\s*\)/i,
    risk: "CRITICAL",
    bypassMethod: "Change branch instruction in Smali",
    fix: "Remove client-side gating completely.",
    references: []
  }
];

export const OTHER_BYPASS_PATTERNS = [
  {
    name: "Ads Removal Logic",
    regex: /removeAds|disableAds|adsRemoved|noAds/i,
    risk: "HIGH",
    bypassMethod: "Hook ad methods or patch boolean",
    fix: "Control ad display from server. Never trust client."
  },
  {
    name: "Unlimited Resources / Currency",
    regex: /unlimited|infiniteMoney|unlimitedCoins|freeGems/i,
    risk: "CRITICAL",
    bypassMethod: "Memory editing or Frida",
    fix: "All economy must be server-authoritative."
  },
  {
    name: "God Mode / Invincibility",
    regex: /godMode|invincible|noDamage|immortal/i,
    risk: "HIGH",
    bypassMethod: "Patch health or damage methods",
    fix: "Validate game state on server for competitive features."
  },
  {
    name: "Full Unlock / All Content",
    regex: /unlockAll|allLevels|allCharacters|fullVersion/i,
    risk: "CRITICAL",
    bypassMethod: "Static patch or hook",
    fix: "Server-side entitlement checks only."
  }
];
