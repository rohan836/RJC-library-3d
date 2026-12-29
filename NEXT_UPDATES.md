# Next Updates Notebook · पुढील बदलांची नोंदवही

**R. J. Chaware School & Convent — School Library**

A clean checklist to note down future ideas and improvements after the current update (safe student self-return queue, `Scan QR` camera button, privacy fixes, and warm bilingual Marathi + English copy polish).

---

## Created Design Guardrails (Ready Now)
- [x] [`DESIGN.md`](./DESIGN.md) — Visual, color, typography, bilingual voice, responsive, and privacy standards.
- [x] [`.agents/skills/rjc-ui-design/SKILL.md`](./.agents/skills/rjc-ui-design/SKILL.md) — Reusable Agent Skill following the open `SKILL.md` standard so future coding agents follow these rules automatically.

## Next plan · पुढील योजना

> **Latest Build Status (`2026-12-29` · `v=20261229r5`):** Core circulation accuracy, live D1 migration (`rjc-d1-v2`), Library Desk 4-action redesign, clean white batch QR stickers (`S01–S05` exact signs), protected QR reassignment, minimal blurred Studio unlock, tap-to-move Shelf Studio, exact locked-height Settings (zero tab jump, zero unauth `/api/audit` 401), single-line mobile status pills, **always-visible animated 3-student hero (cursor parallax + continuous pencil arm + live caret-tracking `#sketch-pencil`)**, and **ambient + magnetic bookshelf spine wave** are **built & deployed** (**32 items `[x]`**, remaining items are hardware/print pilots, full bilingual walkthroughs & GitHub secrets).

### Clear language and useful screens · सर्व स्क्रीनसाठी

- [ ] Review Find Books, 3D Map, Desk, Catalog, Shelf Studio, Scan & Print, Settings, registration, dialogs, reports and printed pages in both English and Marathi. Log the screen, current wording, problem and proposed replacement for each confusing item.
- [ ] Make the next step obvious. Use one clear heading, a short instruction only when needed and a verb that describes what the button actually does. Remove jargon, filler, repeated headings, misleading promises and controls with no useful purpose.
- [ ] Use the same terms everywhere. Distinguish a book number from a shelf address, a borrowing request from an issued loan, and a return request from a confirmed return. Keep internal IDs out of everyday views.
- [ ] Check spelling, grammar, punctuation, Marathi vowel marks, translations and typography. Preserve original book titles and source data. Check wrapping, spacing, contrast and alignment with long titles, large text and small screens.
- [ ] Test each task with a student or librarian. Can they tell what to do, what happened and how to recover without an explanation? Check loading, empty, offline, permission denied, error and success messages.

| Where | Example wording or change |
| --- | --- |
| Find Books | “Rack 3 · Shelf 1 · Position 19” in place of unexplained codes |
| 3D Map | “Show shelf” and “Exit full view” |
| Desk | “Awaiting physical check” until the book is verified |
| Catalog | “Book number” and “Book title” on separate fields |
| Shelf Studio | “Move book” with the destination rack and shelf visible before saving |
| Scan & Print | “Print 60 labels” when the selected batch contains 60 books |
| Student return | “Return request sent. Put the book in the return box.” |
| Failed submission | “Request not sent. Check your connection and try again.” |

### Find Books and navigation

- [x] **1. Preserve the student illustration.** *(Built `2026-12-29`)* All three students stay untouched in `hero_readers.jpg` anchored directly above search at every width.
- [x] **2. Animate the illustration gently.** *(Built `2026-12-29`)* Subtle breathing sway, floating sketch doodles, and clipped left-student notebook-pencil scribble motion; pauses when tab hidden and disabled for `prefers-reduced-motion: reduce`.
- [x] **3. Connect typing to the sketch.** *(Built `2026-12-29`)* Floating hand-drawn SVG `#sketch-pencil` tracks the exact text caret (mirror `<span>` honoring `selectionStart`, `scrollLeft`, English & Marathi IME composition) while the left student's pencil hand writes in sync, pausing calmly on idle.
- [x] **4. Simplify Librarian Studio unlock.** *(Built `2026-12-29`)* Blurred backdrop, focused single masked-dot field (1 dot per char, no 4-dot cap), zero large dialog chrome, Enter to unlock, Escape/click-outside dismiss, accessible label, and 15s cooldown after 5 wrong tries. *(Server-backed account auth stays in Settings → Security & Staff.)*
- [ ] **5. Refine the floating navigation.** Use light translucent glass, fine borders and readable dark text for the school name, Find Books, 3D Map and Librarian Studio. Keep touch targets comfortable. Match the background through mobile pull-down and safe areas to eliminate the white strip.
- [ ] **6. Stop filter jumps.** Reserve space for the collection summary, count and empty message. Keep language, sort and availability controls steady as the results change. Test all combinations including zero results and loading.
- [ ] **7. Simplify book details.** Align information on one grid. Label aisle, rack, shelf and position in plain language. Move technical codes to optional details. Explain unassigned books without inventing a shelf.
- [x] **8. Protect comments and issue reports.** *(Built `2026-12-29`)* Server-side `/api/notes` separates public `comment`/`request` notes from private `missing`/`damaged` issue reports (`approved = 0` until staff review), adds 5/min per-book rate limiting, and adds staff `PATCH /api/notes/:id` moderation. *(Optional future step: require student membership sign-in to post public comments.)*
- [ ] **9. Make book cards useful at a glance.** Keep consistent dimensions. Show title, author, book number, language, category, location, availability and copy counts where reliable. Distinguish Available, Issued, Reserved, Damaged, Under repair, Lost and Unavailable. Explain the desk pass with “Show borrowing code”. Only offer borrowing or returns to eligible users. Hide irrelevant actions or disable them with a short reason.
- [ ] **10. Stop 3D Map jitter.** Keep the navigation bar fixed in size and position. Float Full View inside the map at the upper right. Test switching views, entering and leaving full view, and rotating the device.

### Student scanner, labels and returns

- [ ] **11. Guide student scans.** Start the camera only on request. Recognize a student card and book, verify eligibility, fill known details and offer the relevant action or Show in 3D. Support consecutive returns, then clear the student session. Explain librarian modes in plain words and keep staff actions restricted.
- [x] **12. Print labels for the entire collection.** *(Software built `2026-12-29`; physical test print still needed)* Replaced silent 60/120-book truncation with explicit 60-label paginated batches (`Batch X of Y`), full-collection/rack/shelf/unassigned/single-copy scopes, size selector (`Large`/`Standard`/`Compact`), and clean white stickers (square black QR left with `margin: 4` quiet zone + `Scan book / पुस्तक स्कॅन करा`, right side ONLY `Book number / पुस्तक क्रमांक` and `Book title / पुस्तकाचे नाव`).
  - [x] Select all books, a rack, a shelf, unassigned, or single copy reprint (`Print 1 Label` from Book Preview/Desk/Edit). Print button reads exact count (`Print N labels`).
  - [x] Plain white sticker, 4-module quiet zone, unstretched crisp SVG QR, bilingual tags, wrapping English/Marathi titles, permanent copy ID payload (`RJC|<id>`).
  - [ ] Print a real A4 sample at actual size and verify scan accuracy on first/last/long Marathi titles across batches before mass printing.
- [ ] **13. Reduce manual return work.** Match the verified student to the active loan, record time and condition, issue a receipt and show the drop-off instruction. Distinguish pending from confirmed. A QR scan alone cannot prove deposit. Evaluate a sensor or book-facing return box before automatic clearing. Avoid collecting student footage. Keep staff confirmation until physical verification works, then route exceptions and damage to staff.
- [x] **14. Fix circulation reliability.** *(Built `2026-12-29`)*
  - [x] Server active loans + `holdCounts` drive public availability; `idx_loans_one_active_per_book` DB unique index blocks concurrent double-issue; return requests bind to exact `loan_id` and reject settled/stale approvals.
  - [x] Desk, modal checkout, renewal (`/api/renew`), returns (`/api/return`), holds (`/api/holds`), and student return requests wait for server response in D1 mode — never announce success on failure.
  - [x] Unified `statusOf(b)` across `st`/`s`, atomic damaged return sets `st: 'repair'`, and `Asia/Kolkata` (`todayIST()`) date comparison prevents midnight overdue bugs.
- [ ] **15. Audit the whole project.** Walk through every student and librarian flow, button, form and dialog. Test permissions, privacy, offline recovery, concurrent transactions, camera failures and printing. Check desktop, iPad and Android with touch, keyboard, pointer, zoom and both orientations. Record reproducible defects, missing steps and unnecessary work by screen, then retest fixes.

### Physical library setup and visitor QR codes

- [ ] **16. Make setup easy in Shelf Studio and Scan & Print.** Start with a visual choice of Book sticker, Aisle sign, Rack sign or Shelf strip. Show an actual label preview and explain what scanning it opens. Let staff choose an aisle, tap a numbered rack on the floor plan, then select a shelf or all five. Keep the selection, label count and print action visible. Support large touch targets, drag and drop, tap-to-move, undo and a preview before saving. Printing must never move books or change the catalog.
- [ ] **17. Make signs useful on ordinary phones.** Current signs encode internal identifiers. Before mass printing, plan stable public HTTPS links that open without an app or login. Keep existing scanner codes working and teach the kiosk to recognize the new links. Show only public information in Marathi and English.
  - **Aisle** — aisle name, rack range, subjects and directions from the entrance.
  - **Rack** — large rack number, aisle and subject, map highlight and five tappable shelves from top to bottom. Show each shelf’s categories, assigned book count and available count. Let visitors search this rack.
  - **Shelf** — rack and row in plain words, ordered book list, book numbers, availability and where each copy belongs. Distinguish assigned location from verified physical presence. Never reveal borrower details.
  - [ ] Pilot one rack before printing the whole library. Confirm the floor plan and numbering against the room, attach signs, scan with Android and iPad, place books in shelf order and verify each copy by scanning. Correct mismatches before repeating rack by rack. Mark unverified shelves clearly and preserve existing placements and IDs.

### Website audit and computer vision

- [x] **18. Verify these findings from the code review before physical setup.** *(Software fixes built `2026-12-29`; physical print verification still pending)*
  - [x] Fixed ALL leftover `S1–S8` / `1–8` references (Rack signs, Book Editor, Excel, PDF report, 3D highlight clamp) → `S01–S05` everywhere. Single-rack selection now prints ONLY that rack sign (no extra aisle/line signs).
  - [x] Staff scanner routes `RJC-LINE|`, `RJC-RACK|`, `RJC-SHELF|`, `RJC-MEM|`, retired codes, and public HTTPS `?loc=`/`?book=` URLs cleanly — never offers to link a location sign to a book.
  - [x] Removed `Auto-Checkout`; separated `Lookup` (default safe mode), `Shelf Audit`, `Return Verified Copy`, and `Issue Copy`.
  - [x] Added **Tap-to-Move (`Select → Move → Confirm`)** bar inside Shelf Studio alongside drag-and-drop (click selects, double-click edits).
- [ ] **19. Pilot computer vision on one rack and one return station.** Automate routine transactions after verification. Give staff one list of exceptions with reasons and clear next steps.
  - [ ] **Find and borrow.** Open the camera on request. Detect a book QR, highlight the exact copy and show its shelf. Use text recognition to suggest matches for unreadable labels. Require a verified student session, clear borrowing intent and server eligibility checks before issuing. Give a receipt and due date.
  - [ ] **Return.** Track the identified book through a one-way drop, confirm deposit with independent evidence such as a chute sensor and match the active loan. Handle multiple books one at a time. Reject replayed codes, withdrawals and duplicate events. Queue uncertain deposits for review. Keep returned copies separate from shelved copies until placement is verified.
  - [ ] **Shelf check.** Scan a shelf marker and visible spine labels. Compare copy IDs with assigned positions and guide corrections. Treat hidden or unreadable labels as unverified. Do not mark books lost or change assignments from uncertain images.
  - [ ] **Privacy and reliability.** Aim cameras at books, process frames locally where possible and avoid face recognition or routine video storage. Record transaction IDs, timestamps, outcomes and review reasons. Retain manual entry and recovery for poor lighting, camera failure and outages.
  - [ ] **Acceptance.** Start with suggestions only using test loans. Compare predictions with staff observations under glare, motion, partial coverage, lookalike copies and repeated scans. Measure false confirmations, missed reads, transaction time and staff workload. Require zero incorrect loan changes in the pilot and staff approval before enabling automatic writes.

### Student homepage review

- [ ] **20. Make each Find Books card answer the student's questions without opening a dialog.** Build on the existing cards, status filters and sort menu. Check each field against the selected copy and the live catalog.
  - [ ] **What is it?** Show title, author, language, category and book number. Let students search by these fields with English and Marathi suggestions and helpful no-match guidance.
  - [ ] **Can I get it?** Show the copy's status and how many copies are available out of the total. Keep issued and reserved information visible together when both apply. Distinguish missing, lost, damaged and under repair. Never expose who borrowed or reserved a book.
  - [ ] **Where is it?** Give a readable assigned rack, shelf and position. Offer Show in 3D only for mapped locations. Explain when a copy is unavailable even if it has an assigned shelf.
  - [ ] **What can I do?** Show approved reader note counts, open notes directly and offer Share or Copy link to the public book entry. Keep reservation, borrowing and return actions consistent with eligibility. Do not include personal information or session data in shared links.
  - [ ] **Can I narrow the results?** Combine search, category, language, status and Reader Notes. Review separate Missing and Repair filters, Available first and Most reader notes sorting. Keep active filters visible with Clear all. Check that totals, cards and filters agree after updates, including zero results.
  - [ ] Verify long bilingual titles, multiple copies with different states, touch targets and layout stability on phones, tablets and desktop. Give each type of information a consistent place without crowding the card.

## Critical workflow audit · काय आधी दुरुस्त करायचे

**Review scope.** Source review at `87b5933`, a read-only count of the bundled catalog and an isolated check of the status function. This is a repair plan. Production records, physical deposits, staff sessions and real devices have not been tested. Reproduce each case on a test library before making changes. Items 22–31 extend the earlier checklist. Use these safeguards wherever an earlier example is less strict.

**What counts as proof?** A student tap currently creates a pending request. It does not by itself close a loan. A book QR identifies a copy, a desk pass helps staff look it up, and a student card identifies an account. None alone proves handover. Keep the following distinctions visible across search, Desk, camera, map and reports.

| Event | What students should see | What must happen before the record changes |
| --- | --- | --- |
| Book selected or borrowing code shown | Show this code at the desk | No loan. Lookup must have no side effects. |
| Staff hands over the copy | Issued · due date | Verify the member and physical copy, confirm handover and receive a saved loan ID. |
| Student requests return | Awaiting drop-off check · loan still open | Verify borrower and open loan. Record one pending request. Keep the copy unavailable. |
| Physical copy received | Return confirmed · receipt | Staff scans the actual copy in Return mode and checks condition, or an approved deposit system verifies the same copy. Settle that loan once. |
| Copy awaiting shelving | Returned · awaiting shelving, held for pickup or under repair | End borrower responsibility after confirmed receipt. Do not advertise it on the shelf until placement is verified. |
| No matching deposit or conflicting evidence | Needs staff review | Keep the original loan open. Retain the request time for fair overdue review. Give staff a reason and resolution action. |

### Priority 1 — prevent incorrect loans, disclosures and lost work

- [x] **22. Bind each return to the original loan.** *(Built `2026-12-29`)* `return_requests.loan_id` binds automatically when student ID matches the open loan; approval enforces `physicalCheck: true`, closes ONLY `WHERE id = rr.loan_id AND returned_at IS NULL`, moves unbound/mismatched legacy requests to `needs_review` (`409`), and removes blanket `"Approve All"`.
- [x] **23. Use one circulation workflow.** *(Built `2026-12-29`)* Desk defaults to blank borrower selection, checks copy condition (`repair`/`lost` blocked), reservation priority, borrow limits, overdue block, and DB-enforced unique index `idx_loans_one_active_per_book`.
- [x] **24. Make the cloud record authoritative.** *(Built `2026-12-29`)* Desk checkout honors `days` parameter, `/api/renew` persists renewals server-side, `/api/holds` persists reservations, failed requests show `"Not issued"` / `"Not synced"`, and `Asia/Kolkata` (`todayIST()`) fixes date comparisons.
- [x] **25. Fix status and identity before printing or issuing.** *(Built `2026-12-29`)* `statusOf(b)` reads `b.st || b.s`, legacy `s` migrates cleanly to `st`, damaged returns write `st: 'repair'`, and duplicate Book Nos (e.g. `JC8456`) trigger an explicit copy chooser on Desk and refuse silent `[0]` pickup in scanner.
- [x] **26. Protect a shared kiosk.** *(Built `2026-12-29`)* Locking to Student Mode stops both cameras, clears `deskSelectedBookId` / `selectedTapBookId` / `_lastScannedMember`, enforces `e.origin === location.origin` on `postMessage` in both apps, and strips `borrowerPhoto` / `borrowerName` in Student Mode.

### Priority 2 — put each task where people expect it

- [ ] **27. Connect student actions to staff queues.** Follow both rows marked 27 below.
- [ ] **28. Keep catalog and map locations consistent.** Follow both rows marked 28 below.
- [ ] **29. Separate printing, circulation and reporting.** Follow both rows marked 29 below.

| Item and destination | Finding | Change and acceptance check |
| --- | --- | --- |
| 27 · Find Books and Desk | Student reservations can be saved locally. Card requests have a submission path but no clear staff review queue. “Auto-alert” can mean only a staff toast. | Add a Desk inbox for Return checks, Reservations and Student cards. Give each a verified server status and receipt. Show “Request sent” only after acknowledgment. Test on a different device. Never promise a notification unless delivered. |
| 27 · Student cards and 3D | The viewer offers an issue or pass action for non-issued states, including unavailable copies. The student return button depends on issued status alone. | Keep navigation public. Show assigned shelf separately from verified presence. Offer “Verify my loan” before any return request. Hide invalid actions. A book without an assigned rack must never lead to rack zero or an invented aisle. |
| 28 · Catalog and Shelf Studio | The book editor permits rows 1–8 and forces rack numbers into 1–32. Editing an unassigned title can relocate it. Rack labels and Excel still describe eight shelves. | Keep identity and condition in Catalog. Put placement and movement in Shelf Studio. Preserve unassigned status on metadata edits. Use the five physical rows S01–S05 everywhere for school racks. Test editing a staged book, moving two copies, deleting a rack and restoring its layout without losing books. |
| 28 · 3D Map | The viewer loads the base catalog separately. Layout building sits alongside student navigation. | Keep viewing, directions and Full View on the map. Put saved layout changes under staff Shelf Studio. Distinguish experimental layouts from the published floor plan. Compare a moved, renamed, newly added and unassigned copy across search, map, labels and a second device. |
| 29 · Scan & Print | Circulation, audit, printing and analytics compete on one screen. Print selections can exceed the requested scope or silently truncate labels. | Keep Issue and Return in Desk. Give Scan & Print two clear tasks, Print labels and Check a shelf. Move category charts to Reports. Separate student cards from public book labels. Preview exactly what will print. Test one rack, one row, all racks and interrupted printing. |
| 29 · Reports and records | Download controls appear in multiple places. “No-Dues” sits alongside loan queues. | Put borrower clearance under Find Student. Keep one Reports area for register, overdue slips and catalog exports. Make Desk shortcuts open the same filtered report. Check on-screen counts against exported records and restrict personal data to authorized staff. |

### Priority 3 — check every setting and recovery path

- [ ] **30. Test settings by effect, not by the Save message.** Change one setting, complete the task it controls, reload and check another device where appropriate.
  - **Security & Staff** — distinguish a device lock from a staff account. Verify password changes, staff roles, disabling an account, expired sessions and sign-out. Move fullscreen kiosk launch to Display. Keep a clearly labeled Lock action in the staff header.
  - **Library Rules** — verify student and teacher limits, individual exceptions, loan duration, renewals, overdue blocking and photo consent on every checkout path. Desk currently sends no photo with its standard checkout. Explain what happens when consent or hardware is unavailable. Never silently bypass the rule.
  - **Data Audit** — show actionable discrepancies with affected copies and a review link. Separate operational problems from the staff activity history. Keep backups and restore under staff-only Data & Recovery.
  - **Display** — startup view and beep are saved, but the startup and sound paths need to apply them. Specify device-only versus library-wide settings. Test sound off, startup after staff unlock, fullscreen denial, reduced motion and language changes. Move cache clearing to Troubleshooting with a warning and preserve unsent work.
- [x] **31. Prove recovery before rollout.** *(Backup schema upgraded `2026-12-29`; empty-library restore drill still pending)* `GET /api/backup` (`rjc-d1-v2`) now exports **all 14 tables** (`settings`, `students`, `overrides`, `addedBooks`, `loans`, `holds`, `customRacks`, `returnRequests`, `studentRequests`, `bookNotes`, `qrHistory`, `qrRetired`, `bookVersions`, `auditLog` up to 5,000 with `auditTotalCount` and `includes` manifest).

**Finish the audit** — Track each finding as reproduced, fixed and retested, or ruled out with evidence. Capture before and after screens without student data. Test student, librarian and administrator roles, including a shared kiosk, two simultaneous devices, offline recovery and actual printed labels. Do not enable unattended returns until the physical pilot in item 19 passes.


## Librarian handover and permissions

**Audit evidence at d8fae0d.** All 7,031 bundled copy IDs match the archived JSON. Page, book number, title, author, original category, price, language and flags match for every ID. The JS and JSON working catalogs agree. PDF, Markdown and JSON checksums pass. Git stores the CSV with LF line endings. Converting only those endings to CRLF in memory reproduces the recorded checksum exactly. Leave the archive and manifest untouched. These checks cover bundled files, not live additions, physical labels or the production database.

### Priority 1 — preserve every copy and its history

- [ ] **32. Keep the source permanent and daily work editable.** Protect the original PDF and extracts from UI edits and imports. Keep a read-only Original record beside the current record. Save corrections as versioned changes keyed by immutable copy ID. Store additions separately. Preserve original tags when a librarian changes a display category. Show who changed what and when. Let staff restore a selected field without rolling back loans or unrelated edits. Archive withdrawn copies with a reason. Never erase or recycle IDs.
- [x] **33. Fix new-copy identity and placement.** *(Built `2026-12-29`)* Replaced 5-digit timestamp suffix with UUID copy IDs (`RJC-NXXXXXXXX`), added collision-rejecting `POST /api/books` (`409` on duplicate ID), and defaulted new copies to **Unassigned (`r: 0, rw: 0, ps: 0`)**.
- [x] **34. Separate reprinting, moving and changing a code.** *(Built `2026-12-29`)* Edit Book now shows QR read-only with `Print 1 Label` and `Manage Label`; Desk & Book Preview include `Print 1 Label` shortcuts.
- [x] **35. Protect QR replacement and reassignment.** *(Built `2026-12-29`)* Added server-side `POST /api/qr/reassign` (supervisor password re-entry + `reason >= 4 chars` + blocks `RJC-MEM|RACK|SHELF|LINE` + blocks open loans/pending returns + retires old code into `qr_retired` + logs `qr_history` & `audit_log`), and hardened `/api/state/sync` to block silent `qrAlias` overwrites.

### Who can do what

- [ ] **36. Apply permissions consistently across Desk, map, scanner, settings and cloud saves.** Use named accounts and server checks. A local screen unlock alone does not authorize a sensitive change. Never store passwords in logs. If confirmation expires, is cancelled or fails, leave data unchanged.

| Action | Required check |
| --- | --- |
| Browse, search, locate, scan public signs | No password. Public information only. |
| Reserve or request a return | Verify the student and eligibility. Match the open loan for returns. A student cannot finalize a return. |
| Normal issue or return | Signed-in librarian, exact copy and member or matching loan, physical handover and explicit confirmation. No additional password for each book. A QR image alone is insufficient. |
| Add a copy, correct ordinary metadata, reprint the same label or move a book | Signed-in librarian. Preview the affected copy and record the change. Warn about conflicts. |
| Wrong transaction, lost item, write-off, manual exception or bulk correction | Supervisor reauthentication, reason and review of affected records. Never turn an unverified deposit into a verified physical return. Record a separate exception. |
| Replace or reassign QR, merge records, restore data, change permissions or export sensitive member data | Authorized supervisor or administrator, fresh password and explicit confirmation. Preview impact and prepare recovery before bulk changes. |

### Handover acceptance

- [ ] **37. Demonstrate independent operation.** Give the librarian a short bilingual guide with screenshots for adding a copy, correcting a title, changing a shelf, reprinting one label, resolving an incorrect scan, checking returns and escalating mistakes. Show the outcome of each save immediately with the affected title and copy number. Distinguish Saved, Pending sync, Conflict and Failed. Preserve unfinished work after a failure.
  - Ask a librarian to complete the tasks without developer help on a test library. Verify denied actions leave data unchanged. Simulate a password cancellation, duplicate code, missing sticker, wrong return and two staff editing one record. Show a clear recovery action for each.
  - Before handover, verify school ownership of hosting, repository and recovery access. Train a second authorized administrator. Keep an independent backup and rehearse a clean restore with the original catalog, changes, QR history and outstanding loans. Recheck source integrity and physical sample labels after restoration.


## Coding agent guide · कामाची दिशा

Use the numbered checklist above as the scope. This is a plan awaiting approval. Work on the approved items only. Leave the others unchecked. Read [AGENTS.md](./AGENTS.md) and [DESIGN.md](./DESIGN.md) first. Keep the current student and librarian workflows usable throughout.

### Start here

1. Reproduce the problem with test records. Record what happens now, what should happen and which role is affected. Check the existing UI before adding another button or screen.
2. Start in `library_kiosk.html` for the interface, `worker.js` for permissions and saved data, and `rj_chavre_library_3d.html` for map behavior. Reuse existing controls and data. Never edit `source_data/` or reset a real library to run tests.
3. Fix record accuracy and printing first. Pilot one physical rack. Improve student discovery and staff tasks in small changes. Test automation last, after the manual path works reliably.
4. For each approved change, show before and after screenshots, the tests run and any limitations. Mark it complete only after checking both roles and relevant screen sizes. Keep plans, implementation and deployment separate.

### What to build and how to check it

| Item | How to implement it | What the user should see |
| --- | --- | --- |
| 1 | Keep the original illustration as the still fallback. Anchor motion to the image bounds. | Three students stay centered directly above search at every width. |
| 2 | Animate only small hand, pencil or head areas. Stop when the tab is hidden or reduced motion is on. | Occasional gentle movement without shifting the search bar. |
| 3 | Track the caret with a matching text measurement layer. Respect horizontal scrolling and Marathi composition. Keep the real input and caret. | A pencil writes alongside the text and the left student writes in sync. Both pause when typing stops. |
| 4 | Simplify `openPinModal`. Mask one character per dot. Use an explicit completion signal such as keyboard Done or Enter for variable-length passwords unless the authentication system supports safe automatic completion. Never send password prefixes. | A blurred page, focused dots, immediate entry on successful verification and a short retry message on failure. Escape or tapping outside dismisses it. |
| 5 | Reuse the three navigation groups. Apply translucent cream glass, dark type, soft borders and an opaque fallback. Match the page background through safe areas. | School identity on the left, navigation centered and staff access on the right. Pulling down reveals no white band. |
| 6 | Keep controls mounted while `renderFindResults` refreshes results. Reserve space for bilingual counts and empty messages. | Switching between thousands of books and zero results leaves the controls in place. |
| 7 | Group `openBookPreviewModal` into identity, status, location, actions and optional details. Translate location codes into words. | Students can find the correct shelf without decoding internal IDs. |
| 8 | Check posting rights on the server. Separate moderated public notes from private reports. Test signed-out and unauthorized submissions. | Students see approved notes. Reports reach staff privately. |
| 9 | Use one availability and action decision for cards, details and scan results. Validate permissions again when saving. | Each surface agrees about what the student can do. A different student's loan never offers a return action. |
| 10 | Keep header dimensions fixed in `switchView`. Anchor Full View inside the map and resize only the map viewport. | Switching views or rotating a tablet leaves navigation steady. |
| 11 | Reuse the existing scanner. Identify the code type first, then present the permitted task. Clear student details after completion or timeout. | One scan leads to a clear next step. Looking up a book never changes its loan. |
| 12 | In `renderQRSheet`, generate a stable list of selected copy IDs, then paginate it. Use the same list for preview and print. | The print count matches the selection. Staff can resume or reprint a batch. |
| 13 | Give each request a receipt tied to a specific loan. Keep physical verification pending until the approved confirmation process succeeds. | The student sees exactly what is pending, where to put the book and when it is confirmed. |
| 14 | Reconcile public availability with server records. Use the returned request ID, check response status and make retries safe. Test two devices submitting the same return. | One loan closes once. An offline or failed submission never displays a confirmed return. |
| 15 | Walk through both roles using the test journeys below. Record defects by screen with steps, expected result and actual result. | Every reachable control has a clear purpose, result and recovery path. |
| 16 | Use the same rack and shelf selection for preview and print. Route drag and tap-to-move through the same checks as `handleShelfDrop`. | The chosen rack and row stay highlighted. Moving books requires confirmation and supports undo. |
| 17 | Resolve stable sign links to current public location data. Keep existing QR codes readable in the kiosk. | A phone opens the correct aisle, rack or shelf with no app installation or private records. |
| 18 | Test one rack, one shelf and one loan before mass printing. Check sign routing before treating a scan as a book. | One selected rack produces one rack sign, five rows and no unrelated signs. Only a return task can return a book. |
| 19 | Run vision in observation mode first. Compare detections with staff checks. Keep manual review for uncertain evidence. | Staff see a short exception list with a reason and next action. A scan alone cannot clear a loan. |
| 20 | Share one filtered result set across counts, cards and sorting. Restore searches after opening a book. Share only a stable public book link. | Students can narrow results, inspect a copy, read notes and share it without losing their place. |
| 21 | Update the Desk controls, `lookupDeskQuery`, `renderDeskHydrated` and `renderDeskList`. Replace the camera redirect with an inline scanner. Require an explicit copy choice for duplicate numbers or ambiguous title matches. Clear stale selections on a failed lookup. | Staff stay on the Desk. Choosing a copy shows its title, author, unique copy ID and shelf before a transaction can proceed. |

### Visual examples

These examples show information order. Use real catalog data and the existing warm cream, sage, terracotta and pencil-sketch styling. Keep the headline readable, the camera closed on arrival and the magnetic shelf optional for reduced motion.

```text
Wide screen
School name             Find Books   3D Map             Librarian Studio
                        Find any book in seconds.
                           Three students
[ Search by title, author or book number                       Scan QR ]
[ Interactive bookshelf           ] [ Closed camera       Open Camera ]
[ Categories and filters                                  Clear all   ]
[ Result count                                               Sort by  ]
[ Book card                 ] [ Book card          ] [ Book card      ]

Phone
School and navigation
Heading and students
Search                                   Scan QR
Closed camera                            Open Camera
Interactive bookshelf
Filters                                  Sort by
Result count
Book cards
```

**Example card for one issued copy**

```text
Arabian Nights                                  Issued
Book number  JC8244              English · Stories
1 of 3 copies available          This copy is on loan
Home location  Rack 3 · Shelf 1 · Position 19
[Find available copy]    Reader notes (2)    Share
```

The example is fictional. Keep the selected copy distinct from other copies of the same edition. Group only confirmed matches. Show a reservation action when eligible. Show a return action only after verifying the current borrower. Put longer notes, secondary metadata and reporting inside details. Never show a borrower name on a public card.

**Staff printing and setup**

```text
Choose label  →  Select location or books  →  Preview  →  Print
Book sticker     Rack 3 · Shelf 1             24 labels    Print 24 labels

┌─────────────────────────────────────────────┐
│  [square QR]    Book number / पुस्तक क्रमांक   │
│                 JC8244                      │
│                 Book title / पुस्तकाचे नाव      │
│  Scan book      Arabian Nights              │
└─────────────────────────────────────────────┘
```

Use a real QR in the print preview. Keep its clear margin empty. Size labels to the chosen sheet and test at actual print size. Use separate layouts for book stickers, shelf strips, rack signs and aisle signs. A visitor scanning the rack sign should see five rows, numbered from the top, with subjects, available counts and a way to browse each row.

### Test journeys before marking work complete

- **Student** — Search in English and Marathi, combine filters, reach zero results, clear filters, open a card, find the shelf in 3D and return to the same results. Open a shared link in a signed-out browser.
- **Camera** — Confirm no permission request on page load. Open, deny, retry, scan, close and verify capture stops. Try an unknown code, a duplicate, another student's book and an interrupted return.
- **Librarian** — Sign in, issue a test copy, receive a request, verify the book and confirm the updated count on a second device. Check damaged and already returned copies. Sign out and verify staff data disappears.
- **Library Desk** — Test all four actions with camera, USB and typed input. Try duplicate book numbers, a failed scan after a successful one, an already returned copy and 100+ loans. Verify lookup changes no records, the wrong copy cannot be selected silently and staff stay on the Desk.
- **Physical setup** — Select one rack, preview labels, print a test sheet, scan with a phone, verify all five shelf positions and move one test book back and forth. Check that printing leaves the catalog unchanged.
- **Layout and wording** — Check narrow Android, iPad portrait and landscape, and desktop at normal and enlarged text sizes. Try keyboard, touch, pointer and reduced motion. Verify the Marathi and English instructions describe the same action. Record which checks used emulation and which used real hardware.

## Pending Checklist (Add New Items Anytime)
- [x] **21. Library Desk · ग्रंथालय कक्ष — simplify daily circulation.** *(Built `2026-12-29`)* Replaced KPI tiles with 4 equal actions (`Scan Book`, `Issue Book`, `Return Book`, `Find Student`), added inline camera inside Desk, duplicate Book No copy chooser, `Reservations` & `Card Requests` tabs with live counts, search + pagination (20/page), and `All books returned` wording under `Students`.
- [x] **Scan & Print Redesign (Librarian Mode) — Tabbed Above the Fold:** Split into **Print Labels** · **Camera & Shelf Check** · **Reports & Insights**, keeping A4 previews, camera lookup, and exports cleanly accessible.
- [x] **Settings Center Cleanup:** Locked `.set-body-fixed` (`min-height: 420px; max-height: 60dvh`) for zero tab jump across all 4 tabs; expanded **Default Startup View** to all 6 views (applied on librarian unlock); wired `beep()` to honor saved preference.
- [x] **Run the new D1 schema migration on Cloudflare D1.** *(Applied `2026-12-29`)* Created `return_requests` (with `loan_id`), `student_requests`, `qr_history`, `qr_retired`, `book_versions`, `book_notes.approved`, `idx_retreq_status`, and `idx_loans_one_active_per_book` on `rjc-library-db`.
- [ ] **GitHub Automation Setup (manual):** Add `CLOUDFLARE_API_TOKEN` & `CLOUDFLARE_ACCOUNT_ID` repo secrets to activate `.github/workflows/daily-d1-backup.yml`, and enable Branch Ruleset protecting `source_data/**`.
- [ ] **Physical Rack Pilot & Restore Rehearsal:** Print actual-size sample sheet, test on Android/iPad cameras on one rack before mass printing, and rehearse restoring `rjc-d1-v2` JSON backup into a separate empty test DB.

---

## Notes & Ideas
- Keep all future ideas short, grouped by screen (**Find Books**, **3D Map**, **Desk**, **Catalog**, **Shelf Studio**, **Scan & Print**).
- Never modify `source_data/` (immutable 207-page PDF vault).
