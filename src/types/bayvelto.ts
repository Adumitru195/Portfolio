// Shapes for the Bayvelto case study (src/data/bayvelto.ts).
import type { MetaItem, PresentationImage, WalkthroughVideo } from '@/types/presentation'

export interface BayFigure {
  image: PresentationImage
  /** Short figure label, e.g. "Booking conflict, 1440 px". */
  label: string
  portrait?: boolean
  /** Desktop captures get a browser bar. */
  chrome?: boolean
}

/** One stage of the service journey, with the screen that shows it. */
export interface BayWorkflowStage {
  name: string
  /** What the stage is for. */
  purpose: string
  /** The rule that governs moving on, taken from the prototype. */
  rule: string
  /** What to look at in the screen shown. */
  look: string
  figure: BayFigure
}

/** One design decision and what it does. */
export interface BayNote {
  title: string
  body: string
}

export interface BaySectionHead {
  id: string
  index: string
  label: string
  title: string
  standfirst: string
}

export interface BayCaseStudy {
  dashboard: BaySectionHead & { note: string }
  opening: {
    eyebrow: string
    title: string
    subtitle: string
    lede: string
    meta: MetaItem[]
    hero: BayFigure
    contentsLabel: string
    note: string
  }
  introduction: BaySectionHead & {
    body: string[]
    video: WalkthroughVideo
    descriptionSummary: string
  }
  challenge: BaySectionHead & {
    users: { name: string; needs: string }[]
    question: string
    caveat: string
    figure: BayFigure
    phone: BayFigure
  }
  research: BaySectionHead & {
    method: string[]
    sources: { name: string; page: string; href: string }[]
    findings: BayNote[]
    outOfScope: string[]
    limits: string
  }
  architecture: BaySectionHead & {
    groups: { name: string; items: string[] }[]
    workflow: BayWorkflowStage[]
    guardrails: BayNote[]
    phone: BayFigure
  }
  brand: BaySectionHead & {
    body: string
    palette: { name: string; hex: string; role: string; contrast: string }[]
    type: { name: string; role: string; sample: string }[]
    tokensNote: string
    board: BayFigure
  }
  experience: BaySectionHead & {
    lead: BayFigure
    notes: BayNote[]
    sequence: { label: string; caption: string; before: BayFigure; after: BayFigure }
    tryIt: { label: string; title: string; body: string; notice: string }
  }
  records: BaySectionHead & {
    lead: BayFigure
    notes: BayNote[]
    phones: BayFigure[]
    supporting: BayFigure[]
  }
  responsive: BaySectionHead & {
    desktop: BayFigure
    tablet: BayFigure
    phones: BayFigure[]
    notes: BayNote[]
    reviewNote: string
  }
  verification: BaySectionHead & {
    releases: { version: string; change: string }[]
    checks: { label: string; result: string }[]
    checksDate: string
    notDone: string[]
    caveat: string
  }
  demo: {
    id: string
    label: string
    title: string
    body: string
    src: string
    frameTitle: string
    preview: PresentationImage
    notices: string[]
    loadLabel: string
    openLabel: string
    resetLabel: string
  }
  reflection: BaySectionHead & {
    learned: string
    limitations: string[]
    next: string[]
    credit: string
    contactLabel: string
  }
}
