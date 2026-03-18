# AC Mini SaaS CRM — Claude Code Context

## Project Overview
Simple CRM mini SaaS for studying Claude Code project structure. Node.js + Express backend, SQLite persistence, plain HTML/CSS/JS frontend. Deployable to Vercel.

## Domain Model

### Contacts
```
id          INTEGER  PK autoincrement
name        TEXT     required
email       TEXT     required, unique
phone       TEXT     optional
company     TEXT     optional
status      TEXT     enum: lead | customer | churned (default: lead)
created_at  TEXT     ISO datetime (set by SQLite default)
```

### Deals
```
id          INTEGER  PK autoincrement
title       TEXT     required
value       REAL     non-negative (default: 0)
stage       TEXT     enum: prospect | qualified | proposal | closed-won | closed-lost (default: prospect)
contact_id  INTEGER  FK → contacts.id (nullable, ON DELETE SET NULL)
created_at  TEXT     ISO datetime (set by SQLite default)
```

## API Contract
All responses use this shape:
```json
{ "success": true, "data": { ... } }
{ "success": false, "error": "message" }
```

HTTP status codes: 200 OK, 201 Created, 400 Bad Request, 404 Not Found, 500 Internal Server Error.

## Database
- Engine: SQLite via `better-sqlite3` (synchronous — no async/await for DB calls)
- Path: controlled by `DB_PATH` env var
  - Local dev: `./data/crm.db`
  - Vercel production: `/tmp/crm.db` (ephemeral — resets on cold start, this is expected)
- Schema bootstraps itself on first run via `CREATE TABLE IF NOT EXISTS` in `src/persistence/db.js`

## Key Files
- `src/persistence/db.js` — SQLite initialization, schema creation, exports `db` instance
- `src/persistence/models/contact.js` — all contact DB queries
- `src/persistence/models/deal.js` — all deal DB queries + `getDashboardStats()`
- `src/api/index.js` — Express app, dual-export pattern for Vercel serverless
- `src/api/routes/contacts.js` — contact CRUD routes
- `src/api/routes/deals.js` — deal CRUD routes
- `src/frontend/app.js` — shared fetch utilities, all pages load this

## Development Rules
1. Always use parameterized SQLite queries — never string-interpolate user input into SQL
2. All DB operations are synchronous (better-sqlite3) — do NOT add async/await to model functions
3. All API responses must follow the `{ success, data/error }` contract
4. Never expose stack traces in API error responses
5. The DB_PATH env var must be respected — never hardcode a path

## Local Dev Commands
```bash
npm install        # install dependencies
npm run seed       # seed sample data (5 contacts, 8 deals)
npm start          # start on PORT (default 3000)
npm run dev        # start with --watch (auto-reload, Node 18+)
```

## Vercel Deployment
- `vercel.json` routes `/api/*` to Express serverless handler
- Static frontend served from `src/frontend/`
- Set `DB_PATH=/tmp/crm.db` in Vercel environment variables
