import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const scripts = ['ui.mjs', 'sct.mjs', 'qa.mjs'].filter((script) => existsSync(join(here, script)))
const results = scripts.map((script) => {
  const result = spawnSync(process.execPath, [join(here, script)], { stdio: 'inherit', env: process.env })
  return { script, status: result.status ?? 1, signal: result.signal ?? '' }
})
console.log('\nScript       Result')
for (const result of results) console.log(`${result.script.padEnd(12)} ${result.status === 0 ? 'PASS' : `FAIL (${result.signal || result.status})`}`)
if (results.some((result) => result.status !== 0)) process.exitCode = 1
