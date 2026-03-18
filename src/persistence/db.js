'use strict'

const path = require('path')
const fs = require('fs')
const { DatabaseSync } = require('node:sqlite')

const DB_PATH = process.env.DB_PATH || './data/crm.db'
const absPath = path.resolve(DB_PATH)

// Ensure the parent directory exists (handles ./data/ locally and /tmp/ on Vercel)
fs.mkdirSync(path.dirname(absPath), { recursive: true })

const db = new DatabaseSync(absPath)

// Enable foreign key enforcement
db.exec('PRAGMA foreign_keys = ON')

// Bootstrap schema — safe to run on every startup (IF NOT EXISTS)
db.exec(`
  CREATE TABLE IF NOT EXISTS contacts (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    email      TEXT    NOT NULL UNIQUE,
    phone      TEXT,
    company    TEXT,
    status     TEXT    NOT NULL DEFAULT 'lead'
               CHECK(status IN ('lead', 'customer', 'churned')),
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS deals (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT    NOT NULL,
    value      REAL    NOT NULL DEFAULT 0,
    stage      TEXT    NOT NULL DEFAULT 'prospect'
               CHECK(stage IN ('prospect','qualified','proposal','closed-won','closed-lost')),
    contact_id INTEGER REFERENCES contacts(id) ON DELETE SET NULL,
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))
  );
`)

module.exports = db
