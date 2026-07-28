# APKSec Enterprise Architecture

## Overview
APKSec Enterprise is a modular, scalable static security analysis platform for Android applications.

## Architecture Layers

### Frontend (Next.js 15)
- Modern React 19 + TypeScript
- TanStack Query for data fetching
- Zustand for state management
- shadcn/ui + Tailwind
- Monaco Editor for code inspection

### Backend (NestJS)
- Clean modular architecture
- Prisma ORM + PostgreSQL
- Redis + BullMQ for queues
- JWT + RBAC

### Analysis Engine
- Multi-stage static analysis:
  1. APK Parsing & Extraction
  2. Manifest Analysis
  3. Smali / DEX Indexing
  4. Rule-based Security Checks
  5. Native Library Analysis

### Data Flow
Upload → Validation → Queue → Analysis Worker → Findings → Report Generation

## Key Principles
- **Defensive only**: No exploit code generation
- **Privacy-first**: Files analyzed in isolated workers
- **Scalable**: Horizontal scaling of analysis workers
- **Auditability**: Full audit logging
