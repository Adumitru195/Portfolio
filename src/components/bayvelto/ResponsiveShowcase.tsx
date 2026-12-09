import { useState } from 'react'
import { Desktop, DeviceTabletCamera, DeviceMobile } from '@phosphor-icons/react'
import ZoomFigure from '@/components/presentation/ZoomFigure'
import { useReducedMotionPreference } from '@/hooks/useReducedMotionPreference'
import Tabs from '@/components/bayvelto/Tabs'
import type { BayFigure } from '@/types/bayvelto'

const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bay-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bay-band'

type DeviceId = 'desktop' | 'tablet' | 'mobile'

/**
 * Switch between the real desktop, tablet and phone captures. Each keeps its
 * own proportions (width and height attributes come from the captured files),
 * so nothing is cropped or stretched, and the images are the same ones used
 * elsewhere in the case study.
 */
export default function ResponsiveShowcase({ desktop, tablet, phones }: { desktop: BayFigure; tablet: BayFigure; phones: BayFigure[] }) {
  const [device, setDevice] = useState<DeviceId>('desktop')
  const reduce = useReducedMotionPreference()
  const swap = reduce ? '' : 'bv-swap '
  const items = [
    { id: 'desktop', name: 'Desktop', label: (<><Desktop size={18} aria-hidden="true" /> Desktop <span className="text-bay-muted">1440 px</span></>) },
    { id: 'tablet', name: 'Tablet', label: (<><DeviceTabletCamera size={18} aria-hidden="true" /> Tablet <span className="text-bay-muted">768 px</span></>) },
    { id: 'mobile', name: 'Mobile', label: (<><DeviceMobile size={18} aria-hidden="true" /> Mobile <span className="text-bay-muted">390 px</span></>) },
  ]

  return (
    <div>
      <Tabs
        prefix="rs"
        label="Screen size"
        items={items}
        value={device}
        onChange={(id) => setDevice(id as DeviceId)}
        className="inline-flex max-w-full flex-wrap gap-1 rounded-xl border border-bay-line bg-bay-surface p-1"
        tabClassName={(selected) =>
          `inline-flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-200 ${focus} ${
            selected ? 'bg-bay-navy text-bay-paper [&_span]:text-bay-on-navy' : 'text-bay-navy hover:bg-bay-band'
          }`
        }
      />
      <div id="rs-panel" role="tabpanel" aria-labelledby={`rs-tab-${device}`} className="mt-6">
        {device === 'desktop' && (
          <div key="desktop" className={swap}>
            <ZoomFigure image={desktop.image} captionLabel={desktop.label} chrome={desktop.chrome} />
          </div>
        )}
        {device === 'tablet' && (
          <div key="tablet" className={`${swap}mx-auto w-full max-w-[420px]`}>
            <ZoomFigure image={tablet.image} captionLabel={tablet.label} portrait />
          </div>
        )}
        {device === 'mobile' && (
          <ul key="mobile" className={`${swap}m-0 mx-auto flex max-w-[640px] list-none justify-center gap-4 p-0 sm:gap-6`}>
            {phones.map((phone) => (
              <li key={phone.image.src} className="w-[48%] max-w-[260px]">
                <ZoomFigure image={phone.image} captionLabel={phone.label} portrait />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
