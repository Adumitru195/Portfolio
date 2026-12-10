import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { SHEET, projectPoint, stillColor } from '@/lib/sculpture'
import { supportsWebGL } from '@/lib/webgl'
import WebGLBoundary from '@/components/WebGLBoundary'
import WebGLFailSignal from '@/components/WebGLFailSignal'
import { usePageVisible } from '@/hooks/usePageVisible'
import { useReducedMotionPreference } from '@/hooks/useReducedMotionPreference'

// Three.js is fetched only when the live sculpture will run.
const HeroSculptureScene = lazy(() => import('@/components/hero/HeroSculptureScene'))

/**
 * The still sculpture: the same surface, pose and light as the live scene,
 * drawn once as fine woven lines on a 2D canvas. It is what shows before
 * Three.js arrives, without WebGL, and on a failed context. Redrawn only when
 * the box is resized.
 */
function paintStill(canvas: HTMLCanvasElement) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (!w || !h) return
  canvas.width = Math.round(w * ratio)
  canvas.height = Math.round(h * ratio)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(ratio, ratio)
  ctx.clearRect(0, 0, w, h)

  const aspect = w / h
  // Same framing rule as the live camera.
  const fit = Math.max(1, 1.45 / aspect)
  const zoom = 1 / (0.9 + 0.1 * fit)
  const halfW = SHEET.width / 2
  const halfH = SHEET.height / 2
  const toPx = (px: number, py: number) => ({ x: (px * zoom * 0.5 + 0.5) * w, y: (0.5 - py * zoom * 0.5) * h })

  const rows = 100
  const cols = 140
  const pt = (c: number, r: number) =>
    projectPoint(-halfW + (SHEET.width * c) / cols, -halfH + (SHEET.height * r) / rows, SHEET.restTime, aspect)
  const grid = Array.from({ length: rows + 1 }, (_, r) => Array.from({ length: cols + 1 }, (_, c) => pt(c, r)))

  // Shaded quads, far to near, so folds occlude what is behind them.
  const quads: { r: number; c: number; depth: number }[] = []
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) quads.push({ r, c, depth: grid[r][c].depth })
  quads.sort((a, b) => b.depth - a.depth)
  for (const { r, c } of quads) {
    const q = [grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]]
    const light = (q[0].light + q[1].light + q[2].light + q[3].light) / 4
    const fill = stillColor(0.08 + light * 1.0)
    ctx.fillStyle = fill
    ctx.strokeStyle = fill
    ctx.lineWidth = 0.6
    ctx.beginPath()
    q.forEach((p, k) => {
      const o = toPx(p.x, p.y)
      if (k === 0) ctx.moveTo(o.x, o.y)
      else ctx.lineTo(o.x, o.y)
    })
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }

  // Fine threads over the surface, in both directions.
  ctx.lineWidth = 0.55
  ctx.strokeStyle = 'rgba(9,18,48,0.42)'
  for (let r = 0; r <= rows; r += 1) {
    ctx.beginPath()
    grid[r].forEach((p, c) => {
      const o = toPx(p.x, p.y)
      if (c === 0) ctx.moveTo(o.x, o.y)
      else ctx.lineTo(o.x, o.y)
    })
    ctx.stroke()
  }
  for (let c = 0; c <= cols; c += 1) {
    ctx.beginPath()
    for (let r = 0; r <= rows; r++) {
      const o = toPx(grid[r][c].x, grid[r][c].y)
      if (r === 0) ctx.moveTo(o.x, o.y)
      else ctx.lineTo(o.x, o.y)
    }
    ctx.stroke()
  }
}

function StillSculpture() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    paintStill(canvas)
    if (!('ResizeObserver' in window)) return
    const ro = new ResizeObserver(() => paintStill(canvas))
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [])
  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 block h-full w-full" />
}

/**
 * The homepage hero's sculpture: a continuous sheet of woven metallic fabric
 * rendered in real time with Three.js. The still version always renders
 * first and fills the same box, so nothing shifts when the live scene
 * arrives. The element is decorative (`aria-hidden`) and never takes
 * pointer events.
 */
export default function HeroSculpture({ className = '' }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)
  const [failed, setFailed] = useState(false)
  const [ready, setReady] = useState(false)
  const reduced = useReducedMotionPreference()
  const pageVisible = usePageVisible()

  useEffect(() => {
    if (supportsWebGL()) setLive(true)
  }, [])

  const onReady = useCallback(() => setReady(true), [])
  const onFail = useCallback(() => {
    setFailed(true)
    setReady(false)
  }, [])

  return (
    <div ref={hostRef} aria-hidden="true" className={`pointer-events-none relative overflow-hidden ${className}`}>
      <div className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${ready ? 'opacity-0' : 'opacity-100'}`}>
        <StillSculpture />
      </div>
      {live && !failed && (
        <div className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${ready ? 'opacity-100' : 'opacity-0'}`}>
          <WebGLBoundary fallback={<WebGLFailSignal onFail={onFail} />}>
            <Suspense fallback={null}>
              <HeroSculptureScene
                hostRef={hostRef}
                reduced={reduced}
                pageVisible={pageVisible}
                onReady={onReady}
                onFail={onFail}
              />
            </Suspense>
          </WebGLBoundary>
        </div>
      )}
    </div>
  )
}
