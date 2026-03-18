# Skill: Release

Guide a new version release of the CRM mini SaaS.

## Generic Steps

### Step 1: Determine Version Bump (semver)
- **patch** (1.0.x): bug fixes, no API changes
- **minor** (1.x.0): new features, backwards-compatible API changes
- **major** (x.0.0): breaking API changes, schema migrations

### Step 2: Update package.json Version
```bash
npm version patch   # or minor / major
```
This creates a git tag automatically.

### Step 3: Update CHANGELOG (if maintained)
Add a section for the new version with: date, what changed, who changed it.

### Step 4: Push Tag to GitHub
```bash
git push origin main --tags
```

### Step 5: Deploy to Vercel
Vercel auto-deploys on push to `main`. Verify the deployment completes in the Vercel dashboard.

---

## CRM-Specific Steps

### Step 3a: Verify Vercel Environment Variables
Before tagging, confirm in the Vercel dashboard that:
- `DB_PATH` is set to `/tmp/crm.db`
- No stale env vars from previous experiments remain

### Step 3b: Local Pre-Release Verification
```bash
npm run seed
npm start
```
Then verify in the browser:
- Dashboard shows correct contact and deal counts
- Can create a new contact → status defaults to `lead`
- Can create a new deal → stage defaults to `prospect`
- Deleting a contact sets `contact_id` to null on their deals (not deleting deals)

### Step 6: Post-Deploy Verification (Production)
After Vercel deploys, test the core CRM flow on the live URL:
```
1. Visit https://<your-project>.vercel.app
   → Dashboard loads (shows 0 contacts, 0 deals — ephemeral DB starts empty)

2. Visit /contacts.html → Create a contact
   → Contact appears in table with status "lead"

3. Visit /deals.html → Create a deal linked to that contact
   → Deal appears in table, value formatted as currency

4. Return to dashboard (/)
   → Stats update: 1 contact, 1 deal, pipeline value shown
```

### Rollback Procedure
1. Go to Vercel dashboard → Deployments
2. Click the previous working deployment → Promote to Production
3. **Data note:** SQLite on Vercel is ephemeral — there is no data to restore. Data loss on redeploy is expected behavior, not a rollback concern.

### Schema Changes
If the release includes a schema change (new column, new table):
- `CREATE TABLE IF NOT EXISTS` and `ALTER TABLE ... ADD COLUMN` are safe to add to `db.js`
- SQLite does NOT support dropping columns — plan schema changes carefully
- On Vercel, every cold start re-runs `db.js` initialization — additive migrations are safe

---

## Release Checklist

- [ ] Version bumped in package.json
- [ ] All changes committed and pushed to main
- [ ] Vercel `DB_PATH=/tmp/crm.db` env var confirmed
- [ ] Local verification: seed → start → test core CRM flow
- [ ] Git tag pushed
- [ ] Vercel deployment completed (no errors in build logs)
- [ ] Production verification: dashboard, contacts, deals, API `/api/dashboard`
