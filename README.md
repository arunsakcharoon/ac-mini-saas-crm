# AC Mini SaaS Example 1 — Simple CRM

A study-ready mini SaaS CRM built with Node.js + Express, SQLite, and plain HTML/CSS/JS. Deployable to Vercel.

## What It Does

Track contacts and deals through a simple CRM pipeline:
- **Contacts** — leads, customers, and churned accounts
- **Deals** — pipeline stages from prospect to closed-won/lost
- **Dashboard** — aggregate stats and pipeline overview

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express (CommonJS) |
| Database | SQLite via better-sqlite3 |
| Frontend | Plain HTML/CSS/JS (no framework) |
| Deployment | Vercel (serverless + static) |

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Copy environment config
cp .env.example .env

# 3. Seed the database with sample data
npm run seed

# 4. Start the server
npm start
# or for auto-reload:
npm run dev
```

Visit `http://localhost:3000`

## API Routes

```
GET    /api/dashboard          Summary stats
GET    /api/contacts           List contacts (?status=lead|customer|churned)
POST   /api/contacts           Create contact
GET    /api/contacts/:id       Get contact + their deals
PUT    /api/contacts/:id       Update contact
DELETE /api/contacts/:id       Delete contact

GET    /api/deals              List deals (?stage=prospect|qualified|proposal|closed-won|closed-lost)
POST   /api/deals              Create deal
GET    /api/deals/:id          Get deal
PUT    /api/deals/:id          Update deal
DELETE /api/deals/:id          Delete deal
```

All responses follow `{ success: true, data: ... }` or `{ success: false, error: "..." }`.

## Vercel Deployment

1. Push to GitHub
2. Import repo in Vercel dashboard
3. Framework Preset: **Other**
4. Build Command: (leave empty)
5. Output Directory: `src/frontend`
6. Add environment variable: `DB_PATH` = `/tmp/crm.db`
7. Deploy

> **Note:** SQLite on Vercel runs at `/tmp/crm.db` which is ephemeral — data resets on cold starts. This is expected for a demo project. For production persistence, swap to [Turso](https://turso.tech) (SQLite-compatible) or another managed DB.

## Project Structure

```
├── CLAUDE.md                  Claude Code project context
├── docs/                      Architecture + decisions + runbooks
├── .claude/                   Claude skills and hooks
├── tools/                     Seed script + prompt templates
└── src/
    ├── api/                   Express routes + middleware
    ├── persistence/           SQLite DB init + models
    └── frontend/              Dashboard, contacts, deals pages
```
