'use strict'

require('dotenv').config()
const path = require('path')
const fs = require('fs')
const { DatabaseSync } = require('node:sqlite')

const DB_PATH = process.env.DB_PATH || './data/crm.db'
const absPath = path.resolve(DB_PATH)

// Ensure parent directory exists
fs.mkdirSync(path.dirname(absPath), { recursive: true })

const db = new DatabaseSync(absPath)

// Bootstrap schema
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

// Clear existing data
db.exec('DELETE FROM deals; DELETE FROM contacts;')

// Sample contacts
const insertContact = db.prepare(`
  INSERT INTO contacts (name, email, phone, company, status)
  VALUES (?, ?, ?, ?, ?)
`)

const contacts = [
  { name: 'Sarah Chen', email: 'sarah@techflow.io', phone: '+1 415 555 0101', company: 'TechFlow', status: 'customer' },
  { name: 'Marcus Webb', email: 'marcus@startup.co', phone: '+1 512 555 0182', company: 'Startup Co', status: 'lead' },
  { name: 'Aiko Tanaka', email: 'aiko@designstudio.jp', phone: '+81 3 5555 0133', company: 'Design Studio', status: 'lead' },
  { name: 'Diego Ramirez', email: 'diego@cloudsys.mx', phone: '+52 55 5555 0144', company: 'CloudSys MX', status: 'customer' },
  { name: 'Priya Nair', email: 'priya@fintech.in', phone: '+91 98 5555 0155', company: 'FinTech India', status: 'churned' },
]

const insertedContacts = contacts.map(c => {
  const result = insertContact.run(c.name, c.email, c.phone, c.company, c.status)
  return { ...c, id: result.lastInsertRowid }
})

// Sample deals
const insertDeal = db.prepare(`
  INSERT INTO deals (title, value, stage, contact_id)
  VALUES (?, ?, ?, ?)
`)

const deals = [
  { title: 'TechFlow — Enterprise License', value: 24000, stage: 'closed-won', contact_id: insertedContacts[0].id },
  { title: 'TechFlow — Support Package', value: 6000, stage: 'closed-won', contact_id: insertedContacts[0].id },
  { title: 'Startup Co — Starter Plan', value: 1200, stage: 'proposal', contact_id: insertedContacts[1].id },
  { title: 'Startup Co — Add-on Seats', value: 800, stage: 'qualified', contact_id: insertedContacts[1].id },
  { title: 'Design Studio — Annual Subscription', value: 3600, stage: 'prospect', contact_id: insertedContacts[2].id },
  { title: 'CloudSys MX — Team License', value: 9600, stage: 'closed-won', contact_id: insertedContacts[3].id },
  { title: 'FinTech India — POC Project', value: 5000, stage: 'closed-lost', contact_id: insertedContacts[4].id },
  { title: 'Inbound — Unknown Company', value: 2400, stage: 'prospect', contact_id: null },
]

deals.forEach(d => insertDeal.run(d.title, d.value, d.stage, d.contact_id))

console.log(`Seeded ${contacts.length} contacts and ${deals.length} deals into ${absPath}`)
