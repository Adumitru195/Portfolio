# Regression tests

Browser regression checks for the homepage, Selected Work grid, case-study routes and hero sculpture. They are plain Node ES module scripts driven by Playwright. Nothing here is part of the production build or the deployed site, and no project dependency is added.

## Setup
1. Install `playwright@1.48.2` and `pngjs` in a folder outside this repository (for example `npm i playwright@1.48.2 pngjs` in a scratch directory). The browser is Microsoft Edge (`channel: 'msedge'`); set `PW_CHANNEL` to use another installed channel.
2. Point `PW_MODULES` at the folder that contains that `node_modules`, for example `PW_MODULES=/path/to/scratch` (bash) or `$env:PW_MODULES='C:\path\to\scratch'` (PowerShell). Without it, `lib.mjs` looks beside this folder and then in its parent folders.
3. Build and serve the production output: `npm run build`, then `npm run preview -- --port 4199`. The scripts expect `http://localhost:4199/Portfolio/` (override with `BASE_URL`). They do not start or stop servers.

## Run
```
node tests/regression/run-all.mjs
```
It runs `ui.mjs`, `sct.mjs` and `qa.mjs`, prints a PASS/FAIL table and exits nonzero if any script fails. Each script can also be run on its own.

## Scripts
| Script | Checks |
|---|---|
| `ui.mjs` | Hero headline fit; Selected Work grid (4 featured + 3 more); each card's accessible name and preview description; keyboard order and focus rings; each card opens its case study and Back returns; desktop nav and mobile menu. |
| `sct.mjs` | All seven cards at seven widths (1920 to 320): no overflow, rendered images decode, stage aspect ratios, secondary-row columns; pointer tilt and return to rest, hover lift, keyboard focus, click-through, reduced motion; no console errors across the homepage and all seven case studies. |
| `qa.mjs` | Hero: overflow and console errors at seven widths, frame times, no-WebGL fallback, CTA hit-test, and pointer response measured against a matched control (see `hero-baseline.md`). |
| `lib.mjs` | Shared helpers: module resolution, browser launch, base URL, slow scroll, PASS/FAIL reporting. |

## Notes
- The hero sculpture animates continuously, so raw frame differences are dominated by idle drift. `qa.mjs` compares against a control run; `hero-baseline.md` explains the thresholds and when to re-derive them.
- For full-page screenshots, scroll in 0.6-viewport steps with 350 ms waits, wait until visible images are `complete`, return to the top (the header is fixed) and wait 1.2 s before capturing (`slowScroll()` in `lib.mjs`). Faster scrolling leaves blank bands because scroll reveals and lazy images have not painted.
