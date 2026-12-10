"""Builds the Selected Work showcase derivatives in public/projects/showcase/.

Every output is a resized copy of an existing, already-approved project
capture (Backwater's framed App Store screens, and the Bayvelto, Afterglow and
Wovenward prototype captures from each case study). Nothing is redrawn,
retouched or generated, and the originals are never modified.

Run: python scripts/showcase-assets.py
"""
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent / "public" / "projects"
out = root / "showcase"
out.mkdir(exist_ok=True)

# (source, output name, target width, quality)
jobs = [
    ("backwater-journal/dock.webp", "backwater-dock-440.webp", 440, 86),
    ("backwater-journal/explore.webp", "backwater-explore-440.webp", 440, 86),
    ("bayvelto/case-study/d-02-overview-light.webp", "bayvelto-desktop-1000.webp", 1000, 82),
    ("bayvelto/case-study/m-06-technician-jobs-light.webp", "bayvelto-mobile-380.webp", 380, 82),
    ("afterglow-cinema/case-study/d-home.webp", "afterglow-desktop-1000.webp", 1000, 82),
    ("afterglow-cinema/case-study/m-home.webp", "afterglow-mobile-380.webp", 380, 82),
    ("wovenward/case-study/d-home.webp", "wovenward-desktop-1000.webp", 1000, 82),
    ("wovenward/case-study/m-product.webp", "wovenward-mobile-380.webp", 380, 82),
    ("porchlight/after-desktop-first.webp", "porchlight-desktop-760.webp", 760, 78),
    ("porchlight/case-study/mobile-search.webp", "porchlight-mobile-300.webp", 300, 78),
    ("aic-museum-experience/follow-up/event-discovery-md.webp", "aic-event-discovery-480.webp", 480, 78),
    ("aic-museum-experience/follow-up/keepsake-md.webp", "aic-keepsake-480.webp", 480, 78),
    ("aic-museum-experience/follow-up/guest-access-md.webp", "aic-guest-access-480.webp", 480, 78),
    ("aic-museum-experience/artworks/seurat-grande-jatte-md.webp", "aic-seurat-620.webp", 620, 76),
    ("typography-systems/book-2/p01-md.webp", "type-one-x-cover-400.webp", 400, 78),
    ("typography-systems/book-1/p02-l-md.webp", "type-kuma-lab-400.webp", 400, 78),
    ("typography-systems/book-2/p02-md.webp", "type-one-x-intro-520.webp", 520, 78),
]

for src, name, width, quality in jobs:
    im = Image.open(root / src)
    height = round(im.height * width / im.width)
    im = im.resize((width, height), Image.LANCZOS)
    im.save(out / name, "WEBP", quality=quality, method=6)
    print(f"{name}: {width}x{height}, {(out / name).stat().st_size // 1024} KB")
