import { useEffect, useRef } from 'react'
import {
  Color,
  LinearSRGBColorSpace,
  DoubleSide,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Plane,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { PALETTE, SHEET, surfaceGlsl } from '@/lib/sculpture'

interface HeroSculptureSceneProps {
  /** The element the canvas fills; pointer and scroll are read relative to it. */
  hostRef: React.RefObject<HTMLElement>
  /** Stops all movement and draws one still frame. */
  reduced: boolean
  /** Whether the browser tab is visible. */
  pageVisible: boolean
  onReady: () => void
  onFail: () => void
}

const VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPStrength;
  varying vec3 vN;
  varying vec3 vView;
  varying vec2 vP;
  varying float vH;
  varying float vSlope;

  ${surfaceGlsl()}

  // The folded sheet plus the pointer's dent (in sheet coordinates).
  vec3 shape(vec2 p) {
    vec3 pos = fold(p, uTime);
    vec2 d = p - uPointer;
    float r2 = dot(d, d);
    pos.z += uPStrength * 0.2 * exp(-r2 / 0.3) * (0.75 + 0.25 * cos(sqrt(r2) * 8.0 - uTime * 0.9));
    return pos;
  }

  void main() {
    vec2 p = position.xy;
    vec3 pos = shape(p);
    float e = 0.01;
    vec3 dx = shape(p + vec2(e, 0.0)) - shape(p - vec2(e, 0.0));
    vec3 dy = shape(p + vec2(0.0, e)) - shape(p - vec2(0.0, e));
    vec3 n = normalize(cross(dx, dy));
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vN = normalize(normalMatrix * n);
    vView = -mv.xyz;
    vP = p;
    vH = pos.z;
    // How strongly the surface is folded here (0 flat, 1 steep): drives depth shading.
    vSlope = 1.0 - clamp(abs(n.z), 0.0, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`

const FRAGMENT = /* glsl */ `
  uniform vec3 uNavy;
  uniform vec3 uDeep;
  uniform vec3 uCobalt;
  uniform vec3 uSilver;
  uniform float uWeave;
  varying vec3 vN;
  varying vec3 vView;
  varying vec2 vP;
  varying float vH;
  varying float vSlope;

  // Plain weave: alternating over/under threads. Returns x = cover (0 = gap),
  // y = brightness of the thread on top. Fades to its average where threads
  // would be smaller than a few pixels, so distant folds don't shimmer.
  vec2 weave(vec2 p) {
    vec2 c = p * uWeave;
    vec2 f = fract(c) - 0.5;
    float over = mod(floor(c.x) + floor(c.y), 2.0);
    float fw = max(fwidth(c.x), fwidth(c.y));
    float h = 1.0 - smoothstep(0.34, 0.5, abs(f.y));
    float v = 1.0 - smoothstep(0.34, 0.5, abs(f.x));
    float hRound = 0.72 + 0.28 * cos(f.y * 3.14159 * 1.6);
    float vRound = 0.72 + 0.28 * cos(f.x * 3.14159 * 1.6);
    float top = over > 0.5 ? h : v;
    float under = over > 0.5 ? v : h;
    float cover = max(top, under * 0.55);
    float bright = top >= under * 0.55 ? (over > 0.5 ? hRound : vRound) : 0.55;
    float k = smoothstep(0.28, 0.6, fw);
    return mix(vec2(cover, bright), vec2(0.9, 0.78), k);
  }

  void main() {
    vec3 N = normalize(vN);
    vec3 V = normalize(vView);
    if (!gl_FrontFacing) N = -N;
    vec3 L = normalize(vec3(-0.45, 0.65, 0.6));
    float diff = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
    diff = pow(diff, 2.7);

    // Body: navy in shadow, deep cobalt through the middle, cobalt where lit.
    vec3 body = diff < 0.5 ? mix(uNavy, uDeep, diff * 2.0) : mix(uDeep, uCobalt, (diff - 0.5) * 2.0);

    // Reflection: a cobalt-navy studio with a broad silver softbox.
    vec3 R = reflect(-V, N);
    float sky = smoothstep(-0.45, 0.85, R.y * 0.75 + 0.2);
    vec3 env = mix(uNavy, mix(uCobalt, uSilver, 0.35), sky);
    float softbox = pow(max(dot(R, normalize(vec3(0.55, 0.55, 0.62))), 0.0), 9.0);
    env += softbox * uSilver * 0.75;

    float fres = 0.3 + 0.7 * pow(1.0 - max(dot(N, V), 0.0), 3.0);
    vec3 col = mix(body, env, 0.2 + 0.3 * fres);

    // Silver metal: a tight highlight on the crests and a rim light along the folds.
    float spec = pow(max(dot(R, L), 0.0), 34.0);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6);

    vec2 w = weave(vP);
    float gap = 1.0 - w.x;
    col *= 0.62 + 0.5 * w.y;
    col += (spec * 0.95 + rim * 0.3 * smoothstep(0.05, 0.6, diff)) * uSilver * (0.5 + 0.7 * w.y);
    col = mix(col, uNavy * 0.55, gap * 0.74);

    // Depth: steep flanks fall into deep navy, crests and open planes stay lit.
    col = mix(col, uNavy, 0.78 * smoothstep(0.3, 0.92, vSlope));
    col *= 0.58 + 0.52 * smoothstep(-0.7, 0.6, vH);

    gl_FragColor = vec4(col, 1.0);
  }
`

/**
 * The live hero sculpture: one draw call, a plane displaced in the vertex
 * shader and shaded as woven warm-silver metal. It is driven outside React:
 * no state changes per frame. It renders only while it is on screen, the tab
 * is visible and motion is allowed, and releases every GPU resource on
 * unmount.
 */
export default function HeroSculptureScene({ hostRef, reduced, pageVisible, onReady, onFail }: HeroSculptureSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  // Live values the render loop reads without re-creating the scene.
  const live = useRef({ reduced, pageVisible })
  live.current.reduced = reduced
  live.current.pageVisible = pageVisible
  const wake = useRef<() => void>(() => undefined)

  useEffect(() => {
    const mount = mountRef.current
    const host = hostRef.current
    if (!mount || !host) return
    // A fresh canvas per mount: a context that was force-lost can't be reused.
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    canvas.className = 'absolute inset-0 block h-full w-full pointer-events-none'
    mount.appendChild(canvas)

    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
    } catch {
      canvas.remove()
      onFail()
      return
    }

    const small = window.matchMedia('(max-width: 767px)').matches
    const segX = small ? 110 : 210
    const segY = small ? 78 : 150
    renderer.setClearColor(0x000000, 0)

    const scene = new Scene()
    const camera = new PerspectiveCamera(SHEET.camera.fov, 1, 0.1, 40)
    const geometry = new PlaneGeometry(SHEET.width, SHEET.height, segX, segY)
    // The shader writes straight to the screen, so the palette is kept as the
    // authored sRGB values (no linear conversion).
    const uniforms = {
      uTime: { value: SHEET.restTime },
      uPointer: { value: new Vector2(10, 10) },
      uPStrength: { value: 0 },
      uNavy: { value: new Color().setHex(parseInt(PALETTE.navy.slice(1), 16), LinearSRGBColorSpace) },
      uDeep: { value: new Color().setHex(parseInt(PALETTE.deep.slice(1), 16), LinearSRGBColorSpace) },
      uCobalt: { value: new Color().setHex(parseInt(PALETTE.cobalt.slice(1), 16), LinearSRGBColorSpace) },
      uSilver: { value: new Color().setHex(parseInt(PALETTE.silver.slice(1), 16), LinearSRGBColorSpace) },
      uWeave: { value: SHEET.weave },
    }
    const material = new ShaderMaterial({
      uniforms,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      side: DoubleSide,
    })
    const mesh = new Mesh(geometry, material)
    mesh.rotation.set(SHEET.rotation.x, SHEET.rotation.y, SHEET.rotation.z)
    mesh.position.set(SHEET.offset.x, SHEET.offset.y, 0)
    scene.add(mesh)

    // Pointer: a target in sheet coordinates, eased with a little inertia.
    const raycaster = new Raycaster()
    const ndc = new Vector2()
    const hit = new Vector3()
    const planeNormal = new Vector3()
    const plane = new Plane()
    const target = new Vector2(10, 10)
    const velocity = new Vector2()
    let targetStrength = 0
    let inside = false
    let scroll = 0
    let smoothScroll = 0
    let onScreen = true
    let raf = 0
    let last = performance.now()
    let time = SHEET.restTime
    let width = 0
    let height = 0

    const resize = () => {
      const rect = host.getBoundingClientRect()
      width = Math.max(1, Math.round(rect.width))
      height = Math.max(1, Math.round(rect.height))
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      // Keep the sheet's width in frame on narrow or tall containers.
      const fit = Math.max(1, 1.45 / camera.aspect)
      camera.position.set(0, 0, SHEET.camera.z * (0.9 + 0.1 * fit) * (small ? 1.12 : 1))
      camera.updateProjectionMatrix()
    }

    const draw = () => {
      // Scroll: a restrained change of viewpoint.
      smoothScroll += (scroll - smoothScroll) * 0.08
      mesh.rotation.set(
        SHEET.rotation.x + smoothScroll * 0.16,
        SHEET.rotation.y + smoothScroll * -0.22,
        SHEET.rotation.z + smoothScroll * 0.05,
      )
      camera.position.y = smoothScroll * -0.18
      camera.lookAt(0, 0, 0)
      renderer.render(scene, camera)
    }

    // Slow material: 30 fps is enough while the pointer is away.
    let lastDraw = 0
    const frame = (now: number) => {
      raf = 0
      if (uniforms.uPStrength.value < 0.02 && targetStrength === 0 && now - lastDraw < 30) {
        schedule()
        return
      }
      lastDraw = now
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      time += dt
      uniforms.uTime.value = time

      // Critically-damped follow: smooth, with a touch of inertia.
      const k = 28
      const damp = 7.5
      velocity.x += ((target.x - uniforms.uPointer.value.x) * k - velocity.x * damp) * dt
      velocity.y += ((target.y - uniforms.uPointer.value.y) * k - velocity.y * damp) * dt
      if (uniforms.uPointer.value.x > 9) uniforms.uPointer.value.copy(target)
      else uniforms.uPointer.value.addScaledVector(velocity, dt)
      uniforms.uPStrength.value += (targetStrength - uniforms.uPStrength.value) * Math.min(1, dt * 3.2)

      draw()
      schedule()
    }

    const canRun = () => onScreen && live.current.pageVisible && !live.current.reduced
    function schedule() {
      if (raf || !canRun()) return
      raf = requestAnimationFrame(frame)
    }
    const still = () => {
      uniforms.uTime.value = SHEET.restTime
      uniforms.uPStrength.value = 0
      draw()
    }
    wake.current = () => {
      if (live.current.reduced) {
        if (raf) cancelAnimationFrame(raf)
        raf = 0
        still()
      } else if (canRun()) {
        if (!raf) last = performance.now()
        schedule()
      }
      else if (raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }

    const updateScroll = () => {
      if (!onScreen && smoothScroll === scroll) return
      const rect = host.getBoundingClientRect()
      scroll = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)))
    }
    const onPointerMove = (e: PointerEvent) => {
      if (live.current.reduced || e.pointerType === 'touch' || !onScreen || !live.current.pageVisible) return
      const rect = host.getBoundingClientRect()
      const inRect = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom
      if (!inRect) {
        inside = false
        targetStrength = 0
        return
      }
      ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -(((e.clientY - rect.top) / rect.height) * 2 - 1))
      mesh.updateMatrixWorld()
      camera.updateMatrixWorld()
      raycaster.setFromCamera(ndc, camera)
      planeNormal.set(0, 0, 1).transformDirection(mesh.matrixWorld)
      plane.setFromNormalAndCoplanarPoint(planeNormal, mesh.position)
      if (raycaster.ray.intersectPlane(plane, hit)) {
        mesh.worldToLocal(hit)
        target.set(hit.x, hit.y)
        inside = true
        targetStrength = 1
      }
    }
    const onLeave = () => {
      if (inside) targetStrength = 0
      inside = false
    }

    const io = 'IntersectionObserver' in window
      ? new IntersectionObserver(
          ([entry]) => {
            onScreen = entry.isIntersecting
            wake.current()
          },
          { threshold: 0 },
        )
      : null
    io?.observe(host)
    const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { resize(); wake.current(); if (!raf) draw() }) : null
    ro?.observe(host)
    resize()
    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)

    const onContextLost = (e: Event) => {
      e.preventDefault()
      onFail()
    }
    canvas.addEventListener('webglcontextlost', onContextLost)

    draw()
    onReady()
    wake.current()

    return () => {
      if (raf) cancelAnimationFrame(raf)
      wake.current = () => undefined
      io?.disconnect()
      ro?.disconnect()
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      scene.remove(mesh)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    }
    // The scene is built once; live values flow through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Motion preference or tab visibility changed: start, stop or settle.
  useEffect(() => {
    wake.current()
  }, [reduced, pageVisible])

  return <div ref={mountRef} aria-hidden="true" className="absolute inset-0 pointer-events-none" />
}
