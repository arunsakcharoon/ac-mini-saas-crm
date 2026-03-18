'use strict'

const db = require('../db')

const VALID_STATUSES = ['lead', 'customer', 'churned']

function getAllContacts(statusFilter) {
  try {
    if (statusFilter) {
      return db.prepare('SELECT * FROM contacts WHERE status = ? ORDER BY created_at DESC').all(statusFilter)
    }
    return db.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all()
  } catch (err) {
    throw new Error(`DB_ERROR [getAllContacts]: ${err.message}`)
  }
}

function getContactById(id) {
  try {
    const contact = db.prepare('SELECT * FROM contacts WHERE id = ?').get(id)
    if (!contact) return null

    const deals = db.prepare('SELECT * FROM deals WHERE contact_id = ? ORDER BY created_at DESC').all(id)
    return { ...contact, deals }
  } catch (err) {
    throw new Error(`DB_ERROR [getContactById]: ${err.message}`)
  }
}

function createContact({ name, email, phone, company, status }) {
  try {
    const result = db.prepare(
      'INSERT INTO contacts (name, email, phone, company, status) VALUES (?, ?, ?, ?, ?)'
    ).run(name, email, phone || null, company || null, status || 'lead')

    return db.prepare('SELECT * FROM contacts WHERE id = ?').get(result.lastInsertRowid)
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE constraint')) {
      throw new Error('EMAIL_TAKEN')
    }
    throw new Error(`DB_ERROR [createContact]: ${err.message}`)
  }
}

function updateContact(id, updates) {
  try {
    const existing = db.prepare('SELECT * FROM contacts WHERE id = ?').get(id)
    if (!existing) return null

    const merged = {
      name: updates.name ?? existing.name,
      email: updates.email ?? existing.email,
      phone: updates.phone !== undefined ? updates.phone : existing.phone,
      company: updates.company !== undefined ? updates.company : existing.company,
      status: updates.status ?? existing.status,
    }

    db.prepare(
      'UPDATE contacts SET name = ?, email = ?, phone = ?, company = ?, status = ? WHERE id = ?'
    ).run(merged.name, merged.email, merged.phone, merged.company, merged.status, id)

    return db.prepare('SELECT * FROM contacts WHERE id = ?').get(id)
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE constraint')) {
      throw new Error('EMAIL_TAKEN')
    }
    throw new Error(`DB_ERROR [updateContact]: ${err.message}`)
  }
}

function deleteContact(id) {
  try {
    const result = db.prepare('DELETE FROM contacts WHERE id = ?').run(id)
    return result.changes > 0
  } catch (err) {
    throw new Error(`DB_ERROR [deleteContact]: ${err.message}`)
  }
}

module.exports = { getAllContacts, getContactById, createContact, updateContact, deleteContact, VALID_STATUSES }
