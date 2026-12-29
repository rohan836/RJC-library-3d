# Deployment, Rollback & Account Handover

**Platform:** Cloudflare Workers Static Assets + Cloudflare D1 (`rjc-d1-v2`)  
**Live URL:** `https://rjc-library-3d.colossas895.workers.dev`  
**Config:** [`wrangler.jsonc`](../wrangler.jsonc) · **Schema:** [`schema.sql`](../schema.sql) · **Edge headers:** [`_headers`](../_headers)

## 1. Automatic Deployments
Pushing to **`main`** on GitHub automatically deploys via Cloudflare Workers Builds (zero build step, `"html_handling": "none"`, `"run_worker_first": ["/", "/api/*"]`).

Before pushing significant HTML/CSS/asset changes:
```bash
python scripts/verify.py --bump <YYYYMMDDtag>
python scripts/verify.py
```

## 2. D1 Database & Required Secrets
- **Database name:** `rjc-library-db` (bound as `DB` in `wrangler.jsonc`).
- **Required Worker secret:** `SESSION_SECRET` (random 32+ byte secret for signed session cookies).
- **One-time bootstrap:** `SETUP_TOKEN` is used only once to create the first admin account, then **deleted** from Worker secrets.
- **Apply schema on a fresh DB:**
  ```bash
  npx wrangler d1 execute rjc-library-db --remote --file=schema.sql
  ```

## 3. Nightly D1 → GitHub Backups (One-Time Setup)
`.github/workflows/daily-d1-backup.yml` runs nightly once you add two repository secrets under GitHub *Settings → Secrets and variables → Actions*:
- `CLOUDFLARE_API_TOKEN` (D1 Read permission)
- `CLOUDFLARE_ACCOUNT_ID`

Manual backup anytime inside **Librarian Studio → Settings / Backup** (`GET /api/backup` exports all 14 tables).

## 4. Quick Health Check & Rollback
- **Health check:** `GET /api/health` → expect `{"ok": true, "mode": "d1"}`.
- **Vault lockdown check:** `GET /source_data/RJC_Library_Catalog_Original_2026-12-28.pdf` and `GET /docs/PROJECT_LOG.md` must return `404`.
- **Rollback a bad push:**
  ```bash
  git revert HEAD && git push origin main
  ```
  Cloudflare auto-redeploys the previous working state in ~35 seconds. (For instant edge rollback, roll back the Worker version inside Cloudflare Dashboard → Workers → `rjc-library-3d` → Deployments.)

## 5. Transferring Ownership to Another School Account
1. **GitHub:** *Settings → General → Danger Zone → Transfer ownership* to the school's GitHub org/account.
2. **Cloudflare:** Export `GET /api/backup` JSON + create a fresh D1 database on the new Cloudflare account, apply `schema.sql`, update `database_id` in `wrangler.jsonc`, bind a new `SESSION_SECRET`, connect the GitHub repo, and restore the JSON backup.
