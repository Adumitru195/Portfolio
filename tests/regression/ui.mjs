import { BASE, check, launch, report } from './lib.mjs'

const projects = [
  ['backwater-journal', 'Backwater Journal'], ['bayvelto', 'Bayvelto'], ['afterglow-cinema', 'Afterglow Cinema'], ['wovenward', 'Wovenward'],
  ['porchlight', 'Porchlight'], ['aic-museum-experience', 'AIC Museum Experience'], ['typography-systems', 'Typography Systems'],
]
const home = `${BASE}#/`
let browser
const scrollSettled = async (target) => { let last = -1, stable = 0; for (let i = 0; i < 60 && stable < 4; i += 1) { await target.waitForTimeout(100); const y = await target.evaluate(() => Math.round(scrollY)); stable = y === last ? stable + 1 : 0; last = y } }
try {
  browser = await launch()
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(home, { waitUntil: 'networkidle' }); await page.waitForTimeout(1000)
  const heroFit = await page.locator('main h1').evaluate((element) => { const box = element.getBoundingClientRect(); return { right: box.right, width: innerWidth, scrollWidth: document.documentElement.scrollWidth } })
  check('Desktop hero headline fits its viewport', heroFit.right <= heroFit.width + 1 && heroFit.scrollWidth <= heroFit.width, JSON.stringify(heroFit))
  const headline = await page.locator('#work-heading').boundingBox()
  check('Work section and headline render', Boolean(await page.locator('#work').count() && headline && headline.width > 0 && headline.height > 0))
  const heroInfo = await page.evaluate(() => {
    const text = (el) => el?.textContent?.trim()
    const links = [...document.querySelectorAll('section a')].filter((a) => ['Explore my work', 'Start a project'].includes(text(a)) && a.getAttribute('href')?.startsWith('#/?section='))
    const walker = document.createTreeWalker(document.querySelector('#hero-heading'), NodeFilter.SHOW_TEXT); const tops = new Set(); let node
    while ((node = walker.nextNode())) { const range = document.createRange(); range.selectNodeContents(node); for (const rect of range.getClientRects()) tops.add(Math.round(rect.top)) }
    const attribution = [...document.querySelectorAll('section p')].find((p) => text(p)?.startsWith('Anatomy of Design is'))
    const words = (() => { const out = []; const w = document.createTreeWalker(attribution, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const re = /\S+/g; let m; while ((m = re.exec(n.nodeValue))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); out.push({ word: m[0], top: Math.round(r.getBoundingClientRect().top) }) } } return out })()
    const andrew = words.find((w) => w.word === 'Andrew'), dumitru = words.find((w) => w.word.startsWith('Dumitru'))
    return { eyebrow: text(document.querySelector('section p.uppercase')), description: text(document.querySelector('section p.text-base')), links: links.map((a) => ({ label: text(a), href: a.getAttribute('href') })), headlineLines: tops.size, attribution: text(attribution), nameTogether: andrew?.top === dumitru?.top }
  })
  check('Hero eyebrow, description and attribution copy', heroInfo.eyebrow === 'UX/UI Designer — Independent Design Practice' && heroInfo.description === 'I help businesses and brands create intuitive websites, applications, and digital experiences that balance user needs with business goals.' && heroInfo.attribution?.replace(/\u00a0/g, ' ') === 'Anatomy of Design is the independent design practice of Andrew Dumitru.', JSON.stringify(heroInfo))
  check('Hero CTAs: labels and section targets', heroInfo.links.length === 2 && heroInfo.links[0].label === 'Explore my work' && heroInfo.links[0].href === '#/?section=work' && heroInfo.links[1].label === 'Start a project' && heroInfo.links[1].href === '#/?section=contact', JSON.stringify(heroInfo.links))
  check('Hero headline is two lines at 1440 and the full name stays on one line', heroInfo.headlineLines === 2 && heroInfo.nameTogether, `lines=${heroInfo.headlineLines} nameTogether=${heroInfo.nameTogether}`)
  for (const [label, id] of [['Explore my work', 'work'], ['Start a project', 'contact']]) {
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300)
    await page.locator('section a', { hasText: new RegExp(`^${label}`) }).first().click(); await scrollSettled(page)
    check(`Hero CTA "${label}" scrolls to ${id}`, Math.abs(await page.locator(`#${id}`).evaluate((element) => element.getBoundingClientRect().top)) < 100 && (await page.evaluate(() => location.hash)) === '#/')
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300)
    const [tab] = await Promise.all([page.context().waitForEvent('page'), page.locator('section a', { hasText: new RegExp(`^${label}`) }).first().click({ modifiers: ['Control'] })])
    await tab.waitForLoadState('networkidle'); await tab.waitForTimeout(1500); await scrollSettled(tab)
    check(`Hero CTA "${label}" opens ${id} in a new tab`, tab.url().endsWith(`#/?section=${id}`) && Math.abs(await tab.locator(`#${id}`).evaluate((element) => element.getBoundingClientRect().top)) < 100, tab.url())
    await tab.close()
  }
  await page.evaluate(() => scrollTo(0, 0))
  const gridCounts = await page.evaluate(() => ({ featured: document.querySelectorAll('ul[aria-label="Selected projects"] > li').length, more: document.querySelectorAll('ul[aria-label="More project studies"] > li').length }))
  check('Selected Work has four featured cards and three more studies', gridCounts.featured === 4 && gridCounts.more === 3, JSON.stringify(gridCounts))
  const cardMetadata = await page.locator('.sc-card').evaluateAll((links) => links.map((link) => ({
    href: link.getAttribute('href'), name: (link.getAttribute('aria-labelledby') ? document.getElementById(link.getAttribute('aria-labelledby'))?.textContent : link.textContent)?.trim(), description: Boolean(link.getAttribute('aria-describedby') && document.getElementById(link.getAttribute('aria-describedby'))?.textContent?.includes('Preview:')),
  })))
  check('All seven cards expose title-only accessible names and preview descriptions', cardMetadata.length === projects.length && cardMetadata.every((card, index) => card.href === `#/project/${projects[index][0]}` && card.name === projects[index][1] && card.description), JSON.stringify(cardMetadata))
  await page.locator('#work').scrollIntoViewIfNeeded(); await page.locator('body').click({ position: { x: 2, y: 2 } })
  const tabStops = []
  for (let attempt = 0; attempt < 40 && tabStops.length < projects.length; attempt += 1) {
    await page.keyboard.press('Tab')
    const focused = await page.evaluate(() => { const element = document.activeElement; if (!(element instanceof HTMLAnchorElement) || !element.classList.contains('sc-card')) return null; return { href: element.getAttribute('href'), outline: getComputedStyle(element).outlineWidth } })
    if (focused) tabStops.push(focused)
  }
  check('Cards are keyboard reachable in DOM order with visible focus rings', tabStops.length === projects.length && tabStops.every((stop, index) => stop.href === `#/project/${projects[index][0]}` && Number.parseFloat(stop.outline) > 0), JSON.stringify(tabStops))
  for (const [id] of projects) {
    await page.goto(home, { waitUntil: 'networkidle' }); await page.locator(`.sc-card[href="#/project/${id}"]`).click(); await page.waitForTimeout(700)
    const route = await page.evaluate(() => location.hash); const title = await page.title(); const h1 = await page.locator('h1').count()
    check(`Card route: ${id}`, route === `#/project/${id}` && Boolean(title) && h1 > 0, `${route}; title=${JSON.stringify(title)}; h1=${h1}`)
    await page.goBack({ waitUntil: 'networkidle' }); const backToWork = await page.locator('#work').waitFor({ state: 'attached', timeout: 5000 }).then(() => true, () => false); check(`Back returns to homepage Work: ${id}`, backToWork && (await page.evaluate(() => location.hash)) === '#/')
  }
  for (const label of ['Work', 'Services', 'Contact']) {
    await page.goto(home, { waitUntil: 'networkidle' }); await page.getByLabel('Main').getByRole('link', { name: label, exact: true }).click(); await scrollSettled(page)
    const top = await page.locator(`#${label.toLowerCase()}`).evaluate((element) => element.getBoundingClientRect().top)
    check(`Desktop nav ${label} reaches its section`, Math.abs(top) < 100, `top=${Math.round(top)}`)
  }
  await page.goto(home, { waitUntil: 'networkidle' }); await page.getByLabel('Main').getByRole('link', { name: 'About', exact: true }).click(); await page.waitForTimeout(500)
  check('Desktop nav About reaches About page', (await page.evaluate(() => location.hash)) === '#/about' && await page.locator('h1').count() > 0)
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } }); await mobile.goto(home, { waitUntil: 'networkidle' }); const mobileHeroFit = await mobile.locator('main h1').evaluate((element) => { const box = element.getBoundingClientRect(); return { right: box.right, width: innerWidth, scrollWidth: document.documentElement.scrollWidth } }); check('Mobile hero headline fits its viewport', mobileHeroFit.right <= mobileHeroFit.width + 1 && mobileHeroFit.scrollWidth <= mobileHeroFit.width, JSON.stringify(mobileHeroFit)); await mobile.getByRole('button', { name: 'Open menu' }).click()
  check('Mobile menu exposes all navigation links', await mobile.locator('#mobile-menu a').evaluateAll((links) => links.map((link) => link.textContent?.trim()).join('|')) === 'Work|Services|About|Contact')
  await mobile.locator('#mobile-menu').getByRole('link', { name: 'Services', exact: true }).click(); await scrollSettled(mobile)
  check('Mobile nav Services reaches its section', Math.abs(await mobile.locator('#services').evaluate((element) => element.getBoundingClientRect().top)) < 100)
  await mobile.close(); await page.close()
} catch (error) { check('UI script completed without unexpected error', false, error instanceof Error ? error.message : String(error))
} finally { await browser?.close(); report() }
