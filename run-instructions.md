# APKSec Enterprise - Run Instructions

## Prerequisites
- Node.js 20+
- Docker & Docker Compose
- npm

## Quick Start

### 1. Install dependencies
```bash
cd /home/user/apksec-enterprise
npm install
```

### 2. Start databases
```bash
docker-compose up -d postgres redis
```

### 3. Backend setup
```bash
cd apps/backend
npx prisma migrate dev
npx prisma generate
cd ../..
```

### 4. Start development servers
```bash
npm run dev
```

### 5. Open the app
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- Health: http://localhost:4000/health

## Production Build
```bash
npm run build
docker-compose up -d
```

## Default Login
- Email: security@company.com
- Password: password123 (demo only)

All analysis is defensive and focused on recommendations only.
