# Next Updates Notebook · पुढील बदलांची नोंदवही

**R. J. Chaware School & Convent — School Library**

> **Live Status (`2026-12-29` · `v=20261229r14` on `main`):** All completed features (**26 checklist items** across `r1`–`r14`, D1 migration, privacy fixes, hand-drawn sketchbook redesign, FLIP collector cards, biscuit toasts, inline comment alerts, and zero-jump bars) have been cleanly archived in [`PROJECT_LOG.md`](./PROJECT_LOG.md). **Only genuinely remaining open items stay below** — zero jargon clutter.

---

## 1. Software & UX Remaining (Code / Audit)

- [ ] **5. Refine floating navigation pull-down edge (iOS/Android test):** Double-check safe-area tint and overscroll bounce on a physical iPad/Android phone (root `html` cream background is already set in `r14`).
- [ ] **11. Guide student multi-scan flow:** Polish consecutive student return scanning, session auto-clear confirmation, and clearer camera-error recovery tips.
- [ ] **15. Full multi-role / real-device audit pass:** Walk through Student, Librarian, and Admin flows across physical desktop, iPad, and Android (portrait + landscape, glare, zoom, keyboard-only) and log any reproducible defects.
- [ ] **16. Visual label-type picker step in Shelf Studio / Scan & Print:** Add 4 big picture-preview cards (*Book sticker* · *Aisle sign* · *Rack sign* · *Shelf strip*) showing what scanning each opens before printing.
- [ ] **36. Consistent named-account supervisor checks:** Require fresh server password verification on remaining sensitive bulk/exception actions (lost/write-off/manual overrides/bulk restore); ensure cancel/failure leaves data unchanged.
- [ ] **Plain English + Marathi wording review (all screens):** Spot-check every dialog, button, report, and printed page for Marathi vowel marks, consistent terms (`book number` vs `shelf address`, `borrowing code` vs `issued loan`, `return request` vs `confirmed return`), and natural student/librarian recovery copy.

---

## 2. Physical Hardware & Real-School Pilots (Cannot Be Finished in Code Alone)

- [ ] **12. Actual-size A4 QR test print:** Print 1 real sample sheet (first, last & long Marathi titles across batches) and verify scan accuracy before mass printing all 7,031 labels.
- [ ] **13 & 19. Return-box deposit sensor / CV pilot:** Test one rack + one drop box with independent physical confirmation (chute sensor / check) before ever enabling unattended loan clearing. Keep staff confirmation active until pilot passes with zero wrong loan changes.
- [ ] **17. Single-rack physical pilot:** Verify floor plan numbering on 1 real rack in the room, attach printed signs, scan with Android & iPad phones, and verify shelf order copy-by-copy before rolling out rack by rack.
- [ ] **31. Empty-database backup restore drill:** Practice restoring the 14-table `rjc-d1-v2` JSON backup onto a clean staging D1 database and verify every count matches.
- [ ] **37. Live school-librarian handover drill:** Have the school librarian complete daily tasks independently using [`LIBRARIAN_GUIDE.md`](./LIBRARIAN_GUIDE.md) (including simulated wrong password, duplicate code, missing sticker, and wrong return).

---

## 3. Manual GitHub & Cloudflare Account Setup (One-Time)

- [ ] **Automated daily D1 → GitHub backups:** Add `CLOUDFLARE_API_TOKEN` & `CLOUDFLARE_ACCOUNT_ID` in GitHub *Settings → Secrets and variables → Actions* so `.github/workflows/daily-d1-backup.yml` runs nightly.
- [ ] **Protect `source_data/**` on GitHub:** Enable a GitHub Branch Ruleset requiring PR/review before modifying `source_data/` or force-pushing `main`.

---

## Quick Security Note (Database Permanence)
- **Can anyone delete the Cloudflare D1 database from the website?** **No.** `worker.js` contains **zero** `DROP TABLE`, `TRUNCATE`, or wipe-database endpoints. Only single-row librarian moderation (`DELETE /api/notes/:id` and `DELETE /api/holds/:id`) exists, protected by signed cloud session + audit log.
- **Is the original catalog safe?** **Yes.** `source_data/` (original 207-page PDF, SHA-256 verified) is blocked from public access by `.assetsignore` and untouched by daily edits.
- **Is daily work editable?** **Yes.** Librarians can add new copies, edit titles/authors/categories/price/status/location, move shelves, manage students, and create custom racks — all saved live to Cloudflare D1 with `book_versions` field history and `Ctrl+Z` undo.
