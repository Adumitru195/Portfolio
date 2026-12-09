import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Renders its children only once the placeholder is near the viewport, so
 * heavier components (and their code chunks) aren't fetched until needed. The
 * placeholder reserves `heightClass` (min-height utilities matched to the real
 * component's height at each width), so nothing shifts when the content arrives.
 * Without IntersectionObserver the children render straight away.
 */
export default function DeferredMount({ children, heightClass, label }: { children: ReactNode; heightClass: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const canObserve = typeof window !== 'undefined' && 'IntersectionObserver' in window
  const [near, setNear] = useState(!canObserve)
  useEffect(() => {
    const el = ref.current
    if (near || !el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true)
          observer.disconnect()
        }
      },
      { rootMargin: '600px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [near])
  if (near) return <>{children}</>
  return (
    <div ref={ref} role="status" className={`flex items-center justify-center rounded-2xl border border-bay-line text-sm text-bay-muted ${heightClass}`}>
      {label}
    </div>
  )
}
