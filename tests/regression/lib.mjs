import { createRequire } from 'node:module'
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const suppliedModules = process.env.PW_MODULES

function moduleRoots() {
  const roots = []
  for (let current = here; ; current = dirname(current)) {
    roots.push(current)
    if (dirname(current) === current) break
  }
  if (suppliedModules) roots.unshift(resolve(suppliedModules))
  return [...new Set(roots)]
}

function requireFromRoots(name) {
  for (const root of moduleRoots()) {
    const packagePath = join(root, 'node_modules', name)
    if (existsSync(packagePath)) return createRequire(join(root, 'package.json'))(name)
  }
  throw new Error(`Cannot resolve ${name}. Set PW_MODULES to a directory containing node_modules/${name}.`)
}

export const { chromium } = requireFromRoots('playwright')
export const pngjs = requireFromRoots('pngjs')
export const BASE = process.env.BASE_URL ?? 'http://localhost:4199/Portfolio/'

export function launch() {
  return chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge', args: ['--use-gl=angle', '--enable-unsafe-swiftshader'] })
}

export async function slowScroll(page) {
  await page.evaluate(async () => {
    const pause = (ms) => new Promise((done) => setTimeout(done, ms))
    const step = Math.max(1, Math.round(innerHeight * 0.6))
    for (let y = 0; y < document.body.scrollHeight; y += step) { scrollTo(0, y); await pause(350) }
  })
  await page.waitForFunction(() => [...document.images].filter((image) => image.getBoundingClientRect().width > 0).every((image) => image.complete), undefined, { timeout: 30_000 })
  await page.evaluate(() => scrollTo(0, 0))
  await page.waitForTimeout(1200)
}

const results = []
export function check(name, passed, detail = '') {
  const result = { name, passed: Boolean(passed), ...(detail ? { detail } : {}) }
  results.push(result)
  console.log(`${result.passed ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`)
  return result.passed
}
export function report(extra = {}) {
  const summary = { passed: results.filter((result) => result.passed).length, failed: results.filter((result) => !result.passed).length, checks: results, ...extra }
  console.log(JSON.stringify(summary))
  if (summary.failed) process.exitCode = 1
  return summary
}
