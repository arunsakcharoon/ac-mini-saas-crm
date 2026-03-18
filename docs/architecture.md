# Architecture

## Overview

AC Mini SaaS CRM is a three-layer web application: a static HTML/CSS/JS frontend, a Node.js/Express API, and a SQLite database. All three layers are served from a single Vercel deployment.

```
Browser
  │
  ├── Static files (HTML/CSS/JS)
  │     └── Vercel CDN → src/frontend/
  │
  └── API calls (fetch /api/*)
        └── Vercel Serverless Function → src/api/index.js (Express)
                └── better-sqlite3 → SQLite file
                      ├── Local:  ./data/crm.db
                      └── Vercel: /tmp/crm.db  (ephemeral)
```

## Layers

### Frontend (`src/frontend/`)
- Plain HTML/CSS/JS — no framework, no build step
- Three pages: `index.html` (dashboard), `contacts.html`, `deals.html`
- `app.js` provides shared utilities: `apiFetch()`, badge helpers, formatters
- All API calls use `fetch()` with base URL `window.location.origin + '/api'`

### API (`src/api/`)
- Express.js app, CommonJS modules
- Dual-export: `module.exports = app` for Vercel, `app.listen()` for local dev
- Routes: `/api/contacts`, `/api/deals`, `/api/dashboard`
- Centralized error handler in `middleware/errorHandler.js`
- No authentication (mini SaaS demo scope)

### Persistence (`src/persistence/`)
- SQLite via `better-sqlite3` (synchronous — no async/await needed)
- `db.js` initializes the database and bootstraps the schema on first run
- Two model files: `contact.js`, `deal.js` — each exports plain functions
- `getDashboardStats()` in `deal.js` uses a single aggregate SQL query

## Data Flow Example — Create a Deal

```
1. User fills form in deals.html
2. app.js apiFetch() → POST /api/deals
3. routes/deals.js validates input (title, value, stage, contact_id)
4. createDeal(data) called in models/deal.js
5. better-sqlite3 INSERT → crm.db
6. Route returns { success: true, data: newDeal }
7. Frontend appends new row to table
```

## Deployment Architecture (Vercel)

```
vercel.json
  ├── /api/*  → src/api/index.js  (Vercel Node.js serverless function)
  └── /*      → src/frontend/$1   (Vercel static file serving)
```

The Express app is bundled as a single serverless function. Each request to `/api/*` cold-starts (or reuses) the function. The SQLite file at `/tmp/crm.db` is created fresh on each cold start — data is not persisted across deployments or cold starts. This is a known limitation documented in the deployment runbook.

## Known Limitations

| Limitation | Impact | Resolution (if productionizing) |
|------------|--------|----------------------------------|
| Ephemeral SQLite on Vercel | Data lost on cold start | Swap to Turso (SQLite-compatible) or PlanetScale |
| No authentication | Any visitor can read/write all data | Add JWT or session-based auth |
| Single serverless function | All routes share one cold start | Fine for demo; split routes for scale |
| No input sanitization beyond validation | Relies on parameterized SQL for injection safety | Add express-validator for richer validation |
