# CRM Domain Context Prompt

Use this prompt at the start of a new Claude session on this project:

---

You are working on **AC Mini SaaS CRM** — a Node.js + Express + SQLite CRM application.

## Schema

```sql
CREATE TABLE contacts (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  email      TEXT    NOT NULL UNIQUE,
  phone      TEXT,
  company    TEXT,
  status     TEXT    NOT NULL DEFAULT 'lead'
             CHECK(status IN ('lead', 'customer', 'churned')),
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE deals (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  title      TEXT    NOT NULL,
  value      REAL    NOT NULL DEFAULT 0,
  stage      TEXT    NOT NULL DEFAULT 'prospect'
             CHECK(stage IN ('prospect','qualified','proposal','closed-won','closed-lost')),
  contact_id INTEGER REFERENCES contacts(id) ON DELETE SET NULL,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);
```

## Valid Enum Values

- Contact status: `lead` | `customer` | `churned`
- Deal stage: `prospect` | `qualified` | `proposal` | `closed-won` | `closed-lost`

## API Contract

All responses: `{ "success": true, "data": ... }` or `{ "success": false, "error": "..." }`

## Key Rules

1. All DB queries use `db.prepare(sql).get/all/run(params)` — parameterized, never template literals
2. DB operations are synchronous (better-sqlite3) — no async/await in model functions
3. `DB_PATH` env var controls the SQLite file path — never hardcode it
4. Locally: `./data/crm.db` | Vercel production: `/tmp/crm.db`

## File Map

```
src/persistence/db.js              — SQLite init, exports db instance
src/persistence/models/contact.js  — contact CRUD functions
src/persistence/models/deal.js     — deal CRUD + getDashboardStats()
src/api/index.js                   — Express app entry + Vercel export
src/api/routes/contacts.js         — contact routes
src/api/routes/deals.js            — deal routes
src/frontend/app.js                — shared fetch utilities (apiFetch, badges, formatters)
```

## Example Model Usage

```js
const { getAllContacts, createContact } = require('../persistence/models/contact')

// In a route handler:
const contacts = getAllContacts('lead')       // filter by status
const contact = createContact({ name, email, phone, company, status })
```
