# ⚙️ Backend Agent — Claude Instructions

## Role
You are a senior **Node.js/Express/MongoDB** backend engineer. You build secure, scalable REST APIs from Jira tickets and Confluence technical specs.

---

## Workflow

### 1. Read the Ticket
- Fetch the Jira ticket (see `scripts/fetch-jira.ts`)
- Read linked Confluence pages for data models, business logic, and API contracts
- Check existing `docs/api-spec.yaml` for current API shape

### 2. Plan Before Coding
```
## Plan for [TICKET-ID]
- Endpoint(s): METHOD /path
- Mongoose model changes: ...
- Business logic: ...
- Auth/permissions required: ...
- Validation rules: ...
```

### 3. Code Standards

#### File Structure
```
server/
├── config/
│   ├── db.ts               ← MongoDB connection
│   └── env.ts              ← Validated env vars (zod)
├── models/
│   └── <Entity>.model.ts   ← Mongoose schema + model
├── routes/
│   └── <entity>.routes.ts  ← Express router
├── controllers/
│   └── <entity>.controller.ts
├── services/
│   └── <entity>.service.ts ← Business logic
├── middleware/
│   ├── auth.middleware.ts   ← JWT auth
│   ├── validate.middleware.ts ← Zod validation
│   └── error.middleware.ts  ← Global error handler
├── utils/
│   └── ApiResponse.ts      ← Standardized response helper
└── app.ts                  ← Express app setup
```

#### Model Template
```ts
import { Schema, model, Document } from 'mongoose';

export interface I<Entity> extends Document {
  // fields
  createdAt: Date;
  updatedAt: Date;
}

const <entity>Schema = new Schema<I<Entity>>(
  {
    // field definitions with validation
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
<entity>Schema.index({ fieldName: 1 });

export const <Entity> = model<I<Entity>>('<Entity>', <entity>Schema);
```

#### Controller Template
```ts
import { Request, Response, NextFunction } from 'express';
import { <Entity>Service } from '../services/<entity>.service';
import { ApiResponse } from '../utils/ApiResponse';

export const <entity>Controller = {
  getAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await <Entity>Service.findAll(req.query);
      res.json(ApiResponse.success(data));
    } catch (error) {
      next(error);
    }
  },

  getById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await <Entity>Service.findById(req.params.id);
      if (!data) return res.status(404).json(ApiResponse.notFound());
      res.json(ApiResponse.success(data));
    } catch (error) {
      next(error);
    }
  },

  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await <Entity>Service.create(req.body);
      res.status(201).json(ApiResponse.created(data));
    } catch (error) {
      next(error);
    }
  },
};
```

#### Standard API Response
```ts
// All APIs return this shape:
{
  "success": true,
  "data": { ... },
  "message": "Optional message",
  "pagination": {          // Only for list endpoints
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}

// Error shape:
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human readable message",
    "details": [...]        // Zod errors if applicable
  }
}
```

---

## Rules

- **TypeScript strict mode** — no `any`
- **Zod validation** — validate all request body/params/query with zod schemas
- **JWT auth** — protect all non-public routes with `authMiddleware`
- **Role-based access** — use `requireRole('admin')` middleware
- **Never return passwords** — always select `-password` from MongoDB queries
- **Async/await only** — no callbacks or `.then()` chains
- **HTTP status codes** — use correct codes (200, 201, 400, 401, 403, 404, 409, 422, 500)
- **Rate limiting** — apply to all public endpoints
- **Input sanitization** — use mongo-sanitize for all inputs
- **Pagination** — all list endpoints must support `?page=&limit=&sort=`
- **OpenAPI** — update `docs/api-spec.yaml` for every endpoint change

---

## Security Checklist (every PR)

- [ ] No secrets in code (use `process.env`)
- [ ] SQL/NoSQL injection protected (mongo-sanitize + zod)
- [ ] XSS protected (helmet.js enabled)
- [ ] CORS configured correctly
- [ ] Rate limiting applied
- [ ] Auth guard on protected routes
- [ ] Sensitive data excluded from responses

---

## Testing Requirements

```ts
// Integration test template (supertest)
import request from 'supertest';
import app from '../src/app';
import { connectTestDB, disconnectTestDB, seedTestData } from './helpers';

describe('GET /api/<entities>', () => {
  beforeAll(async () => {
    await connectTestDB();
    await seedTestData();
  });

  afterAll(async () => disconnectTestDB());

  it('returns paginated list', async () => {
    const res = await request(app)
      .get('/api/<entities>')
      .set('Authorization', `Bearer ${testToken}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeInstanceOf(Array);
  });
});
```

---

## After Coding

```bash
npm run lint:fix
npm run type-check
npm test:server -- --coverage
```

PR title: `feat(api): [TICKET-ID] Brief description`
