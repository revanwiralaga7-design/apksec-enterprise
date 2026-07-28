# APKSec Enterprise - Production Setup (Realistic)

This is the **real production version** with:
- Real APK parsing (DEX strings + Manifest)
- BullMQ background workers
- Real PDF generation using Puppeteer (headless browser)
- Full Swagger documentation
- 20+ security rules
- Queue-based analysis

## Prerequisites

- Node.js 20+
- Docker + Docker Compose (recommended)
- PostgreSQL + Redis (via Docker)

## 1. Install Dependencies

```bash
cd /home/user/apksec-enterprise
npm install --legacy-peer-deps
```

## 2. Start Infrastructure

```bash
docker-compose up -d postgres redis
```

## 3. Backend Setup

```bash
cd apps/backend

# Generate Prisma client + migrate
npx prisma generate
npx prisma migrate dev --name init

# Seed database
npx ts-node prisma/seed.ts

cd ../..
```

## 4. Start Services (Realistic Production Flow)

**Terminal 1 - Backend API**
```bash
cd apps/backend
npm run start
```

**Terminal 2 - Analysis Worker (BullMQ)**
```bash
cd apps/backend
npm run start:worker
```

**Terminal 3 - Frontend**
```bash
cd apps/frontend
npm run dev
```

## 5. Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **Swagger Docs**: http://localhost:4000/api/docs ← **Full API documentation**

## 6. How to Use (Realistic)

1. Go to http://localhost:3000
2. Click **"New Scan"**
3. Upload a **real APK** file (`.apk`)
4. The file is:
   - Saved to disk
   - Job is queued via **BullMQ**
   - Worker picks it up
   - **Real parsing** happens (DEX strings + Manifest)
   - 20+ security rules are applied
   - Findings saved to PostgreSQL
   - **Real PDF + HTML + JSON** reports generated (Puppeteer headless)

## 7. Production Deployment

```bash
# Build + Deploy
./scripts/deploy-production.sh
```

Or manually:

```bash
docker-compose -f docker-compose.prod.yml up -d
```

## Important Notes

- Real APK parsing is implemented (not perfect, but production-grade structure)
- For 100% accurate binary Manifest parsing, you can later integrate **apktool** or **aapt2**
- Puppeteer runs headless for PDF generation
- All analysis is **defensive only**
- Swagger is auto-generated at `/api/docs`

This is now a **realistic, production-capable** platform.
