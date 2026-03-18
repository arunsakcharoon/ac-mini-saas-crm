'use strict'

const db = require('../db')

const VALID_STAGES = ['prospect', 'qualified', 'proposal', 'closed-won', 'closed-lost']

function getAllDeals(filters = {}) {
  try {
    const conditions = []
    const params = []

    if (filters.stage) {
      conditions.push('d.stage = ?')
      params.push(filters.stage)
    }
    if (filters.contact_id) {
      conditions.push('d.contact_id = ?')
      params.push(filters.contact_id)
    }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : ''
    const sql = `
      SELECT d.*, c.name AS contact_name
      FROM deals d
      LEFT JOIN contacts c ON d.contact_id = c.id
      ${where}
      ORDER BY d.created_at DESC
    `
    return db.prepare(sql).all(...params)
  } catch (err) {
    throw new Error(`DB_ERROR [getAllDeals]: ${err.message}`)
  }
}

function getDealById(id) {
  try {
    return db.prepare(`
      SELECT d.*, c.name AS contact_name
      FROM deals d
      LEFT JOIN contacts c ON d.contact_id = c.id
      WHERE d.id = ?
    `).get(id) || null
  } catch (err) {
    throw new Error(`DB_ERROR [getDealById]: ${err.message}`)
  }
}

function createDeal({ title, value, stage, contact_id }) {
  try {
    const result = db.prepare(
      'INSERT INTO deals (title, value, stage, contact_id) VALUES (?, ?, ?, ?)'
    ).run(title, value ?? 0, stage || 'prospect', contact_id || null)

    return getDealById(result.lastInsertRowid)
  } catch (err) {
    throw new Error(`DB_ERROR [createDeal]: ${err.message}`)
  }
}

function updateDeal(id, updates) {
  try {
    const existing = db.prepare('SELECT * FROM deals WHERE id = ?').get(id)
    if (!existing) return null

    const merged = {
      title: updates.title ?? existing.title,
      value: updates.value !== undefined ? updates.value : existing.value,
      stage: updates.stage ?? existing.stage,
      contact_id: updates.contact_id !== undefined ? updates.contact_id : existing.contact_id,
    }

    db.prepare(
      'UPDATE deals SET title = ?, value = ?, stage = ?, contact_id = ? WHERE id = ?'
    ).run(merged.title, merged.value, merged.stage, merged.contact_id, id)

    return getDealById(id)
  } catch (err) {
    throw new Error(`DB_ERROR [updateDeal]: ${err.message}`)
  }
}

function deleteDeal(id) {
  try {
    const result = db.prepare('DELETE FROM deals WHERE id = ?').run(id)
    return result.changes > 0
  } catch (err) {
    throw new Error(`DB_ERROR [deleteDeal]: ${err.message}`)
  }
}

function getDashboardStats() {
  try {
    const totalContacts = db.prepare('SELECT COUNT(*) AS count FROM contacts').get().count
    const contactsByStatus = db.prepare(
      'SELECT status, COUNT(*) AS count FROM contacts GROUP BY status'
    ).all().reduce((acc, row) => { acc[row.status] = row.count; return acc }, {})

    const dealStats = db.prepare(`
      SELECT
        COUNT(*) AS totalDeals,
        COALESCE(SUM(value), 0) AS totalDealsValue,
        COALESCE(SUM(CASE WHEN stage = 'closed-won' THEN value ELSE 0 END), 0) AS closedWonValue
      FROM deals
    `).get()

    const dealsByStage = db.prepare(
      'SELECT stage, COUNT(*) AS count FROM deals GROUP BY stage'
    ).all().reduce((acc, row) => { acc[row.stage] = row.count; return acc }, {})

    return {
      totalContacts,
      contactsByStatus,
      totalDeals: dealStats.totalDeals,
      totalDealsValue: dealStats.totalDealsValue,
      closedWonValue: dealStats.closedWonValue,
      dealsByStage,
    }
  } catch (err) {
    throw new Error(`DB_ERROR [getDashboardStats]: ${err.message}`)
  }
}

module.exports = { getAllDeals, getDealById, createDeal, updateDeal, deleteDeal, getDashboardStats, VALID_STAGES }
