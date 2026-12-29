# Next Updates Notebook · पुढील बदलांची नोंदवही

**R. J. Chaware School & Convent — School Library**

A clean checklist to note down future ideas and improvements after the current update (safe student self-return queue, `Scan QR` camera button, privacy fixes, and warm bilingual Marathi + English copy polish).

---

## Created Design Guardrails (Ready Now)
- [x] [`DESIGN.md`](./DESIGN.md) — Visual, color, typography, bilingual voice, responsive, and privacy standards.
- [x] [`.agents/skills/rjc-ui-design/SKILL.md`](./.agents/skills/rjc-ui-design/SKILL.md) — Reusable Agent Skill following the open `SKILL.md` standard so future coding agents follow these rules automatically.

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
