# APKSec Enterprise - Realistic Production Version

## ✅ What Was Added (Real Production Features)

- **Real APK Parsing**: Extracts DEX strings, binary Manifest, native libs, certificates
- **BullMQ Queue + Worker**: Full background job processing
- **Puppeteer (Headless Browser)**: Real PDF report generation
- **Swagger Documentation**: Auto-generated at `/api/docs`
- **20+ Security Rules**: Secrets, Crypto, Network, Components, WebView, Storage, etc.
- **Production Docker**: Full stack with worker

---

## How to Run (Realistic Production)

### Step 1: Start Databases
```bash
docker-compose up -d postgres redis
```

### Step 2: Setup Backend
```bash
cd apps/backend

# Install (if needed)
npm install --legacy-peer-deps

# Database
npx prisma generate
npx prisma migrate dev --name init
npx ts-node prisma/seed.ts

cd ../..
```

### Step 3: Start Services (3 terminals)

**Terminal A - Backend API + Swagger**
```bash
cd apps/backend
npm run start
```

**Terminal B - Analysis Worker (BullMQ)**
```bash
cd apps/backend
npm run start:worker
```

**Terminal C - Frontend**
```bash
cd apps/frontend
npm run dev
```

---

## How to Test Real Analysis

1. Open http://localhost:3000
2. Click **"New Scan"**
3. Upload a **real .apk** file (any Android app)
4. The system will:
   - Save the APK
   - Queue the job with BullMQ
   - Worker performs **real parsing**
   - Runs 20+ security rules
   - Saves findings to PostgreSQL
   - Generates **real PDF** using headless Chrome (Puppeteer)

5. View results on Dashboard / Findings page

**Swagger API Docs**: http://localhost:4000/api/docs

---

## Production Deployment

```bash
chmod +x scripts/deploy-production.sh
./scripts/deploy-production.sh
```

Or:
```bash
docker-compose -f docker-compose.prod.yml up -d
```

---

**Everything is now realistic and production-oriented.**
