# Deployment Guide

## Quick Start (Local)

```bash
# 1. Install dependencies
npm install

# 2. Setup environment
cp .env.example .env

# 3. Start databases
docker-compose up -d postgres redis

# 4. Migrate database
cd apps/backend && npx prisma migrate dev && npx prisma generate

# 5. Start everything
npm run dev
```

## Production Deployment

1. Build images:
```bash
docker-compose -f docker-compose.yml build
```

2. Deploy with:
```bash
docker-compose up -d
```

## Environment Variables

See `.env.example`

## HTTPS & Production

- Use the included Nginx config with Let's Encrypt
- Set `NODE_ENV=production`
- Use strong JWT secrets
- Enable S3 / MinIO for object storage

## Health Checks

- Backend: `GET /health`
- Frontend: Built-in
- Worker: Logs monitoring
