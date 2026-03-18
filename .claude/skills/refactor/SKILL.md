# Skill: Refactor

Refactor the specified code for clarity, maintainability, and consistency — without changing behavior.

## Generic Patterns to Apply

### Extract Functions
If a block of logic is longer than ~20 lines or has a clear single responsibility, extract it into a named function.

### DRY (Don't Repeat Yourself)
If the same logic appears in 2+ places, extract to a shared utility. Check `src/frontend/app.js` for existing shared utilities before creating new ones.

### Naming
- Functions: verb phrases (`getContactById`, `createDeal`, `formatCurrency`)
- Variables: noun phrases, no abbreviations (`contactId` not `cId`)
- Booleans: `is`/`has`/`can` prefix (`isDeleted`, `hasDeals`)

### Conditionals
- Replace `if/else` chains with early returns where possible
- Replace magic values with named constants

### Magic Values
Extract literals to named constants at the top of the file:
```js
const VALID_STATUSES = ['lead', 'customer', 'churned']
const VALID_STAGES = ['prospect', 'qualified', 'proposal', 'closed-won', 'closed-lost']
```

---

## CRM-Specific Patterns

### Extract Query Builders
If raw SQL strings appear inside route handlers (`src/api/routes/`), move them to the appropriate model file (`src/persistence/models/`). Route handlers should only call model functions, not construct SQL.

```js
// Before (in routes/deals.js) — BAD
const deal = db.prepare('SELECT * FROM deals WHERE id = ?').get(id)

// After (in models/deal.js) — GOOD
function getDealById(id) {
  return db.prepare('SELECT * FROM deals WHERE id = ?').get(id)
}
```

### CRM Naming Conventions
| Context | Correct | Incorrect |
|---------|---------|-----------|
| Contact primary key in deals | `contactId` | `id`, `contact` |
| Deal pipeline position | `dealStage` | `stage`, `step` |
| Revenue aggregate | `closedWonValue` | `value`, `revenue` |
| Contact state | `contactStatus` | `status`, `type` |

### Enum Validation Extraction
If status/stage validation is duplicated across POST and PUT handlers, extract to a shared validator:
```js
// src/api/routes/contacts.js top of file
const VALID_STATUSES = ['lead', 'customer', 'churned']
function validateStatus(status) {
  return !status || VALID_STATUSES.includes(status)
}
```

### Frontend Shared Utilities
If a formatting or rendering function appears in more than one HTML page's `<script>` block, move it to `src/frontend/app.js` as a shared export.

---

## Output Format

List each refactoring as:
```
[TYPE] file.js:line-range — Description
Before: (brief description or code snippet)
After: (brief description or code snippet)
Reason: why this improves the code
```

Types: `EXTRACT` | `RENAME` | `DRY` | `SIMPLIFY` | `MOVE`

End with: "X refactorings applied. Behavior unchanged."
