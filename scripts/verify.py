#!/usr/bin/env python3
"""Fast one-command verifier for R. J. Chavre School Library (zero pip deps).

Usage:
  python scripts/verify.py
  python scripts/verify.py --bump 20261229a
"""
from __future__ import annotations

import hashlib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXPECTED_PDF_SHA256 = "5c603c5065120d5571848dfa7670d830d5272811f57d5f97081e2cdfeaff8510"
PDF_PATH = ROOT / "source_data" / "RJC_Library_Catalog_Original_2026-12-28.pdf"


def check_pdf_vault() -> list[str]:
    errs = []
    if not PDF_PATH.exists():
        return [f"MISSING immutable PDF: {PDF_PATH}"]
    h = hashlib.sha256(PDF_PATH.read_bytes()).hexdigest()
    if h != EXPECTED_PDF_SHA256:
        errs.append(f"PDF SHA-256 MISMATCH: got {h}, expected {EXPECTED_PDF_SHA256}")
    return errs


def check_json_files() -> list[str]:
    errs = []
    for name in ("catalog_rjc.json", "manifest.json"):
        p = ROOT / name
        if not p.exists():
            errs.append(f"MISSING JSON: {name}")
            continue
        try:
            data = json.loads(p.read_text(encoding="utf-8"))
            if name == "catalog_rjc.json" and len(data) != 7031:
                errs.append(f"catalog_rjc.json count={len(data)} (expected 7031)")
        except Exception as exc:
            errs.append(f"INVALID JSON {name}: {exc}")
    # Basic JSONC strip comments check
    wpath = ROOT / "wrangler.jsonc"
    if wpath.exists():
        raw = re.sub(r"//.*", "", wpath.read_text(encoding="utf-8"))
        try:
            json.loads(raw)
        except Exception as exc:
            errs.append(f"INVALID wrangler.jsonc: {exc}")
    return errs


def check_js_syntax() -> list[str]:
    errs = []
    node = subprocess.run(["node", "--version"], capture_output=True, text=True)
    if node.returncode != 0:
        return ["node not found — skipping JS syntax check"]

    for js_name in ("worker.js", "sw.js"):
        p = ROOT / js_name
        if not p.exists():
            continue
        r = subprocess.run(["node", "--check", str(p)], capture_output=True, text=True)
        if r.returncode != 0:
            errs.append(f"JS SYNTAX ERROR in {js_name}:\n{r.stderr.strip()}")

    script_re = re.compile(r"<script([^>]*)>(.*?)</script>", re.S | re.I)
    for html_name in ("library_kiosk.html", "rj_chavre_library_3d.html"):
        p = ROOT / html_name
        if not p.exists():
            continue
        text = p.read_text(encoding="utf-8")
        idx = 0
        for attrs, body in script_re.findall(text):
            if "src=" in attrs.lower() or "importmap" in attrs.lower():
                continue
            if not body.strip():
                continue
            idx += 1
            suffix = ".mjs" if 'type="module"' in attrs.lower() else ".js"
            with tempfile.NamedTemporaryFile("w", suffix=suffix, encoding="utf-8", delete=False) as tmp:
                tmp.write(body)
                tmp_path = Path(tmp.name)
            try:
                r = subprocess.run(["node", "--check", str(tmp_path)], capture_output=True, text=True)
                if r.returncode != 0:
                    errs.append(f"INLINE SCRIPT #{idx} ERROR in {html_name}:\n{r.stderr.strip()}")
            finally:
                tmp_path.unlink(missing_ok=True)
    return errs


def check_assets_and_secrets() -> list[str]:
    errs = []
    for req in (
        "vendor/three/build/three.module.js",
        "vendor/three/examples/jsm/controls/OrbitControls.js",
        "vendor/qrcode.min.js",
        "vendor/jsQR.min.js",
        "vendor/xlsx.full.min.js",
        "assets/icon.svg",
        "assets/rjc_logo.png",
        "assets/hero_wallpaper_sketch.jpg",
        "manifest.json",
        "sw.js",
    ):
        if not (ROOT / req).exists():
            errs.append(f"MISSING asset: {req}")
    tracked = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True)
    if tracked.returncode == 0:
        for line in tracked.stdout.splitlines():
            if line.lower().endswith((".mp4", ".mov", ".avi", ".mkv")):
                errs.append(f"FORBIDDEN video tracked in Git: {line}")
    return errs


def bump_cache_tag(tag: str) -> None:
    for rel, pattern, repl in (
        ("index.html", r"(library_kiosk\.html\?v=)[^\"'\s&]+", rf"\g<1>{tag}"),
        ("library_kiosk.html", r"(rj_chavre_library_3d\.html\?embed=1&v=)[^\"'\s&]+", rf"\g<1>{tag}"),
        ("library_kiosk.html", r"(Build v)[0-9a-zA-Z]+", rf"\g<1>{tag}"),
        ("sw.js", r"(const CACHE_NAME = 'rjc-library-)[^']+(')", rf"\g<1>{tag}\g<2>"),
    ):
        p = ROOT / rel
        if not p.exists():
            continue
        old = p.read_text(encoding="utf-8")
        new, n = re.subn(pattern, repl, old)
        if n:
            p.write_text(new, encoding="utf-8")
            print(f"Bumped {rel} -> {tag} ({n} replacement(s))")


def check_ui_invariants() -> list[str]:
    """Automated regression guard for past UI/cross-device bugs."""
    errs = []
    kiosk = (ROOT / "library_kiosk.html").read_text(encoding="utf-8")
    if "curSort === 'rel'" not in kiosk:
        errs.append("REGRESSION: isDefaultShelfMode must check curSort === 'rel' so Sort works on Find Books")
    if re.search(r"\.backdrop\s*\{[^}]*backdrop-filter\s*:", kiosk):
        errs.append("REGRESSION: never put backdrop-filter directly on .backdrop (blurs/hides modal on iPad WebKit — use .backdrop::before)")
    if re.search(r"\.app-wallpaper\s*\{[^}]*translateZ\(", kiosk):
        errs.append("REGRESSION: never put translateZ(0) on .app-wallpaper (clips wallpaper on iPad pinch-zoom)")
    if not re.search(r"\.results-bar\s*\{[^}]*z-index\s*:\s*40", kiosk):
        errs.append("REGRESSION: .results-bar must keep z-index: 40 so Sort bubbles stay above book cards")
    if re.search(r"\.shelf-carousel\s+\.book-card\s*\{[^}]*(?<!min-)height\s*:\s*\d+px", kiosk):
        errs.append("REGRESSION: .shelf-carousel .book-card must use min-height + height: auto (no rigid overflow)")
    if "setupShelfMotion" in kiosk or "hero_shelf.jpg" in kiosk:
        errs.append("REGRESSION: dead setupShelfMotion/hero_shelf.jpg reference re-introduced")
    if "typeof isFree === 'function'" in kiosk:
        errs.append("REGRESSION: TDZ guard bug 'typeof isFree' before const declaration")
    return errs


def main() -> int:
    if len(sys.argv) == 3 and sys.argv[1] == "--bump":
        bump_cache_tag(sys.argv[2])
        return 0

    all_errs: list[str] = []
    checks = [
        ("PDF vault SHA-256", check_pdf_vault),
        ("JSON/JSONC files", check_json_files),
        ("JS & inline scripts", check_js_syntax),
        ("UI regression invariants", check_ui_invariants),
        ("Vendor/PWA/Git safety", check_assets_and_secrets),
    ]
    for label, fn in checks:
        errs = fn()
        status = "OK" if not errs else "FAIL"
        print(f"[{status}] {label}")
        for e in errs:
            print(f"  - {e}")
        all_errs.extend(errs)

    if all_errs:
        print(f"\nFAILED with {len(all_errs)} issue(s).")
        return 1
    print("\nALL CHECKS PASSED.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
