/**
 * The hero sculpture: one continuous sheet of woven metallic fabric.
 *
 * The sheet is folded by a few directional waves that displace every point
 * sideways as well as up (a Gerstner-style fold). Where the sideways push is
 * strong the crest leans over its own trough, so folds overlap instead of
 * reading as terrain. A slow domain warp and an envelope that grows toward
 * the right keep the composition asymmetric.
 *
 * `WAVES` and the other constants below are the single source: the vertex
 * shader (HeroSculptureScene.tsx) is generated from them, and the still
 * fallback (HeroSculpture.tsx) evaluates `surfacePoint` with the same table.
 */

export interface Wave {
  /** Unit direction of travel across the sheet. */
  dx: number
  dy: number
  /** Spatial frequency. */
  k: number
  /** Amplitude. */
  a: number
  /** Sideways push as a fraction of amplitude; k * a * q near 1 starts to overlap. */
  q: number
  /** Phase speed, radians per second (the sign sets the direction of flow). */
  speed: number
  phase: number
}

const unit = (x: number, y: number) => {
  const l = Math.hypot(x, y)
  return { dx: x / l, dy: y / l }
}

export const WAVES: Wave[] = [
  { ...unit(0.8, 0.6), k: 1.9, a: 0.4, q: 1.45, speed: 0.17, phase: 0 },
  { ...unit(0.5, -0.86), k: 2.8, a: 0.2, q: 1.3, speed: -0.12, phase: 1.7 },
  { ...unit(-0.22, 0.97), k: 1.25, a: 0.46, q: 1.15, speed: 0.09, phase: 3.1 },
  { ...unit(0.95, 0.3), k: 3.6, a: 0.06, q: 1.0, speed: 0.21, phase: 0.6 },
]

/** Material palette, shared by the live shader and the still fallback. */
export const PALETTE = {
  navy: '#091230',
  deep: '#19399D',
  cobalt: '#234CC7',
  silver: '#D4DAE6',
}

const hexRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const mixRgb = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t))

/** The still fallback's colour for a lit amount (0 shadow .. 1 lit): navy, deep cobalt, cobalt, then silver on the crests. */
export function stillColor(light: number): string {
  const [navy, deep, cobalt, silver] = [PALETTE.navy, PALETTE.deep, PALETTE.cobalt, PALETTE.silver].map(hexRgb)
  const t = Math.min(1, Math.max(0, light))
  const c = t < 0.45 ? mixRgb(navy, deep, t / 0.45) : t < 0.8 ? mixRgb(deep, cobalt, (t - 0.45) / 0.35) : mixRgb(cobalt, silver, (t - 0.8) / 0.2)
  return `rgb(${c[0]},${c[1]},${c[2]})`
}

export const SHEET = {
  width: 6.6,
  height: 4.6,
  /** Euler XYZ rotation of the sheet, radians. */
  rotation: { x: -0.78, y: 0.12, z: -0.62 },
  /** Offset of the sheet from the view centre, so it runs off the right edge. */
  offset: { x: 0.55, y: -0.05 },
  camera: { fov: 30, z: 8.6 },
  /** Thread density (threads per unit of sheet), shared with the shader. */
  weave: 36,
  /** The time (seconds) at which the static fallback is drawn. */
  restTime: 8,
  warp: { ax: 0.24, ay: 0.2, fx: 1.3, fy: 1.1, sx: 0.07, sy: 0.06 },
  /** Envelope: folds grow toward +x/+y so the left stays calm under the copy. */
  envelope: { lo: 0.5, hi: 1.25, from: -1.6, to: 2.2, wx: 0.82, wy: 0.45 },
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** The folded position of the sheet point (x, y) at time t. */
export function surfacePoint(x: number, y: number, t: number): [number, number, number] {
  const w = SHEET.warp
  const qx = x + w.ax * Math.sin(y * w.fx + t * w.sx)
  const qy = y + w.ay * Math.cos(x * w.fy - t * w.sy)
  const e = SHEET.envelope
  const env = e.lo + (e.hi - e.lo) * smoothstep(e.from, e.to, x * e.wx + y * e.wy)
  let px = x
  let py = y
  let pz = 0
  for (const wave of WAVES) {
    const ph = (wave.dx * qx + wave.dy * qy) * wave.k + t * wave.speed + wave.phase
    const amp = wave.a * env
    pz += amp * Math.sin(ph)
    const push = wave.q * amp * Math.cos(ph)
    px += wave.dx * push
    py += wave.dy * push
  }
  return [px, py, pz]
}

export interface Projected {
  x: number
  y: number
  depth: number
  /** Surface slope facing the light, 0 (shadowed) to 1 (lit). */
  light: number
}

const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

/** Rotation by the sheet's XYZ Euler pose. */
function rotate(v: number[]): number[] {
  const { x: rx, y: ry, z: rz } = SHEET.rotation
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)]
  // three.js XYZ order: R = Rx * Ry * Rz, applied to the vector as Rz first.
  const a = [v[0] * cz - v[1] * sz, v[0] * sz + v[1] * cz, v[2]]
  const b = [a[0] * cy + a[2] * sy, a[1], -a[0] * sy + a[2] * cy]
  return [b[0], b[1] * cx - b[2] * sx, b[1] * sx + b[2] * cx]
}

/** Projects a sheet point to normalised device space (-1..1) with the sculpture's pose. */
export function projectPoint(x: number, y: number, t: number, aspect: number): Projected {
  const e = 0.012
  const p = surfacePoint(x, y, t)
  const px = surfacePoint(x + e, y, t)
  const mx = surfacePoint(x - e, y, t)
  const py = surfacePoint(x, y + e, t)
  const my = surfacePoint(x, y - e, t)
  const n = cross(
    [px[0] - mx[0], px[1] - mx[1], px[2] - mx[2]],
    [py[0] - my[0], py[1] - my[1], py[2] - my[2]],
  )
  const nl = Math.hypot(n[0], n[1], n[2]) || 1
  const nr = rotate([n[0] / nl, n[1] / nl, n[2] / nl])
  const r = rotate(p)
  r[0] += SHEET.offset.x
  r[1] += SHEET.offset.y

  const dist = SHEET.camera.z - r[2]
  const f = 1 / Math.tan((SHEET.camera.fov * Math.PI) / 360)
  // Either face is lit: the sheet is double sided.
  const light = Math.abs(nr[0] * -0.45 + nr[1] * 0.65 + nr[2] * 0.6)
  return { x: (r[0] * f) / dist / aspect, y: (r[1] * f) / dist, depth: dist, light: Math.min(1, light) }
}

/** GLSL for the folded position, generated from the tables above. */
export function surfaceGlsl(): string {
  const f = (n: number) => n.toFixed(5)
  const w = SHEET.warp
  const e = SHEET.envelope
  const waves = WAVES.map(
    (wave) => `    ph = (${f(wave.dx)} * q.x + ${f(wave.dy)} * q.y) * ${f(wave.k)} + t * ${f(wave.speed)} + ${f(wave.phase)};
    amp = ${f(wave.a)} * env;
    pos.z += amp * sin(ph);
    push = ${f(wave.q)} * amp * cos(ph);
    pos.xy += vec2(${f(wave.dx)}, ${f(wave.dy)}) * push;`,
  ).join('\n')
  return `
  vec3 fold(vec2 p, float t) {
    vec2 q = p + vec2(${f(w.ax)} * sin(p.y * ${f(w.fx)} + t * ${f(w.sx)}), ${f(w.ay)} * cos(p.x * ${f(w.fy)} - t * ${f(w.sy)}));
    float env = ${f(e.lo)} + ${f(e.hi - e.lo)} * smoothstep(${f(e.from)}, ${f(e.to)}, p.x * ${f(e.wx)} + p.y * ${f(e.wy)});
    vec3 pos = vec3(p, 0.0);
    float ph; float amp; float push;
${waves}
    return pos;
  }`
}
