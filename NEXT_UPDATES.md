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

## Pending Checklist (Add New Items Anytime)
- [ ] **Desk Section Redesign (Librarian Mode) — Clear, Visual & Scalable:**
  - Add clear visual labeling / concise typography, icons, or lightweight step animations explaining *what each part of the Desk does* and *how to scan a QR / barcode* (easy for any librarian to understand immediately).
  - Replace the oversized, inconsistent rounded cards/pills with a clean, balanced, uniform layout (no mismatched small/big pills or cluttered nested boxes).
  - Fix **Active Loans & Holds** for **100+ loans**: replace endless vertical scrolling with a compact fixed-height or **paged + searchable/filterable table** (`‹ Prev · Page X of Y · Next ›`).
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
