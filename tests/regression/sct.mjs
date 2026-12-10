import { BASE, check, launch, report, slowScroll } from './lib.mjs'
const widths = [1920, 1440, 1280, 1024, 768, 390, 320]
const ids = ['backwater-journal', 'bayvelto', 'afterglow-cinema', 'wovenward', 'porchlight', 'aic-museum-experience', 'typography-systems']
const home = `${BASE}#/`; let browser; const errors = []
function observe(page, label) { page.on('pageerror', (error) => errors.push(`${label}: ${error.message}`)); page.on('console', (message) => { if (message.type() === 'error') errors.push(`${label}: ${message.text()}`) }) }
async function cardMotion(page, index) {
  const stage = page.locator('.sc-stage').nth(index); await stage.scrollIntoViewIfNeeded(); await page.waitForTimeout(700); const box = await stage.boundingBox(); if (!box) throw new Error(`No visible stage for card ${index}`)
  await page.mouse.move(box.x + box.width * .8, box.y + box.height * .3, { steps: 8 }); await page.waitForTimeout(700)
  const moved = await stage.evaluate((element) => { const tilt = element.querySelector('[data-tilt]'); const device = element.querySelector('.sc-device'); return { tilt: tilt instanceof HTMLElement ? tilt.style.transform : null, translate: device instanceof HTMLElement ? getComputedStyle(device).translate : null } })
  await page.mouse.move(2, 2, { steps: 4 }); await page.waitForTimeout(1500)
  return { moved, rest: await stage.locator('[data-tilt]').evaluate((element) => element instanceof HTMLElement ? element.style.transform : null) }
}
try {
  browser = await launch()
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } }); observe(page, `home ${width}`); await page.goto(home, { waitUntil: 'networkidle' }); await slowScroll(page)
    const metrics = await page.evaluate(() => { const stages = [...document.querySelectorAll('.sc-stage')].map((stage) => { const box = stage.getBoundingClientRect(); return Number((box.width / box.height).toFixed(2)) }); const images = [...document.images].filter((image) => image.getClientRects().length > 0); /* rendered images only: a lazy image inside a display:none ancestor (e.g. the About photo on phones) never loads, by design */ const secondary = [...document.querySelectorAll('ul[aria-label="More project studies"] > li')]; const rows = new Set(secondary.map((item) => Math.round(item.getBoundingClientRect().top + scrollY))).size; return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, stages, broken: images.filter((image) => !image.complete || image.naturalWidth === 0).length, cards: document.querySelectorAll('.sc-card').length, rows } })
    const ratio = width >= 640 ? 1.78 : 1.33; const columns = width >= 1024 ? 3 : width >= 640 ? 2 : 1
    check(`Width ${width}: no horizontal overflow`, metrics.sw <= metrics.cw, JSON.stringify(metrics)); check(`Width ${width}: all seven stages have ${ratio} aspect ratio`, metrics.cards === 7 && metrics.stages.every((value) => Math.abs(value - ratio) <= .02), JSON.stringify(metrics.stages)); check(`Width ${width}: zero broken or undecoded visible images`, metrics.broken === 0, `broken=${metrics.broken}`); check(`Width ${width}: secondary row has ${columns} column(s)`, metrics.rows === Math.ceil(3 / columns), `rows=${metrics.rows}`); await page.close()
  }
  const interaction = await browser.newPage({ viewport: { width: 1440, height: 900 } }); observe(interaction, 'interaction'); await interaction.goto(home, { waitUntil: 'networkidle' })
  for (let index = 0; index < ids.length; index += 1) {
    const result = await cardMotion(interaction, index); const degrees = [...(result.moved.tilt ?? '').matchAll(/rotate[XY]\((-?[\d.]+)deg\)/g)].map((match) => Math.abs(Number(match[1])))
    check(`Pointer tilt and device lift: ${ids[index]}`, Boolean(result.moved.tilt) && degrees.length === 2 && degrees.every((degree) => degree <= 3) && result.moved.translate !== 'none', JSON.stringify(result.moved)); check(`Pointer return to rest: ${ids[index]}`, result.rest === '' || result.rest === 'none', `rest=${JSON.stringify(result.rest)}`)
    const card = interaction.locator('.sc-card').nth(index); await card.focus(); const outline = await card.evaluate((element) => getComputedStyle(element).outlineWidth); check(`Keyboard focus outline: ${ids[index]}`, Number.parseFloat(outline) > 0, `outline=${outline}`); await card.click(); await interaction.waitForTimeout(500); check(`Card click route: ${ids[index]}`, (await interaction.evaluate(() => location.hash)) === `#/project/${ids[index]}`); await interaction.goto(home, { waitUntil: 'networkidle' })
  }
  await interaction.close()
  const reduced = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); observe(reduced, 'reduced motion'); await reduced.goto(home, { waitUntil: 'networkidle' })
  for (let index = 0; index < ids.length; index += 1) { const result = await cardMotion(reduced, index); check(`System reduced motion disables tilt and lift: ${ids[index]}`, !result.moved.tilt && (result.moved.translate === 'none' || result.moved.translate === '0px'), JSON.stringify(result.moved)) }
  await reduced.close()
  const footerToggle = await browser.newPage({ viewport: { width: 1440, height: 900 } }); observe(footerToggle, 'footer toggle'); await footerToggle.goto(home, { waitUntil: 'networkidle' }); await footerToggle.getByRole('button', { name: 'Reduce motion', exact: true }).scrollIntoViewIfNeeded(); await footerToggle.getByRole('button', { name: 'Reduce motion', exact: true }).click(); const toggleResult = await cardMotion(footerToggle, 0); check('Footer reduce-motion toggle disables tilt and lift', !toggleResult.moved.tilt && (toggleResult.moved.translate === 'none' || toggleResult.moved.translate === '0px') && await footerToggle.evaluate(() => document.documentElement.hasAttribute('data-reduce-motion')), JSON.stringify(toggleResult.moved)); await footerToggle.close()
  for (const id of ids) { const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }); observe(page, `route ${id}`); await page.goto(`${BASE}#/project/${id}`, { waitUntil: 'networkidle' }); await page.waitForTimeout(500); check(`Case-study route has an h1: ${id}`, await page.locator('h1').count() > 0); await page.close() }
  check('No homepage or case-study console/page errors', errors.length === 0, JSON.stringify(errors))
} catch (error) { check('Showcase script completed without unexpected error', false, error instanceof Error ? error.message : String(error))
} finally { await browser?.close(); report({ errors }) }
