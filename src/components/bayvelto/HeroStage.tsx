import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useReducedMotionPreference } from '@/hooks/useReducedMotionPreference'
import { computeOverview, demoBays, findConflict, demoBookingJob, DEMO_TODAY, timeLabel } from '@/lib/bayveltoDemo'
import '@/components/bayvelto/bayvelto.css'

const pad2 = (value: number) => String(value).padStart(2, '0')

/**
 * Depth presentation for the hero capture. The real V1.1 screenshot stays the
 * base plane; three small cards built from the prototype's own components
 * float in front and shift with the cursor. It is CSS 3D only (no WebGL, so
 * nothing can fail to initialise) and runs only with a fine pointer on a wide
 * screen and no reduced-motion setting. Everywhere else the children render
 * alone: the same capture, with its zoom button, in the same box.
 */
export default function HeroStage({ children }: { children: ReactNode }) {
  const wide = useMediaQuery('(min-width: 1024px)')
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)')
  const reduce = useReducedMotionPreference()
  const ref = useRef<HTMLDivElement>(null)
  const live = wide && finePointer && !reduce

  if (!live) return <>{children}</>

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    ref.current?.style.setProperty('--px', String(((event.clientX - box.left) / box.width - 0.5) * 2))
    ref.current?.style.setProperty('--py', String(((event.clientY - box.top) / box.height - 0.5) * 2))
  }
  const rest = () => {
    ref.current?.style.setProperty('--px', '0')
    ref.current?.style.setProperty('--py', '0')
  }

  const overview = computeOverview()
  // The same check the scheduling demo uses: WO-1052 into Bay 02 at 9:00 AM.
  const clash = findConflict(demoBookingJob, { date: DEMO_TODAY, start: 540, bay: 'B2', staff: 'Maya Chen' })
  const blocker = clash?.blockedBy

  return (
    <div ref={ref} className="bv bv-stage" data-theme="dark" onPointerMove={move} onPointerLeave={rest}>
      <div className="bv-stage-tilt">{children}</div>

      <div aria-hidden="true" className="bv-float bv-float-in" style={{ left: '2%', top: '47%', width: '26%', padding: '14px 16px', '--bv-z': '70px', '--bv-i': 0, '--bv-shift-x': 22, '--bv-shift-y': 14 } as CSSProperties}>
        <p className="bv-metric-label" style={{ margin: 0 }}>Active work orders</p>
        <p className="bv-metric-value" style={{ margin: '4px 0 2px', fontSize: 28 }}>{pad2(overview.activeOrders)}</p>
        <p className="bv-metric-context">{overview.readyForPickup} ready for pickup</p>
      </div>

      <div aria-hidden="true" className="bv-float bv-float-in" style={{ right: '-2%', top: '-4%', width: '36%', padding: '12px 14px', '--bv-z': '44px', '--bv-i': 1, '--bv-shift-x': -12, '--bv-shift-y': 8 } as CSSProperties}>
        <p className="bv-small" style={{ margin: 0, color: 'var(--bv-amber)', fontWeight: 600 }}>Booking conflict</p>
        <p className="bv-small" style={{ margin: '4px 0 0', color: 'var(--bv-text)' }}>
          {blocker ? `${blocker.id} reserves Bay 02, ${timeLabel(blocker.start ?? 0)} to ${timeLabel((blocker.start ?? 0) + blocker.duration)}` : 'Bay 02 is free'}
        </p>
      </div>

      <div aria-hidden="true" className="bv-float bv-float-in" style={{ right: '4%', bottom: '-1%', width: '34%', padding: '14px 16px', '--bv-z': '96px', '--bv-i': 2, '--bv-shift-x': -26, '--bv-shift-y': -12 } as CSSProperties}>
        <p className="bv-metric-label" style={{ margin: '0 0 10px' }}>Bay capacity</p>
        <div style={{ display: 'grid', gap: 9 }}>
          {overview.capacity.map(({ bay, percent }) => (
            <div key={bay.id}>
              <div className="bv-small" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, color: 'var(--bv-text)' }}>
                <span>{demoBays.find((b) => b.id === bay.id)?.name}</span>
                <span className="bv-accent">{percent}%</span>
              </div>
              <div className="bv-track">
                <div className="bv-fill" style={{ '--bv-fill': percent / 100 } as CSSProperties} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
