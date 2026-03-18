'use strict'

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(`[errorHandler] ${req.method} ${req.path} — ${err.message}`)
  res.status(500).json({ success: false, error: 'Internal server error' })
}

module.exports = errorHandler
