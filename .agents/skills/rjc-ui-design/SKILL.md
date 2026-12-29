---
name: rjc-ui-design
description: >-
  Enforce the R. J. Chaware School & Convent Library design system, warm bilingual
  English + Marathi school-standard copy, zero-jump tabbed modals, privacy gating,
  and responsive mobile/iPad layouts. Use before making any UI, CSS, copy, modal,
  Desk, Shelf Studio, Scan & Print, or 3D Viewer changes in this repository.
---

# R. J. Chaware Library UI & UX Guardrails

Always read [`DESIGN.md`](../../../DESIGN.md) alongside [`AGENTS.md`](../../../AGENTS.md) before editing `library_kiosk.html` or `rj_chavre_library_3d.html`.

## Pre-Edit Checklist
1. **Palette & Tone Parity:** Use `#F6F0E4` cotton cream, `#2B5B53` forest teal, `#DE6E3F` terracotta, `#F1BE42` ochre, and `Fraunces` headings in **both** the kiosk and 3D viewer. Never add status dots beside the school name.
2. **Easy to Start & Understand:** Replace technical/robotic text with short, welcoming English + Marathi phrasing. Avoid long paragraphs — use crisp icons, numbered visual steps, or subtle labels.
3. **No Layout Jumping:** Tabbed modals (Settings Center, Scan & Print sub-views) must keep a fixed/minimum body height with internal scrolling.
4. **No Endless Vertical Scroll:** Collections or registers that can exceed 20–100+ items must be paged (`‹ Prev · Page X of Y · Next ›`), searchable, or horizontally scrollable.
5. **Uniform Geometry:** Match topbar capsules (`46px` desktop / `42px` compact), consistent button heights, and `44px+` touch targets on Android/iPad/iOS.
6. **Student Privacy & Safety:**
   - Never reveal borrower names, classes, photos, or the full student roster when `role !== 'librarian'`.
   - Always gate student returns through the **`Pending Return Check`** queue (never directly clear a loan without librarian verification).
   - Always strip borrower PII inside `locateIn3D()` when in Student Mode.
   - Keep webcam photos local-only (`IndexedDB`); never upload photos or do silent face matching.

## Post-Edit Quick Verification
- Verify **0 duplicate top-level declarations** and balanced JS inside inline `<script>` blocks.
- Keep `source_data/` untouched (PDF SHA-256 unchanged).
- Bump `?v=` cache tag across `index.html`, `library_kiosk.html`, and `sw.js`.
- Check Student Mode (`Find Books`, `Scan QR`, `Return Request`, `3D Map`) and Librarian Mode (`Desk`, `Catalog`, `Shelf Studio`, `Scan & Print`, `Settings Center`).
