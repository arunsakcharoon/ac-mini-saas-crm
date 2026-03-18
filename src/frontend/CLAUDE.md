# Frontend Layer — Claude Context

## Overview
Plain HTML/CSS/JS. No framework, no build step. Three pages loaded directly by the browser.

## Pages
- `index.html` — Dashboard with aggregate stats
- `contacts.html` — Contacts table + inline add/edit form
- `deals.html` — Deals table + inline add/edit form

## Shared Utilities (app.js)
All pages include `<script src="app.js"></script>`. It provides:
- `apiFetch(path, options)` — fetch wrapper with error handling
- `API_BASE` — `window.location.origin + '/api'` (never hardcode)
- `formatCurrency(value)` — formats deal values as USD
- `formatDate(isoString)` — formats created_at dates
- `createStatusBadge(status)` — returns colored badge HTML string
- `createStageBadge(stage)` — returns colored badge HTML string
- `showError(message)` — renders error banner in `#error-banner`
- `showLoading()` / `hideLoading()` — toggle loading spinner

## Rules
- Never hardcode the API base URL — always use `API_BASE`
- Always show a loading state while fetching
- Always show an error state if fetch fails
- Page-specific logic lives in an inline `<script>` at the bottom of each HTML file
- No inline styles — all styling via `styles.css`
