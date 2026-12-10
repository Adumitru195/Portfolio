import { BASE, launch, pngjs } from './lib.mjs'
const { PNG } = pngjs
const base = BASE
const browser = await launch()
const out = {}
// 1. overflow + errors at widths
out.widths = {}
for (const w of [1920,1440,1280,1024,768,390,320]) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 } })
  const errs=[]; page.on('console',m=>m.type()==='error'&&errs.push(m.text())); page.on('pageerror',e=>errs.push(e.message))
  await page.goto(base,{waitUntil:'networkidle'}); await page.waitForTimeout(1500)
  out.widths[w] = await page.evaluate(()=>({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, canvases: document.querySelectorAll('canvas').length }))
  out.widths[w].errs = errs
  await page.close()
}
// 2. pointer response: pixel diff in hero canvas area
// The sculpture animates continuously (wall-clock driven), so frames drift apart with elapsed time
// even with no pointer: the raw *_vs_rest values are mostly idle drift (see hero-baseline.md). The
// pointer effect is therefore measured against a CONTROL page that runs the identical schedule with
// the mouse kept outside the canvas host (x < 691 at 1440 wide), and the checks use the paired delta.
const diff=(x,y)=>{let d=0;for(let i=0;i<x.data.length;i+=4)d+=Math.abs(x.data[i]-y.data[i]);return d/(x.data.length/4)}
const clip={x:800,y:200,width:500,height:500}
out.checks = []
const check=(name,value,pass,rule)=>{out.checks.push({name,value:+value.toFixed(3),rule,result:pass?'PASS':'FAIL'})}
// Thresholds from tests/regression/hero-baseline.md (12 paired runs, Edge+SwiftShader, 1440x900):
//   hover delta (pointer - control)  mean 0.241 std 0.057 min 0.135 max 0.312  -> require >= 0.10
//   leave delta (pointer - control)  mean -0.014 std 0.049 min -0.100 max 0.068 (2.5 s settle) -> require |delta| <= 0.20 (about mean+4 std)
//   reduced motion, any pointer: exactly 0.000 in 10/10 runs -> require <= 0.01
const HOVER_MIN = 0.10, LEAVE_MAX = 0.20, REDUCED_MAX = 0.01
async function pointerRun(hit){
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(base,{waitUntil:'networkidle'}); await page.waitForTimeout(2500)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.mouse.move(100,800)
  await page.waitForTimeout(600)
  const a = PNG.sync.read(await page.screenshot({clip}))
  await page.mouse.move(...(hit?[1000,450]:[400,450]),{steps:15}); await page.waitForTimeout(1200)
  const b = PNG.sync.read(await page.screenshot({clip}))
  await page.mouse.move(100,800,{steps:10}); await page.waitForTimeout(2500)
  const c = PNG.sync.read(await page.screenshot({clip}))
  return { page, moved: diff(a,b), leave: diff(a,c) }
}
// Three interleaved control/pointer pairs; the mean paired delta is checked (averages out per-run timing jitter).
const PAIRS = 3
const deltas = { hover: [], leave: [] }, last = {}
for (let k = 0; k < PAIRS; k++) {
  const ctl = await pointerRun(false); await ctl.page.close()
  const run = await pointerRun(true)
  deltas.hover.push(run.moved - ctl.moved); deltas.leave.push(run.leave - ctl.leave)
  Object.assign(last, { moved: run.moved, leave: run.leave, cm: ctl.moved, cl: ctl.leave })
  if (k < PAIRS - 1) await run.page.close(); else last.page = run.page
}
const mean = a => a.reduce((x, y) => x + y) / a.length
const hoverDelta = mean(deltas.hover), leaveDelta = mean(deltas.leave)
{
  const page = last.page
  out.pointer = { moved_vs_rest: last.moved.toFixed(2), after_leave_vs_rest: last.leave.toFixed(2),
    control_moved_vs_rest: last.cm.toFixed(2), control_after_leave_vs_rest: last.cl.toFixed(2),
    hover_deltas: deltas.hover.map(v=>+v.toFixed(3)), leave_deltas: deltas.leave.map(v=>+v.toFixed(3)),
    hover_delta_mean: +hoverDelta.toFixed(3), leave_delta_mean: +leaveDelta.toFixed(3) }
  check('pointer responds (mean hover_delta)', hoverDelta, hoverDelta >= HOVER_MIN, '>= '+HOVER_MIN)
  check('returns to rest after leave (|mean leave_delta|)', Math.abs(leaveDelta), Math.abs(leaveDelta) <= LEAVE_MAX, '<= '+LEAVE_MAX)
  // frame timing
  out.frames = await page.evaluate(()=>new Promise(res=>{const t=[];let l=performance.now();let n=0;function f(now){t.push(now-l);l=now;if(++n<180)requestAnimationFrame(f);else{t.shift();t.sort((a,b)=>a-b);res({avg:(t.reduce((a,b)=>a+b)/t.length).toFixed(1),p95:t[Math.floor(t.length*.95)].toFixed(1),max:t[t.length-1].toFixed(1)})}}requestAnimationFrame(f)}))
  // click-through: CTA click works
  const bb = await page.locator('a:has-text("Explore my work")').boundingBox()
  out.ctaHit = await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('a')?.textContent ?? null,[bb.x+bb.width/2,bb.y+bb.height/2])
  // offscreen pause: scroll away, measure rAF-driven pixel changes impossible; instead count draw via renderer? check canvas exists & scroll
  await page.evaluate(()=>window.scrollTo(0,3000)); await page.waitForTimeout(800)
  // navigate to about (SPA) and back, count canvases / webgl contexts
  await page.evaluate(()=>window.scrollTo(0,0))
  await page.click('nav a[href$="#/about"]'); await page.waitForTimeout(1200)
  out.aboutCanvases = await page.evaluate(()=>document.querySelectorAll('canvas').length)
  out.title = await page.title()
  await page.close()
}
// 3. reduced motion: hero static
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  await page.goto(base,{waitUntil:'networkidle'}); await page.waitForTimeout(2500)
  const a = PNG.sync.read(await page.screenshot({clip}))
  await page.mouse.move(1000,450,{steps:10}); await page.waitForTimeout(3000)
  const b = PNG.sync.read(await page.screenshot({clip}))
  let d=0;for(let i=0;i<a.data.length;i+=4)d+=Math.abs(a.data[i]-b.data[i]); out.reducedDiff=(d/(a.data.length/4)).toFixed(3); check('reduced motion: hero still after pointer', +out.reducedDiff, +out.reducedDiff <= REDUCED_MAX, '<= '+REDUCED_MAX)
  await page.close()
}
// 4. no-webgl fallback
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  await ctx.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){if(/webgl/.test(t))return null;return g.call(this,t,...a)}})
  const page = await ctx.newPage(); const errs=[]; page.on('pageerror',e=>errs.push(e.message)); page.on('console',m=>m.type()==='error'&&errs.push(m.text()))
  await page.goto(base,{waitUntil:'networkidle'}); await page.waitForTimeout(2000)
  out.noWebglErrs=errs
  await ctx.close()
}
console.log(JSON.stringify(out,null,1))
await browser.close()
const failed = out.checks.filter(c=>c.result==='FAIL')
console.log(failed.length ? 'QA FAIL: '+failed.map(c=>c.name).join('; ') : 'QA PASS: '+out.checks.length+' hero checks')
if (failed.length) process.exitCode = 1
