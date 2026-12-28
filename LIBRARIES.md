# Libraries & Dependencies

Zero npm packages and no build step. All browser dependencies load via CDN with clean fallbacks.

## 1. Runtime Dependencies

### 3D Viewer (`rj_chavre_library_3d.html`)
| Library | Version | CDN URL | Purpose |
| --- | --- | --- | --- |
| **Three.js** | `0.160.0` | `https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js` | WebGL 3D rendering, `InstancedMesh` books, shadows, `CanvasTexture` signage, raycasting, and `Points` point-cloud preview. |
| **OrbitControls** | `0.160.0` | `https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js` | Smooth damped orbit/zoom/pan alongside `WASD` + `↑↓←→` controls. |
| **qrcode-generator** | `1.4.4` | `https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js` | Scannable opaque `RJC|<id>` QR code rendered on pulled-out 3D book back covers. |

### Live Kiosk (`library_kiosk.html`)
| Library | Version | CDN URL | Purpose |
| --- | --- | --- | --- |
| **qrcode-generator** | `1.4.4` | `https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js` | Printable A4 SVG QR stickers (`Book QR`, `Shelf Edge Strips`, `Line & Rack Signs`). |
| **jsQR** | `1.4.0` | `https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js` | Cross-browser webcam QR detection fallback alongside native `BarcodeDetector`. |
| **SheetJS (`xlsx`)** | `0.18.5` | `https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js` | 3-sheet Excel `.xlsx` export (`Catalog 7031`, `Loans Register`, `Rack & Line Map`). |

### Fonts (Google Fonts, falls back to system fonts)
- `Plus Jakarta Sans`, `Noto Sans Devanagari` (crisp Marathi rendering), `JetBrains Mono`.

### Offline / Local Lab Setup
1. Mirror the CDN files above into a local `./vendor/` folder matching those versions.
2. Update the `<script type="importmap">` in `rj_chavre_library_3d.html` and `<script src="...">` tags in `library_kiosk.html` to point to `./vendor/`.
3. Serve locally via HTTP (required for ES modules):
   ```bash
   python -m http.server 8765
   ```

## 2. Optional Authoring Tools (Not Required at Runtime)
- **Python 3.12+** — Serving locally, verifying catalog checksums, and script utilities.
- **`fonttools` / `Pillow` / `pypdf`** — Only needed if re-extracting future Crystal Reports PDFs with embedded Devanagari subsets.
- **COLMAP / Nerfstudio / gsplat / SuperSplat** — Only needed if training a future photogrammetry 3DGS `.splat` / `.ply` capture from a new 360° video.
