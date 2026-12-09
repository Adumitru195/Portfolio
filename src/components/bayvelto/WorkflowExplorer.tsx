import { useEffect, useState } from 'react'
import ZoomFigure from '@/components/presentation/ZoomFigure'
import Tabs from '@/components/bayvelto/Tabs'
import type { BayWorkflowStage } from '@/types/bayvelto'

const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bay-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bay-paper'

/**
 * The service journey as a selectable workflow. Every stage's purpose, rule and
 * screen is in the page as soon as it is selected; there is no animation to wait
 * for, and the tab strip is keyboard- and touch-operable.
 */
export default function WorkflowExplorer({ stages }: { stages: BayWorkflowStage[] }) {
  const [active, setActive] = useState(0)
  const stage = stages[active]
  // Fetch the next stage's capture ahead of time so stepping forward doesn't wait on the network.
  useEffect(() => {
    new Image().src = stages[(active + 1) % stages.length].figure.image.src
  }, [active, stages])
  const items = stages.map((item, i) => ({
    id: String(i),
    name: item.name,
    label: (
      <>
        <span aria-hidden="true" className="font-bay-display text-sm font-semibold text-bay-blue-light">{String(i + 1).padStart(2, '0')}</span>
        <span className="text-sm font-medium leading-snug">{item.name}</span>
      </>
    ),
  }))

  return (
    <div>
      <Tabs
        prefix="wf"
        label="Service journey stages"
        items={items}
        value={String(active)}
        onChange={(id) => setActive(Number(id))}
        className="m-0 grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7"
        tabClassName={(selected) =>
          `flex min-h-12 items-center gap-3 rounded-lg px-3 py-3 text-left text-bay-paper transition-[background-color,box-shadow] duration-200 xl:flex-col xl:items-start xl:gap-2 ${focus} ${
            selected ? 'bg-bay-blue shadow-[0_14px_30px_-18px_rgba(37,99,255,0.9)] [&>span:first-child]:text-white' : 'bg-bay-navy hover:bg-bay-navy-raised'
          }`
        }
      />
      <div
        id="wf-panel"
        role="tabpanel"
        aria-labelledby={`wf-tab-${active}`}
        tabIndex={0}
        className={`mt-6 grid grid-cols-1 gap-8 rounded-2xl border border-bay-line bg-bay-surface p-5 md:p-8 lg:grid-cols-12 lg:gap-10 ${focus}`}
      >
        <div className="lg:col-span-5">
          <p className="m-0 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-bay-blue-text">
            Stage {active + 1} of {stages.length}
          </p>
          <h4 className="mb-0 mt-3 font-bay-display text-2xl font-semibold tracking-[-0.02em] md:text-3xl">{stage.name}</h4>
          <p className="mb-0 mt-4 text-lg leading-relaxed text-bay-slate">{stage.purpose}</p>
          <p className="mb-0 mt-5 border-l-2 border-bay-blue pl-4 leading-relaxed">
            <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-bay-blue-text">Rule</span>
            {stage.rule}
          </p>
          <p className="mb-0 mt-5 text-sm leading-relaxed text-bay-muted">
            <span className="font-semibold text-bay-navy">What to look at: </span>
            {stage.look}
          </p>
        </div>
        <div className={`min-w-0 lg:col-span-7 ${stage.figure.portrait ? 'mx-auto w-[70%] max-w-[300px] lg:w-full' : ''}`}>
          <ZoomFigure key={active} image={stage.figure.image} captionLabel={stage.figure.label} portrait={stage.figure.portrait} chrome={stage.figure.chrome} />
        </div>
      </div>
    </div>
  )
}
