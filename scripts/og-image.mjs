// Captures the social preview image (public/og-image.png, 1200 x 630) from
// the real homepage hero at 1280 x 672 CSS px, scaled to 1200 x 630 so the two-line headline shows (wordmark, headline and the sculpture's still frame),
// with motion reduced so the composition is still. Set PW_CHANNEL=msedge to use an installed Edge.
//
// Run with the production build served locally, and Playwright installed
// without adding it to package.json:
//   npm run build && npm run preview          (in one terminal)
//   npm i --no-save playwright@1.48.2 && npx playwright install chromium
//   node scripts/og-image.mjs [base-url]       (default: the preview server)
//
// Social networks don't accept SVG previews, so this replaces og-image.svg.

import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const base = process.argv[2] ?? 'http://localhost:4173/Portfolio/'

let chromium
try {
  ;({ chromium } = await import('playwright'))
} catch {
  console.error('Playwright is not installed. Run: npm i --no-save playwright@1.48.2')
  process.exit(1)
}

const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL, args: ['--use-gl=angle', '--enable-unsafe-swiftshader'] } : {})
const page = await browser.newPage({ viewport: { width: 1280, height: 672 }, deviceScaleFactor: 0.9375 })
await page.emulateMedia({ reducedMotion: 'reduce' })
await page.goto(`${base}#/`, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(2500)
// The first viewport is the preview: wordmark, headline and the sculpture's still frame.
await page.screenshot({ path: resolve(root, 'public/og-image.png') })
await browser.close()
console.log('public/og-image.png written')
