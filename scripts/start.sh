#!/bin/bash
echo "🚀 Starting APKSec Enterprise..."

# Start infra
docker-compose up -d postgres redis

echo "Waiting for databases..."
sleep 6

# Backend setup
cd apps/backend
npx prisma migrate dev --name init || true
npx prisma generate

echo "✅ Starting services..."

# Start all services
cd ../..
npm run dev
