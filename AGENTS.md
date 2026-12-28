# AGENTS.md

Instructions for AI coding agents and human contributors working in this repository.

## Repository Overview

This is a **single-file, zero-build WebGL / Three.js application**:

- **`rj_chavre_library_3d.html`** — Entire app (styles, UI markup, library data, procedural `CanvasTexture` generators, Three.js scene graph, raycasting, route guidance, camera controller, `CAD Blueprint` mode, and `Gaussian Splat` point-cloud preview).
- **`README.md`** — End-user documentation and rack/book count reference.
- **`LIBRARIES.md`** — Dependencies, CDN imports, offline hosting notes, and optional media tools.

There is **no `package.json`**, bundler, or build step. Keep it directly runnable via any static HTTP server or browser.

## Local Preview Command

```bash
python -m http.server 8765
```

Open: `http://localhost:8765/rj_chavre_library_3d.html`

## Critical Spatial & Coordinate Invariants

Do **not** accidentally mirror or invert the room layout:

- Units: **meters**, right-handed Three.js (`+Y` up).
- Room footprint: `ROOM_W = 12.70` (`X`), `ROOM_L = 11.40` (`Z`), `ROOM_H = 3.25` (`Y`).
- **Front Entrance Wall is `Z = 0`**, glass double door centered around `X = 1.35` (`0.60 → 2.10`).
- **Back Wall (poster collage & back cupboards) is `Z = 11.40`.**
- Standing at the door (`Z ≈ 0`) looking inside (`+Z`):
  - **RIGHT = `-X` (near `X = 0`)** → **Racks `11–16` (`X = 0.34, faceX = +1`)** sit on the **right wall**.
  - **LEFT = `+X` (near `X = 12.7`)** → **Racks `17–22` (`X = 2.48, faceX = -1`)**, `"किताबों का रिश्ता"` poster, lobby, counter, Aisles 2/3/4, and Reading Hall (`X ≈ 9.2 → 12.7`).
- When moving/adding racks or furniture, update **both**:
  1. Solid scene definitions (`RACK_DATA`, `BOARDS`, `makeBox(...)`, etc.)
  2. `buildGaussianSplatCloud()` so Gaussian Splat mode stays aligned with Realistic 3D and CAD Blueprint modes.
- Call `registerMesh(mesh, isWall)` on any new visible solid mesh/poster/prop so **`CAD Blueprint`** mode converts it cleanly to blueprint styling.
- Keep `selectRack()` camera fly-to positioned inside `rack.aisleX` so the opposite rack row never blocks the selected rack.

## Key Data & Code Sections in `rj_chavre_library_3d.html`

1. `BOOK_STATS` — Transcribed category counts from the yellow `ग्रंथ विभाग` board.
2. `BOARDS` — The 6 overhead beam signboards (`11–16`, `17–22`, `6–10`, `1–5`, `23–27`, `28–32`).
3. `RACK_DATA` — All 32 bays (coordinates, Marathi/English names, stickers, notes, theme colors).
4. `AREAS` — Sidebar quick-jump locations.
5. `make*Texture()` — Procedural HTML `<canvas>` textures for signage, posters, tiles, and badges (use `colorSpace = THREE.SRGBColorSpace`).
6. `buildGaussianSplatCloud()` — Point-cloud sampling for Gaussian Splat mode.
7. `selectRack()` / `clearRoute()` — Cyan walking-route tube, floating beacon, detail card, and aisle camera framing.
8. `setMode()` — Switches cleanly between `realistic`, `cad`, and `splat`.

## Verification Checklist After Edits

1. Confirm **zero JavaScript console errors** and zero failed network requests.
2. Check **Door View**: Racks `11–16` are on the **right**, `17–22` and `"किताबों का रिश्ता"` poster are on the **left**.
3. Click **`MHT-CET`** chip: Rack `#13` is selected directly (not Rack `#11`), cyan path turns right into `#13`, and camera frames `#13` cleanly from inside Aisle 1.
4. Check **`Reading Hall`**, **`Top Plan` + `CAD Blueprint`**, **`Gaussian Splat`**, and **`Overview`**.
5. Verify the bottom dock fits on ~1024px+ wide screens without horizontal clipping.

## Safety & Accuracy Notes

- Preserve verbatim Marathi (`Devanagari`) and English board text unless the user provides updated photos/counts from the school library.
- Do not commit large raw `.mp4` walkthrough videos or temporary frame dumps to Git (keep them excluded via `.gitignore`).
- Do not claim the point-cloud preview is a trained COLMAP/3DGS `.splat` capture unless actual photogrammetry assets are added.
