# Librarian Guide · ग्रंथपाल मार्गदर्शिका

**R. J. Chaware School & Convent Library** — Simple step-by-step daily guide (English + मराठी). No coding required.

---

## 1. Opening & Locking the Studio · स्टुडिओ उघडणे व लॉक करणे
- Every fresh page load opens safely in **Student Mode (`Find Books` & `3D Map`)**.
- To open **Librarian Studio**, tap **`Librarian Studio`** (top right), type your **Studio Lock Password** (default `1234`, change anytime in **Settings → Security & Staff**), and press **Enter**.
- Always tap **`Lock`** when stepping away from the desk. Locking stops open cameras and clears student records from view.
- For **Cloud Sync, Staff Accounts, Rules, Backups & QR Reassignment**, sign in under **Settings → Security & Staff → Sign In to Cloud D1 Admin**.

---

## 2. Issue & Return at Library Desk · देवाणघेवाण (`Desk`)
1. **Issue Book (`पुस्तक द्या`):** Tap **Issue Book** → scan or type Book No → choose the **exact copy** if duplicates exist (e.g. `JC8456`) → pick the student → confirm photo proof if turned on → tap **Confirm & Issue Book**. The due date is saved in Cloudflare D1.
2. **Return Book (`जमा करा`):** Tap **Return Book** → scan the physical book → choose **Good** or **Damaged (Send to Repair)** → tap **Confirm Return**. Damaged copies automatically stay unavailable until repaired.
3. **Pending Returns (`प्रलंबित परतावा`):** Student return taps **never** close a loan automatically. Hold the physical book in your hand, check condition, then tap **Verify & Approve** (or **Dismiss** if the book is missing).
4. **Find Student (`विद्यार्थी शोधा`):** Search by name or ID (`M-101`) to see current loans and whether **`All books returned`** or outstanding copies remain.
5. **Card Requests (`नोंदणी विनंत्या`):** Approve or dismiss student card requests under the **Card Requests** tab.

---

## 3. Add a Copy & Edit Safely · नवीन पुस्तक व दुरुस्ती (`Catalog`)
- **Add new copy:** Open **Catalog → + Add New Copy**. Each new copy gets a unique permanent ID and starts safely in **Unassigned (Staging Box)** until placed in Shelf Studio.
- **Edit details:** Tap **Edit** on any row. Metadata edits preserve unassigned placement.
- **Compare Original / Restore a field:** Inside Edit Book, tap **History / Original** to view the read-only archived PDF record alongside edit history, and restore **Title** or **Author** without touching loans.

---

## 4. Move Books on 5-Row Shelves · शेल्फ व्यवस्था (`Shelf Studio`)
Every rack has **5 physical shelves: `S01` (Top) → `S05` (Bottom)**.
- **Tap-to-Move (Best on iPad/Phone):** Tap any book chip → pick destination **Rack** & **Shelf** in the green bar → tap **Move Book**.
- **Drag & Drop (Desktop):** Drag a book chip or whole letter block (`अ`, `A`) onto another shelf or rack rail.
- **Undo:** Tap **Undo** (or press `Ctrl+Z`) if you make a mistake in local layout edits.

---

## 5. Print Labels & Shelf Signs · स्टिकर छपाई (`Scan & Print → Print Labels`)
Printing **never** moves books or edits the catalog.
- **1-Label Reprint (torn/faded sticker):** Tap **`Print 1`** in Catalog, Desk, or Book Preview → verify Book No & Title → print on plain white sticker paper → remove old sticker and rescan once.
- **Full Collection Batches:** Select **Book QR Stickers** → choose **All 32 Racks**, one rack, one shelf, or **Unassigned** → use **‹ Prev / Next ›** for 60-label batches → tap **Print N labels** → tap **Mark Printed** after confirming print quality.
- **Shelf Edge Strips & Rack Signs:** Select **Rack & Aisle Signs** for **one rack** to print ONLY that rack (`S01–S05`). Public links (`?loc=R03`, `?loc=L4-R03-S1`) open nicely on ordinary phones with zero login and zero borrower details.
- **Important:** Never print `Student ID QR Cards` together with public book stickers.

---

## 6. Resolving Mistakes & Escalation · अडचण निवारण
| Situation | What to do |
| --- | --- |
| Duplicate Book No (`JC8456`) | Pick the exact copy by **title + Copy ID** inside Desk. Do not guess. |
| Unknown / torn QR | Reprint **1 clean label** for the verified copy first. |
| Need to replace/reassign a code | Open **Edit Book → Manage Label** (requires **Cloud Admin password + written reason**; retired codes cannot be reused). |
| Wrong transaction / lost item | Mark condition clearly in Edit Book or escalate to the **Administrator** account. |
| Offline / "Not synced" message | Check Wi-Fi, keep the tab open, then retry the action once online. **Never** hand out a book after an error message claiming success. |
| Forgot Studio password or emergency | Cloud Admin account recovers access. Keep an independent JSON backup from **Settings → Data & Audit → Download Live D1 Backup (.json)** monthly. |

---

## 7. Quick Monthly Checklist (Administrator)
- Download **Live D1 Backup (.json)** (includes all 14 tables: settings, students, loans, holds, return requests, notes, QR history, retired QR, versions, and audit log).
- Review **Settings → Data & Audit** counts (`Duplicate Book Numbers`, `Unassigned`, `Under Repair`, `Lost`).
- Confirm **2 authorized admin accounts** exist and test one sample sticker scan on both an Android phone and an iPad.
