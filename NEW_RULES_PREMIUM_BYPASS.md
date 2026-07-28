# New Security Rules Added (Anti-Debug, Emulator, Premium Bypass)

## 1. Anti-Debug Detection
Detects common anti-debug strings:
- `isDebuggerConnected`, `Debug.waitForDebugger`, `android:debuggable`

**Risk**: Easily bypassed with Frida or by attaching debugger.

**Mitigation**: Combine native + Java checks. Never base security decisions on debug state.

## 2. Emulator Detection
Detects weak emulator checks (`goldfish`, `ranchu`, `sdk_gphone`, `Build.FINGERPRINT`, etc).

**Risk**: Emulators are heavily used for reverse engineering.

**Mitigation**: Use layered checks + Play Integrity API.

## 3. CRITICAL: Premium / VIP / Paid Feature Bypass (Most Important)

This is the **core addition** requested.

### Common Vulnerable Patterns Detected

| Pattern | Smali Example | How Attacker Bypasses | Proper Fix |
|---------|---------------|-----------------------|------------|
| `return true` for premium | `const/4 v0, 0x1` + `return v0` | Change 0x1 → 0x0 or Frida hook | **Server-side validation only** |
| Hardcoded boolean | `iput-boolean v0, ..., isPremium` | Patch the field | Never trust client boolean |
| SharedPreferences check | `getBoolean("isPremium")` | Edit via root/ADB | Validate on server every time |
| Always-true condition | `if-eqz v0, :premium_label` | Change branch | Remove client feature gating |
| Weak in-app billing | Client-only `purchase` check | Hook billing library | Verify purchase token on **your** server via Google Play Developer API |

### How the Tool Detects It
- String pool scanning
- Regex for common premium/VIP logic
- Smali-like patterns (`const/4 ... 0x1`, `iput-boolean`, `return true`)

### Recommended Architecture (Correct Way)

```
Client App                  Your Backend Server
   |                               |
   |--- Purchase Token ----------->|
   |                               |--- Validate with Google Play API
   |<--- "Premium: true" + sig <---|
   |                               |
   |--- Request Premium Feature -->|
   |     (with signed token)       |
   |                               |--- Re-validate subscription
   |<--- Allow / Deny <-------------|
```

**Never** decide "isPremium" on the client.

---

## Files Updated

- `advanced-rules.service.ts` — All new rules
- `analysis.service.ts` — Integration + Smali pattern detection
- `vulnerable-patterns.catalog.ts` — Detailed catalog with examples

All findings will appear with **CRITICAL** severity and very specific mitigation steps.
