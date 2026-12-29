# DESIGN.md — R. J. Chaware School & Convent Library

A concise, easy-to-follow visual and UX standard for **both** `library_kiosk.html` and `rj_chavre_library_3d.html`. Every UI change must stay calm, warm, bilingual, and effortless for students and librarians to start using.

---

## 1. Core Principles (Easy to Start, Use & Understand)
1. **Show, don't write essays.** Every screen explains itself in one short bilingual line, clear icon, and visible primary button — no developer jargon (`raw PDF`, `D1`, `0 issued · 32 racks live`, `flashcards`).
2. **Same-tab calm.** No thick borders, jarring status dots, or heavy nested boxes. Use warm cotton cream paper tones, soft shadows, and translucent frosted glass (`backdrop-filter`).
3. **Predictable geometry.** All topbar capsules share one height (`46px` on desktop, `42px` on tablet/phone). All tabbed modals (like **Settings Center**) keep a **consistent fixed/min height** with internal scroll so switching tabs never jumps.
4. **Student safety first.** Student Mode (`role-student`) never shows borrower names, classes, photos, or the full school roster. Self-service returns always enter **`Pending Return Check`** for 1-click librarian verification.

---

## 2. Color Palette (60–30–10 Crest-Matched Storybook Harmony)
| Token | Hex | Usage |
|---|---|---|
| Sunlit Paper Cream (`--bg`, 60%) | `#F7F1E3` | Main page & 3D radial backdrop (with gentle paper grain & edge-framed sketch wallpaper) |
| Warm Cream (soft) | `#EFE6D5` | Inputs, secondary strips, soft surfaces |
| Storybook Sage (`--sage`, 30% base) | `#2B5B53` | Primary buttons, active tabs, Children & positive accents |
| Deep Espresso-Plum Ink (`--ink`) | `#342A2C` | Warm readable text & sketch outlines (echoes the crest's dark plum-indigo shield) |
| Clay Terracotta (`--terra`, 10%) | `#D46642` | Stories, callouts, checked-out/overdue badges, *"in seconds."* accent |
| Sun-Ochre Gold (`--ochre`, 10%) | `#E9B44C` | Crest sun & pen nib echo — crayon underlines, sparkles, Reference/Exams |
| Dusty Plum (`--plum`, 10%) | `#6B4E71` | Crest `R` echo — Drama & Poetry badges |
| Story Sky (`--sky`, 10%) | `#4F7590` | Science, Maths & English accents |

*Do **not** add yellow/green status dots next to the school name.*

---

## 3. Typography & Bilingual Voice (English + Marathi)
- **Hero & Playful Display:** `Kalam` (handwritten English + Devanagari) and `Baloo 2` (rounded storybook section banners & school masthead)
- **Topic Pills:** `Fredoka`
- **UI Body, Book Cards & Devanagari:** Clean sans-serif (`Plus Jakarta Sans` / `Noto Sans Devanagari`)
- **Codes / Book No / Shelf ID:** `JetBrains Mono`
- **Tone:** Warm, respectful, school-standard English + Marathi.
  - Good: `School Library · ग्रंथालय`, `Author not listed · लेखक अज्ञात`, `Explore our collection`
  - Avoid: `Raw 3D status`, `Author unlisted`, `No more flashcards or blank Excel rows`, `● Local`

---

## 4. Layout & Component Rules
- **Top Bar:** Single row on desktop/iPad (`46px` capsules: unboxed school masthead with crest + crisp 2px rounded SVG icons in Dock | Actions); floating bottom tab bar on phones (`< 768px`). Never use crude Unicode symbols (`⌕`, `◈`, `🔒`) where matched SVGs belong.
- **Zero-Jump Filter & Sort Bars (Strict Rule):** NEVER put dynamic count text (`Showing 0 books` vs `7,031 पुस्तकांचा संग्रह…`) inside a `flex-wrap` container beside status/language/sort pills! Always split into **2 locked non-jumping rows**: Row 1 = count (ellipsis) + fixed-width `Clear all` slot + fixed `224px` `Sort` trigger; Row 2 = stationary language & status pills (`All · Available · Issued · Reserved · Under Repair · Lost / Missing · Reader Notes`). Always reserve `min-height: 540px+` on `#find-results-zone`.
- **Zero Raw OS Blue Controls (Strict Rule):** Never leave default browser-blue `<select>` chrome in student-facing UI. Use custom frosted cream/sage popover menus (like `#sort-menu` and `#bp-type-menu`) for student dialogs, and keep global `select` styling harmonized (`appearance: none`, custom sage chevron SVG, `accent-color: #2B5B53`, warm cream options).
- **Tactile Biscuit / Collector Card 3D Modals & Game-Physics FLIP:** Book Preview cards (`.modal.collector-card`) use thick rounded biscuit bevel edges (`border: 3.5px solid #FFFDF8`, layered `0 9px 0 #D6C3A5` thickness shadow), a calm gentle levitating drift (`±2.5px` X / `-5px` Y, **no dizzy rotation**, auto-paused on hover/focus/`prefers-reduced-motion`), subtle pointer-reactive pearl-gold foil sheen, and **FLIP fly-in / fly-back physics** (springs out from the exact clicked shelf card and flies smoothly back into it on close with a soft golden landing pulse `.card-land-pulse`). Always use GPU `transform` + `opacity` only (Web Animations API) so interactions stay 60 FPS on phones/iPads.
- **Zero-Overflow Book Cards:** Never pair a rigid fixed card `height` with `white-space: nowrap` multi-button footers. Use `min-height`, `height: auto`, `overflow: hidden`, `min-width: 0` on flex children, `ellipsis` on long status pills, and compact icon actions (`↗` Share) so text never touches or escapes card edges at `75% / 100% / 125% / 150%` zoom.
- **Modal Layering (iPadOS WebKit Rule):** Never put `backdrop-filter` directly on `.backdrop` (the parent of `.modal`) — iPad Chrome/Safari WebKit can blur or hide transformed children. Always put the dim + blur scrim on `.backdrop::before` (`z-index: 0; pointer-events: none;`) and keep `.modal` at `position: relative; z-index: 2;` inside `isolation: isolate;`.
- **Notifications & Inline Feedback:** Global toasts sit centered at the bottom as warm **biscuit cream pills** (never dark black boxes in random corners), tinted with rounded status badges (`sage` ✓ saved · `terra` ! warning · `ochre` ✦ info). Inside forms/comment boxes, display **inline feedback right next to the button** (`.bp-note-fb`) with a subtle nudge animation for empty/invalid input.
- **Playful Tactile Motion:** Use soft elastic rubber-spring hover/tap (`cubic-bezier(0.34, 1.56, 0.64, 1)`) on book cards & pills (GPU `transform` only, auto-paused on `prefers-reduced-motion` and hidden tabs).
- **Large Lists (100+ items):** Never let panels stretch downward endlessly. Use **horizontal shelf rows** with big color-coded chapter banners or **paged + searchable tables** (`‹ Prev · Page X of Y · Next ›`).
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
