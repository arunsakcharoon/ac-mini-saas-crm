'use strict'

const express = require('express')
const router = express.Router()
const {
  getAllDeals,
  getDealById,
  createDeal,
  updateDeal,
  deleteDeal,
  VALID_STAGES,
} = require('../../persistence/models/deal')
const { getContactById } = require('../../persistence/models/contact')

// GET /api/deals?stage=prospect&contact_id=1
router.get('/', (req, res, next) => {
  try {
    const { stage, contact_id } = req.query
    if (stage && !VALID_STAGES.includes(stage)) {
      return res.status(400).json({ success: false, error: `stage must be one of: ${VALID_STAGES.join(', ')}` })
    }
    const deals = getAllDeals({ stage, contact_id: contact_id ? Number(contact_id) : undefined })
    res.json({ success: true, data: deals })
  } catch (err) {
    next(err)
  }
})

// GET /api/deals/:id
router.get('/:id', (req, res, next) => {
  try {
    const deal = getDealById(Number(req.params.id))
    if (!deal) return res.status(404).json({ success: false, error: 'Deal not found' })
    res.json({ success: true, data: deal })
  } catch (err) {
    next(err)
  }
})

// POST /api/deals
router.post('/', (req, res, next) => {
  try {
    const { title, value, stage, contact_id } = req.body
    if (!title) {
      return res.status(400).json({ success: false, error: 'title is required' })
    }
    if (value !== undefined && (typeof value !== 'number' || value < 0)) {
      return res.status(400).json({ success: false, error: 'value must be a non-negative number' })
    }
    if (stage && !VALID_STAGES.includes(stage)) {
      return res.status(400).json({ success: false, error: `stage must be one of: ${VALID_STAGES.join(', ')}` })
    }
    if (contact_id) {
      const contact = getContactById(Number(contact_id))
      if (!contact) return res.status(400).json({ success: false, error: 'contact_id references a non-existent contact' })
    }
    const deal = createDeal({ title, value, stage, contact_id: contact_id ? Number(contact_id) : null })
    res.status(201).json({ success: true, data: deal })
  } catch (err) {
    next(err)
  }
})

// PUT /api/deals/:id
router.put('/:id', (req, res, next) => {
  try {
    const { title, value, stage, contact_id } = req.body
    if (!title && value === undefined && !stage && contact_id === undefined) {
      return res.status(400).json({ success: false, error: 'At least one field is required to update' })
    }
    if (value !== undefined && (typeof value !== 'number' || value < 0)) {
      return res.status(400).json({ success: false, error: 'value must be a non-negative number' })
    }
    if (stage && !VALID_STAGES.includes(stage)) {
      return res.status(400).json({ success: false, error: `stage must be one of: ${VALID_STAGES.join(', ')}` })
    }
    if (contact_id) {
      const contact = getContactById(Number(contact_id))
      if (!contact) return res.status(400).json({ success: false, error: 'contact_id references a non-existent contact' })
    }
    const deal = updateDeal(Number(req.params.id), { title, value, stage, contact_id: contact_id !== undefined ? Number(contact_id) || null : undefined })
    if (!deal) return res.status(404).json({ success: false, error: 'Deal not found' })
    res.json({ success: true, data: deal })
  } catch (err) {
    next(err)
  }
})

// DELETE /api/deals/:id
router.delete('/:id', (req, res, next) => {
  try {
    const deleted = deleteDeal(Number(req.params.id))
    if (!deleted) return res.status(404).json({ success: false, error: 'Deal not found' })
    res.json({ success: true, data: { deleted: true } })
  } catch (err) {
    next(err)
  }
})

module.exports = router
