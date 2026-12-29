# Security Policy

**R. J. Chaware School & Convent Library** (`rjc-library-3d`)

## Reporting a Vulnerability
Please report security issues privately to the repository maintainer (`github.com/rohan836/RJC-library-3d` → **Security → Report a vulnerability** or direct maintainer contact). Do **not** open public issues with credentials, student data, or exploit payloads.

## Built-In Protections
- **Immutable PDF Vault Locked Down:** `source_data/`, `docs/`, `scripts/`, `worker.js`, `schema.sql`, `.agents/`, and `*.md` are excluded from Cloudflare public static deployment via `.assetsignore`.
- **No Database Wipe Endpoints:** `worker.js` contains **zero** `DROP TABLE`, `TRUNCATE`, or bulk-wipe routes. Only single-row librarian moderation (`DELETE /api/notes/:id`, `DELETE /api/holds/:id`) exists behind a signed cloud session and `audit_log`.
- **Student Privacy:** Student Mode (`role-student`) never exposes borrower names, classes, photos, or the full member roster. Self-service returns enter `pending` check until a signed-in librarian confirms physical handover.
- **Local-Only Webcam Photos:** Checkout photo proof stays inside local `IndexedDB` — never uploaded to Cloudflare or any external server. No biometric face matching.
- **Session & Re-Auth:** Cloud admin sessions use signed cookies backed by the Worker secret `SESSION_SECRET`. Sensitive QR reassignment requires fresh supervisor password verification (`POST /api/qr/reassign`).
- **Rate Limits & Moderation:** Public `missing` / `damaged` reports are stored private (`approved = 0`) until staff review; `/api/notes` enforces per-book rate limits.
