# Persistence Layer — Claude Context

## Overview
SQLite database via `better-sqlite3`. All operations are **synchronous** — do NOT add async/await.

## DB Instance
`db.js` initializes the database once and exports the `db` instance. All model files import from `db.js`.

## Query Patterns

```js
// Read one row (returns object or undefined)
const row = db.prepare('SELECT * FROM contacts WHERE id = ?').get(id)

// Read multiple rows (returns array, never null)
const rows = db.prepare('SELECT * FROM contacts').all()

// Write (INSERT/UPDATE/DELETE)
const result = db.prepare('INSERT INTO contacts (name) VALUES (?)').run(name)
result.lastInsertRowid  // for INSERT
result.changes          // number of rows affected

// Transactions (for multi-step writes)
const doWork = db.transaction(() => { ... })
doWork()
```

## Rules
1. Always use `db.prepare()` — never `db.exec()` with user input
2. Always use `?` placeholders or `@name` named parameters — never string interpolation
3. Return `null` (not throw) when a single row is not found on reads
4. Throw `new Error('DB_ERROR [functionName]: ...')` for unexpected DB failures
5. Never call `db.close()` in model files — only the seed script closes the connection

## File Responsibilities

- `db.js` — initialize Database, run `CREATE TABLE IF NOT EXISTS`, export `db`
- `models/contact.js` — getAllContacts, getContactById, createContact, updateContact, deleteContact
- `models/deal.js` — getAllDeals, getDealById, createDeal, updateDeal, deleteDeal, getDashboardStats
