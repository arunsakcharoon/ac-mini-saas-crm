'use strict'

if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config()
}

const path = require('path')
const express = require('express')
const cors = require('cors')

const contactsRouter = require('./routes/contacts')
const dealsRouter = require('./routes/deals')
const errorHandler = require('./middleware/errorHandler')
const { getDashboardStats } = require('../persistence/models/deal')

const app = express()

app.use(cors())
app.use(express.json())

// Serve static frontend files (local dev — Vercel handles this via vercel.json in production)
app.use(express.static(path.join(__dirname, '../frontend')))

// API routes
app.use('/api/contacts', contactsRouter)
app.use('/api/deals', dealsRouter)

app.get('/api/dashboard', (req, res, next) => {
  try {
    const stats = getDashboardStats()
    res.json({ success: true, data: stats })
  } catch (err) {
    next(err)
  }
})

// Catch-all: serve index.html for any unmatched routes (SPA fallback)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'))
})

app.use(errorHandler)

// Dual-export: module.exports for Vercel serverless, app.listen for local dev
module.exports = app

if (require.main === module) {
  const PORT = process.env.PORT || 3000
  app.listen(PORT, () => {
    console.log(`CRM server running at http://localhost:${PORT}`)
  })
}
