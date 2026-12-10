import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowArcLeft, ArrowDown, ArrowLeft, ArrowRight, ArrowSquareOut, Play, ShieldCheck } from '@phosphor-icons/react'
import '@fontsource-variable/sora'
import '@fontsource-variable/inter'
import { bayvelto } from '@/data/bayvelto'
import PresentationActions from '@/components/presentation/PresentationActions'
import ZoomFigure from '@/components/presentation/ZoomFigure'
import DemoVideo from '@/components/presentation/DemoVideo'
import { workLink, workState } from '@/components/presentation/PresentationOpening'
import { fadeUp } from '@/lib/motion'
import { PresentationThemeContext, bayveltoTheme, type SectionTone } from '@/lib/presentationTheme'
import { useReveal } from '@/hooks/useReveal'
import HeroStage from '@/components/bayvelto/HeroStage'
import WorkflowExplorer from '@/components/bayvelto/WorkflowExplorer'
import ResponsiveShowcase from '@/components/bayvelto/ResponsiveShowcase'
import DeferredMount from '@/components/bayvelto/DeferredMount'
import type { BayFigure, BayNote, BaySectionHead } from '@/types/bayvelto'

const LiveDashboard = lazy(() => import('@/components/bayvelto/LiveDashboard'))
const SchedulingDemo = lazy(() => import('@/components/bayvelto/SchedulingDemo'))

// Placeholder heights for the lazy interactive sections, measured from the real components.
const dashboardHeight = 'min-h-[1720px] sm:min-h-[1680px] min-[1101px]:min-h-[1168px]'
const schedulingHeight = 'min-h-[1050px] sm:min-h-[770px] min-[901px]:min-h-[623px]'

const container = 'mx-auto max-w-[1320px] px-4 sm:px-6 md:px-10'
const display = 'font-bay-display font-semibold leading-[1.04] tracking-[-0.03em]'
const eyebrow = 'text-[0.72rem] font-semibold uppercase tracking-[0.16em]'
const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bay-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bay-paper'
const focusDark = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bay-blue-light focus-visible:ring-offset-2 focus-visible:ring-offset-bay-navy'
const button =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] px-5 py-3 font-semibold transition-[color,background-color,transform] duration-200'

// Scroll reveal that follows both reduced-motion settings and never leaves content hidden.
function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reveal = useReveal({ once: true, margin: '-8%' })
  return (
    <motion.div variants={fadeUp} {...reveal} className={className}>
      {children}
    </motion.div>
  )
}

function Figure({ figure, className = '' }: { figure: BayFigure; className?: string }) {
  return <ZoomFigure image={figure.image} captionLabel={figure.label} portrait={figure.portrait} chrome={figure.chrome} className={className} />
}

function Notes({ notes, level = 3 }: { notes: BayNote[]; level?: 3 | 4 }) {
  const Heading = level === 3 ? 'h3' : 'h4'
  return (
    <ol className="m-0 list-none p-0">
      {notes.map((note, i) => (
        <li key={note.title} className="grid grid-cols-[2.25rem_1fr] gap-x-3 border-t border-bay-line py-5 first:border-t-0 first:pt-0">
          <span aria-hidden="true" className="font-bay-display text-sm font-semibold text-bay-blue-text">{String(i + 1).padStart(2, '0')}</span>
          <div>
            <Heading className="m-0 font-bay-display text-lg font-semibold leading-snug tracking-[-0.01em]">{note.title}</Heading>
            <p className="mb-0 mt-1.5 leading-relaxed text-bay-slate">{note.body}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

function SectionHead({ head, dark = false }: { head: BaySectionHead; dark?: boolean }) {
  return (
    <Reveal className="mb-10 grid grid-cols-[auto_1fr] items-start gap-x-5 md:mb-14 md:gap-x-10">
      <span aria-hidden="true" className={`font-bay-display text-5xl font-semibold leading-none tracking-[-0.04em] md:text-7xl ${dark ? 'text-bay-blue-light' : 'text-bay-blue'}`}>
        {head.index}
      </span>
      <div className={`max-w-[48rem] border-t-2 pt-4 ${dark ? 'border-bay-blue-light' : 'border-bay-navy'}`}>
        <p className={`m-0 ${eyebrow} ${dark ? 'text-bay-blue-light' : 'text-bay-blue-text'}`}>
          <span className="sr-only">Section {head.index}: </span>
          {head.label}
        </p>
        <h2 id={`${head.id}-title`} className={`${display} mb-0 mt-3 text-4xl md:text-6xl`}>{head.title}</h2>
        <p className={`mb-0 mt-4 text-xl leading-snug md:text-2xl ${dark ? 'text-bay-on-navy' : 'text-bay-slate'}`}>{head.standfirst}</p>
      </div>
    </Reveal>
  )
}

function Section({ head, tone, children }: { head: BaySectionHead; tone: SectionTone; children: ReactNode }) {
  return (
    <section id={head.id} aria-labelledby={`${head.id}-title`} className={`${bayveltoTheme.tones[tone]} scroll-mt-20 py-14 md:py-24`}>
      <div className={container}>
        <SectionHead head={head} dark={tone === 'accent'} />
        {children}
      </div>
    </section>
  )
}

// Phones: a swipeable strip below 768 px so each stays readable, a row above.
// While the strip actually scrolls it is a focusable region with a visible hint.
function PhoneRow({ phones, label }: { phones: BayFigure[]; label: string }) {
  const ref = useRef<HTMLUListElement>(null)
  const [scrolls, setScrolls] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => setScrolls(el.scrollWidth > el.clientWidth + 2)
    check()
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(check)
      observer.observe(el)
      return () => observer.disconnect()
    }
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])
  return (
    <div>
      <ul
        ref={ref}
        tabIndex={scrolls ? 0 : undefined}
        aria-label={scrolls ? `${label}, scrolls sideways` : label}
        className={`relative -mx-4 flex min-w-0 snap-x snap-mandatory list-none gap-4 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:p-0 ${focus}`}
      >
        {phones.map((figure) => (
          <li key={figure.image.src} className="w-[70%] max-w-[300px] shrink-0 snap-start md:w-auto">
            <Figure figure={figure} />
          </li>
        ))}
      </ul>
      {scrolls && (
        <p aria-hidden="true" className="mb-0 mt-2 flex items-center gap-2 text-sm text-bay-muted">
          Swipe or scroll sideways to see all {phones.length} screens
          <ArrowRight size={14} className="text-bay-blue-text" />
        </p>
      )}
    </div>
  )
}

const contents = [
  { id: bayvelto.introduction.id, index: '01', title: 'Introduction and walkthrough' },
  { id: bayvelto.challenge.id, index: '02', title: 'The challenge' },
  { id: bayvelto.research.id, index: '03', title: 'Research and scope' },
  { id: bayvelto.architecture.id, index: '04', title: 'UX architecture' },
  { id: bayvelto.brand.id, index: '05', title: 'Brand identity and design system' },
  { id: bayvelto.dashboard.id, index: 'Live', title: 'Live dashboard' },
  { id: bayvelto.experience.id, index: '06', title: 'Scheduling with guardrails' },
  { id: bayvelto.records.id, index: '07', title: 'Connected records' },
  { id: bayvelto.responsive.id, index: '08', title: 'Designed for every screen' },
  { id: bayvelto.verification.id, index: '09', title: 'Iteration and verification' },
  { id: bayvelto.demo.id, index: 'Demo', title: 'Try the interactive prototype' },
  { id: bayvelto.reflection.id, index: '10', title: 'Reflection and next steps' },
]

function Opening() {
  const { opening } = bayvelto
  return (
    <section aria-labelledby="presentation-title" className={bayveltoTheme.tones.base}>
      <nav aria-label="Case study" className={`${container} pt-6`}>
        <Link to={workLink} state={workState} className={`inline-flex min-h-11 items-center gap-2 rounded text-sm font-medium text-bay-blue-text hover:underline ${focus}`}>
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Work
        </Link>
      </nav>
      <div className={`${container} pb-14 pt-8 md:pb-20 md:pt-12`}>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-5">
            <p className={`m-0 ${eyebrow} text-bay-blue-text`}>{opening.eyebrow}</p>
            <h1 id="presentation-title" className={`mb-0 mt-5 ${bayveltoTheme.title}`}>{opening.title}</h1>
            <p className={`mb-0 mt-5 ${bayveltoTheme.subtitle}`}>{opening.subtitle}</p>
            <p className="mb-0 mt-6 max-w-[48ch] text-lg leading-relaxed text-bay-slate">{opening.lede}</p>
          </Reveal>
          <Reveal className="min-w-0 lg:col-span-7 lg:pt-10">
            <HeroStage>
              <Figure figure={opening.hero} />
            </HeroStage>
          </Reveal>
        </div>
        <Reveal className="mt-12 md:mt-16">
          <dl className="m-0 grid grid-cols-1 border-t-2 border-bay-navy sm:grid-cols-2 lg:grid-cols-3">
            {opening.meta.map((item) => (
              <div key={item.label} className="border-b border-bay-line py-4 sm:pr-6">
                <dt className={`${eyebrow} text-bay-muted`}>{item.label}</dt>
                <dd className="m-0 mt-1.5 font-medium leading-snug">{item.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <Reveal className="mt-14 grid grid-cols-1 gap-8 md:mt-20 lg:grid-cols-12 lg:gap-12">
          <h2 className={`m-0 ${eyebrow} text-bay-blue-text lg:col-span-3`}>{opening.contentsLabel}</h2>
          <ol className="m-0 grid list-none grid-cols-1 gap-x-10 p-0 sm:grid-cols-2 lg:col-span-9">
            {contents.map((entry) => (
              <li key={entry.id} className="border-b border-bay-line">
                <a
                  href={`#${entry.id}`}
                  onClick={(event) => {
                    // Hash routing: scroll in place rather than changing the route.
                    event.preventDefault()
                    document.getElementById(entry.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                  className={`group flex min-h-12 items-baseline gap-4 py-3 ${focus}`}
                >
                  <span aria-hidden="true" className="w-10 font-bay-display text-sm font-semibold text-bay-blue-text">{entry.index}</span>
                  <span className="flex-1 font-bay-display text-lg font-medium leading-snug group-hover:underline">{entry.title}</span>
                  <ArrowRight size={14} aria-hidden="true" className="text-bay-blue-text" />
                </a>
              </li>
            ))}
          </ol>
          <p className="m-0 flex gap-3 text-sm leading-relaxed text-bay-muted lg:col-span-9 lg:col-start-4">
            <ShieldCheck size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-bay-blue-text" />
            {opening.note}
          </p>
        </Reveal>
      </div>
    </section>
  )
}

function Introduction() {
  const { introduction } = bayvelto
  return (
    <Section head={introduction} tone="alt">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-4">
          {introduction.body.map((paragraph) => (
            <p key={paragraph} className="mb-4 mt-0 text-lg leading-relaxed text-bay-slate">{paragraph}</p>
          ))}
        </Reveal>
        <Reveal className="min-w-0 lg:col-span-8">
          <DemoVideo video={introduction.video} descriptionSummary={introduction.descriptionSummary} />
        </Reveal>
      </div>
    </Section>
  )
}

function Challenge() {
  const { challenge } = bayvelto
  return (
    <Section head={challenge} tone="base">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-5">
          <ul className="m-0 list-none space-y-4 p-0">
            {challenge.users.map((user) => (
              <li key={user.name} className="rounded-xl border border-bay-line bg-bay-surface p-5 shadow-[0_18px_40px_-34px_rgba(11,27,59,0.45)]">
                <h3 className="m-0 font-bay-display text-xl font-semibold tracking-[-0.01em]">{user.name}</h3>
                <p className="mb-0 mt-2 leading-relaxed text-bay-slate">{user.needs}</p>
              </li>
            ))}
          </ul>
          <p className="mb-0 mt-6 text-lg leading-relaxed">{challenge.question}</p>
          <p className="mb-0 mt-4 border-l-2 border-bay-blue pl-4 text-bay-slate">{challenge.caveat}</p>
        </Reveal>
        <Reveal className="min-w-0 lg:col-span-7">
          <div className="grid grid-cols-1 items-end gap-6 sm:grid-cols-[1fr_minmax(0,11rem)]">
            <Figure figure={challenge.figure} />
            <div className="mx-auto w-[60%] max-w-[220px] sm:w-full">
              <Figure figure={challenge.phone} />
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}

function Research() {
  const { research } = bayvelto
  return (
    <Section head={research} tone="alt">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-5">
          <h3 className={`m-0 ${eyebrow} text-bay-blue-text`}>Method</h3>
          {research.method.map((paragraph) => (
            <p key={paragraph} className="mb-0 mt-3 leading-relaxed text-bay-slate">{paragraph}</p>
          ))}
          <h3 className={`mb-0 mt-8 ${eyebrow} text-bay-blue-text`}>Feature pages reviewed</h3>
          <ul className="m-0 mt-3 list-none p-0">
            {research.sources.map((source) => (
              <li key={source.href} className="border-t border-bay-line first:border-t-0">
                <a href={source.href} target="_blank" rel="noopener noreferrer" className={`group flex min-h-12 items-center justify-between gap-4 py-2 ${focus}`}>
                  <span>
                    <span className="font-semibold group-hover:underline">{source.name}</span>
                    <span className="text-bay-slate"> · {source.page}</span>
                  </span>
                  <ArrowSquareOut size={16} aria-hidden="true" className="shrink-0 text-bay-blue-text" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
          <h3 className={`mb-0 mt-8 ${eyebrow} text-bay-blue-text`}>Kept out of scope</h3>
          <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
            {research.outOfScope.map((item) => (
              <li key={item} className="rounded-full border border-bay-control px-3 py-1 text-sm">{item}</li>
            ))}
          </ul>
        </Reveal>
        <Reveal className="lg:col-span-7">
          <h3 className={`mb-5 mt-0 ${eyebrow} text-bay-blue-text`}>Common capability categories</h3>
          <Notes notes={research.findings} level={4} />
          <p className="mb-0 mt-2 border-l-2 border-bay-blue pl-4 text-bay-slate">{research.limits}</p>
        </Reveal>
      </div>
    </Section>
  )
}

function Architecture() {
  const { architecture } = bayvelto
  return (
    <Section head={architecture} tone="base">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
        <Reveal className="min-w-0 lg:col-span-8">
          <h3 className={`m-0 ${eyebrow} text-bay-blue-text`}>Navigation groups</h3>
          <ul className="m-0 mt-4 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-4">
            {architecture.groups.map((group) => (
              <li key={group.name} className="rounded-xl border border-bay-line bg-bay-surface p-4">
                <p className="m-0 font-bay-display font-semibold">{group.name}</p>
                <ul className="m-0 mt-2 list-none space-y-1 p-0 text-sm text-bay-slate">
                  {group.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </li>
            ))}
          </ul>
          <h3 className={`mb-5 mt-10 ${eyebrow} text-bay-blue-text`}>Guardrails</h3>
          <Notes notes={architecture.guardrails} level={4} />
        </Reveal>
        <Reveal className="mx-auto w-[70%] max-w-[300px] lg:col-span-4 lg:w-full">
          <Figure figure={architecture.phone} />
        </Reveal>
      </div>
      <Reveal className="mt-14 md:mt-20">
        <h3 className={`m-0 ${eyebrow} text-bay-blue-text`}>Service journey</h3>
        <p className="mb-6 mt-2 max-w-[60ch] text-bay-slate">Select a stage to see what it is for, the rule that governs it and the screen that shows it.</p>
        <WorkflowExplorer stages={architecture.workflow} />
      </Reveal>
    </Section>
  )
}

function Brand() {
  const { brand } = bayvelto
  return (
    <Section head={brand} tone="alt">
      <Reveal className="min-w-0">
        <Figure figure={brand.board} />
      </Reveal>
      <div className="mt-12 grid grid-cols-1 gap-12 md:mt-16 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-5">
          <p className="m-0 text-lg leading-relaxed text-bay-slate">{brand.body}</p>
          <h3 className={`mb-0 mt-8 ${eyebrow} text-bay-blue-text`}>Type</h3>
          <ul className="m-0 mt-3 list-none p-0">
            {brand.type.map((face, i) => (
              <li key={face.name} className="border-t border-bay-line py-5">
                <p className={i === 0 ? `${display} m-0 text-3xl md:text-4xl` : 'm-0 font-bay-body text-lg tabular-nums'}>{face.sample}</p>
                <p className="mb-0 mt-2 text-sm text-bay-muted">
                  <span className="font-semibold text-bay-navy">{face.name}</span> · {face.role}
                </p>
              </li>
            ))}
          </ul>
          <p className="m-0 text-sm leading-relaxed text-bay-muted">{brand.tokensNote}</p>
        </Reveal>
        <Reveal className="min-w-0 lg:col-span-7">
          <h3 className={`m-0 ${eyebrow} text-bay-blue-text`}>Colour and contrast</h3>
          <table className="mt-3 w-full border-collapse text-left text-sm">
            <caption className="sr-only">Bayvelto palette with roles and measured contrast</caption>
            <thead>
              <tr className="border-b-2 border-bay-navy">
                <th scope="col" className="py-2 pr-3 font-semibold">Colour</th>
                <th scope="col" className="hidden py-2 pr-3 font-semibold sm:table-cell">Role</th>
                <th scope="col" className="py-2 font-semibold">Contrast</th>
              </tr>
            </thead>
            <tbody>
              {brand.palette.map((colour) => (
                <tr key={colour.hex} className="border-b border-bay-line">
                  <td className="py-3 pr-3">
                    <span className="flex items-center gap-3">
                      <span aria-hidden="true" className="h-8 w-8 shrink-0 rounded-lg border border-bay-control" style={{ backgroundColor: colour.hex }} />
                      <span>
                        <span className="block font-semibold">{colour.name}</span>
                        <span className="block font-mono text-xs text-bay-muted">{colour.hex}</span>
                      </span>
                    </span>
                  </td>
                  <td className="hidden py-3 pr-3 text-bay-slate sm:table-cell">{colour.role}</td>
                  <td className="py-3 text-bay-slate">{colour.contrast}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </div>
    </Section>
  )
}

function Dashboard() {
  const { dashboard } = bayvelto
  return (
    <Section head={dashboard} tone="accent">
      <Reveal className="min-w-0">
        <DeferredMount heightClass={dashboardHeight} label="Loading the live dashboard…">
          <Suspense fallback={<div role="status" className={`flex items-center justify-center rounded-2xl border border-bay-line text-sm text-bay-muted ${dashboardHeight}`}>Loading the live dashboard…</div>}>
            <LiveDashboard />
          </Suspense>
        </DeferredMount>
        <p className="mb-0 mt-4 border-l-2 border-bay-blue-light pl-4 text-sm leading-relaxed text-bay-on-navy">{dashboard.note}</p>
      </Reveal>
    </Section>
  )
}

function Experience() {
  const { experience } = bayvelto
  const { sequence } = experience
  return (
    <Section head={experience} tone="base">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <Reveal className="min-w-0 lg:col-span-8">
          <Figure figure={experience.lead} />
        </Reveal>
        <Reveal className="lg:col-span-4">
          <Notes notes={experience.notes} />
        </Reveal>
      </div>
      <Reveal className="mt-14 border-t-2 border-bay-navy pt-6 md:mt-20">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-3">
            <h3 className={`m-0 ${eyebrow} text-bay-blue-text`}>{sequence.label}</h3>
            <p className="mb-0 mt-3 font-bay-display text-xl font-medium leading-snug">{sequence.caption}</p>
          </div>
          <ol aria-label={sequence.label} className="m-0 grid list-none grid-cols-1 items-center gap-4 p-0 md:grid-cols-[1fr_auto_1fr] md:gap-5 lg:col-span-9">
            <li className="min-w-0"><Figure figure={sequence.before} /></li>
            <li aria-hidden="true" className="justify-self-center text-bay-blue">
              <ArrowDown size={28} className="md:hidden" />
              <ArrowRight size={28} className="hidden md:block" />
            </li>
            <li className="min-w-0"><Figure figure={sequence.after} /></li>
          </ol>
        </div>
      </Reveal>
      <Reveal className="mt-14 md:mt-20">
        <h3 className={`m-0 ${eyebrow} text-bay-blue-text`}>{experience.tryIt.label}</h3>
        <p className={`mb-0 mt-3 font-bay-display text-2xl font-semibold leading-snug tracking-[-0.02em] md:text-3xl`}>{experience.tryIt.title}</p>
        <p className="mb-6 mt-3 max-w-[64ch] text-lg leading-relaxed text-bay-slate">{experience.tryIt.body}</p>
        <DeferredMount heightClass={schedulingHeight} label="Loading the scheduling demo…">
          <Suspense fallback={<div role="status" className={`flex items-center justify-center rounded-2xl border border-bay-line text-sm text-bay-muted ${schedulingHeight}`}>Loading the scheduling demo…</div>}>
            <SchedulingDemo notice={experience.tryIt.notice} />
          </Suspense>
        </DeferredMount>
      </Reveal>
    </Section>
  )
}

function Records() {
  const { records } = bayvelto
  return (
    <Section head={records} tone="alt">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <Reveal className="min-w-0 lg:col-span-8">
          <Figure figure={records.lead} />
        </Reveal>
        <Reveal className="lg:col-span-4">
          <Notes notes={records.notes} />
        </Reveal>
      </div>
      <div className="mt-12 grid grid-cols-1 items-start gap-10 md:mt-16 lg:grid-cols-12 lg:gap-12">
        <Reveal className="min-w-0 lg:col-span-5">
          <PhoneRow phones={records.phones} label="Technician workspace on a phone" />
        </Reveal>
        <div className="grid min-w-0 grid-cols-1 gap-8 lg:col-span-7">
          {records.supporting.map((figure) => (
            <Reveal key={figure.image.src} className="min-w-0">
              <Figure figure={figure} />
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  )
}

function Responsive() {
  const { responsive } = bayvelto
  return (
    <Section head={responsive} tone="base">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <Reveal className="min-w-0 lg:col-span-8">
          <ResponsiveShowcase desktop={responsive.desktop} tablet={responsive.tablet} phones={responsive.phones} />
        </Reveal>
        <Reveal className="lg:col-span-4">
          <Notes notes={responsive.notes} />
          <p className="mb-0 mt-2 border-l-2 border-bay-blue pl-4 text-sm leading-relaxed text-bay-slate">{responsive.reviewNote}</p>
        </Reveal>
      </div>
    </Section>
  )
}

function Verification() {
  const { verification } = bayvelto
  return (
    <Section head={verification} tone="alt">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-5">
          <h3 className={`m-0 ${eyebrow} text-bay-blue-text`}>Release history</h3>
          <ol className="m-0 mt-4 list-none border-l-2 border-bay-line p-0">
            {verification.releases.map((release) => (
              <li key={release.version} className="relative py-2 pl-6">
                <span aria-hidden="true" className="absolute -left-[7px] top-[0.95rem] h-3 w-3 rounded-full border-2 border-bay-paper bg-bay-blue" />
                <span className="font-bay-display font-semibold">{release.version}</span>
                <span className="text-bay-slate"> · {release.change}</span>
              </li>
            ))}
          </ol>
        </Reveal>
        <Reveal className="min-w-0 lg:col-span-7">
          <table className="w-full border-collapse text-left">
            <caption className={`mb-3 text-left ${eyebrow} text-bay-blue-text`}>Automated checks · {verification.checksDate}</caption>
            <thead className="sr-only">
              <tr>
                <th scope="col">Check</th>
                <th scope="col">Result</th>
              </tr>
            </thead>
            <tbody>
              {verification.checks.map((check) => (
                <tr key={check.label} className="border-b border-bay-line align-top first:border-t-2 first:border-t-bay-navy">
                  <th scope="row" className="w-[38%] py-4 pr-4 font-semibold">{check.label}</th>
                  <td className="py-4 font-bay-display text-lg leading-snug">{check.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mb-0 mt-6 border-l-2 border-bay-blue pl-4 text-bay-slate">{verification.caveat}</p>
          <h3 className={`mb-2 mt-8 ${eyebrow} text-bay-blue-text`}>Not yet tested</h3>
          <ul className="m-0 list-disc space-y-1 pl-5 text-bay-slate">
            {verification.notDone.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </Reveal>
      </div>
    </Section>
  )
}

// The standalone V1.1 prototype, loaded only on request. The iframe is
// sandboxed without allow-same-origin, so the demo runs in an opaque origin:
// it can't read or write the portfolio's storage, navigation or styles, and its
// own data lasts until the frame reloads (its storage calls fall back safely).
function InteractiveDemo() {
  const { demo } = bayvelto
  const [requested, setRequested] = useState(false)
  const [ready, setReady] = useState(false)
  const [run, setRun] = useState(0)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const demoUrl = demo.src

  const restart = () => {
    setReady(false)
    setRun((value) => value + 1)
  }

  return (
    <section id={demo.id} aria-labelledby={`${demo.id}-title`} className={`${bayveltoTheme.tones.accent} scroll-mt-20 py-14 md:py-24`}>
      <div className={container}>
        <Reveal className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className={`m-0 ${eyebrow} text-bay-blue-light`}>{demo.label}</p>
            <h2 id={`${demo.id}-title`} className={`${display} mb-0 mt-3 text-4xl md:text-6xl`}>{demo.title}</h2>
            <p className="mb-0 mt-4 text-lg leading-relaxed text-bay-on-navy">{demo.body}</p>
          </div>
          <ul className="m-0 list-none space-y-3 p-0 lg:col-span-7 lg:pt-2">
            {demo.notices.map((notice) => (
              <li key={notice} className="flex gap-3 border-t border-bay-navy-line pt-3 leading-relaxed text-bay-on-navy first:border-t-0 first:pt-0">
                <ShieldCheck size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-bay-blue-light" />
                {notice}
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="mt-10 overflow-hidden rounded-2xl border border-bay-navy-line bg-bay-navy-raised shadow-[0_40px_80px_-40px_rgba(2,6,18,0.9)]">
          {requested ? (
            <div className="relative">
              <iframe
                key={run}
                ref={frameRef}
                src={demoUrl}
                title={demo.frameTitle}
                sandbox="allow-scripts allow-downloads"
                referrerPolicy="no-referrer"
                onLoad={() => {
                  setReady(true)
                  frameRef.current?.focus()
                }}
                className="block h-[min(860px,85dvh)] min-h-[560px] w-full border-0 bg-bay-navy"
              />
              {!ready && (
                <div className="absolute inset-0 flex items-center justify-center bg-bay-navy text-bay-on-navy">
                  Loading the prototype…
                </div>
              )}
            </div>
          ) : (
            <div className="relative">
              <img src={demo.preview.src} alt={demo.preview.alt} width={demo.preview.width} height={demo.preview.height} loading="lazy" decoding="async" className="block aspect-[16/10] w-full object-cover opacity-40" />
              <div className="absolute inset-0 flex flex-col items-start justify-end gap-3 bg-gradient-to-t from-bay-navy via-bay-navy/70 to-transparent p-6 md:p-10">
                <button type="button" onClick={() => setRequested(true)} className={`${button} ${bayveltoTheme.buttonPrimary} ${focusDark}`}>
                  <Play size={18} weight="fill" aria-hidden="true" />
                  {demo.loadLabel}
                </button>
                <p className="m-0 text-sm text-bay-on-navy">Loads a self-contained page of about 0.1 MB. Nothing loads until you choose.</p>
              </div>
            </div>
          )}
        </div>
        <p role="status" className="sr-only">{requested && ready ? 'Interactive prototype loaded. Focus is now inside it.' : ''}</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href={demoUrl} target="_blank" rel="noopener noreferrer" className={`${button} ${bayveltoTheme.buttonSecondary} ${focusDark}`}>
            {demo.openLabel}
            <ArrowSquareOut size={18} aria-hidden="true" />
            <span className="sr-only">(opens the prototype on its own)</span>
          </a>
          {requested && (
            <button type="button" onClick={restart} className={`${button} ${bayveltoTheme.buttonSecondary} ${focusDark}`}>
              <ArrowArcLeft size={18} aria-hidden="true" />
              {demo.resetLabel}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

function Reflection() {
  const { reflection } = bayvelto
  return (
    <Section head={reflection} tone="base">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-6">
          <p className="m-0 border-l-4 border-bay-blue pl-5 font-bay-display text-2xl font-medium leading-snug tracking-[-0.01em] md:text-3xl">{reflection.learned}</p>
          <h3 className="mb-3 mt-10 font-bay-display text-lg font-semibold">Limitations</h3>
          <ul className="m-0 list-disc space-y-2 pl-5 leading-relaxed text-bay-slate">
            {reflection.limitations.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </Reveal>
        <Reveal className="lg:col-span-6">
          <h3 className="m-0 font-bay-display text-lg font-semibold">What I’d do next</h3>
          <ol className="m-0 mt-3 list-decimal space-y-2 pl-5 leading-relaxed text-bay-slate">
            {reflection.next.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <p className="mb-0 mt-8 rounded-xl border border-bay-line bg-bay-surface p-5 text-sm leading-relaxed text-bay-slate">{reflection.credit}</p>
        </Reveal>
      </div>
      <div className="mt-12 rounded-2xl bg-bay-navy p-6 md:p-10">
        <p className="m-0 font-bay-display text-2xl font-semibold text-bay-paper">Thanks for reading.</p>
        <PresentationActions contactLabel={reflection.contactLabel} />
      </div>
    </Section>
  )
}

export default function BayveltoCaseStudy() {
  useEffect(() => {
    window.scrollTo(0, 0)
    const previous = document.title
    document.title = 'Bayvelto · Anatomy of Design — Andrew Dumitru'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <PresentationThemeContext.Provider value={bayveltoTheme}>
      <div className="font-bay-body text-bay-navy antialiased">
        <main>
          <Opening />
          <Introduction />
          <Challenge />
          <Research />
          <Architecture />
          <Brand />
          <Dashboard />
          <Experience />
          <Records />
          <Responsive />
          <Verification />
          <InteractiveDemo />
          <Reflection />
        </main>
      </div>
    </PresentationThemeContext.Provider>
  )
}
