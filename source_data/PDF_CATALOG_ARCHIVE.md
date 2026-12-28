# 🔒 Immutable PDF Catalog Vault (`source_data/`)

This folder holds the **permanent, unchangeable master record** of the R. J. Chavre School Library catalog (`28-Dec-26`).

## Files & SHA-256 Checksums

| File | Rows / Size | SHA-256 |
| :--- | :--- | :--- |
| `RJC_Library_Catalog_Original_2026-12-28.pdf` | 207 pages · 697,344 bytes | `5c603c5065120d5571848dfa7670d830d5272811f57d5f97081e2cdfeaff8510` |
| `catalog_rjc_immutable.md` | 7,031-row Markdown table | `d5679b2e6d10bc399a9cd4f54e59a2314e260bfdb89c6959defbd2b0fe262847` |
| `catalog_rjc_immutable.csv` | 7,031-row Excel/CSV table | `2dbd711b3177bcd243546a3bb66207624f8bd66659ef5a0eb7320d53164d67e6` |
| `catalog_rjc_immutable.json` | 7,031-record JSON (permanent fields only) | `41f8cf7ced0a4286da34613f9197a8e41ca3dc7aefa111f1a32d59f8d620a078` |

> Note: On GitHub web view, large Markdown files (>1 MB) may show only a partial preview — click **Raw** or **Download** on `catalog_rjc_immutable.md` / `catalog_rjc_immutable.csv` to view all 7,031 rows cleanly.

## How to Lock This Folder Permanently on GitHub

1. A frozen Git tag **`catalog-source-v1`** points permanently to the exact original snapshot.
2. On GitHub, go to **Settings → Rules → Rulesets → New branch ruleset** (target `main`) and enable **Restrict updates / Require PR before merging** so no one can accidentally overwrite `source_data/`.
3. Verify integrity anytime on Windows PowerShell:

```powershell
Get-FileHash source_data\RJC_Library_Catalog_Original_2026-12-28.pdf -Algorithm SHA256
```
