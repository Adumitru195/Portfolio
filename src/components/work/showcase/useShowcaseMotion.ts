import { useEffect, useRef } from 'react'

/**
 * Pointer motion for one showcase stage, driven outside React: no state
 * changes while the pointer moves.
 *
 * The stage tilts a few degrees toward the pointer and every `[data-depth]`
 * layer shifts by its depth (background small, devices larger). The values
 * follow the pointer with easing, then ease back to the resting composition
 * when it leaves, and the inline styles are removed once at rest. Only mouse
 * pointers drive it, and only when `enabled` (fine pointer, motion allowed).
 */
export function useShowcaseMotion(enabled: boolean) {
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    if (!enabled || !stage) return
    const tilt = stage.querySelector<HTMLElement>('[data-tilt]')
    if (!tilt) return
    const layers = Array.from(stage.querySelectorAll<HTMLElement>('[data-depth]')).map((el) => ({
      el,
      depth: Number(el.dataset.depth ?? 0),
    }))

    let rect = stage.getBoundingClientRect()
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0
    let raf = 0

    const apply = () => {
      tilt.style.transform = `perspective(1300px) rotateX(${(-cy * 2).toFixed(3)}deg) rotateY(${(cx * 2.6).toFixed(3)}deg) scale(1.015)`
      for (const { el, depth } of layers) {
        el.style.transform = `translate3d(${(cx * depth * -9).toFixed(2)}px, ${(cy * depth * -6).toFixed(2)}px, 0)`
      }
    }
    const reset = () => {
      tilt.style.transform = ''
      for (const { el } of layers) el.style.transform = ''
    }
    const tick = () => {
      raf = 0
      cx += (tx - cx) * 0.1
      cy += (ty - cy) * 0.1
      apply()
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) raf = requestAnimationFrame(tick)
      else if (tx === 0 && ty === 0) {
        cx = cy = 0
        reset()
      }
    }
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') rect = stage.getBoundingClientRect()
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2))
      ty = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2))
      wake()
    }
    const onLeave = () => {
      tx = 0
      ty = 0
      wake()
    }

    stage.addEventListener('pointerenter', onEnter)
    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerleave', onLeave)
    return () => {
      stage.removeEventListener('pointerenter', onEnter)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerleave', onLeave)
      if (raf) cancelAnimationFrame(raf)
      reset()
    }
  }, [enabled])

  return stageRef
}
