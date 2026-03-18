# Deployment Runbook

## Local Development

```bash
git clone <repo-url>
cd "ac mini saas example 1"
npm install
cp .env.example .env
npm run seed      # creates ./data/crm.db with sample data
npm start         # http://localhost:3000
```

Verify: open `http://localhost:3000` — dashboard should show 5 contacts and 8 deals.

---

## GitHub Setup (first time)

```bash
git init
git add .
git commit -m "feat: initial CRM mini SaaS implementation"
git remote add origin https://github.com/<username>/ac-mini-saas-crm.git
git push -u origin main
```

---

## Vercel Deployment

### Prerequisites
- Vercel account (vercel.com)
- GitHub repo pushed (see above)

### Steps

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **Import** next to your GitHub repository
3. Configure project:
   - **Framework Preset:** Other
   - **Root Directory:** `/` (leave as-is)
   - **Build Command:** (leave empty — no build step)
   - **Output Directory:** `src/frontend`
4. **Add Environment Variable:**
   - Key: `DB_PATH`
   - Value: `/tmp/crm.db`
5. Click **Deploy**

### Post-Deploy Verification

```
https://<your-project>.vercel.app               → Dashboard loads
https://<your-project>.vercel.app/contacts.html → Contacts page loads
https://<your-project>.vercel.app/deals.html    → Deals page loads
https://<your-project>.vercel.app/api/dashboard → Returns JSON stats
https://<your-project>.vercel.app/api/contacts  → Returns empty array (no seed on Vercel)
```

> **Note on data:** Vercel runs SQLite at `/tmp/crm.db`. This file is created fresh on each cold start — there is no persistent data between deployments or cold starts. This is expected behavior for this demo project. The API will return empty arrays until you create contacts/deals through the UI.

---

## Subsequent Deployments

Vercel auto-deploys on every push to `main`. No manual steps needed after initial setup.

```bash
git add .
git commit -m "feat: your change"
git push origin main
# Vercel picks up the push and redeploys automatically
```

---

## Rollback

In the Vercel dashboard → your project → **Deployments** tab → click the previous deployment → **Promote to Production**.

> **Data note:** Rolling back the deployment does not restore data. SQLite on Vercel is ephemeral — data loss is expected on any redeploy.

---

## Environment Variables Reference

| Variable | Local | Vercel Production |
|----------|-------|-------------------|
| `PORT` | `3000` | Not needed (Vercel manages port) |
| `DB_PATH` | `./data/crm.db` | `/tmp/crm.db` |
| `NODE_ENV` | `development` | `production` (set by Vercel automatically) |

---

## Productionizing (future)

To make data persistent, replace SQLite with [Turso](https://turso.tech) (SQLite-compatible, free tier):
1. Create a Turso database
2. Install `@libsql/client`
3. Update `src/persistence/db.js` to use the Turso client
4. No other files need to change — models use the same SQL syntax
