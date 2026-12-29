# Next Updates Notebook · पुढील बदलांची नोंदवही

**R. J. Chaware School & Convent — School Library**

A clean checklist to note down future ideas and improvements after the current update (safe student self-return queue, `Scan QR` camera button, privacy fixes, and warm bilingual Marathi + English copy polish).

---

## Created Design Guardrails (Ready Now)
- [x] [`DESIGN.md`](./DESIGN.md) — Visual, color, typography, bilingual voice, responsive, and privacy standards.
- [x] [`.agents/skills/rjc-ui-design/SKILL.md`](./.agents/skills/rjc-ui-design/SKILL.md) — Reusable Agent Skill following the open `SKILL.md` standard so future coding agents follow these rules automatically.

## Next plan · पुढील योजना

These items are pending approval. Start with circulation accuracy (14) and bulk labels (12) before automating returns (13). Keep the existing redesign tasks below.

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

- [ ] **1. Preserve the student illustration.** Keep all three students in their current positions above search. Match the original pencil lines, shading and proportions.
- [ ] **2. Animate the illustration gently.** Add occasional small head, eye, pencil and hand movements. Keep faces and bodies anchored. Respect reduced motion.
- [ ] **3. Connect typing to the sketch.** A sketch pencil follows the insertion point while the left student writes along. Pause on idle. Keep the cursor, selection, Marathi input, touch editing and long queries usable.
- [ ] **4. Simplify Librarian Studio unlock.** Blur the page and focus a single masked field. Show one dot per character, with no fixed four-dot limit. Remove the large dialog, extra text and visible OK or Cancel buttons. Support quick automatic unlock without sending each partial password to the server. Keep accessible labeling, safe dismissal, clear failure feedback and login attempt limits.
- [ ] **5. Refine the floating navigation.** Use light translucent glass, fine borders and readable dark text for the school name, Find Books, 3D Map and Librarian Studio. Keep touch targets comfortable. Match the background through mobile pull-down and safe areas to eliminate the white strip.
- [ ] **6. Stop filter jumps.** Reserve space for the collection summary, count and empty message. Keep language, sort and availability controls steady as the results change. Test all combinations including zero results and loading.
- [ ] **7. Simplify book details.** Align information on one grid. Label aisle, rack, shelf and position in plain language. Move technical codes to optional details. Explain unassigned books without inventing a shelf.
- [ ] **8. Protect comments and issue reports.** Require verified membership or staff access to submit. Check permissions on the server. Add moderation, input validation, duplicate and spam controls, rate limits and private handling of reports.
- [ ] **9. Make book cards useful at a glance.** Keep consistent dimensions. Show title, author, book number, language, category, location, availability and copy counts where reliable. Distinguish Available, Issued, Reserved, Damaged, Under repair, Lost and Unavailable. Explain the desk pass with “Show borrowing code”. Only offer borrowing or returns to eligible users. Hide irrelevant actions or disable them with a short reason.
- [ ] **10. Stop 3D Map jitter.** Keep the navigation bar fixed in size and position. Float Full View inside the map at the upper right. Test switching views, entering and leaving full view, and rotating the device.

### Student scanner, labels and returns

- [ ] **11. Guide student scans.** Start the camera only on request. Recognize a student card and book, verify eligibility, fill known details and offer the relevant action or Show in 3D. Support consecutive returns, then clear the student session. Explain librarian modes in plain words and keep staff actions restricted.
- [ ] **12. Print labels for the entire collection.** In Librarian Studio → Scan & Print → Book QR Stickers, replace the silent 60-book all-racks limit and 120-book rack limit with explicit batches. Cover all 7,031 original books and future additions, including unassigned copies.
  - [ ] Select all books, a rack, a shelf, a range or individual copies. Show selected, printed and remaining counts. Preview A4 sheets, choose sticker size, resume interrupted jobs and reprint replacements. Record printing only after confirmation.
  - [ ] Use a plain white sticker. Place one square black QR on the left and two aligned, clearly tagged fields on the right. Use **Book number / पुस्तक क्रमांक** and **Book title / पुस्तकाचे नाव**. Label the QR **Scan book / पुस्तक स्कॅन करा** outside its clear margin. Exclude internal IDs, shelf codes, extra descriptions and decorative clutter.
  - [ ] Keep a clear border at least four QR modules wide on every side. Use consistent gutters, margins and cut lines. Never stretch the QR. Wrap long English and Marathi titles without clipping. Encode the permanent copy identifier so a shelf move does not require reprinting.
  - [ ] Print a sample at actual size. Check first and last stickers, long titles, duplicate titles and scan accuracy. Verify every selected copy appears exactly once across batches and no blank or broken code prints.
- [ ] **13. Reduce manual return work.** Match the verified student to the active loan, record time and condition, issue a receipt and show the drop-off instruction. Distinguish pending from confirmed. A QR scan alone cannot prove deposit. Evaluate a sensor or book-facing return box before automatic clearing. Avoid collecting student footage. Keep staff confirmation until physical verification works, then route exceptions and damage to staff.
- [ ] **14. Fix circulation reliability.** Verify these preliminary code findings before release.
  - [ ] Use server active loans for student availability. Match each return to the correct borrower and specific loan. Reject duplicate, stale or already settled requests.
  - [ ] Retain the server request ID, check submission and approval responses, and reconcile offline retries. Never announce success after a failed save.
  - [ ] Synchronize damage, repair, availability and loan status across devices. Ensure a delayed approval cannot close a newer loan.
- [ ] **15. Audit the whole project.** Walk through every student and librarian flow, button, form and dialog. Test permissions, privacy, offline recovery, concurrent transactions, camera failures and printing. Check desktop, iPad and Android with touch, keyboard, pointer, zoom and both orientations. Record reproducible defects, missing steps and unnecessary work by screen, then retest fixes.

### Physical library setup and visitor QR codes

- [ ] **16. Make setup easy in Shelf Studio and Scan & Print.** Start with a visual choice of Book sticker, Aisle sign, Rack sign or Shelf strip. Show an actual label preview and explain what scanning it opens. Let staff choose an aisle, tap a numbered rack on the floor plan, then select a shelf or all five. Keep the selection, label count and print action visible. Support large touch targets, drag and drop, tap-to-move, undo and a preview before saving. Printing must never move books or change the catalog.
- [ ] **17. Make signs useful on ordinary phones.** Current signs encode internal identifiers. Before mass printing, plan stable public HTTPS links that open without an app or login. Keep existing scanner codes working and teach the kiosk to recognize the new links. Show only public information in Marathi and English.
  - **Aisle** — aisle name, rack range, subjects and directions from the entrance.
  - **Rack** — large rack number, aisle and subject, map highlight and five tappable shelves from top to bottom. Show each shelf’s categories, assigned book count and available count. Let visitors search this rack.
  - **Shelf** — rack and row in plain words, ordered book list, book numbers, availability and where each copy belongs. Distinguish assigned location from verified physical presence. Never reveal borrower details.
  - [ ] Pilot one rack before printing the whole library. Confirm the floor plan and numbering against the room, attach signs, scan with Android and iPad, place books in shelf order and verify each copy by scanning. Correct mismatches before repeating rack by rack. Mark unverified shelves clearly and preserve existing placements and IDs.

### Website audit and computer vision

- [ ] **18. Verify these findings from the code review before physical setup.** Reproduce them with test records, then check the fixes on the website and on printed samples.
  - [ ] Rack signs say S1–S8 although each rack has five shelves. Print S01 (top) through S05 (bottom). Selecting one rack currently includes other racks in its aisle and all aisle signs. Make the preview and printout match the exact selection.
  - [ ] The staff scanner recognizes shelf strips but may treat rack and aisle codes as unknown books. Route each sign to its own information view. Never offer to link a location sign to a book.
  - [ ] Auto-Checkout can return an issued book. Separate lookup, issue and return. Start in lookup mode and make the active task visible. Scanning for information must never change a loan.
  - [ ] Shelf Studio relies on drag events, while tapping a book opens editing. Test a separate Select → Move → Confirm path for touch and keyboard users.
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

- [ ] **22. Bind each return to the original loan.** Student requests currently accept typed details. The approval handler looks up the active loan by book, so an old request could close a newer loan. Verify the student privately and store the original loan ID and copy ID. Require a pending request and the same open loan at approval. Close the loan and settle the request together. Block repeats and send ambiguous legacy requests to staff review. Replace blanket “Approve all” with reconciliation of physically scanned copies. A count alone is insufficient.
  - **Test** — Tap Return and walk away, submit twice, try another member, then reissue a returned copy and review the old request. No unverified or later loan may close. A valid return must create exactly one receipt.
- [ ] **23. Use one circulation workflow.** Desk, Scan & Print and 3D can take different paths. Auto-Checkout can return a book. Desk can default to the first member and show success before the server responds. Start with no member selected. Require an explicit task and verified copy. Apply the same eligibility, condition, reservation priority, borrowing limit and overdue rules on the server. Send map and scanner actions to the same review step. Never treat a photo or QR alone as proof.
  - **Test** — Two desks try to issue one copy at once. Enforce one active loan per copy in storage after checking existing conflicts. Reject the other attempt without a success message. Check the last allowed loan, blocked member, missing member, damaged copy and reservation for someone else.
- [ ] **24. Make the cloud record authoritative.** Desk chooses a duration but checkout uses the server default. Renew changes local data. General sync omits loans and holds. A local renewal, reservation, return or Undo can disagree with another device. Use explicit acknowledged operations for each transaction. Use returned IDs and due dates. Show “Not synced” on failure and reconcile retries without duplicates. Replace undo of completed transactions with logged staff corrections. Do not overwrite newer data with old snapshots.
  - **Test** — Disconnect after sending, reconnect, reload both devices and compare receipts, reservations and availability. Test a rejected loan and a failed return. Compare “Due today” and overdue counts using the school date in Asia/Kolkata, including midnight. The current equality check compares a date with a timestamp.
- [ ] **25. Fix status and identity before printing or issuing.** Quick status changes and damaged returns write `s`, while `statusOf` reads `st`. An isolated check returned Available for a copy marked only with `s: 'repair'` or `s: 'lost'`. Reconcile both fields without losing history. Flag conflicts for review. Keep condition, loan, reservation and physical placement separate. A missing report needs verification. Never let a damaged or lost copy become borrowable because no loan exists.
  - The bundled catalog has **7,031 unique copy IDs, but 49 records share 18 book numbers**. For example, JC8456 appears twice. Use the permanent copy ID consistently. The Desk and camera currently resolve aliases in different orders. Reject collisions and require a copy choice for ambiguous numbers. Test every printed code through Desk, student scan and staff scan.
- [ ] **26. Protect a shared kiosk.** Lock Now changes the visible role separately from cloud sign-out. Verify that switching to students revokes staff access, clears private screen state, stops staff cameras and removes borrower details from the embedded map. Do not send borrower photos to the map. Keep private data out of public caches, shared links and public reports. Accept map actions only from the expected same-origin viewer and check authorization again.
  - **Test** — After staff use, lock, go back, refresh, reopen the map and switch tabs. No private details or staff actions should remain. Leaving Scan & Print must release its camera. Verify that the public notes list and counts exclude private damage reports and student contact details.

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
- [ ] **31. Prove recovery before rollout.** The cloud backup export omits return requests, student requests and book notes, and limits audit history. Document exactly what each backup includes. Protect private exports. Restore a test backup into a separate empty test library and compare copy IDs, positions, overrides, members, loans, holds, pending requests, notes, settings and custom layouts. Never rehearse on production. Check that empty lists and deletions also propagate correctly.

**Finish the audit** — Track each finding as reproduced, fixed and retested, or ruled out with evidence. Capture before and after screens without student data. Test student, librarian and administrator roles, including a shared kiosk, two simultaneous devices, offline recovery and actual printed labels. Do not enable unattended returns until the physical pilot in item 19 passes.


## Librarian handover and permissions

**Audit evidence at d8fae0d.** All 7,031 bundled copy IDs match the archived JSON. Page, book number, title, author, original category, price, language and flags match for every ID. The JS and JSON working catalogs agree. PDF, Markdown and JSON checksums pass. Git stores the CSV with LF line endings. Converting only those endings to CRLF in memory reproduces the recorded checksum exactly. Leave the archive and manifest untouched. These checks cover bundled files, not live additions, physical labels or the production database.

### Priority 1 — preserve every copy and its history

- [ ] **32. Keep the source permanent and daily work editable.** Protect the original PDF and extracts from UI edits and imports. Keep a read-only Original record beside the current record. Save corrections as versioned changes keyed by immutable copy ID. Store additions separately. Preserve original tags when a librarian changes a display category. Show who changed what and when. Let staff restore a selected field without rolling back loans or unrelated edits. Archive withdrawn copies with a reason. Never erase or recycle IDs.
- [ ] **33. Fix new-copy identity and placement.** The editor uses the last five digits of the millisecond timestamp. Those repeat every 100 seconds. Two copies could share an ID and a cloud upsert could replace the first record. Use unique IDs generated independently of book numbers, enforce uniqueness across original and added copies, and reject conflicting creates. Retry the same save without adding a second copy. The editor also starts new books at position 1. Default to Unassigned until staff choose an open location. Prevent silent shelf collisions.
  - **Catalog → Add book** — choose New title or Another copy. Enter title, author, number, language and category. Warn about similar records without merging them. Preview copy ID and placement, save, then offer Print one label. Confirm the saved copy appears on a second device. For offline work, show Draft until confirmed.
  - **Test** — Add two copies of the same title from two devices, retry an interrupted save, edit only the author, then restore that field. Check distinct QR codes, unchanged shelf assignments and intact history for both copies.

### QR maintenance at the point of work

- [ ] **34. Separate reprinting, moving and changing a code.** Replace the editable permanent QR field in ordinary Edit Book with a read-only preview and a Manage label action. Offer Print one label directly from Catalog and Desk. Keep batch printing in Scan & Print.

| Situation | Staff workflow | Result to verify |
| --- | --- | --- |
| Sticker torn, faded or unreadable | Find the exact copy by number, title and copy ID. Preview the name and number. Choose Reprint same QR, pick the first unused sheet position and print one label. | Attach it, remove the damaged sticker and rescan. Same copy, same QR, same loans. No password repeat. |
| Sticker needs a different position | Move the label on the same book or adjust its print position. Keep the clear margin and scan once after placement. | No catalog or QR assignment change. |
| Book moves to another shelf | Move the copy in Shelf Studio and verify the destination shelf. | Location changes. QR and loan history stay unchanged. |
| Correct codes stuck on the wrong books | Compare both physical copies against their records. Replace misplaced labels with the correct reprints first. | Both scans match the printed titles and copy IDs. No unnecessary reassignment. |
| Identifier must change or a legacy QR must be reassigned | Use the protected Replace or Reassign action below. | Old and new codes resolve exactly as approved on every scanner. |

- [ ] **35. Protect QR replacement and reassignment.** Current relinking changes aliases immediately and the Desk and cameras can resolve the same code differently. Centralize mapping and validation on the server, including edits, imports and general sync. Do not allow a normal edit to bypass protection. Keep the copy ID permanent. Never silently redirect a built-in copy ID to a different book.
  - Show current and proposed assignments side by side with title, number, copy ID, shelf and outstanding transactions. Require both physical copies for a swap. Block unresolved loans, pending returns and conflicting codes. Reject student, rack, shelf or aisle identifiers as book aliases.
  - Require a permitted supervisor to re-enter their own password, give a reason and confirm the exact change. Save both sides and their audit history together or change neither. Retire replaced codes so a stale sticker cannot identify a different book. Verify scans in Desk, student camera and staff scanner. Offer a logged correction if verification fails.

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
- [ ] **21. Library Desk · ग्रंथालय कक्ष — simplify daily circulation.** A first-time librarian should be able to issue a book, accept a return or check a student's loans without leaving the Desk.
  - [ ] Replace the competing statistics cards with four equally sized actions. Use one row on desktop, a two-by-two grid on smaller screens and a single column when text needs more space. Keep Add Member and Export Register accessible as secondary actions.
  - [ ] **Issue Book** — identify the student, scan or select the exact copy, check availability and borrowing limits, then show the due date before confirmation.
  - [ ] **Return Book** — show the active loan, confirm the physical copy and condition, then display the shelf destination or repair instructions. Keep pending student requests separate until verified.
  - [ ] **Find Student** — search by name or student ID. Show current loans, due dates, borrowing history and whether all books have been returned. Replace “No-Dues” with “All books returned” or a count of outstanding books.
  - [ ] **Scan Book** — open the camera inline, with USB scanning and manual number entry as alternatives. Show one short bilingual instruction for the current task. Lookup alone must never issue or return a book.
  - [ ] Replace “Holds” with “Reservations”. Put counts beside each list name. Keep search and pagination visible for 100+ loans. Preserve list position after opening a record. Use stacked rows on phones and keep the header steady when counts change.

```text
Library Desk · ग्रंथालय कक्ष                     Add Member   Export Register
[ Issue Book ]  [ Return Book ]  [ Find Student ]  [ Scan Book ]
[ Scan or type a book number                        ] [ Look up ]
[ Selected copy, current status and next step                    ]

Issued Books | Pending Returns | Overdue Books | Reservations
[ Search this list by student, title or book number               ]
Book                  Student             Due date       Action
Previous                     Page 1 of 5                    Next
```

- [ ] **Shelf Studio Redesign (Librarian Mode) — Simple Purpose & Visual Workflow:**
  - Explain clearly (in crisp visual cues/icons/tags, *not* essays) what Shelf Studio is for: arranging books onto physical racks/rows (`S01..S05`) and syncing directly to the 3D Map.
  - Simplify the toolbar & controls so any librarian can understand drag-and-drop and Auto-Arrange at a glance.
- [ ] **Scan & Print Redesign (Librarian Mode) — Structured, No Buried Bottom Panels:**
  - Remove scattered/random window layouts and bring key actions up cleanly above the fold (use compact tabbed sub-views: **Camera Scanner** · **QR Sticker Studio** · **Stock Audit** · **Reports & Insights**).
  - Clear step-by-step visual cues showing how to scan Book QR / Shelf QR / Student ID and print A4 labels easily.
- [ ] **Settings Center, Library Rules, Data Audit & Display Cleanup:**
  - Fix **tab-switching layout jump** across the 4 Settings tabs (**Security & Staff** · **Library Rules** · **Data Audit** · **Display**) by locking a consistent modal height (`min-height` / fixed height with internal scrolling) and smooth cross-fade so the window never jumps up/down.
  - Clearly explain **Default Startup View** (chooses which tab opens first when the librarian unlocks the studio: *Find Books*, *3D Map*, *Desk*, *Catalog*, *Shelf Studio*, or *Scan & Print* — Student Mode always starts cleanly on *Find Books*).
  - Review and refine **Library Rules** so only clear, practical school library rules appear (no filler or random options).
  - Verify and tidy the **Data Audit** tool (clearer pass/warning summary & actionable fixes).
  - Check and refine **Display** settings (consistent warm theme options, clear labels, immediate live preview).
- [ ] Run the new D1 schema migration (`return_requests` & `student_requests` tables) once on Cloudflare D1.
- [ ] *(Ready for your next idea — tell me what to write down here!)*

---

## Notes & Ideas
- Keep all future ideas short, grouped by screen (**Find Books**, **3D Map**, **Desk**, **Catalog**, **Shelf Studio**, **Scan & Print**).
- Never modify `source_data/` (immutable 207-page PDF vault).
