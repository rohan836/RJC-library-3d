# PROJECT_LOG.md — R. J. Chavre School Library

Concise master reference for humans and future coding agents (**Codex, Claude Code, Cursor, Antigravity**). Keep entries factual and current.

---

## 1. Project Purpose & Ground-Truth Sources

A zero-build, offline-friendly **single-page WebGL 3D Digital Twin + Live Library Kiosk** for **R. J. Chavre School Library, Karanja (Lad)**.

**Built exclusively from 3 real-world sources:**
1. **`source_data/RJC_Library_Catalog_Original_2026-12-28.pdf`** — 207-page Crystal Reports export (`28-Dec-26`), embedded `/AAAAAC+Kokila` TrueType subset (165 glyphs). Extracted **7,031 / 7,031** books (`0` missing pages, `0` blank titles, `0` broken tags).
2. **`WhatsApp Video 2026-12-28 at 9.18.49 AM.mp4`** (not committed) — Walkthrough establishing room dimensions, all 6 overhead beam boards (`11–16`, `17–22`, `6–10`, `1–5`, `23–27`, `28–32`), **5 physical shelf rows per rack**, **double-sided interior steel rows**, and red sprinkler pipe routing.
3. **`WhatsApp Video 2026-12-28 at 9.22.21 AM.mp4`** (not committed) — Shelf-front sticker audit (`17 - OTHER BOOKS`, `18 - COMPUTER BOOKS`, `3- कथा/कादंबऱ्या`, `4- कथा/कादंबऱ्या`, `9 - इंग्रजी पुस्तके`, etc.).

---

## 2. Real-World Librarian Problems Solved

| Librarian Pain Point | Solution Built |
| :--- | :--- |
| Excel only stored `Student Name + Barcode No` (no book title) → manual flashcards needed | **Auto-Hydrated Scan & Issue:** Scanning any 1D barcode or QR instantly displays title, Marathi+English text, author, price, photo proof, and exact return shelf. |
| Broken/relabelled books force re-printing stickers | **Permanent Opaque QR (`RJC|<id>`):** QR IDs stay locked forever; `qrAlias` re-linking lets you rename/move books in the DB without re-printing labels. |
| Books overflowing alphabetically (e.g. `A` fills 2+ shelves before `B`) | **Dynamic Shelf Overflow (`Shelf Studio`):** Drag-and-drop 5-row layout (`S01..S05`) with auto-continuation chips (`अ (cont.)`). |
| Unassigned / orphaned books when racks change | **Unassigned / Staging Box (`r = 0`):** Deleting a rack or shrinking rows never deletes books — they stay tracked safely until re-assigned. |
| Hard to locate books & set up physical shelves | **Same-Page 3D Map + VR Pull-Out Book:** Click any book to fly into its aisle, pull out the 3D hardcover with scannable QR back cover, open checkout card, and borrow/return live. |
| Printing labels & backing up registers | **A4 Sticker Studio & Exports:** Book QR stickers, Shelf Edge Strips (`RJC-SHELF|L#|R##|S#`), Line & Rack Signs, 3-sheet Excel `.xlsx`, A4 PDF report, CSV, JSON Backup, 25-step Undo (`Ctrl+Z`). |

---

## 3. Immutable vs. Dynamic Data Contract

| 🔒 **Permanent (LOCKED in `source_data/`)** | 🔄 **Dynamic (Live in Kiosk `IndexedDB` / `localStorage`)** |
| :--- | :--- |
| `QR ID` (`RJC-0001`..`RJC-7031`) | Active Loan Status (`Available` / `Issued` / `Hold`) |
| `PDF Page` (`1`..`207`) | Student Name, Class, Issue/Due/Return Dates |
| `Book Code` (`JC…` / `RJ…`) | Local-only Webcam Photo-Proof Thumbnails (never uploaded) |
| `Book Name` & `Author` (verbatim PDF text) | Rack / Row / Position (`L#·R##·S1–S5·P##`) |
| `PDF Category` (`b.rt`: `बालसाहित्य`, `माहितीपर`, `कादंबरी`, etc.) | Custom Racks (`rjc_custom_layout_v1`), Overdue Flags, Holds |
| `Price (₹)`, `Language`, `Source Flags` | QR Alias re-links, Custom English overrides, Audit Logs |

- **Immutable Vault:** `source_data/` holds the original PDF (`SHA-256: 5c603c5065120d5571848dfa7670d830d5272811f57d5f97081e2cdfeaff8510`), `catalog_rjc_immutable.md` (complete 7,031-row table), `.csv`, `.json`, `PDF_CATALOG_ARCHIVE.md`, and `CATALOG_CHECKSUM.sha256`. Frozen in Git tag **`catalog-source-v1`**.

---

## 4. Physical Library Layout (Verified Facts)

- **Room:** `12.70 m (X) × 11.40 m (Z) × 3.25 m (Y)`. Door at `Z = 0` (`X = 0.60 → 2.10`), back poster collage wall at `Z = 11.40`.
- **6 Physical Rack Lines (5 rows each: `S01` top → `S05` bottom):**
  - `L1`: `R11–R16` (`X = 0.34`, Right Wall) — **Single-sided**
  - `L2`: `R17–R22` (`X = 2.48`) — **Double-sided**
  - `L3`: `R06–R10` (`X = 4.55`) — **Double-sided**
  - `L4`: `R01–R05` (`X = 6.62`) — **Double-sided**
  - `L5`: `R23–R27` (`X = 8.68`) — Paired back-to-back with `L6`
  - `L6`: `R28–R32` (`X = 9.16`) — Paired back-to-back with `L5`, faces Reading Hall
- **Known PDF-vs-Sticker Discrepancies (flagged in UI):** Bay `17` board says `MAGAZINE` / shelf sticker says `17 - OTHER BOOKS`; Bay `18` board says `OTHER BOOKS` / sticker says `18 - COMPUTER BOOKS`.
- **Source PDF Quirks Preserved (never silently deleted):** `762` missing authors, `31` duplicate book numbers, `18` sub-copies, `5` bad chars, `7` high prices, `1` missing number.

---

## 5. Chronological Build Log

| Commit | Summary |
| :--- | :--- |
| `8b37afc` | Initial standalone `rj_chavre_library_3d.html`, `README.md`, `LIBRARIES.md`, `AGENTS.md`. |
| `2ec469e` | Fixed Reading Hall back-West corner seam, barred window wall, collage span, props & fire pipes. |
| `a62aa72` | Decoded all 7,031 books from Kokila-subset PDF; built `library_kiosk.html` (warm ivory paper UI). |
| `8a34126` | Restyled `rj_chavre_library_3d.html` to match kiosk warm palette (kept `CAD Blueprint` & `Splat` distinct). |
| `196a251` | Merged into unified SPA (`index.html` → `library_kiosk.html`, embedded `?embed=1` 3D Map tab + `postMessage` bridge). |
| `5768f2f` | Balanced 32-rack catalog, VR 3D pull-out hardcover books with live QR back cover, `jsQR` webcam CV, local photo-proof self-checkout. |
| `930bd92` | `L1–L6` printable A4 Sticker Studio (Book QR, Shelf Edge Strips w/ audit auto-lock, Line/Rack Signs), permanent `RJC|<id>` QR + Re-link, 3-sheet Excel `.xlsx` & PDF reports. |
| `a1df9e8` | Fixed close-up aisle camera collision (`minDistance = 0.42`), emissive book fills, z-index overlaps. |
| `1c68676` | English+Marathi category pills, Roman↔Devanagari search, live suggestion dropdown, tactile 3D book cards & pop-up preview modal. |
| `71f08b9` | Bilingual English+Marathi titles/authors across views, language filter pills, cleaned `Dr.` dot bug. |
| `3ee673c` | Added `WASD` movement, sliding AABB collision (`SOLID_OBSTACLES`), and outer wall cutaway. |
| `c91e10d` | Split controls: **Left `WASD`** = move position; **Right `↑↓←→`** = pure 3D camera rotation (trackpad mirror). |
| `fa4b32a`–`226445e` | **Cloudflare Workers Static Assets + D1 (`rjc-library-db`)** deployment (`rjc-library-3d.colossas895.workers.dev`), `.assetsignore` vault lockdown, `SESSION_SECRET`, `rjc_logo.png` crest, `vendor/` offline bundle, `sw.js`, CI smoke-test workflow, Liquid Glass bars, single continuous beam & unobstructed overhead labels. |
| `bf33fee`–`96619f6` | Warm storybook editorial redesign (`DESIGN.md` + `rjc-ui-design` skill, cotton cream `#F6F0E4`, `Fraunces`), Android/iOS/iPad responsive layout, inline camera shutter + magnetic shelf, safe `Pending Return Check` queue, and 37-point `NEXT_UPDATES.md` master audit. |
| `20261229r1` | **Live D1 `rjc-d1-v2` migration** (`return_requests.loan_id`, `student_requests`, `qr_history`, `qr_retired`, `book_versions`, `book_notes.approved`, `idx_loans_one_active_per_book`). **Worker API hardening:** server-authoritative checkout/renew/holds/return, loan-bound return approval (`physicalCheck`), private/moderated notes + rate limit, collision-proof `/api/books`, supervisor-reauth `/api/qr/reassign`, full 14-table `/api/backup`, `Asia/Kolkata` date checks. **UI:** 4-action Library Desk + inline camera + duplicate copy picker + Card Requests + search/paging; tabbed Scan & Print with explicit 60-label batches & clean white QR stickers (`margin: 4`); `S01–S05` exact rack/shelf signs everywhere; minimal blurred Studio unlock; Shelf Studio **Tap-to-Move**; zero-jump Settings with 6-view Startup View & working beep toggle; same-origin `postMessage` & public `?book=`/`?loc=` links. |
| `20261229r3` | **Animated Hero (#1–#3) + QA Polish:** Preserved `hero_readers.jpg`, added subtle breathing + floating doodles + clipped left-student writing-arm scribble + live SVG `#sketch-pencil` tracking `#find-q` caret (English & Marathi IME safe, reduced-motion safe, hidden-tab paused); locked Settings modal height (`0px` jump), stopped unauth `/api/audit` 401, returned `401` on unauth `/api/qr/reassign`, fixed single-line mobile status pills. |
| `20261229r6` | **Complete Local Preview Build (All Software Requirements):** Restyled `#sketch-pencil` to match graphite/terracotta sketch art + subtle underline; upgraded `setupShelfMotion()` to **neighbor-to-neighbor domino physics** with damped spring-back + ambient idle wave; fixed **Student Mode card borrower-name privacy leak**, added `X of Y available` copy counts, `Available first` & `Most reader notes` sorts, separate `Under Repair` / `Lost / Missing` filters, `Clear all`, `Share`, `Borrowing code` label; built **zero-login public `?loc=` Aisle/Rack (5 shelves S01–S05)/Shelf modal**; added `book_versions` GET/restore-field API + `History / Original` side-by-side editor; added `Print 1` on Catalog rows & **Printed Batch tracker** (`Mark Printed`); moved Fullscreen Kiosk to Display, added **Actionable Data Audit** links, renamed 3D builder to `Draft Layout Simulator`, wrote bilingual [`LIBRARIAN_GUIDE.md`](./LIBRARIAN_GUIDE.md). |
| `20261229r9` | **Fixed Minimal Bookshelf Wallpaper:** Added `.app-wallpaper` (`position: fixed; inset: 0;`) using clean `./hero_shelf.jpg` (`opacity: 0.18`, subtle blur + multiply blend + warm cream veil) behind `.app-shell` so it stays stationary smoothly across long scrolls on desktop, iPad, and mobile (no `background-attachment: fixed`). Hidden automatically in `3D Map` view and `@media print`. |
| `20261229r10` | **Hand-Drawn Storybook Redesign:** Generated bespoke Nano Banana graphite/watercolor edge-framed wallpaper (`hero_wallpaper_sketch.jpg`, `1344×756`, `109 KB`) and scanner book-stack doodle (`hero_books_doodle.jpg`, `320×320`, `8 KB`). Added bilingual **`Kalam`** hand-drawn typography + **`Fredoka`** rounded topic pills with organic word tilts, wavy SVG underline draw-in, and reduced-motion-safe wiggle; rebuilt hero into a compact **50/50 split** (students + search left, equal-height Smart Scan camera right) with single-row 8-topic pill strip below; guarded `setupShelfMotion()`. |
| `20261229r11` | **Art-Director Polish, Zero-Jump Filter Bar & Rubber Bounce:** Graded 60–30–10 palette to real `rjc_logo.png` crest (`#F7F1E3`, `#342A2C`, `#2B5B53`, `#D46642`, `#E9B44C`, `#6B4E71`, `#4F7590`). Generated delicate sketched crest watermark (`rjc_crest_sketch.jpg`, `14 KB`) behind the 3 students. Replaced topbar Unicode icons with matched 2px rounded SVGs + unboxed `Baloo 2` school masthead. Added organic hand-drawn borders on Search Bar & Smart Scan card, **`Baloo 2` color-coded chapter banners** with marker highlights, **elastic rubber-spring physics** (`cubic-bezier(0.34, 1.56, 0.64, 1)`) on book cards & pills (reduced-motion safe), and **permanently fixed the `Reserved` / empty-state filter-bar jump** using a locked 2-tier `.results-bar` (`rb-top` + stationary `rb-filters`). Codified rule in `DESIGN.md` & `.agents/skills/rjc-ui-design/SKILL.md`. |
| `20261229r12` | **Book Preview Modal Polish:** Replaced the native blue OS `<select>` inside `Comments & Issue Reports` with a custom warm cream frosted dropdown (`bp-type-wrap`). Fixed `Related Books` to deduplicate by normalized title (preferring same-author distinct titles first, then same exact PDF category) so multi-copy books never repeat 4 copies of themselves. |
| `20261229r13` | **Tactile Biscuit / Collector-Card 3D Modal, Game-Physics FLIP & Global Warm `<select>` Harmony:** Added `.modal.collector-card` on Book Preview (thick cream bevel + layered `0 9px 0 #D6C3A5` 3D slab shadow + calm hover/focus-paused levitating drift with zero rotation + pointer-reactive pearl-gold foil sheen + floating 3D hardcover shadow). Built **Web Animations API FLIP fly-in / fly-back** so the preview card springs right out of the clicked shelf card and glides smoothly back into its exact slot with a golden landing pulse (reduced-motion safe). Harmonized all 18 remaining `<select>` elements globally (`appearance: none`, custom sage chevron SVG, warm cream options, zero harsh OS blue focus rings). Documented all UI/motion guardrails in `DESIGN.md`, `AGENTS.md`, & `.agents/skills/rjc-ui-design/SKILL.md`. |
| `20261229r14` | **Biscuit Toast Popups, Inline Comment Feedback & Clean Doc Split:** Replaced the dark top-right `.toast` box with a bottom-center warm cream **biscuit notification pill** (sage ✓ / terra ! / ochre ✦ badges, `Baloo 2`, elastic slide-up, responsive above phone tab bar). Added **inline animated `#bp-n-feedback`** inside Book Preview `Comments & Issue Reports` so empty/saved/error alerts appear right where you clicked `Post`. Set `html { background: #F7F1E3; }` for matching mobile overscroll. Archived all **26 completed master-plan items** into this log and trimmed `NEXT_UPDATES.md` down to **only remaining open items** (`4.5 KB`, 40 lines). Verified zero `DROP TABLE` / wipe-DB routes exist in `worker.js`. |
| `20261229r15` | **Cartoon Writing Pencil & Synthesized Paper-Scratch Sound:** Upgraded `#sketch-pencil` (`38×38px`) from a stiff 2-frame tilt to a 4-step cartoon cursive scribble loop with squash-and-stretch, floating lift-off anticipation at rest, and bursting charcoal/gold/terracotta graphite dust puffs (`.pencil-puff`, auto-cleaned, reduced-motion safe). Added soft **Web Audio API pencil-on-paper scratch** (`playPencilScratch()`, randomized `1.85–3.3 kHz` band-pass noise bursts, zero external files, obeys Settings → Sound/Beep toggle). |
| `20261229r16` | **Flip-to-Eraser Physics, Crumbs & Custom Eraser Clear Button:** Replaced the native browser blue `×` inside `#find-q` with a custom hand-drawn pink/cream **Eraser clear button (`#btn-find-eraser`)** tucked beside `Scan QR` (pops in with spring bounce only when typing). Pressing Backspace/Delete or clicking the eraser **flips `#sketch-pencil` 180° onto its pink eraser cap**, scrubs back and forth dropping falling pink/cream **eraser crumbs (`.eraser-crumb`)**, plays a warmer **soft rubber-on-paper rub sound**, and sweeps text off right-to-left on button click (instant & quiet under `prefers-reduced-motion`). |
| `20261229r17` | **True Pencil Resting State & Dedicated Eraser Tool Swap:** Built a 4-state physical tool machine on `#sketch-pencil` (`44×44px`): **Idle** lays the pencil flat horizontally along the top rim of the search bar (removed distracting un-focused `pointermove` hijack); **Focus** lifts it upright onto the caret; **Typing** scribbles with dust puffs & paper sound; **Backspace / Delete / Eraser Wipe** cleanly **swaps the pencil out for a matching hand-drawn chunky rubber eraser SVG (`.tool-eraser`)** scrubbing left-right with falling pink/cream crumbs. Removed the circle background/border from `#btn-find-eraser` so only the clean frameless eraser icon shows next to `Scan QR`. |
| `20261229r18` | **Professional Repo Reorganization & Lean Security/Deploy Docs:** Moved 7 active images/icons into `assets/` and 5 docs into `docs/` (excluded from Cloudflare static deploy via `.assetsignore`), deleted legacy `hero_shelf.jpg` and merged `REVIEW_R7_AUDIT.md`, added lean root `SECURITY.md` and `docs/DEPLOYMENT.md` (with rollback & school account transfer steps), and updated all references across HTML, `manifest.json`, `sw.js`, `scripts/verify.py`, `AGENTS.md`, `CLAUDE.md`, `README.md`, and `SKILL.md`. |
| `20261230r19` | **Cross-Device Fix (iPad Modal Blur/Hide + Windows/Android Pencil Animation):** Moved `.backdrop` & `.backdrop.pin-blur` `backdrop-filter` blur scrims onto `::before` (`z-index: 0`) with `.backdrop { z-index: 950; isolation: isolate; }` and `.modal { position: relative; z-index: 2; }` (removed permanent `will-change: transform`, clamped FLIP deltas, lifted `.toast` to `z-index: 980`, added `try/catch` + `onfinish`/`oncancel` + timeout fallbacks) so iPadOS WebKit (Chrome/Safari) never blurs or hides tapped book preview cards. Kept large ambient motion respecting `prefers-reduced-motion` while letting active user-triggered pencil scribble, eraser swap/scrub, wipe, and dust/crumb feedback play across Windows & Android (`e.inputType` for Gboard deletes, percentage `transform-origin`). |
| `20261230r20` | **Full Cross-Device Rendering Audit (Wallpaper Zoom, Blend Modes, Prefixes & Rubber Springs):** Removed `transform: translateZ(0)` and `mix-blend-mode: multiply` from `.app-wallpaper` (renders `hero_wallpaper_sketch.jpg` directly with cream gradient so iPad pinch-zoom never clips/hides the shelves). Removed permanent `will-change: transform` from `.readers-stage`, `.doodle-star`, and `.book-card` (fixes WebKit isolated blending boxes and blurry zoom layers). Added missing `-webkit-backdrop-filter` prefixes in `library_kiosk.html` & `rj_chavre_library_3d.html`. Scoped desktop hover bounce to `(hover: hover) and (pointer: fine)` so touch devices never get stuck hovered while Windows/Android/iPad all get snappy tap/hover springs. |
| `20261230r21` | **Dead Code & Clutter Audit Cleanup:** Verified all 46 Git-tracked files and all 7 `assets/` images are actively referenced (0 unused files). Removed ~170 lines of dead CSS/JS from `library_kiosk.html` left over from the replaced wooden shelf card (`.hero-shelf-stage`, `.hero-shelf-img`, `.stk-1..4`, `.stk-a..h`, `.palette-dots`, `.hero-watermark`, and unused `setupShelfMotion()`). |
| `20261230r22` | **Floating Bubble-Branch Sort Menu & Stacking Fix:** Added `position: relative; z-index: 40;` on `.results-bar` and `z-index: 900;` on `.sort-menu` so the Sort options never hide behind `View all →` or book cards. Redesigned `.sort-menu` into an artistic frameless cluster of color-dotted storybook **bubbles branching out to the left** with staggered elastic pop-in (`sortBubblePop`, subtle organic tilts, responsive bubble cloud on phones). |
| `20261230r23` | **4-Item UX Checklist Complete (Auto-Unlock, Zoom-Safe Cards, Clean Settings & 30-Day D1 Session):** (1) `openPinModal()` now **auto-unlocks Librarian Studio immediately** when the matching password is typed (zero `Enter` press needed; `Enter` only triggers error shake on wrong try). (2) Fixed book-card overflow across zoom levels (`min-height: 248px; height: auto; overflow: hidden;`, `min-width: 0`, `ellipsis` status pills, compact `↗` Share icon, `Return` label, wrappable footer row); codified Zero-Overflow Card rule in `docs/DESIGN.md` & `SKILL.md`. (3) Added compact **Library Rules quick bar** up front on **Desk**, simplified Settings Center into a wider (`680px`) 3-tab modal (**Access & Passwords** · **Sync, Rules & Logs** · **Display & Sound**) with aligned 3-column Activity Log table, build version readout (`v20261230r23`), and zero filler text. (4) Added **30-day "Keep this PC signed in"** HMAC-signed `HttpOnly; Secure; SameSite=Lax` cookie option in `worker.js` (`rememberMe`). |
| `20261230r24` | **Fix Sort Doing Nothing on Default Find Books View:** `isDefaultShelfMode` previously ignored `#find-sort`, so selecting Price Low→High / High→Low, Book No, Author, Title, Rack Order, or Available first redrew the 8 unsorted carousels. Added `&& curSort === 'rel'` so any non-default sort switches directly into the sorted paged grid (and resets cleanly via `Clear all`). Tightened `parseFloat` price sorting so unpriced books sink to the end on Low→High. |

### Completed Master Plan Archive (26 Items Shipped & Verified)
- **Find Books & Hero (`#1–#4`, `#6–#10`, `#20`):** Preserved `hero_readers.jpg`, gentle breathing + caret-tracking `#sketch-pencil`, blurred Studio unlock, zero-jump 2-tier filter/sort bar, plain shelf wording, moderated/rate-limited `/api/notes`, borrower-name privacy fix, copy counts, `Baloo 2` chapter banners, FLIP collector cards, sketched RJC crest watermark, and fixed edge-framed sketch wallpaper.
- **Circulation, Desk & Privacy (`#14`, `#21–#27`, `#29`):** Live D1 `rjc-d1-v2` schema with `idx_loans_one_active_per_book`, loan-bound `return_requests` + `physicalCheck`, server-authoritative checkout/renew/holds/return in `Asia/Kolkata`, duplicate copy chooser, shared-kiosk camera stop & `postMessage` origin lock, 4-action Desk, tabbed Scan & Print.
- **Labels, Catalog & Handover Prep (`#12` sw, `#17` sw, `#18`, `#28`, `#30–#35`):** 60-label clean white QR batches + `S01–S05` everywhere, public `?loc=`/`?book=` modals, Tap-to-Move Shelf Studio, locked-height Settings Center + Actionable Data Audit, 14-table `/api/backup`, `book_versions` field history + server-first single-field restore, UUID new-copy IDs, supervisor-reauth `/api/qr/reassign`, and bilingual `LIBRARIAN_GUIDE.md`.

---

## 6. Pending / Optional Future Enhancements
- See [`NEXT_UPDATES.md`](./NEXT_UPDATES.md) for the live checklist (physical A4 test print & 1-rack pilot, animated pencil student hero, GitHub `daily-d1-backup.yml` secrets, GitHub Branch Ruleset on `source_data/**`, empty-DB restore drill, and custom `✎ Build` rack sync).
