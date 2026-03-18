# API Layer — Claude Context

## Overview
Express.js REST API. All routes follow the `{ success, data/error }` response contract. CommonJS modules throughout.

## Response Format
```js
// Success
res.status(200).json({ success: true, data: result })
res.status(201).json({ success: true, data: newRecord })

// Not found
res.status(404).json({ success: false, error: 'Contact not found' })

// Bad request
res.status(400).json({ success: false, error: 'name and email are required' })

// Server error — handled by errorHandler middleware, never expose stack traces
res.status(500).json({ success: false, error: 'Internal server error' })
```

## HTTP Status Codes
| Scenario | Code |
|----------|------|
| GET success | 200 |
| POST success (created) | 201 |
| Bad input / validation fail | 400 |
| Resource not found | 404 |
| Server / DB error | 500 |

## Input Validation Rules
- contacts POST: `name` and `email` required
- contacts PUT: at least one field required; `status` must be valid enum
- deals POST: `title` required; `value` must be >= 0; `stage` must be valid enum
- deals PUT: at least one field required; `stage` must be valid enum if provided

## File Structure
```
src/api/
├── index.js                 — Express app, static serving, Vercel dual-export
├── routes/
│   ├── contacts.js          — /api/contacts CRUD
│   └── deals.js             — /api/deals CRUD
└── middleware/
    └── errorHandler.js      — centralized 4-arg error handler
```

## CRM Rules
- Always use parameterized queries (enforced in model layer, but be aware)
- `status` must be one of: lead | customer | churned
- `stage` must be one of: prospect | qualified | proposal | closed-won | closed-lost
- Never expose internal error messages or stack traces in responses
