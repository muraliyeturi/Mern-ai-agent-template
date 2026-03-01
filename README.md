# 🤖 automated-development

An AI-powered development workspace where Claude autonomously reads **Jira** tickets, pulls **Confluence** specs, and generates production-ready **MERN + TypeScript** code.

---

## 🧠 How It Works

```
Jira Sprint  →  Claude reads ticket + AC  →  Selects agent role
Confluence   →  Claude reads specs/design  →  Plans implementation
                                            →  Writes code
                                            →  Writes tests
                                            →  Runs lint + tests
                                            →  Updates Jira + opens PR
```

---

## 🚀 Quick Start

### 1. Clone & Install
```bash
git clone <repo>
cd automated-development
cp .env.example .env    # Fill in your secrets
npm install
```

### 2. Configure Claude Project
Open in Claude and it will automatically read `.claude/CLAUDE.md` for instructions.

### 3. Give Claude a Jira Ticket
```
Hey Claude, work on PROJ-42
```

Claude will automatically:
- Fetch the ticket from Jira
- Pull linked Confluence pages
- Determine if it's frontend/backend/QA work
- Follow the appropriate agent instructions
- Write code, tests, and update docs

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `.claude/CLAUDE.md` | Master instructions for Claude |
| `.claude/claude.json` | Project configuration |
| `.claude/memory.md` | Persistent project context |
| `agents/frontend-agent.md` | Frontend coding standards & patterns |
| `agents/backend-agent.md` | Backend coding standards & patterns |
| `agents/qa-agent.md` | Testing standards & patterns |
| `scripts/fetch-jira.ts` | Jira API integration |
| `scripts/fetch-confluence.ts` | Confluence API integration |
| `docs/architecture.md` | System architecture |
| `docs/api-spec.yaml` | OpenAPI 3.0 spec |

---

## 🛠 Scripts

```bash
# Fetch current sprint
npx ts-node scripts/fetch-jira.ts

# Fetch specific ticket
npx ts-node scripts/fetch-jira.ts PROJ-42

# Search Confluence
npx ts-node scripts/fetch-confluence.ts --search "Authentication"

# Development
npm run dev           # Start both frontend + backend
npm run dev:client    # Start Vite dev server
npm run dev:server    # Start Express server with nodemon

# Quality
npm run lint          # ESLint
npm run type-check    # TypeScript
npm test              # Vitest unit + integration
npm run test:e2e      # Playwright E2E
npm run test:coverage # Coverage report

# Build
npm run build         # Build frontend
npm run build:server  # Compile TypeScript
```

---

## 📏 Standards

- **TypeScript** strict mode throughout
- **ESLint + Prettier** enforced on commit (husky + lint-staged)
- **Conventional Commits** enforced with commitlint
- **80% test coverage** minimum
- **OpenAPI spec** updated for every API change
- **GitFlow** branching strategy

---

## 🔐 Setup Jira & Confluence API Tokens

1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
2. Create an API token
3. Add to `.env` as `JIRA_API_TOKEN` and `CONFLUENCE_API_TOKEN`
4. Both Jira and Confluence use the **same token** if on the same Atlassian org
