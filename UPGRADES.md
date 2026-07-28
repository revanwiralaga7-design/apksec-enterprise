# APKSec Enterprise - Major Production Upgrades

## ✅ All Requested Features Implemented

### 1. Real File Upload Storage (MinIO / S3)
- New `ObjectStorageService` using MinIO client
- Automatic fallback to local storage when MinIO is unavailable
- APK files are stored with proper object keys: `apks/{scanId}/{filename}`
- Presigned URLs supported
- Added MinIO service in `docker-compose.yml`

### 2. Advanced Security Rules
New `AdvancedRulesService` with:
- **Frida Detection** (Anti-Tampering)
- **Deep SSL Pinning Analysis** (CertificatePinner + Network Security Config + Custom TrustManager)
- **Root Detection Strength** analysis
- **Obfuscation Quality** check
- **Exported ContentProvider** detection

### 3. CI/CD GitHub Actions Workflow
Created `.github/workflows/ci-cd.yml`:
- Build + Test (Frontend + Backend)
- Security scan with Trivy
- Docker image build & push to GHCR
- Staging / Production deployment stages

### 4. Apktool Integration (High-Accuracy Parsing)
- New `ApktoolService`
- Tries to decompile APK using `apktool` when `USE_APKTOOL=true`
- Falls back gracefully to built-in parser
- Extracts better `AndroidManifest.xml` and Smali strings
- Controlled via environment variable

---

## Updated Architecture

```
Upload → Storage Service (MinIO/S3 or local) → BullMQ Queue → 
Analysis Worker → (Apktool + Built-in Parser) + Advanced Rules → 
Findings + PDF Report (Puppeteer)
```

---

## How to Enable Full Features

### Enable MinIO + Real Storage
Already included in `docker-compose.yml`.

Start it:
```bash
docker-compose up -d minio
```

Access MinIO Console: http://localhost:9001 (minioadmin / minioadmin)

### Enable Apktool (for maximum parsing accuracy)

1. Install apktool on the worker machine:
   ```bash
   # macOS
   brew install apktool

   # Linux (Ubuntu example)
   sudo apt install apktool
   ```

2. Set environment variable:
   ```bash
   USE_APKTOOL=true
   ```

In Docker, set it in `docker-compose.yml` or `.env`.

---

## New Environment Variables

```env
# Storage
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET=apksec-uploads

# Advanced Analysis
USE_APKTOOL=false
APKTOOL_PATH=apktool
```

---

## Files Added/Modified

- `apps/backend/src/modules/storage/object-storage.service.ts`
- `apps/backend/src/modules/analysis/advanced-rules.service.ts`
- `apps/backend/src/modules/analysis/apktool.service.ts`
- `.github/workflows/ci-cd.yml`
- `docker-compose.yml` (added MinIO)
- Updated `analysis.service.ts` with all new integrations

---

**Status: Production-Ready with Advanced Capabilities**
