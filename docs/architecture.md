# System Architecture

## Overview
MERN stack application with AI-driven development workflow.

```
┌─────────────────────────────────────────────────────────┐
│                      CLIENT (React/TS)                    │
│   Redux Toolkit │ React Query │ React Router v6          │
│   Tailwind CSS  │ Shadcn/UI   │ Axios                    │
└───────────────────────┬─────────────────────────────────┘
                        │ HTTPS / REST / JSON
┌───────────────────────▼─────────────────────────────────┐
│                  API GATEWAY (Express/TS)                 │
│   Helmet │ CORS │ Rate Limit │ Morgan │ Compression      │
│   ┌──────────────────────────────────────────────┐      │
│   │ Routes → Controllers → Services → Models     │      │
│   └──────────────────────────────────────────────┘      │
│   JWT Auth Middleware │ Zod Validation │ Error Handler   │
└───────────────────────┬─────────────────────────────────┘
                        │ Mongoose ODM
┌───────────────────────▼─────────────────────────────────┐
│                    MongoDB Atlas                          │
│   Collections: users, [feature-entities]                 │
│   Indexes: email(unique), createdAt(-1)                  │
└─────────────────────────────────────────────────────────┘
```

## Tech Stack

### Frontend
- **Framework**: React 18 + TypeScript 5
- **Build**: Vite
- **State**: Redux Toolkit + React Query (server state)
- **Routing**: React Router v6
- **UI**: Tailwind CSS + shadcn/ui
- **HTTP**: Axios with interceptors
- **Forms**: React Hook Form + Zod
- **Tests**: Vitest + React Testing Library + Playwright

### Backend
- **Runtime**: Node.js 20 LTS
- **Framework**: Express.js 4
- **Language**: TypeScript 5
- **DB**: MongoDB + Mongoose
- **Auth**: JWT (access + refresh tokens)
- **Validation**: Zod
- **Security**: Helmet, CORS, express-rate-limit, mongo-sanitize
- **Tests**: Vitest + Supertest + mongodb-memory-server

### DevOps
- **CI/CD**: GitHub Actions
- **Containerization**: Docker + Docker Compose
- **Environment**: dotenv + zod env validation

## API Standards
- Base URL: `/api/v1`
- Auth: `Authorization: Bearer <token>`
- Content-Type: `application/json`
- Versioning: URL path (`/v1`, `/v2`)

## Security Architecture
- HTTP-only cookies for refresh tokens
- Access tokens (15min) + Refresh tokens (7d)
- RBAC: `user | admin | superadmin`
- All inputs sanitized via mongo-sanitize + Zod
