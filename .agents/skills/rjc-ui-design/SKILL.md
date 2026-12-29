---
name: rjc-ui-design
description: >-
  Enforce the R. J. Chaware School & Convent Library design system, warm bilingual
  English + Marathi school-standard copy, zero-jump tabbed modals, privacy gating,
  and responsive mobile/iPad layouts. Use before making any UI, CSS, copy, modal,
  Desk, Shelf Studio, Scan & Print, or 3D Viewer changes in this repository.
---

# R. J. Chaware Library UI & UX Guardrails

Always read [`docs/DESIGN.md`](../../../docs/DESIGN.md) alongside [`AGENTS.md`](../../../AGENTS.md) before editing `library_kiosk.html` or `rj_chavre_library_3d.html`.

## Pre-Edit Checklist
1. **Palette & Tone Parity:** Use `#F7F1E3` sunlit cream (60%), `#2B5B53` storybook sage & `#342A2C` espresso-plum ink (30%), `#D46642` clay terracotta, `#E9B44C` sun-ochre, `#6B4E71` dusty plum, `#4F7590` story sky (10%), plus `Kalam`/`Baloo 2` display headings across the kiosk and `Fraunces` in 3D viewer. Never add status dots beside the school name.
2. **Easy to Start & Understand:** Replace technical/robotic text with short, welcoming English + Marathi phrasing. Avoid long paragraphs — use crisp icons, numbered visual steps, or subtle labels.
3. **Zero Layout Jumping (Strict Rule):**
   - Tabbed modals (Settings Center, Scan & Print sub-views) must keep a fixed/minimum body height with internal scrolling.
   - **Filter / Sort / Status bars** must **NEVER** share a `flex-wrap` row with dynamic result-count text (`Showing 0 books` vs long text). Use a **locked 2-tier layout** (Row 1: truncated count + fixed `Clear all` slot + fixed `224px` Sort trigger; Row 2: stationary language & status pills) plus `min-height: 540px+` on `#find-results-zone` so empty states (`Reserved`, `Under Repair`, `Lost / Missing`, `Reader Notes`) produce **0px shift**.
   - **Zero-Overflow Book Cards (Multi-Zoom Check):** Never lock carousel cards to a rigid fixed `height` with `nowrap` multi-button footers — use `min-height`, `height: auto`, `overflow: hidden`, `min-width: 0` on flex children, `ellipsis` on long status pills, and test visually at **75% / 100% / 125% / 150% zoom**.
4. **No Endless Vertical Scroll:** Collections or registers that can exceed 20–100+ items must be paged (`‹ Prev · Page X of Y · Next ›`), searchable, or horizontally scrollable.
5. **Uniform Geometry & Matched SVG Icons:** Match topbar capsules (`46px` desktop / `42px` compact), consistent button heights, crisp 2px rounded inline SVG icons (avoid raw Unicode `⌕` / `◈` / `🔒` on primary nav), and `44px+` touch targets on Android/iPad/iOS.
6. **Zero Raw OS Blue, Game-Physics FLIP & Collector Cards:** Replace default browser-blue `<select>` dropdowns in student dialogs with custom frosted cream/sage popovers, and keep global `select` harmonized (`color-scheme: light`, `accent-color: #2B5B53`, custom sage chevron SVG). For Book Preview / showcase modals (`.modal.collector-card`), use thick biscuit bevel shadows, subtle hover-paused levitation (never dizzy rotation), soft pearl sheen, and **FLIP fly-in / fly-back animations** (Web Animations API, GPU-only, landing pulse on the originating shelf card, skipped on `prefers-reduced-motion`).
7. **Student Privacy & Safety:**
   - Never reveal borrower names, classes, photos, or the full student roster when `role !== 'librarian'`.
   - Always gate student returns through the **`Pending Return Check`** queue (never directly clear a loan without librarian verification).
   - Always strip borrower PII inside `locateIn3D()` when in Student Mode.
   - Keep webcam photos local-only (`IndexedDB`); never upload photos or do silent face matching.

## Change-Impact Checklist (Run Before Every UI Edit)
Before changing CSS/HTML/JS, check whether your edit breaks:
1. **Default vs Filtered View** (e.g., `Sort` on default Find Books, `Clear all`, empty states).
2. **Stacking Order** (`.results-bar`, `.sort-menu`, `.backdrop::before` vs `.modal`, `.toast`).
3. **Zoom & Touch** (`75% / 100% / 125% / 150%` — no rigid card heights, no sticky hover on touch).
4. **Cross-Device** (iPadOS WebKit `backdrop-filter`/`mix-blend-mode`, Windows `prefers-reduced-motion`, Android Gboard `inputType`).
5. **Run `python scripts/verify.py`** — automated regression checks guard all known past bugs.

## Post-Edit Quick Verification
- Verify **0 duplicate top-level declarations** and balanced JS inside inline `<script>` blocks.
- Keep `source_data/` untouched (PDF SHA-256 unchanged).
- Bump `?v=` cache tag across `index.html`, `library_kiosk.html`, and `sw.js`.
- Check Student Mode (`Find Books`, `Scan QR`, `Return Request`, `3D Map`) and Librarian Mode (`Desk`, `Catalog`, `Shelf Studio`, `Scan & Print`, `Settings Center`).
