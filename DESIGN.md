# DESIGN.md — R. J. Chaware School & Convent Library

A concise, easy-to-follow visual and UX standard for **both** `library_kiosk.html` and `rj_chavre_library_3d.html`. Every UI change must stay calm, warm, bilingual, and effortless for students and librarians to start using.

---

## 1. Core Principles (Easy to Start, Use & Understand)
1. **Show, don't write essays.** Every screen explains itself in one short bilingual line, clear icon, and visible primary button — no developer jargon (`raw PDF`, `D1`, `0 issued · 32 racks live`, `flashcards`).
2. **Same-tab calm.** No thick borders, jarring status dots, or heavy nested boxes. Use warm cotton cream paper tones, soft shadows, and translucent frosted glass (`backdrop-filter`).
3. **Predictable geometry.** All topbar capsules share one height (`46px` on desktop, `42px` on tablet/phone). All tabbed modals (like **Settings Center**) keep a **consistent fixed/min height** with internal scroll so switching tabs never jumps.
4. **Student safety first.** Student Mode (`role-student`) never shows borrower names, classes, photos, or the full school roster. Self-service returns always enter **`Pending Return Check`** for 1-click librarian verification.

---

## 2. Color Palette (Shared Across Kiosk & 3D Map)
| Token | Hex | Usage |
|---|---|---|
| Cotton Cream (bg) | `#F6F0E4` | Main page & 3D radial backdrop (with subtle paper grain) |
| Warm Cream (soft) | `#EFE6D5` | Inputs, secondary strips, soft surfaces |
| Forest Teal (`--sage`) | `#2B5B53` | Primary buttons, active tabs, positive accents |
| Terracotta (`--terra`) | `#DE6E3F` | Checked-out / overdue / urgent badges, primary callouts |
| Sunny Ochre (`--ochre`) | `#F1BE42` | Golden accents, highlights, wave divider, waitlist |
| Sky Slate | `#4A6B82` | Topic pills, secondary badges |
| Espresso Ink (`--ink`) | `#2A211A` | Primary readable text |

*Do **not** add yellow/green status dots next to the school name.*

---

## 3. Typography & Bilingual Voice (English + Marathi)
- **Headings:** `Fraunces` (editorial serif, bold/italic accent)
- **UI Body & Devanagari:** Clean sans-serif (`Plus Jakarta Sans` / `Noto Sans Devanagari`)
- **Codes / Book No / Shelf ID:** `JetBrains Mono`
- **Tone:** Warm, respectful, school-standard English + Marathi.
  - Good: `School Library · ग्रंथालय`, `Author not listed · लेखक अज्ञात`, `Explore our collection`
  - Avoid: `Raw 3D status`, `Author unlisted`, `No more flashcards or blank Excel rows`, `● Local`

---

## 4. Layout & Component Rules
- **Top Bar:** Single row on desktop/iPad (`46px` capsules: Brand | Dock | Actions); floating bottom tab bar on phones (`< 768px`).
- **Large Lists (100+ items):** Never let panels stretch downward endlessly. Use **horizontal shelf rows** or **paged + searchable tables** (`‹ Prev · Page X of Y · Next ›`).
- **Tabbed Modals (e.g., Settings Center):** Lock consistent height (`min-height: 440px; max-height: 75dvh; overflow-y: auto` on tab body) so tabs never bounce.
- **Librarian Workspaces:**
  - **Desk:** Clear visual cue for scanning QR/barcode + compact `Pending Returns` queue + paged Active Loans.
  - **Shelf Studio:** One-line purpose header (`Arrange books on 5-row shelves synced with 3D Map`), clean drag/drop + Auto-Arrange.
  - **Scan & Print:** Tabbed sub-views (*Camera Scanner* · *QR Sticker Studio* · *Stock Audit* · *Insights*) so nothing gets buried at the bottom.
- **Touch & Mobile:** `min-height: 44px` tap targets, `16px` inputs (prevents iOS zoom), `env(safe-area-inset-*)`, `dvh`/`svh` units, zero horizontal overflow.

---

## 5. Immutable & Spatial Rules
- Official school name: **R. J. Chaware School & Convent** (keep verbatim Marathi board text & PDF `b.rt` strings untouched).
- Every rack has **5 physical rows (`S01` top → `S05` bottom)**.
- Never modify `source_data/` or upload student webcam photos.
