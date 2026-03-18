# Skill: Code Review

Perform a thorough code review of the specified file or diff.

## Generic Checks

### Security
- [ ] No hardcoded secrets, API keys, or passwords
- [ ] No SQL string concatenation with user input (use parameterized queries)
- [ ] No XSS vectors in HTML rendering (escape user data)
- [ ] No path traversal vulnerabilities in file operations
- [ ] Error responses do not expose stack traces or internal details

### Code Quality
- [ ] Functions are focused and do one thing
- [ ] No obvious duplication (DRY)
- [ ] Variable and function names are clear and descriptive
- [ ] No dead code or commented-out blocks left behind
- [ ] Consistent coding style with surrounding code

### Error Handling
- [ ] All async operations have error handling (or all sync DB calls are in try/catch)
- [ ] Errors are propagated correctly (not silently swallowed)
- [ ] User-facing errors are friendly; internal errors are logged server-side

### Performance
- [ ] No N+1 query patterns (fetching in a loop)
- [ ] Aggregate queries use SQL GROUP BY, not in-memory loops
- [ ] No unnecessary data fetched from DB (select only what is needed)

### Conventions
- [ ] API responses follow `{ success, data/error }` shape
- [ ] HTTP status codes are correct (201 for create, 404 for not found, etc.)
- [ ] Module exports are consistent (CommonJS `module.exports`)

---

## CRM-Specific Checks

### Domain Integrity
- [ ] Contact `status` values are only: `lead`, `customer`, `churned`
- [ ] Deal `stage` values are only: `prospect`, `qualified`, `proposal`, `closed-won`, `closed-lost`
- [ ] Enum validation happens in route handler before DB call (not only at DB layer)
- [ ] `deal.value` is validated as a non-negative number

### Database Safety
- [ ] All SQLite queries use `db.prepare()` with `?` placeholders — never template literals
- [ ] `contact_id` in deals is verified to reference an existing contact before insert
- [ ] Delete operations return a boolean indicating whether a row was actually deleted

### Dashboard Efficiency
- [ ] `getDashboardStats()` uses a single SQL aggregate query per table — not multiple round-trips
- [ ] Stats include: totalContacts, contactsByStatus, totalDeals, totalDealsValue, dealsByStage, closedWonValue

### Naming Conventions
- [ ] Use `contactId` not `id` when referring to a contact's primary key in deal context
- [ ] Use `dealStage` not `stage` in display/filter contexts
- [ ] Use `closedWonValue` not `value` for the closed-won aggregate

---

## Output Format

For each issue found:
```
[SEVERITY] file.js:line — Description of issue
Suggestion: what to do instead
```

Severity levels: `CRITICAL` | `WARNING` | `SUGGESTION`

End with a summary: `X critical, Y warnings, Z suggestions.`
