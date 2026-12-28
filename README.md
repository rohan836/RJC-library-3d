# R. J. Chavre School Library — Interactive 3D CAD & Splat Viewer

A standalone, zero-build, interactive **3D CAD digital twin** of the **R. J. Chavre Primary School & High School / Convent Library (Karanja (Lad))**, built from walkthrough videos so students and staff can search book sections, visualize walking routes from the entrance door, and explore all 32 numbered steel racks and the reading hall in a browser.

## Live Demo / Quick Start

Open `rj_chavre_library_3d.html` in a modern browser (Chrome, Edge, Firefox, Safari) with internet access (for the Three.js CDN module).

For best module compatibility, serve the folder locally:

```bash
python -m http.server 8765
```

Then visit:

- **Unified Single-Page App (7,031 Real Books + Integrated 3D Map):** `http://localhost:8765/` *(opens `library_kiosk.html` via `index.html`; **Student Find** and **3D Map** are open immediately inside one page, and **Librarian Studio** with default demo PIN `1234` unlocks Desk Issue/Return, Catalog, Drag-and-Drop Shelf Studio, CV Scanner & QR Label Printer)*
- **Standalone 3D View (optional):** `http://localhost:8765/rj_chavre_library_3d.html` *(same warm theme; embedded natively inside the app when `?embed=1`)*

## Features

- **3 Render Modes**
  - **Realistic 3D** — Textured floor tiles, terracotta runner strip, colorful instanced books, posters, wooden counter, reading table, chairs, fire-sprinkler pipe grid, and overhead directory boards.
  - **CAD Blueprint** — Translucent cyan engineering wireframe across walls, racks, signage, furniture, and dimension grid (`~12.7 m × 11.4 m`).
  - **Gaussian Splat** — Dense soft-radial point-cloud preview generated from the 3D library geometry. *(Note: this is a geometry-sampled point-cloud preview, not a raw COLMAP/3DGS `.splat` photogrammetry file.)*
- **Student Book Search & Live Route Guidance**
  - Search by rack number, subject, class, or Marathi keyword (`MHT-CET`, `MATHEMATICS`, `COMPUTER`, `कथा`, `SCIENCE`, `REFERENCE`, `NURSERY`, `TEACHER`, `बाल साहित्य`, etc.).
  - Clicking a rack or quick chip highlights it with a glowing cyan wireframe cage, floating beacon, walking path from the glass entrance door, detail card, and camera zoom straight inside the aisle.
- **Camera Presets & First-Person Walk**
  - `Overview`, `Top Plan`, `Door View`, `Reading Hall`, quick aisle views (`11–22`, `6–10`, `1–5`, `23–27`), and **`Walk`** mode (`WASD` / arrow keys + drag to look, `Q`/`E` up/down, `Esc` to exit).
- **Scene Layer Toggles**
  - `Labels`, `Pipes` (maroon fire-sprinkler grid), `Ceiling` (roof slab, spinning fans, LED lights), and `Grid` (CAD grid + room dimensions).
- **Book Count Summary**
  - Includes the category counts transcribed from the yellow **`ग्रंथ विभाग`** board inside the library.

## Verified Library Layout (Entering from Glass Door)

| Aisle / Zone | Overhead Board | Rack # | Contents (Verbatim) |
| --- | --- | --- | --- |
| Aisle 1 — Right Wall | `11–16 →` | 11–16 | `11–12` `PHY.CHE.MAT.BIO`, `13` `MHT-CET`, `14–15` `SCI.MAT.ENG-5TH TO 9TH`, `16` `5TH TO 9TH MATHEMATICS` |
| Aisle 1 — Left Rack | `17–22 ←` | 17–22 | `17` `MAGAZINE`, `18` `OTHER BOOKS`, `19` `COMPUTER BOOKS`, `20` `ENGLISH STORIES BOOKS`, `21` `स्पर्धा परीक्षा (NTS, NMMS, ETC.)`, `22` `REFERENCE BOOK` |
| Aisle 2 | `6–10 →` | 6–10 | `6` बाल साहित्य, `7` विज्ञान साहित्य, `8` धार्मिक साहित्य, `9` इंग्रजी साहित्य, `10` ऐतिहासिक साहित्य |
| Aisle 3 | `1–5 →` | 1–5 | `1` नाटक, कविता वाचनस्पर्धा, मानस मुक्तांगण, `2–5` कथा / कादंबऱ्या |
| Aisle 4 | `23–27 →` | 23–27 | `23–24` `REFERENCE BOOK`, `25` विद्यार्थ्यांकडून वाढदिवस भेट पुस्तके, `26` `XSEED REFERENCE BOOK`, `27` `SAMPLE COPY` |
| Reading Hall Wall | `28–32 →` | 28–32 | `28` `NURSERY TO CLASS-6`, `29` `CLASS-7 TO CLASS-12`, `30` `REFERENCE BOOK-CLASS-11 & 12`, `31` `TEACHER REFERENCE`, `32` `NURSERY BOOK` |

Other modeled landmarks: glass entrance door & exterior stairwell, red floor runner strip, **`मी वाचतोय`** banner, **`किताबों का रिश्ता`** poem poster, blue 4-tier rack, fire extinguisher, yellow notice boards, wooden wall clock & CCTV, librarian counter, metal lock-box trunk rack, indoor rack-top plant, 5-panel Wood–Blue–Maroon–Blue–Wood reading table, 18 beige chairs (9 per side), 3 grey glass display almirahs, bronze bust statue & framed portrait, dark wardrobe with 2 terracotta flower pots, colorful **`Library`** wall lettering, high strip window, framed plaques, magazine bench/stands, and the back-end poster collage wall.

> **Physical Sticker Note:** During video inspection, bays `17` and `18` had shelf-front stickers reading `17 - OTHER BOOKS` and `18 - COMPUTER BOOKS`, while the overhead beam board lists `17 ← MAGAZINE`, `18 ← OTHER BOOKS`, and `19 ← COMPUTER BOOKS`. Both are documented inside the viewer detail cards for easy verification by the librarian.

## Book Counts (`ग्रंथ विभाग` Board)

| Sr. | Category | Count |
| --- | --- | --- |
| १ | संदर्भ ग्रंथ (Reference) | `600` (`६००`) |
| २ | कथा / कादंबरी (Stories / Novels) | `3,800` (`३८००`) |
| ३ | बालसाहित्य (Children) | `2,500` (`२५००`) |
| ४ | विज्ञान साहित्य (Science) | `1,370` (`१३७०`) |
| ५ | इंग्रजी साहित्य (English) | `100` (`१००`) |
| ६ | ऐतिहासिक साहित्य (History) | `622` (`६२२`) |
| ७ | हिंदी साहित्य (Hindi) | `125` (`१२५`) |
| ८ | शिक्षक ग्रंथ (Teacher) | `1,260` (`१२६०`) |
| ९ | हस्तलिखिते (Manuscripts) | `15` (`१५`) |
| १० | नियतकालिके (Magazines) | Cropped on source video frame |

## Project Files

- `library_kiosk.html` — Warm, modern, borderless Student Find + Librarian Automation Kiosk (Issue/Return/Holds/Overdue slips, USB 1D barcode + webcam QR/CV scanning, Drag-and-Drop Dynamic Alphabetical Overflow Shelf Studio, printable QR spine labels, Master Restore Map, offline `IndexedDB` persistence + Undo/Backup, and live sync to the 3D viewer).
- `catalog_rjc.json` & `catalog_rjc.js` — All **7,031 real books** cleanly extracted in Unicode Marathi/English from the `28-Dec-26` Crystal Reports PDF (207 pages, 0 dropped rows) with canonical categories, anomaly flags, and initial R01–R32 shelf addresses.
- `rj_chavre_library_3d.html` — Complete standalone 3D viewer (HTML, CSS, Three.js scene, procedural Canvas textures, search, routing, CAD Blueprint, Gaussian Splat mode, live shelf-row highlight bridge).
- `README.md` — Project overview and usage guide.
- `LIBRARIES.md` — Runtime dependencies, offline setup options, and optional video-processing tools.
- `AGENTS.md` — Guidelines for AI coding agents and contributors modifying the 3D scene.

## License

Created for internal/educational use at R. J. Chavre School Library. Add an open-source license file if you plan to redistribute externally.
