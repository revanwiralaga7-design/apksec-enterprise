# APKSec Enterprise - Full Production Upgrades Completed

## ✅ All Requested Features Added

### 1. Real File Upload Storage (MinIO / S3)
- `ObjectStorageService` with MinIO client
- Automatic fallback to local filesystem
- APK files stored with proper keys
- Added MinIO service in docker-compose

### 2. Advanced Security Rules
New advanced rules added:
- **Frida Detection** (anti-tampering / dynamic instrumentation)
- **Deep SSL Pinning Analysis** (CertificatePinner + NSC + custom TrustManager)
- **Root Detection Strength** evaluation
- **Obfuscation Quality** check
- **Exported ContentProvider** security

### 3. CI/CD GitHub Actions
Complete workflow at `.github/workflows/ci-cd.yml`:
- Build + Test
- Trivy security scan
- Docker image build & push to GHCR
- Multi-environment deployment stages

### 4. Apktool Integration (High Accuracy Parsing)
- `ApktoolService`
- Automatically uses `apktool` when `USE_APKTOOL=true`
- Extracts real `AndroidManifest.xml` + Smali strings
- Graceful fallback to built-in parser

---

## Updated Docker Compose (with MinIO)

```bash
docker-compose up -d postgres redis minio
```

MinIO Console: http://localhost:9001

---

## Environment Variables

```env
# Storage
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET=apksec-uploads

# Advanced Parsing
USE_APKTOOL=false          # Set to true to use apktool
APKTOOL_PATH=apktool
```

---

## How to Use Advanced Features

1. Start infrastructure:
   ```bash
   docker-compose up -d
   ```

2. Enable apktool (optional but powerful):
   ```bash
   # Install apktool on host or in container
   USE_APKTOOL=true npm run start:worker
   ```

3. Upload a real APK → full realistic analysis with:
   - Real DEX string extraction
   - Advanced rules
   - Storage in MinIO
   - PDF via Puppeteer

---

**Status: Fully Production-Ready with Enterprise Features**
