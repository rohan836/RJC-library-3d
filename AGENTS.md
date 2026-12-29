# AGENTS.md

Coding-agent instructions for **R. J. Chaware School & Convent Library** — a zero-build, single-page WebGL/Three.js Digital Twin + Live Library Kiosk deployed on **Cloudflare Workers + D1**.

Read [`docs/NEXT_UPDATES.md`](./docs/NEXT_UPDATES.md), [`docs/DESIGN.md`](./docs/DESIGN.md), [`.agents/skills/rjc-ui-design/SKILL.md`](./.agents/skills/rjc-ui-design/SKILL.md), and [`docs/PROJECT_LOG.md`](./docs/PROJECT_LOG.md) before editing. See [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) for Cloudflare/D1 handover and [`SECURITY.md`](./SECURITY.md) for security boundaries.

## Commands
- Verify integrity, JSON, JS syntax, PDF SHA-256 & bump cache tag:
  ```bash
  python scripts/verify.py
  python scripts/verify.py --bump <tag>
  ```
- Local preview (no build step, no `package.json`):
  ```bash
  python -m http.server 8765
  ```
  Open `http://localhost:8765/` (`index.html` redirects to `library_kiosk.html`).
- Standalone 3D viewer: `http://localhost:8765/rj_chavre_library_3d.html`
- Verify immutable PDF checksum (PowerShell):
  ```powershell
  Get-FileHash source_data\RJC_Library_Catalog_Original_2026-12-28.pdf -Algorithm SHA256
  ```

## Core Architecture & File Map
- `index.html` — Entry redirect to `library_kiosk.html?v=…`.
- `worker.js` / `schema.sql` / `wrangler.jsonc` / `.assetsignore` / `_headers` — Cloudflare Workers API + D1 (`rjc-d1-v2`: `settings`, `users`, `students`, `book_overrides`, `added_books`, `loans`, `holds`, `custom_racks`, `audit_log`, `book_notes`, `return_requests`, `student_requests`, `qr_history`, `qr_retired`, `book_versions`). `.assetsignore` protects `source_data/`, `worker.js`, `schema.sql`, and `*.md`.
- `library_kiosk.html` — Unified SPA (Find Books, embedded full-screen 3D Map, 4-action Library Desk with inline camera, Catalog, 5-row Shelf Studio with Tap-to-Move, tabbed Scan & Print with explicit batch clean white QR stickers, zero-jump Settings Center, `IndexedDB` + D1 sync, Undo `Ctrl+Z`, CSV/Excel/PDF exports).
- `rj_chavre_library_3d.html` — Three.js 3D scene (`Realistic 3D`, `CAD Blueprint`, `Gaussian Splat` point-cloud preview), 5-row double-sided racks, VR hardcover pull-out book with live QR, `WASD` + `↑↓←→` camera split, `Walls: Glass/Solid/Open`, and `✎ Build` Rack Builder & Simulator.
- `catalog_rjc.json` / `catalog_rjc.js` — Live working 7,031-book catalog (`window.RJC_CATALOG`), reflowed to 5 rows/rack (`S01..S05`).
- `assets/` — Active images, crests, and PWA icons (`rjc_logo.png`, `rjc_crest_sketch.jpg`, `hero_readers.jpg`, `hero_wallpaper_sketch.jpg`, `hero_books_doodle.jpg`, `apple-touch-icon.png`, `icon.svg`).
- `docs/` — Reference & operations docs (`DESIGN.md`, `DEPLOYMENT.md`, `LIBRARIAN_GUIDE.md`, `LIBRARIES.md`, `NEXT_UPDATES.md`, `PROJECT_LOG.md`; excluded from public deploy via `.assetsignore`).
- `source_data/` — **IMMUTABLE VAULT. NEVER EDIT OR DELETE.** Original 207-page PDF + SHA-256 manifest + `catalog_rjc_immutable.{md,csv,json}`.

## Critical Gotchas & Spatial Invariants
- **DO NOT** mirror or flip the room (`ROOM_W = 12.70` X, `ROOM_L = 11.40` Z, `ROOM_H = 3.25` Y, `+Y` up):
  - Entrance glass double door at **`Z = 0`** (`X = 0.60 → 2.10`). Back collage wall at **`Z = 11.40`**.
  - Standing at door looking in (`+Z`): **RIGHT = `-X`** (`R11–R16` single-sided on wall); **LEFT = `+X`** (`R17–R22`, `R6–R10`, `R1–R5` double-sided; `R23–R27`/`R28–R32` paired back-to-back; Reading Hall).
- **Every school rack has 5 physical rows (`S01` top → `S05` bottom).** Keep `SHELF_YS`, `Shelf Studio`, `QR Row Picker`, and `catalog_rjc.*` synced.
- **No exterior stairs** in front of the door (flat landing only). Keep overhead signboards (`11–16`, `17–22`, etc.) clear of sprinkler pipe drops.
- **Controls:** Left `WASD` = walk/move; Right `↑↓←→` = pure 3D camera rotation (trackpad mirror); `Q/E` = height; `Shift` = sprint; trackpad drag still works.
- **CAD & Splat parity:** Call `registerMesh(mesh, isWall)` on new visible solid meshes and keep `buildGaussianSplatCloud()` aligned.
- **Never** modify `source_data/` or lose books on rack deletion (unassigned books must retain status safely in `Staging Box` `r = 0`).
- **Never** commit raw `.mp4` videos or claim the point-cloud preview is a trained COLMAP/3DGS `.splat` capture.
- **UI & Motion Standards (read `docs/DESIGN.md` + `.agents/skills/rjc-ui-design/SKILL.md`):**
  - Keep **zero-jump 2-tier filter/sort bars** (dynamic counts never share a `flex-wrap` row with status/language/sort pills).
  - Never use raw OS blue `<select>` dropdowns in student dialogs (use custom cream/sage popovers; keep global `select` harmonized).
  - Use **game-physics FLIP** (`.modal.collector-card` flies out of & back into its shelf card with a golden landing pulse), elastic rubber-spring hover/tap, and biscuit bevel 3D shadows — GPU `transform`/`opacity` only, auto-paused on hover/focus/`prefers-reduced-motion`.
- **Privacy:** Webcam checkout uses local-only `IndexedDB` photo proof — never upload photos or implement silent biometric face matching.
- **Marathi verbatim:** Keep original Devanagari board text and `b.rt` raw PDF category strings intact.

## Verification Checklist After Edits
1. Confirm **0 console errors** and **0 failed network requests** on `library_kiosk.html` and `rj_chavre_library_3d.html`.
2. Check JS brace/paren balance when editing inline `<script>` blocks (no bundler/Node required).
3. Test `Find Books` sideways shelf rows, paged grid, empty-focus search suggestions, `bal` exact PDF category (`बालसाहित्य`), and `Show in 3D` same-tab handoff.
4. Check `Door View` (all 6 rows on `11–16` / `17–22` visible), `Walls: Glass/Solid/Open`, `✎ Build`, and `CAD Blueprint` / `Gaussian Splat` modes.
5. Bump `?v=` cache-busting query string on `index.html` and `ensureMapMounted()` after significant HTML updates.
