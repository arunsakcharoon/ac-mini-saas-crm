'use strict'

const express = require('express')
const router = express.Router()
const {
  getAllContacts,
  getContactById,
  createContact,
  updateContact,
  deleteContact,
  VALID_STATUSES,
} = require('../../persistence/models/contact')

// GET /api/contacts?status=lead
router.get('/', (req, res, next) => {
  try {
    const { status } = req.query
    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, error: `status must be one of: ${VALID_STATUSES.join(', ')}` })
    }
    const contacts = getAllContacts(status)
    res.json({ success: true, data: contacts })
  } catch (err) {
    next(err)
  }
})

// GET /api/contacts/:id
router.get('/:id', (req, res, next) => {
  try {
    const contact = getContactById(Number(req.params.id))
    if (!contact) return res.status(404).json({ success: false, error: 'Contact not found' })
    res.json({ success: true, data: contact })
  } catch (err) {
    next(err)
  }
})

// POST /api/contacts
router.post('/', (req, res, next) => {
  try {
    const { name, email, phone, company, status } = req.body
    if (!name || !email) {
      return res.status(400).json({ success: false, error: 'name and email are required' })
    }
    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, error: `status must be one of: ${VALID_STATUSES.join(', ')}` })
    }
    const contact = createContact({ name, email, phone, company, status })
    res.status(201).json({ success: true, data: contact })
  } catch (err) {
    if (err.message === 'EMAIL_TAKEN') {
      return res.status(400).json({ success: false, error: 'A contact with this email already exists' })
    }
    next(err)
  }
})

// PUT /api/contacts/:id
router.put('/:id', (req, res, next) => {
  try {
    const { name, email, phone, company, status } = req.body
    if (!name && !email && phone === undefined && company === undefined && !status) {
      return res.status(400).json({ success: false, error: 'At least one field is required to update' })
    }
    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, error: `status must be one of: ${VALID_STATUSES.join(', ')}` })
    }
    const contact = updateContact(Number(req.params.id), { name, email, phone, company, status })
    if (!contact) return res.status(404).json({ success: false, error: 'Contact not found' })
    res.json({ success: true, data: contact })
  } catch (err) {
    if (err.message === 'EMAIL_TAKEN') {
      return res.status(400).json({ success: false, error: 'A contact with this email already exists' })
    }
    next(err)
  }
})

// DELETE /api/contacts/:id
router.delete('/:id', (req, res, next) => {
  try {
    const deleted = deleteContact(Number(req.params.id))
    if (!deleted) return res.status(404).json({ success: false, error: 'Contact not found' })
    res.json({ success: true, data: { deleted: true } })
  } catch (err) {
    next(err)
  }
})

module.exports = router
