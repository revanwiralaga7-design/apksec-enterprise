#!/bin/bash
set -e

echo "🚀 APKSec Enterprise - Production Deployment"
echo "============================================"

# 1. Build everything
echo "📦 Building frontend and backend..."
npm run build

# 2. Build Docker images
echo "🐳 Building Docker images..."
docker-compose -f docker-compose.prod.yml build

# 3. Start services
echo "🔄 Starting production stack..."
docker-compose -f docker-compose.prod.yml up -d

echo ""
echo "✅ Deployment complete!"
echo ""
echo "Frontend:  https://localhost (or your domain)"
echo "Backend:   https://localhost/api"
echo "Swagger:   https://localhost/api/docs"
echo "Worker:    Running in background"
echo ""
echo "To view logs:"
echo "  docker-compose -f docker-compose.prod.yml logs -f"
