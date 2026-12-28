# Libraries & Dependencies

## 1. Runtime Dependencies (Required to Open the 3D Viewer)

`rj_chavre_library_3d.html` uses **zero npm packages and no build step**. It loads two ES modules directly from jsDelivr via `<script type="importmap">`:

| Library | Version | CDN URL | Purpose |
| --- | --- | --- | --- |
| **Three.js** | `0.160.0` | `https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js` | WebGL 3D rendering, geometry, `InstancedMesh` books, lighting, shadows, `CanvasTexture` signage, raycasting, and `Points` Gaussian-splat preview. |
| **OrbitControls** | `0.160.0` | `https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js` | Smooth damped mouse/touch orbit, zoom, and pan controls. |

### Browser Requirements

- Any modern Chromium, Firefox, or Safari browser with **WebGL** and **ES Import Map** support.
- Recommended font support on the viewing device for crisp Marathi labels: **`Noto Sans Devanagari`** (falls back automatically to system Devanagari / Segoe UI fonts).
- Internet access is required **only** to fetch Three.js from jsDelivr on load.

### Optional: Running Completely Offline (No Internet in School Lab)

1. Download these two files into a local `./vendor/` folder (matching version `0.160.0`):
   - `three.module.js`
   - `controls/OrbitControls.js` *(adjust its internal `from 'three'` import or keep the importmap pointing to `./vendor/three.module.js`)*
2. Update the `<script type="importmap">` block in `rj_chavre_library_3d.html`:
   ```json
   {
     "imports": {
       "three": "./vendor/three.module.js",
       "three/addons/": "./vendor/"
     }
   }
   ```
3. Serve with a local HTTP server (ES modules from local files require HTTP rather than `file://` in some browsers).

---

## 2. Local Preview Server (Recommended)

No extra package installation is needed if Python 3 is installed:

```bash
# Python 3 (built-in standard library)
python -m http.server 8765
```

Alternatives:
- **Node.js:** `npx serve -l 8765 .`
- **VS Code:** Live Server extension

---

## 3. Optional Authoring / Video-Inspection Tools

These are **not** needed by students or teachers to view the HTML file. They were only used during development to inspect the source walkthrough videos and extract keyframes/contact sheets:

| Tool / Python Package | Purpose |
| --- | --- |
| **Python 3.12+** | Scripting frame extraction and contact sheet generation. |
| **`imageio-ffmpeg`** *(bundles `ffmpeg`)* | Reading video metadata (`duration`, `fps`, `resolution`) and extracting 1-fps frames from MP4 videos. |
| **`Pillow` (`PIL`)** | Rotating sideways phone frames upright and composing labeled contact sheets for visual inspection. |
| **`numpy`** | Optional helper for image/geometry array processing. |

Install only if you want to extract frames from new library videos:

```bash
pip install imageio-ffmpeg pillow numpy
```

---

## 4. Optional Future Upgrade: True Photogrammetry Gaussian Splatting

If you later record a slow, steady, landscape-only 360° scan video and want a **photorealistic trained 3DGS `.splat` / `.ply` capture** instead of the CAD digital twin:

- **COLMAP** — Structure-from-Motion camera pose estimation.
- **Nerfstudio (`splatfacto`) / Postshot / Brush / gsplat** — CUDA GPU training of 3D Gaussians.
- **PlayCanvas SuperSplat** or **`@mkkellogg/gaussian-splats-3d`** — WebGL viewer for trained `.splat` / `.ply` files.
