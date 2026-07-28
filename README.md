# APKSec Enterprise

**Enterprise-grade Static Security Analysis Platform for Android Applications**

Production-ready platform for security engineers, developers, and QA teams. Performs deep static analysis on APK files with real parsing, background workers, advanced security rules, and professional reporting.

![Dashboard](docs/screenshots/dashboard.png)
![Premium Bypass Risk](docs/screenshots/premium-risk.png)

## Key Features

### Core Analysis
- Real APK parsing (DEX strings, Manifest, Native libs, Certificate)
- 30+ security rules (Secrets, Crypto, Network, Components, Logging, etc.)
- **Premium / VIP Bypass Detection** (the most common client-side bypass patterns)
- **Protector Analysis** (Liapp, XingCode3, G-Presto/NHN, AppGuard, Pairip)
- Deep Native Anti-Frida & Anti-Emulator detection
- Anti-Debug, Emulator, Tampering, Obfuscation checks

### Modern UI & Visualization
- Enterprise dashboard with charts (Recharts)
- Dedicated **Premium Bypass & Protector Risk** page with:
  - Bar & Pie charts
  - Detailed bypass patterns + Smali examples
  - Known hacker bypass techniques
  - Strong mitigation recommendations
- Code Explorer with Monaco Editor
- Full findings with CWE + OWASP mapping

### Infrastructure & Scalability
- BullMQ background workers for analysis
- MinIO / S3 object storage for APK files
- Prisma + PostgreSQL
- JWT + RBAC (Admin, Security Analyst, Developer, Viewer)
- Docker Compose (dev + production)
- Swagger API docs

### Reporting
- Export JSON, HTML, PDF (Puppeteer)
- Special **Premium & Protector Risk** report

## Tech Stack

**Frontend**
- Next.js 15 + React 19 + TypeScript
- Tailwind + shadcn/ui
- TanStack Query + Zustand + Recharts + Monaco Editor

**Backend**
- NestJS + TypeScript
- Prisma + PostgreSQL
- Redis + BullMQ
- MinIO / S3
- Puppeteer for PDF

## Quick Start (Local)

```bash
git clone https://github.com/revanwiralaga7-design/apksec-enterprise.git
cd apksec-enterprise
npm install

# Start databases + MinIO
docker-compose up -d postgres redis minio

# Backend
cd apps/backend
npx prisma migrate dev
npx prisma generate
npx ts-node prisma/seed.ts

# Terminal 1 - API
npm run start

# Terminal 2 - Worker
npm run start:worker

# Terminal 3 - Frontend
cd ../frontend
npm run dev
```

- Frontend: http://localhost:3000
- Backend: http://localhost:4000
- Swagger: http://localhost:4000/api/docs
- MinIO Console: http://localhost:9001

## Special Pages

- `/premium-risk` — Visual analysis of Premium Bypass + Protectors (with charts)

## Security Philosophy

**100% Defensive**

- Only detects weaknesses
- Provides mitigation recommendations
- Never generates exploit code, bypass instructions, or patches for attackers

## Production Deployment

```bash
# Build + Deploy
./scripts/deploy-production.sh
```

Or use `docker-compose -f docker-compose.prod.yml up -d`

## Documentation

- [Architecture](./docs/ARCHITECTURE.md)
- [Deployment](./docs/DEPLOYMENT.md)
- [Full Test Report](./reports/full-test-report.html) (open in browser)
- API Docs via Swagger

## Screenshots

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Premium Bypass & Protector Risk Page
![Premium Risk](docs/screenshots/premium-risk.png)

### Code Explorer
![Code Explorer](docs/screenshots/code-explorer.png)

## License

For internal / enterprise security teams.

---

**Built with ❤️ for Android security teams who want real defensive tools.**
