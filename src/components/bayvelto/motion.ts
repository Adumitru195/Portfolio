import { useEffect, useRef, useState, type RefObject } from 'react'
import { useReducedMotionPreference } from '@/hooks/useReducedMotionPreference'

/**
 * True once the element has scrolled into view. Motion is never required to
 * see content: with reduced motion, or without IntersectionObserver, this is
 * true from the first render so everything shows in its final state.
 */
export function useInViewOnce<T extends Element>(margin = '-10% 0px'): [RefObject<T>, boolean] {
  const reduce = useReducedMotionPreference()
  const canObserve = typeof window !== 'undefined' && 'IntersectionObserver' in window
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (reduce || !canObserve || !el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSeen(true)
          observer.disconnect()
        }
      },
      { rootMargin: margin },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [reduce, canObserve, margin])
  return [ref, reduce || !canObserve || seen]
}

/**
 * Counts from zero to `target` once `active`. The final value is returned
 * straight away under reduced motion, so the number is never wrong or hidden.
 */
export function useCountUp(target: number, active: boolean, duration = 900): number {
  const reduce = useReducedMotionPreference()
  const [value, setValue] = useState(reduce ? target : 0)
  useEffect(() => {
    if (reduce) {
      setValue(target)
      return
    }
    if (!active) {
      setValue(0)
      return
    }
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(Math.round(target * eased))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, active, duration, reduce])
  return reduce ? target : value
}
