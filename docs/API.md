# API Documentation

Base URL: `http://localhost:4000`

## Authentication

### Login
`POST /auth/login`

```json
{
  "email": "security@company.com",
  "password": "password123"
}
```

Response: `{ accessToken, refreshToken, user }`

### Get Profile
`GET /auth/me` (requires Bearer token)

## Projects
- `GET /projects`
- `POST /projects`

## Scans
- `GET /scans`
- `POST /scans`
- `POST /scans/:id/start`

## Findings
- `GET /findings?severity=CRITICAL&search=API`
- `GET /findings/:id`

## Reports
- `POST /reports/generate/:scanId` (body: `{ "format": "PDF" }`)

## Health
- `GET /health`

Swagger will be available at `/api/docs` (requires adding Swagger setup in NestJS).
