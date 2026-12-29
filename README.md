# R. J. Chaware School & Convent Library — Live Kiosk & 3D Digital Twin

A zero-build, single-page **WebGL/Three.js Digital Twin + Live Library Kiosk** for **R. J. Chaware School & Convent Library (Karanja (Lad), Washim)**, built from the school's 207-page catalog PDF (**7,031 books**) and 2 walkthrough videos, deployed live on **Cloudflare Workers + D1**: `https://rjc-library-3d.colossas895.workers.dev`.

- **Roadmap & Live Checklist:** [`docs/NEXT_UPDATES.md`](./docs/NEXT_UPDATES.md) · **Librarian Guide (EN + मराठी):** [`docs/LIBRARIAN_GUIDE.md`](./docs/LIBRARIAN_GUIDE.md)
- **Design System:** [`docs/DESIGN.md`](./docs/DESIGN.md) · **Deployment & Handover:** [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) · **Agent Skill:** [`.agents/skills/rjc-ui-design/SKILL.md`](./.agents/skills/rjc-ui-design/SKILL.md)
- **Build Log & Data Contract:** [`docs/PROJECT_LOG.md`](./docs/PROJECT_LOG.md) · **Security Policy:** [`SECURITY.md`](./SECURITY.md) · **Agent Rules:** [`AGENTS.md`](./AGENTS.md) / [`CLAUDE.md`](./CLAUDE.md)

## Quick Start

Serve locally (no `npm install`, no build step) or run the one-command verifier:

```bash
python scripts/verify.py
python -m http.server 8765
```

- **Live Web App:** `https://rjc-library-3d.colossas895.workers.dev`
- **Local App:** `http://localhost:8765/` *(opens `library_kiosk.html` via `index.html`; **Find Books** and **3D Map** work immediately in one tab; **Librarian Studio** with default lock password `1234` unlocks Desk, Catalog, Shelf Studio & Scan/Print)*
- **Standalone 3D Viewer:** `http://localhost:8765/rj_chavre_library_3d.html`

## What's New & Built

### Student Find & Live Kiosk (`library_kiosk.html`)
- **Floating Frosted-Glass UI:** Slim translucent corner pills, zero heavy window bands or borders.
- **Sideways Shelf Rows + Paged Grid:** Browse 8 horizontal category shelf rows (`‹ ›`, cursor drag, mouse wheel, swipe), hop directly via the **`A–Z / अ–ज्ञ` quick-jump rail**, and view filtered results in a **fixed-height paged grid** (`‹ Prev · 1 · 2 · … · Next ›`, keyboard `←`/`→`).
- **Exact PDF Search & Smart Suggestions:** Shows verbatim raw PDF category words (`b.rt` — `बालसाहित्य`, `माहितीपर`, `कादंबरी`, etc.) with `<mark>`-highlighted grouped suggestions (PDF categories, sections, authors, books), Roman↔Devanagari transliteration (`bal` → `बालसाहित्य`, `salim` → `डॉ. सालिम अली`), and recent/trending chips on empty focus.
- **Bilingual English + Marathi:** Titles, authors, category pills, language filters (`All · सर्व`, `English`, `मराठी`), tactile 3D book cards, and tap-to-open pop-up preview with QR pass.
- **Librarian Desk & Automation:** Auto-hydrated scan/issue/return (1D barcode wedge + `jsQR` webcam CV), waitlist holds, overdue reminders, WhatsApp slips, No-Dues check, **local-only `IndexedDB` webcam photo-proof self-checkout** (never uploaded), 25-step Undo (`Ctrl+Z`), JSON backup.
- **5-Row Dynamic Shelf Studio & A4 Sticker Studio:** Drag-and-drop alphabetical overflow across **5 rows/rack (`S01..S05`)**; printable A4 **Book QR Stickers** (permanent opaque `RJC|<id>` with `qrAlias` re-linking), **Shelf Edge Strips** (`RJC-SHELF|L#|R##|S#` with webcam audit auto-lock), **Line & Rack Signs**, 3-sheet **Excel `.xlsx`**, formatted **A4 PDF Report**, and CSV exports.

### Full-Screen 3D Digital Twin (`rj_chavre_library_3d.html`)
- **True `100vw × 100vh` Embedded View:** Fills the full browser screen inside `◈ 3D Map` with floating corner pills and a **`◎ Full View`** toggle to hide/show overlays.
- **3 Render Modes:** `Realistic 3D`, `CAD Blueprint`, and `Gaussian Splat` *(geometry-sampled point-cloud preview, not a trained COLMAP/3DGS `.splat` capture)*.
- **Accurate 5-Row Double-Sided Physical Racks:** `R11–R16` single-sided on Right Wall; **`R17–R22`, `R6–R10`, `R1–R5` double-sided**; `R23–R27` / `R28–R32` paired back-to-back. No exterior stairs in front of the door.
- **Clear Overhead Signboards & Walls Toggle:** All 6 overhead beam boards (`11–16`, `17–22`, `6–10`, `1–5`, `23–27`, `28–32`) sit clear of sprinkler pipe drops; **`Walls: Glass / Solid / Open`** keeps all 4 outer walls visibly defined.
- **VR 3D Pull-Out Hardcover Books:** Click any book spine (or `Show in 3D` from Find Books) to fly to the rack, pull out the hardcover with live scannable back-cover QR, open the inside checkout card, flip `← Prev` / `Next →`, and borrow/return live.
- **Split Video-Game Camera Controls:**
  - **Left (`WASD`):** Walk / move position only.
  - **Right (`↑ ↓ ← →`):** Pure 3D camera rotation (mirrors laptop trackpad left/right/up/down).
  - **Helpers:** `Q` / `E` height, `Shift` fast, trackpad/mouse drag still works, `Esc` exits `Walk`.
- **`✎ Build` Interactive Rack Builder & Simulator:** Add custom racks, click-and-drag on the floor (`0.10 m` snap), configure **Rows (`1–10`, default `5`), Columns/Bays (`1–6`), Length, Depth, Rotation, Single/Double-Sided**, duplicate, delete safely, and export layout JSON (`localStorage` persisted).

## Verified Library Layout (Entering from Glass Door at `Z = 0`)

| Line | Aisle / Zone | Overhead Board | Rack # | Style (5 Rows: `S01`→`S05`) | Contents (Verbatim) |
| --- | --- | --- | --- | --- | --- |
| `L1` | Aisle 1 — Right Wall | `11–16 →` | 11–16 | Single-sided | `11–12` `PHY.CHE.MAT.BIO`, `13` `MHT-CET`, `14–15` `SCI.MAT.ENG-5TH TO 9TH`, `16` `5TH TO 9TH MATHEMATICS` |
| `L2` | Aisle 1 — Left Rack | `17–22 ←` | 17–22 | Double-sided | `17` `MAGAZINE`, `18` `OTHER BOOKS`, `19` `COMPUTER BOOKS`, `20` `ENGLISH STORIES BOOKS`, `21` `स्पर्धा परीक्षा (NTS, NMMS, ETC.)`, `22` `REFERENCE BOOK` |
| `L3` | Aisle 2 | `6–10 →` | 6–10 | Double-sided | `6` बाल साहित्य, `7` विज्ञान साहित्य, `8` धार्मिक साहित्य, `9` इंग्रजी साहित्य, `10` ऐतिहासिक साहित्य |
| `L4` | Aisle 3 | `1–5 →` | 1–5 | Double-sided | `1` नाटक, कविता वाचनस्पर्धा, मानस मुक्तांगण, `2–5` कथा / कादंबऱ्या |
| `L5` | Aisle 4 | `23–27 →` | 23–27 | Paired back-to-back | `23–24` `REFERENCE BOOK`, `25` विद्यार्थ्यांकडून वाढदिवस भेट पुस्तके, `26` `XSEED REFERENCE BOOK`, `27` `SAMPLE COPY` |
| `L6` | Reading Hall Wall | `28–32 →` | 28–32 | Paired back-to-back | `28` `NURSERY TO CLASS-6`, `29` `CLASS-7 TO CLASS-12`, `30` `REFERENCE BOOK-CLASS-11 & 12`, `31` `TEACHER REFERENCE`, `32` `NURSERY BOOK` |

> **Physical Sticker Note:** Bay `17` overhead board reads `MAGAZINE` (shelf sticker shows `17 - OTHER BOOKS`); Bay `18` overhead board reads `OTHER BOOKS` (shelf sticker shows `18 - COMPUTER BOOKS`). Both are flagged in detail cards for physical verification.

## Project Files & Immutable PDF Vault

- `index.html` — Cache-busted entry redirect to `library_kiosk.html`.
- `library_kiosk.html` — Unified single-page kiosk & embedded 3D Map shell.
- `rj_chavre_library_3d.html` — Standalone/embeddable Three.js 3D viewer & `✎ Build` simulator.
- `catalog_rjc.json` / `catalog_rjc.js` — Live working 7,031-book catalog reflowed to 5 rows/rack (`S01..S05`).
- `assets/` — Active images, crests, and PWA icons (`rjc_logo.png`, `rjc_crest_sketch.jpg`, `hero_readers.jpg`, `hero_wallpaper_sketch.jpg`, `hero_books_doodle.jpg`, `apple-touch-icon.png`, `icon.svg`).
- **`source_data/` (IMMUTABLE VAULT · tagged `catalog-source-v1`)** — Original 207-page PDF (`RJC_Library_Catalog_Original_2026-12-28.pdf`), complete 7,031-row Markdown table (`catalog_rjc_immutable.md`), CSV, JSON, `PDF_CATALOG_ARCHIVE.md`, and `CATALOG_CHECKSUM.sha256`.
- `docs/` — [`DESIGN.md`](./docs/DESIGN.md), [`DEPLOYMENT.md`](./docs/DEPLOYMENT.md), [`LIBRARIAN_GUIDE.md`](./docs/LIBRARIAN_GUIDE.md), [`LIBRARIES.md`](./docs/LIBRARIES.md), [`NEXT_UPDATES.md`](./docs/NEXT_UPDATES.md), and [`PROJECT_LOG.md`](./docs/PROJECT_LOG.md).

## License

Created for internal/educational use at R. J. Chavre School Library. Add an open-source license file if you plan to redistribute externally.
