"""Build the Bayvelto case-study assets from the canonical project folder.

Source (read only): UX Projects/Bayvelto
  04 - UI Screenshots/V1.1 captures 2026-12-08/*.png  2x captures of the V1.1 prototype
  06 - Case Study/05 - Brand Identity and Design System.png
  05 - Video Walkthrough/Bayvelto_Walkthrough_v1.1(.mp4|_Poster.png)
  03 - Application/Bayvelto_Demo_v1.1.html
and the approved Contra cover and thumbnail in
  Contra/02 - Portfolio Projects/05 - Bayvelto/FINAL - Ready to Publish

Captures are only resized (never cropped or retouched) and saved as WebP. The
video is copied byte for byte. The standalone demo is copied with one layout
patch (patch_demo): its "Browser storage unavailable" notice becomes an in-flow
banner above the app instead of a fixed overlay. The notice only shows when
storage is blocked, as in the portfolio's sandboxed iframe, where the overlay
covered the demo's top bar. Its text, role and logic are unchanged.

Run with --demo-only to refresh just the demo copy.

Output: public/projects/bayvelto/
"""
from pathlib import Path
import shutil
import sys

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PROJECT = ROOT.parent / 'Bayvelto'
CONTRA = ROOT.parent.parent / 'Contra' / '02 - Portfolio Projects' / '05 - Bayvelto' / 'FINAL - Ready to Publish'
CAPTURES = PROJECT / '04 - UI Screenshots' / 'V1.1 captures 2026-12-08'
OUT = ROOT / 'public' / 'projects' / 'bayvelto'

# Capture name -> maximum output width. Desktop 1440x900 and tablet 768x1024
# captures are 2x; phone 390x844 captures are 2x as well.
CAPTURE_SET = {
    'd-01-overview-dark': 2000,
    'd-02-overview-light': 2000,
    'd-03-calendar-day': 2000,
    'd-05-booking-conflict': 2000,
    'd-06-conflict-resolved': 2000,
    'd-07-work-orders': 2000,
    'd-08-vehicle-check-in': 2000,
    'd-11-vehicle-record': 2000,
    'd-12-customer-profile': 2000,
    'd-14-invoice': 2000,
    't-01-overview-tablet': 1100,
    'm-02-menu': 640,
    'm-03-technician-jobs': 640,
    'm-04-service-progress': 640,
    'm-06-technician-jobs-light': 640,
}
SMALL_WIDTH = 800


def to_webp(src: Path, target: Path, max_width: int, quality: int = 84) -> tuple[int, int]:
    with Image.open(src) as im:
        im = im.convert('RGB')
        if im.width > max_width:
            im = im.resize((max_width, round(im.height * max_width / im.width)), Image.LANCZOS)
        im.save(target, 'WEBP', quality=quality, method=6)
        return im.size


NOTICE_ELEMENT = '<div id="storage-notice" role="status" hidden></div>'
NOTICE_OVERLAY_CSS = (
    '#storage-notice:not([hidden]){position:fixed;z-index:110;left:50%;top:8px;transform:translateX(-50%);'
    'max-width:calc(100vw - 24px);padding:10px 16px;background:var(--surface);color:var(--amber);'
    'border:1px solid var(--warning-border);border-radius:8px;box-shadow:var(--shadow);font-size:12px}'
)
NOTICE_BANNER_CSS = (
    '#storage-notice:not([hidden]){display:block;margin:0;padding:10px 16px;background:var(--surface);'
    'color:var(--amber);border-bottom:1px solid var(--warning-border);font-size:12px;line-height:1.4;text-align:center}'
)


def patch_demo() -> None:
    src = (PROJECT / '03 - Application' / 'Bayvelto_Demo_v1.1.html').read_text(encoding='utf-8')
    app = '<div id="app"></div>'
    for needle in (app + NOTICE_ELEMENT, NOTICE_OVERLAY_CSS):
        if src.count(needle) != 1:
            raise SystemExit(f'Demo patch target not found exactly once: {needle[:50]}')
    src = src.replace(app + NOTICE_ELEMENT, NOTICE_ELEMENT + app).replace(NOTICE_OVERLAY_CSS, NOTICE_BANNER_CSS)
    (OUT / 'demo').mkdir(parents=True, exist_ok=True)
    (OUT / 'demo' / 'index.html').write_text(src, encoding='utf-8', newline='')
    print('demo/index.html copied with the storage-notice banner patch')


def main() -> None:
    if '--demo-only' in sys.argv:
        patch_demo()
        return
    if not CAPTURES.exists():
        raise SystemExit(f'Captures not found: {CAPTURES}')
    (OUT / 'case-study').mkdir(parents=True, exist_ok=True)
    (OUT / 'demo').mkdir(parents=True, exist_ok=True)
    for name, width in CAPTURE_SET.items():
        src = CAPTURES / f'{name}.png'
        size = to_webp(src, OUT / 'case-study' / f'{name}.webp', width)
        print(f'case-study/{name}.webp  {size[0]}x{size[1]}')
        if name.startswith('d-'):
            small = to_webp(src, OUT / 'case-study' / f'{name}-800.webp', SMALL_WIDTH)
            print(f'case-study/{name}-800.webp  {small[0]}x{small[1]}')
    print('brand-system.webp', to_webp(PROJECT / '06 - Case Study' / '05 - Brand Identity and Design System.png', OUT / 'case-study' / 'brand-system.webp', 1920, 88))
    print('card-bayvelto.webp', to_webp(CONTRA / '00-project-cover.png', OUT / 'card-bayvelto.webp', 1280, 86))
    print('cover-bayvelto.webp', to_webp(CONTRA / '12-project-thumbnail.png', OUT / 'cover-bayvelto.webp', 1600, 86))
    print('walkthrough-poster.webp', to_webp(PROJECT / '05 - Video Walkthrough' / 'Bayvelto_Walkthrough_v1.1_Poster.png', OUT / 'walkthrough-poster.webp', 1920, 84))
    shutil.copyfile(PROJECT / '05 - Video Walkthrough' / 'Bayvelto_Walkthrough_v1.1.mp4', OUT / 'walkthrough.mp4')
    print('walkthrough.mp4 copied unchanged')
    patch_demo()


if __name__ == '__main__':
    main()
