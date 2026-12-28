# AGENTS.md

Coding-agent instructions for **R. J. Chavre School Library** — a zero-build, single-page WebGL/Three.js Digital Twin + Live Library Kiosk.

For the full chronological build log, librarian requirements, and permanent vs. dynamic data schema, read [`PROJECT_LOG.md`](./PROJECT_LOG.md).

## Commands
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
- `library_kiosk.html` — Unified SPA (Student Find, embedded full-screen 3D Map, Librarian Desk, Catalog, 5-Row Shelf Studio, Webcam QR Scan & Print Studio, `IndexedDB` persistence, Undo `Ctrl+Z`, CSV/Excel/PDF export).
- `rj_chavre_library_3d.html` — Three.js 3D scene (`Realistic 3D`, `CAD Blueprint`, `Gaussian Splat` point-cloud preview), 5-row double-sided racks, VR hardcover pull-out book with live QR, `WASD` + `↑↓←→` camera split, `Walls: Glass/Solid/Open`, and `✎ Build` Rack Builder & Simulator.
- `catalog_rjc.json` / `catalog_rjc.js` — Live working 7,031-book catalog (`window.RJC_CATALOG`), reflowed to 5 rows/rack (`S01..S05`).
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
- **Privacy:** Webcam checkout uses local-only `IndexedDB` photo proof — never upload photos or implement silent biometric face matching.
- **Marathi verbatim:** Keep original Devanagari board text and `b.rt` raw PDF category strings intact.

## Verification Checklist After Edits
1. Confirm **0 console errors** and **0 failed network requests** on `library_kiosk.html` and `rj_chavre_library_3d.html`.
2. Check JS brace/paren balance when editing inline `<script>` blocks (no bundler/Node required).
3. Test `Find Books` sideways shelf rows, paged grid, empty-focus search suggestions, `bal` exact PDF category (`बालसाहित्य`), and `Show in 3D` same-tab handoff.
4. Check `Door View` (all 6 rows on `11–16` / `17–22` visible), `Walls: Glass/Solid/Open`, `✎ Build`, and `CAD Blueprint` / `Gaussian Splat` modes.
5. Bump `?v=` cache-busting query string on `index.html` and `ensureMapMounted()` after significant HTML updates.
