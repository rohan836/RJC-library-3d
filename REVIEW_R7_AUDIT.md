# Independent Audit & Verification Report — `review/r7` (`v=20261229r7`)

**Repository:** `https://github.com/rohan836/RJC-library-3d`
**Branch:** `review/r7` *(branched from `main` at `37990cc` — **NOT merged into `main`, NOT deployed to production**)*
**Date:** `2026-12-29`
**Cache tag:** `v=20261229r7` (`index.html`, `library_kiosk.html`, `sw.js`)
**Scope note:** `ANTIGRAVITY.md` was not present in the repository or attached during implementation; work followed [`AGENTS.md`](./AGENTS.md), [`DESIGN.md`](./DESIGN.md), [`.agents/skills/rjc-ui-design/SKILL.md`](./.agents/skills/rjc-ui-design/SKILL.md), and [`NEXT_UPDATES.md`](./NEXT_UPDATES.md).

---

## 1. Summary of Changes in `review/r7` (vs. `main` @ `37990cc`)

| File | Summary of changes |
| --- | --- |
| `library_kiosk.html` | Graphite/terracotta `#sketch-pencil` matching `hero_readers.jpg` + subtle typing underline; reduced-motion guard separated so caret tracking always runs (`+86px` verified shift); `setupShelfMotion()` upgraded with neighbor-to-neighbor domino coupling, velocity impulse, damped spring-back, and idle wave; **fixed Student Mode borrower-name privacy leak** on Book Cards; added `X of Y available` copy counts, combined `Issued · Reserved` status, separate `Under Repair` / `Lost / Missing` filters, `Available first` / `Most reader notes` sorts, `Clear all`, `Share`, single-row flush buttons (`Borrow Code`, `Share`, `Show in 3D` — hidden for unassigned); built zero-login public `?loc=` modals (**Aisle `L1–L6`**, **Rack 5 shelves `S01–S05`**, **Shelf ordered list**); added `Print 1` in Catalog rows; added `History / Original` read-only archive comparison + field restore in Edit Book; added `Mark Printed` + `X/Y printed` batch tracker in Scan & Print; moved `Student Fullscreen Kiosk Mode` to Settings → Display; added `Actionable Data Audit` links in Settings → Data & Audit; updated `◎ Full view` / `◎ Exit full view` wording. |
| `rj_chavre_library_3d.html` | Renamed `✎ Build` → **`✎ Draft Layout`** / **`Draft Layout Simulator`** to distinguish experimental layouts from the published floor plan. |
| `worker.js` | Added **`GET /api/books/:id/versions`** and **`POST /api/books/:id/restore-field`** (librarian session required; allows restoring `no`, `t`, `titleEn`, `a`, `authorEn`, `c`, `pr`, `st` without touching loans or `source_data/`, writes `book_versions` + `audit_log`). *(Not yet deployed — activates only when merged to `main`.)* |
| `index.html`, `sw.js` | Cache-busting tag bumped to `20261229r7`. |
| `LIBRARIAN_GUIDE.md` *(new)* | Concise bilingual English + Marathi step-by-step operations & escalation guide (`#37`). |
| `NEXT_UPDATES.md`, `PROJECT_LOG.md`, `README.md` | Updated checkboxes honestly, logged `20261229r6`/`20261229r7` changes, linked `LIBRARIAN_GUIDE.md`. |
| `REVIEW_R7_AUDIT.md` *(new)* | This independent audit & verification report. |

> **Cloudflare production note:** The `rjc-d1-v2` D1 migration (`return_requests.loan_id`, `student_requests`, `qr_history`, `qr_retired`, `book_versions`, `book_notes.approved`, `idx_retreq_status`, `idx_loans_one_active_per_book`) was already applied during the earlier `cd6ea55` deployment on `main`. This `review/r7` branch makes **zero** destructive schema changes and does **not** touch `source_data/`.

---

## 2. Automated & Live Verification Results

### 2.1 Static Integrity (`python scripts/verify.py` & DOM/JS Audit)
- **`[OK]` PDF vault SHA-256:** `source_data/RJC_Library_Catalog_Original_2026-12-28.pdf` matches `5c603c5065120d5571848dfa7670d830d5272811f57d5f97081e2cdfeaff8510`.
- **`[OK]` JSON/JSONC files:** `catalog_rjc.json` (`7,031` records), `manifest.json`, `wrangler.jsonc`.
- **`[OK]` JS & inline scripts:** `node --check` passed on `worker.js`, `sw.js`, and all inline `<script>` blocks in `library_kiosk.html` and `rj_chavre_library_3d.html`.
- **`[OK]` Vendor/PWA/Git safety:** All local `./vendor/` libs present; zero `.mp4`/video files tracked.
- **Duplicate function check:** `dup_fns=[]` in both `library_kiosk.html` and `rj_chavre_library_3d.html`.
- **Leftover 8-row check:** `s8=[]` (`S1–S8`, `max="8"`, `Row (1–8)`) across both HTML files.
- **New guide exists:** `LIBRARIAN_GUIDE.md` present and readable.

### 2.2 Prior Production API Security Checks (`main` @ `cd6ea55` / `4a83a69` / `ef12508`)
- `GET /` → `200`, `GET /api/health` → `200` (`mode: "d1"`, `needsBootstrap: false`), `GET /api/state` → `200` (`serverTodayIST` present, `holdCounts` dict, `retiredQr` array), `GET /api/notes` → `200`.
- `.assetsignore` protection: `/source_data/RJC_Library_Catalog_Original_2026-12-28.pdf` → `404`, `/worker.js` → `404`, `/schema.sql` → `404`, `/NEXT_UPDATES.md` → `404`.
- Unauthenticated protection: `/api/backup` → `401`, `/api/student-requests` → `401`, `/api/return-requests` → `401`, `POST /api/books` → `401`, `POST /api/renew` → `401`, `POST /api/qr/reassign` → `401` (verified after `4a83a69`), `DELETE /api/holds/HD-fake` → `401`, `PATCH /api/notes/N-fake` → `401`.
- **Not yet tested on live Worker:** `GET /api/books/:id/versions` and `POST /api/books/:id/restore-field` (new in `review/r7`; require authenticated Worker session after deployment).

### 2.3 Local Preview Multi-Device Browser QA (`http://127.0.0.1:8765/library_kiosk.html?v=20261229r7`)
**Method:** Headless Chromium emulation via browser subagent (NOT physical Android/iPad hardware).
**Errors:** `0` unexpected console errors; `0` unexpected network errors *(only expected offline `GET /api/health → 404` on Python static server)*.

| # | Check | Result | Evidence / Measured Values |
| --- | --- | --- | --- |
| 1a | Desktop (`1440×900`) Student UI & Aesthetic | **PASS** | Warm cream UI, clean topbar capsules (`R. J. Chaware School & Convent`, `Find Books`, `3D Map`, `Librarian Studio`), `0` admin controls visible, camera shutter closed (`Camera off · कॅमेरा बंद आहे`). |
| 1b | `#sketch-pencil` Caret Tracking & Search/Reset | **PASS** *(retested r7)* | Fixed early return under reduced motion in `r7`. Before typing: `x=82, y=345.375` (`34×34px`). After typing `balsahitya`: `x=168, y=344.375` (**`+86px` shift right**). Filtering (`bal` → 1,896, `balsahitya` → 1), `Clear all`, `Under Repair` steady empty state, and `Reset Filters` all passed. |
| 1c | Sort Menu & Separate Status Pills | **PASS** | Sort includes `Available first` & `Most reader notes`. Status pills include separate `Under Repair` & `Lost / Missing`. |
| 1d | Magnetic Bookshelf Domino `<canvas>` | **PASS** | `<canvas>` (`652.5×300.61px`) actively tilts & lifts book spines on cursor hover across `hero_shelf.jpg`. |
| 1e | Student Book Card Layout & Privacy | **PASS** *(retested r7)* | Plain shelf wording (`Rack 7 · Shelf 3 · Pos 23`), copy count (`3 of 3 available`), zero borrower names. All 3 buttons sit flush on **one row** (`y=528.984px`, `height=25px`): `Borrow Code` (`94.17px`), `Share` (`54.36px`), `Show in 3D` (`81.47px`) inside `372px` card with zero clipping. |
| 2a | Public QR `?loc=R03` & Shelf S01 | **PASS** | Zero-login Rack 3 modal shows 5 tappable shelves (`S01`–`S05`, `56 of 56 available`), `Show in 3D`, zero borrower info; tapping `Shelf S01 (Top)` opens ordered book list (`Pos 1`–`Pos 56`, zero PII). |
| 2b | Public QR `?book=RJC-0001` | **PASS** | Opens public preview (`डॉ. सालिम अली / Dr. Salim Ali`, `JC8585`, `Rack 31 · Shelf 1 · Position 1`, `Available Now`). |
| 3 | 3D Map (`1440×900`) | **PASS** | `◎ Full view` / `◎ Exit full view` toggles with **`0px` topbar shift** (`62×1425px` at `x=0, y=0`). Builder button reads `✎ Draft Layout`. |
| 4a | Librarian Unlock (`1234`) & Desk | **PASS** | Minimal blurred single masked-dot unlock works with `Enter`. Desk shows 4 equal tiles (`Scan Book`, `Issue Book`, `Return Book`, `Find Student`, each `309×68px` at `y=169`), `Card Requests` tab, and inline `Open Camera`. |
| 4b | Catalog `Print 1` & `History / Original` | **PASS** | All 80 rendered rows show `Print 1`, `Edit`, `3D`. `Edit` → `History / Original` displays read-only `Original Archived Record` with `Restore Title` / `Restore Author`. |
| 4c | Scan & Print (`All 32 Racks`) | **PASS** | Displays clean white QR stickers, `Batch 1 of 118 (1–60 of 7,031 copies)`, `Mark Printed`, and `0/118 printed` counter. *(1-rack `S01–S05` sign verified on live `cd6ea55` QA.)* |
| 4d | Settings (`⚙`) | **PASS** | All 4 tabs measure identically (`520×652px` at `x=387, y=138.5`, **`0px` jump**). `Data & Audit` shows 5 `Actionable Data Audit` rows with `Review` links. `Display` houses `Student Fullscreen Kiosk Mode` and all 6 `Default Startup View` options. |
| 5a | iPad Portrait (`768×1024`) | **PASS** | `0px` page horizontal overflow (`body=753px`), single-line status pills (`height=23px`). |
| 5b | iPad Landscape (`1024×768`) | **PASS** | `0px` page horizontal overflow (`body=1009px`), single-line status pills (`height=23px`). |
| 5c | Android Mobile (`390×844`) | **PASS** | `0px` page horizontal overflow (`body=375px`), single-line status pills inside scrollable `351px` strip (`height=23px`), camera shutter closed on arrival. |

---

## 3. Requirement-by-Requirement Verification Checklist (All 37 Items)

**Legend:** `PASS` = implemented & verified in code/emulation · `PARTIAL` = software built, physical/manual/server step remaining · `OPEN` = requires physical pilot, hardware, or manual admin task

| # | Requirement (`NEXT_UPDATES.md`) | Status | Notes / Evidence for Auditor |
| --- | --- | --- | --- |
| 1 | Preserve student illustration (`hero_readers.jpg`) | **PASS** | Original `960×339` image untouched, anchored above search across viewports. |
| 2 | Animate illustration gently | **PASS** | Breathing sway, floating doodles, clipped left-student writing arm; pauses on hidden tab / `prefers-reduced-motion`. |
| 3 | Connect typing to sketch pencil | **PASS** | Graphite/terracotta `#sketch-pencil` tracks `#find-q` caret (`+86px` verified); Marathi IME safe (`compositionupdate`); reduced-motion keeps caret tracking without decorative wiggle. |
| 4 | Simplify Librarian Studio unlock | **PASS** | Minimal blurred backdrop, single masked-dot field, no fixed 4-dot limit, no OK/Cancel chrome, Enter unlock, Escape/outside dismiss, 15s cooldown after 5 wrong tries. |
| 5 | Refine floating navigation & safe areas | **PARTIAL** | Translucent glass capsules + `env(safe-area-inset-*)` + `dvh`/`svh` built & clean in emulation. Real iOS/Android overscroll pull-down still needs physical phone check. |
| 6 | Stop filter jumps | **PASS** | `min-height: 540px` results zone, fixed `224px` Sort trigger width, mounted controls, reserved `Clear all` visibility slot. |
| 7 | Simplify book details | **PASS** | Plain-language `Rack X · Shelf Y · Pos Z`, unassigned staging note, public `Share / Copy Link`. |
| 8 | Protect comments & issue reports | **PARTIAL** | `/api/notes` hides `missing`/`damaged` reports from public (`approved=0`), 5/min rate limit, staff `PATCH /api/notes/:id` moderation. *Auditor note:* public `comment`/`request` posting does not yet require verified student login. |
| 9 | Useful book cards at a glance | **PASS** | Privacy-clean (borrower names stripped in Student Mode), `X of Y available`, `Issued · Reserved`, `Under Repair`, `Lost / Missing`, `Borrow Code`, `Share`, `Show in 3D` hidden when unassigned, single flush button row. |
| 10 | Stop 3D Map jitter | **PASS** | `0px` topbar shift across `Find Books` ↔ `3D Map` ↔ `◎ Full view` / `◎ Exit full view`. |
| 11 | Guide student scans | **PARTIAL** | Camera closed on arrival, opens on request, recognizes book/ID/shelf codes, idle timeout clears session. Needs real-device camera + barcode glare testing. |
| 12 | Print labels for entire collection (clean white) | **PARTIAL** | Explicit 60-label batches (no silent truncation), `All 32 Racks`/`Rack`/`Shelf`/`Unassigned`/`Print 1`, `margin: 4` quiet zone, bilingual tags, `Mark Printed` tracker. *Remaining:* print real A4 test sheet at 100% scale & scan; note printed-batch tracker uses device-local `localStorage` (not yet D1-synced across PCs). |
| 13 | Reduce manual return work | **OPEN** | Safe `Pending Return Check` workflow + loan binding live; automated deposit sensor/chute hardware evaluation not started. |
| 14 | Fix circulation reliability | **PASS** | Server-authoritative `/api/checkout`, `/api/renew`, `/api/return`, `/api/holds`, DB unique index `idx_loans_one_active_per_book`, `Asia/Kolkata` (`todayIST()`), unified `st`/`s`. |
| 15 | Audit the whole project | **PARTIAL** | Emulated multi-device QA & static audits passed (`15/15`). Needs real-device touch/zoom/camera/printer/offline-recovery walkthrough with actual students & librarian. |
| 16 | Easy setup in Shelf Studio & Scan & Print | **PASS** | Visual label-type picker, exact preview, **Tap-to-Move (`Select → Move → Confirm`)** + drag-and-drop + Undo; printing never mutates catalog. |
| 17 | Phone-friendly public QR signs | **PARTIAL** | Signs encode HTTPS `?loc=L4`, `?loc=R03`, `?loc=L4-R03-S1`; kiosk opens clean zero-login bilingual modals with 5 tappable shelves (`S01–S05`), zero borrower info. Needs 1-rack physical pilot & Android/iPad scan test. |
| 18 | Code-review signage & scanner fixes | **PASS** | Zero leftover `S1–S8`/`1–8` refs; 1-rack sign prints only 1 rack; scanner routes line/rack/shelf/member/retired/URL signs cleanly; `Lookup` default; no `Auto-Checkout`; Tap-to-Move added. |
| 19 | Computer vision pilot (1 rack + return station) | **OPEN** | Requires physical hardware pilot, lighting/glare benchmarks, and staff sign-off before automatic writes. |
| 20 | Student homepage card answers & filtering | **PASS** | Complete cards, `Available first` & `Most reader notes` sorts, separate `Under Repair` & `Lost / Missing` filters, `Clear all`, `Share`, copy counts, public link boot. |
| 21 | Library Desk 4-action redesign | **PASS** | 4 equal tiles (`Scan Book`, `Issue Book`, `Return Book`, `Find Student`), inline camera (no tab redirect), duplicate Book No copy chooser, `Reservations` & `Card Requests` tabs, search & 20/page pagination, `All books returned` wording. |
| 22 | Bind return requests to original loan | **PASS** | `return_requests.loan_id` bound when student ID matches open loan; `physicalCheck: true` enforced; stale/unbound moved to `needs_review` (`409`); blanket `Approve All` removed. |
| 23 | Single circulation workflow | **PASS** | Blank borrower default, condition/reservation/limit/overdue checks on server, DB unique active-loan index. |
| 24 | Cloud record authoritative | **PASS** | Checkout honors `days`, `/api/renew` & `/api/holds` persisted, `Not issued`/`Not synced` on error, `todayIST()` dates. |
| 25 | Status & copy identity fixes | **PASS** | `statusOf` reads `b.st || b.s`, damaged returns write `st: 'repair'`, duplicate Book Nos force explicit copy selection. |
| 26 | Shared kiosk protection | **PASS** | Locking stops both cameras, clears private state, enforces `e.origin === location.origin` on `postMessage`, strips borrower PII/photos in Student Mode. |
| 27 | Connect student actions to staff queues | **PASS** | Desk inbox covers `Pending Returns`, `Reservations`, `Card Requests`; unassigned books never navigate to Rack `0`. |
| 28 | Consistent catalog & map locations | **PASS** | `S01–S05` everywhere; metadata edits preserve unassigned (`r: 0`); 3D builder clearly marked `Draft Layout Simulator`. |
| 29 | Separate printing, circulation & reporting | **PASS** | Issue/Return in Desk; Scan & Print split into `Print Labels`, `Camera & Shelf Check`, `Reports & Insights`; Student ID cards separate from public book stickers. |
| 30 | Settings tested by effect | **PASS** | Locked `520×652px` (`0px` jump), `Default Startup View` lists & applies all 6 views, `beep()` honors saved toggle, Fullscreen Kiosk under `Display`, `Actionable Data Audit` links to Catalog. |
| 31 | Prove recovery before rollout | **PARTIAL** | `/api/backup` (`rjc-d1-v2`) exports all 14 tables with manifest & `auditTotalCount`. *Remaining:* rehearse clean restore into a separate empty test D1 database. |
| 32 | Permanent source & versioned daily edits | **PASS** *(API untested live)* | `source_data/` untouched & SHA-256 verified; `Edit Book → History / Original` shows read-only PDF record + `Restore Title`/`Restore Author`; `worker.js` adds `GET /api/books/:id/versions` & `POST /api/books/:id/restore-field` (needs live auth test post-deploy). |
| 33 | Collision-proof new-copy ID & placement | **PASS** | UUID `RJC-NXXXXXXXX`, `POST /api/books` rejects collisions (`409`), defaults new copies to Unassigned (`r: 0, rw: 0, ps: 0`). |
| 34 | Separate reprinting, moving & reassigning QR | **PASS** | Read-only QR field in Edit Book; `Print 1` on Catalog/Desk/Book Preview; `Manage Label` opens protected tool. |
| 35 | Protected QR replacement & reassignment | **PASS** | `POST /api/qr/reassign` requires supervisor password re-entry + `reason >= 4 chars`, blocks reserved prefixes & open loans/returns, retires old code (`qr_retired`), logs `qr_history` & `audit_log`; `/api/state/sync` blocks silent `qrAlias` overwrites. |
| 36 | Consistent permissions across surfaces | **PARTIAL** | Server routes enforce named-account session cookies & admin re-auth on QR reassignment. *Auditor review item:* the convenience `Studio Lock Password` (default `1234`, client-side `state.pin`) gates the Desk UI locally when not signed into Cloud D1 Admin — verify acceptable threat model for your school PC or disable offline fallback before launch. |
| 37 | Independent librarian handover | **PARTIAL** | Bilingual [`LIBRARIAN_GUIDE.md`](./LIBRARIAN_GUIDE.md) created. *Remaining:* run live test-library drill with school librarian, train 2nd admin, add GitHub `daily-d1-backup.yml` secrets, and enable Branch Ruleset protecting `source_data/**`. |

---

## 4. Key Questions / Focus Areas for the Independent Auditor
1. **Local Studio Lock Password vs. Named Cloud Account (`#36`):** Confirm whether keeping the simple local `Studio Lock Password` (default `1234`) decoupled from optional Cloud D1 Admin login matches school operations — and change default `1234` before handover.
2. **New `worker.js` version endpoints (`#32`):** Review `GET /api/books/:id/versions` and `POST /api/books/:id/restore-field` (line ~916 of `worker.js`) for auth/input validation before merging to `main`; also verify `POST /api/books/:id/restore-field` handles `added_books` cleanly if a user ever views an added copy.
3. **Public `book_notes` posting (`#8`):** Currently `comment` and `request` post publicly with a 5/min per-book rate limit (`missing`/`damaged` are private until staff review). Confirm whether you want student sign-in required for public comments too.
4. **Cross-device printed-batch sync (`#12`):** `rjc_printed_batches_v1` is stored in browser `localStorage` so one desk PC remembers printed batches. Decide if multi-PC schools need it stored in D1 `settings`.
5. **Test data cleanup / offline-to-D1 sync (`#24`):** Test `dh-issue`, `dh-renew`, `dh-return`, `return_requests` approval (`physicalCheck: true`), and `POST /api/qr/reassign` against a staging Worker or test D1 database before production rollout.
6. **Manual GitHub protections:** Add `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` secrets for `.github/workflows/daily-d1-backup.yml`, and enable a Branch Ruleset on `main` protecting `source_data/**`.

---

## 5. Independent Review Corrections Applied (`v=20261229r8` on `review/r7` ONLY)

**Why Cloudflare did not show the new pencil / domino shelf animations:** Cloudflare Workers only auto-deploys commits pushed to **`main`** (`37990cc`). All `r6`–`r8` updates live exclusively on branch **`review/r7`**, so production intentionally remained on the previous build until independent review passes and `review/r7` is merged.

| Review Finding (`7e61cfb`) | Root Cause Found | Fix Applied (`v=20261229r8`) | Verification Evidence |
| --- | --- | --- | --- |
| **1. False success on failed catalog restoration** | `restoreLocal()` inside `openEditBookModal` mutated `state.overrides` and showed `"Restored original ..."` without checking `res.ok` or catching network failure. | Server-first: awaits `POST /api/books/:id/restore-field` BEFORE mutating local state; on `!res.ok` or fetch rejection, shows `"Restore failed: ... — record unchanged"` and keeps `state.overrides` untouched. Also guards `added_books` on server (`400`). | Code verified + static check `[PASS] restore_checks_server_ok`, `[PASS] added_copy_restore_guarded` + Node mock failure-path check (`400`/`500` leave record unchanged). |
| **2. Ambiguous duplicate book selection in student scanning** | `openStudentScannerModal()` fell back silently to `(booksByNo.get(code) || [])[0]`. | Removed `[0]` fallback; renders explicit copy-chooser cards (`Title`, `Copy ID`, `Rack · Shelf · Pos`, `Status`) when `matches.length > 1`. Also rejects retired QR codes and routes `RJC-LINE\|RACK\|SHELF\|` / `?loc=` signs to `openPublicLocationModal()`. | `[PASS] no_silent_dup_in_student_scan` (0 occurrences of `[0]` fallback). |
| **3. Incomplete metadata version history** | `PUT /api/state/sync` upserted `book_overrides` without logging field-level diffs to `book_versions`; Edit Book only offered Title & Author restore buttons. | `PUT /api/state/sync` now diffs all 11 tracked fields (`no`, `t`, `titleEn`, `a`, `authorEn`, `c`, `pr`, `r`, `rw`, `ps`, `st`) against previous overrides and writes a `book_versions` row per actual change. Edit Book now exposes restore buttons for `Book No`, `Title`, `Author`, `Category`, and `Price`. | `[PASS] sync_writes_book_versions`, `[PASS] version_history_count_2`, `[PASS] restore_title_keeps_author`, `[PASS] restore_keeps_active_loan`. |
| **4. Incorrect pencil alignment** | `#find-q-mirror` did not add input `paddingLeft` / `borderLeftWidth` / `fontStyle` / `textTransform`, and pencil positioned via `top: -20px` instead of caret baseline. | Mirror copies full typography + adds `borderLeftWidth + paddingLeft - scrollLeft`; pencil anchored to `bottom: 62%; margin-left: -4.5px; margin-bottom: -4px` aligning SVG nib `(4.5, 31)` to caret baseline; re-runs after `document.fonts.ready`. | Code verified + `verify.py` passed. *(Not browser-retested per user request to skip browser loops on this turn.)* |
| **5. Overlapping student artwork** | `.readers-pencil-arm` duplicated full `hero_readers.jpg` with `clip-path` + `mix-blend-mode: multiply`, doubling ink & shifting out of sync against `.readers-img`. | Removed `.readers-pencil-arm` completely (including `.page-paused` & `prefers-reduced-motion` selectors). Replaced with a single untouched `hero_readers.jpg` + subtle non-overlapping `<svg class="readers-notebook-scribble">` stroke over the notebook page. | `[PASS] no_overlapping_pencil_arm` (0 occurrences remaining). |
| **6. Missing touch-triggered domino animation** | `setupShelfMotion()` ignored `pointerdown`, lacked `touch-action: pan-y`, and reset immediately on `pointerup` for touch. | Added `touch-action: pan-y` on `.hero-shelf-stage`, added `pointerdown` listener injecting outward domino velocity impulse (`±24`) on tap, and delayed touch reset by `680ms` for smooth ripple + spring-back. | `[PASS] touch_domino_handler_present`. |

### Isolated Staging Verification Note (Honest Scope)
- **What ran:** All **14** SQLite constraint + circulation + regression checks ran against an **in-memory SQLite database executing `schema.sql` verbatim** (unique active-loan index blocking concurrent double-issue, stale loan-bound return request blocked without closing newer loan, `book_versions` diffing + single-field restore keeping author & open loan intact, `qr_retired` reuse blocked, private `book_notes` hidden from public query), plus `python scripts/verify.py` (`ALL CHECKS PASSED`).
- **What did NOT run yet:** No second remote Cloudflare D1 staging database was created (avoiding unapproved account resources), and no browser subagent run was executed for `r8` (skipped per explicit user instruction). Run a remote staging Worker/D1 smoke check + quick visual check of pencil alignment & touch domino ripple before merging `review/r7` into `main`.
