import { createContext, useContext } from 'react'

/**
 * Visual themes for art-directed case study presentations.
 *
 * Section tones set a few CSS custom properties (muted text, eyebrow, border,
 * accent) so shared components pick up the right colors on any tone without
 * knowing which section they sit in. Everything else that differs between
 * projects (type, frames, labels, showcase materials) lives on the theme.
 */

export type SectionTone = 'base' | 'alt' | 'accent'

export interface ShowcaseColors {
  frame: string
  bar: string
  barDot: string
  urlPill: string
  phone: string
  shadow: string
}

export interface PresentationTheme {
  tones: Record<SectionTone, string>
  title: string
  subtitle: string
  focusRing: string
  buttonPrimary: string
  buttonSecondary: string
  heading: string
  number: string
  screenFrame: string
  chromeBar: string
  chromeDot: string
  phoneFrame: string
  labelBefore: string
  labelAfter: string
  /** Walkthrough player: letterbox, play badge and button colors. */
  video: {
    surface: string
    badge: string
    control: string
  }
  showcase: {
    desktopFrame: string
    bar: string
    dot: string
    pill: string
    phone: string
    colors: ShowcaseColors
  }
}

const porchLightVars =
  '[--pres-muted:#5A544B] [--pres-eyebrow:#845D17] [--pres-border:#E3DBCF] [--pres-accent:#24563F]'

export const porchlightTheme: PresentationTheme = {
  tones: {
    base: `bg-porch-cream text-porch-charcoal ${porchLightVars}`,
    alt: `bg-white text-porch-charcoal ${porchLightVars}`,
    accent:
      'bg-porch-green text-porch-cream [--pres-muted:rgb(251_248_243/0.85)] [--pres-eyebrow:#F6ECD8] [--pres-border:rgb(251_248_243/0.25)] [--pres-accent:#F6ECD8]',
  },
  title: 'font-porch-display text-5xl font-semibold leading-[0.98] tracking-[-0.03em] md:text-7xl lg:text-8xl',
  subtitle: 'font-porch-display text-xl italic leading-snug text-porch-green md:text-2xl',
  focusRing: 'focus-visible:ring-[#1A5FB4] focus-visible:ring-offset-porch-cream',
  buttonPrimary:
    'bg-porch-cream text-porch-green hover:bg-white focus-visible:ring-porch-cream focus-visible:ring-offset-porch-green',
  buttonSecondary:
    'border border-porch-cream/60 text-porch-cream hover:bg-porch-green-dark focus-visible:ring-porch-cream focus-visible:ring-offset-porch-green',
  heading: 'font-porch-display font-semibold leading-[1.08] tracking-[-0.02em]',
  number: 'font-porch-display italic',
  screenFrame: 'border-porch-border bg-white shadow-[0_28px_60px_-34px_rgba(30,52,41,0.45)]',
  chromeBar: 'border-porch-border bg-porch-sunken',
  chromeDot: 'bg-[#D9CFC0]',
  phoneFrame: 'bg-porch-charcoal shadow-[0_28px_50px_-28px_rgba(30,52,41,0.6)]',
  labelBefore: 'border border-porch-control bg-white text-porch-charcoal',
  labelAfter: 'bg-porch-green text-white',
  video: {
    surface: 'bg-porch-sunken',
    badge: 'bg-porch-green text-porch-cream shadow-[0_12px_30px_-10px_rgba(30,52,41,0.55)]',
    control: 'rounded-[10px] border-porch-control hover:border-porch-green hover:text-porch-green',
  },
  showcase: {
    desktopFrame: 'bg-white shadow-[0_30px_70px_-30px_rgba(30,52,41,0.45)]',
    bar: 'bg-porch-sunken',
    dot: 'bg-[#D9CFC0]',
    pill: 'bg-white',
    phone: 'bg-porch-charcoal shadow-[0_30px_60px_-24px_rgba(30,52,41,0.55)]',
    colors: {
      frame: '#FFFFFF',
      bar: '#F4EFE7',
      barDot: '#D9CFC0',
      urlPill: '#FFFFFF',
      phone: '#1D1B18',
      shadow: 'rgb(30, 52, 41)',
    },
  },
}

const glowDarkVars =
  '[--pres-muted:#C0C5D4] [--pres-eyebrow:#B8A4EF] [--pres-border:#394158] [--pres-accent:#B8A4EF]'

export const afterglowTheme: PresentationTheme = {
  tones: {
    base: `bg-glow-bg text-glow-text ${glowDarkVars}`,
    alt: `bg-glow-deep text-glow-text ${glowDarkVars}`,
    accent:
      'bg-glow-paper text-glow-ink [--pres-muted:#545A72] [--pres-eyebrow:#5B45A8] [--pres-border:#D9D3C7] [--pres-accent:#5B45A8]',
  },
  title: 'font-glow-display text-5xl font-semibold leading-[1.05] tracking-[-0.015em] md:text-7xl lg:text-8xl',
  subtitle: 'font-glow-body text-xl leading-snug text-glow-muted md:text-2xl',
  focusRing: 'focus-visible:ring-glow-text focus-visible:ring-offset-glow-bg',
  buttonPrimary:
    'bg-glow-accent text-glow-ink hover:bg-glow-accent-hover motion-safe:hover:-translate-y-0.5 focus-visible:ring-glow-ink focus-visible:ring-offset-glow-paper',
  buttonSecondary:
    'border border-glow-ink/60 text-glow-ink hover:bg-[#E9E4DA] motion-safe:hover:-translate-y-0.5 focus-visible:ring-glow-ink focus-visible:ring-offset-glow-paper',
  heading: 'font-glow-display font-semibold leading-[1.1] tracking-[-0.01em]',
  number: 'font-glow-display font-medium',
  screenFrame: 'border-glow-line bg-glow-deep shadow-[0_30px_60px_-30px_rgba(4,6,14,0.85)]',
  chromeBar: 'border-glow-line bg-glow-surface',
  chromeDot: 'bg-glow-line-strong',
  phoneFrame: 'bg-glow-raised shadow-[0_28px_50px_-26px_rgba(4,6,14,0.9)]',
  labelBefore: 'border border-glow-line-strong bg-glow-surface text-glow-text',
  labelAfter: 'bg-glow-accent text-glow-ink',
  video: {
    surface: 'bg-glow-deep',
    badge: 'bg-glow-accent text-glow-ink shadow-[0_12px_30px_-10px_rgba(4,6,14,0.8)]',
    control: 'rounded-[10px] border-glow-line-strong hover:border-glow-accent hover:text-glow-accent',
  },
  showcase: {
    desktopFrame: 'bg-glow-surface shadow-[0_30px_70px_-26px_rgba(4,6,14,0.9)]',
    bar: 'bg-glow-surface',
    dot: 'bg-glow-line-strong',
    pill: 'bg-glow-raised',
    phone: 'bg-glow-raised shadow-[0_30px_60px_-20px_rgba(4,6,14,0.95)]',
    colors: {
      frame: '#1E2436',
      bar: '#1E2436',
      barDot: '#737C9C',
      urlPill: '#282F45',
      phone: '#282F45',
      shadow: 'rgb(4, 6, 14)',
    },
  },
}

const woveLightVars =
  '[--pres-muted:#5A5D56] [--pres-eyebrow:#8C4E37] [--pres-border:#DDD6CA] [--pres-accent:#344A64]'

// Wovenward: porcelain and its deeper band for most sections, deep ink as the
// accent band (like the product's footer). Clay is decorative; dark clay is
// used for small accent text only on light surfaces (5.2:1 or better).
export const wovenwardTheme: PresentationTheme = {
  tones: {
    base: `bg-wove-porcelain text-wove-ink ${woveLightVars}`,
    alt: `bg-wove-band text-wove-ink ${woveLightVars}`,
    accent:
      'bg-wove-ink text-wove-porcelain [--pres-muted:#C9C5BC] [--pres-eyebrow:#C9C5BC] [--pres-border:#474A44] [--pres-accent:#F5F2EC]',
  },
  title: 'font-wove-display text-6xl font-light leading-[0.98] tracking-[-0.02em] md:text-8xl lg:text-9xl',
  subtitle: 'font-wove-display text-xl italic leading-snug text-wove-clay-text md:text-2xl',
  focusRing: 'focus-visible:ring-wove-indigo focus-visible:ring-offset-wove-porcelain',
  buttonPrimary:
    'bg-wove-porcelain text-wove-ink hover:bg-white motion-safe:hover:-translate-y-0.5 focus-visible:ring-wove-porcelain focus-visible:ring-offset-wove-ink',
  buttonSecondary:
    'border border-wove-porcelain/60 text-wove-porcelain hover:bg-white/10 motion-safe:hover:-translate-y-0.5 focus-visible:ring-wove-porcelain focus-visible:ring-offset-wove-ink',
  heading: 'font-wove-display font-normal leading-[1.08] tracking-[-0.015em]',
  number: 'font-wove-display italic',
  screenFrame: 'border-wove-hairline bg-white shadow-[0_28px_60px_-34px_rgba(37,40,36,0.4)]',
  chromeBar: 'border-wove-hairline bg-wove-band',
  chromeDot: 'bg-wove-hairline',
  phoneFrame: 'bg-wove-ink shadow-[0_28px_50px_-28px_rgba(37,40,36,0.55)]',
  labelBefore: 'border border-wove-control bg-white text-wove-ink',
  labelAfter: 'bg-wove-indigo text-white',
  video: {
    surface: 'bg-wove-band',
    badge: 'bg-wove-ink text-wove-porcelain shadow-[0_12px_30px_-10px_rgba(37,40,36,0.5)]',
    control: 'rounded-[10px] border-wove-control hover:border-wove-indigo hover:text-wove-indigo',
  },
  showcase: {
    desktopFrame: 'bg-white shadow-[0_30px_70px_-30px_rgba(37,40,36,0.42)]',
    bar: 'bg-wove-band',
    dot: 'bg-wove-hairline',
    pill: 'bg-white',
    phone: 'bg-wove-ink shadow-[0_30px_60px_-24px_rgba(37,40,36,0.5)]',
    colors: {
      frame: '#FFFFFF',
      bar: '#ECE6DC',
      barDot: '#DDD6CA',
      urlPill: '#FFFFFF',
      phone: '#252824',
      shadow: 'rgb(60, 52, 40)',
    },
  },
}

const aicLightVars = '[--pres-muted:#615A51] [--pres-eyebrow:#842C3B] [--pres-border:#D6CBBC] [--pres-accent:#842C3B]'

// AIC Museum Experience: warm paper and stone sections with deep burgundy as
// the accent band, following the case study PDF. Burgundy is the only accent.
export const aicTheme: PresentationTheme = {
  ...wovenwardTheme,
  tones: {
    base: `bg-[#F6F2EB] text-[#27231F] ${aicLightVars}`,
    alt: `bg-[#E9E0D4] text-[#27231F] ${aicLightVars}`,
    accent:
      'bg-[#512632] text-[#F6F2EB] [--pres-muted:#E6D6D5] [--pres-eyebrow:#EBC9CD] [--pres-border:#7D5560] [--pres-accent:#F6F2EB]',
  },
  title: 'font-wove-display text-6xl font-normal leading-[0.95] tracking-[-0.03em] md:text-8xl lg:text-[8.5rem]',
  subtitle: 'font-wove-display text-2xl leading-snug text-[#842C3B] md:text-3xl',
  heading: 'font-wove-display font-normal leading-[1.06] tracking-[-0.02em]',
  number: 'font-wove-display',
  focusRing: 'focus-visible:ring-[#842C3B] focus-visible:ring-offset-[#F6F2EB]',
  screenFrame: 'border-[#D6CBBC] bg-white shadow-[0_26px_50px_-30px_rgba(81,38,50,0.4)]',
  buttonPrimary:
    'bg-[#F6F2EB] text-[#512632] hover:bg-[#E9E0D4] focus-visible:ring-[#F6F2EB] focus-visible:ring-offset-[#512632]',
  buttonSecondary:
    'border border-[#F6F2EB]/70 text-[#F6F2EB] hover:bg-[#633241] focus-visible:ring-[#F6F2EB] focus-visible:ring-offset-[#512632]',
}

// Backwater Journal: paper and stone with forest-green emphasis sections and a
// brass accent. Small brass text uses #8A5E12 (5.0:1 on paper, 4.5:1 on stone);
// #A87318 is kept for large numerals and rules, and #D9A441 for forest sections.
// Muted text is #5A665E so it passes on stone as well as paper.
const backwaterLightVars = '[--pres-muted:#5A665E] [--pres-eyebrow:#8A5E12] [--pres-border:#DDD6C8] [--pres-accent:#20382F]'

export const backwaterTheme: PresentationTheme = {
  ...wovenwardTheme,
  tones: {
    base: `bg-[#F4F1EA] text-[#1F2A24] ${backwaterLightVars}`,
    alt: `bg-[#EAE5DA] text-[#1F2A24] ${backwaterLightVars}`,
    accent:
      'bg-[#20382F] text-[#F4F1EA] [--pres-muted:#C9D3CC] [--pres-eyebrow:#D9A441] [--pres-border:#3E5A4E] [--pres-accent:#D9A441]',
  },
  title: 'font-wove-display text-[3.4rem] font-normal leading-[0.95] tracking-[-0.03em] sm:text-7xl md:text-8xl lg:text-[7.5rem]',
  subtitle: 'font-wove-display text-2xl italic leading-snug text-[#20382F] md:text-3xl',
  heading: 'font-wove-display font-normal leading-[1.06] tracking-[-0.02em]',
  number: 'font-wove-display',
  focusRing: 'focus-visible:ring-[#20382F] focus-visible:ring-offset-[#F4F1EA]',
  // The product-tour screens are transparent and include their own phone
  // frame, so the trigger adds no border or background, only a soft shadow
  // that follows the phone's outline.
  screenFrame:
    'border-transparent bg-transparent shadow-none [filter:drop-shadow(0_26px_30px_rgba(23,40,32,0.2))]',
  buttonPrimary:
    'bg-[#D9A441] text-[#172820] hover:bg-[#E4B862] focus-visible:ring-[#F4F1EA] focus-visible:ring-offset-[#20382F]',
  buttonSecondary:
    'border border-[#F4F1EA]/70 text-[#F4F1EA] hover:bg-[#2B473B] focus-visible:ring-[#F4F1EA] focus-visible:ring-offset-[#20382F]',
}

export const PresentationThemeContext = createContext<PresentationTheme>(porchlightTheme)

export function usePresentationTheme() {
  return useContext(PresentationThemeContext)
}

const bayLightVars =
  '[--pres-muted:#5B6576] [--pres-eyebrow:#1D4FD8] [--pres-border:#D5DCE7] [--pres-accent:#1D4FD8]'

// Bayvelto: cool paper and its deeper band for most sections, midnight navy
// (the product's dark theme and brand ground) as the accent band. Electric
// blue fills buttons and badges; small accent text uses the deeper blue.
export const bayveltoTheme: PresentationTheme = {
  tones: {
    base: `bg-bay-paper text-bay-navy ${bayLightVars}`,
    alt: `bg-bay-band text-bay-navy ${bayLightVars}`,
    accent:
      'bg-bay-navy text-bay-paper [--pres-muted:#B6C2D6] [--pres-eyebrow:#8FB0FF] [--pres-border:#2A3F66] [--pres-accent:#8FB0FF]',
  },
  title: 'font-bay-display text-6xl font-semibold leading-[0.95] tracking-[-0.04em] md:text-8xl lg:text-9xl',
  subtitle: 'font-bay-display text-xl font-medium leading-snug text-bay-blue-text md:text-2xl',
  focusRing: 'focus-visible:ring-bay-blue focus-visible:ring-offset-bay-paper',
  buttonPrimary:
    'bg-bay-blue text-white hover:bg-bay-blue-hover motion-safe:hover:-translate-y-0.5 focus-visible:ring-bay-blue-light focus-visible:ring-offset-bay-navy',
  buttonSecondary:
    'border border-bay-on-navy/60 text-bay-paper hover:bg-white/10 motion-safe:hover:-translate-y-0.5 focus-visible:ring-bay-blue-light focus-visible:ring-offset-bay-navy',
  heading: 'font-bay-display font-semibold leading-[1.08] tracking-[-0.025em]',
  number: 'font-bay-display font-semibold',
  screenFrame: 'border-bay-line bg-bay-navy shadow-[0_28px_60px_-34px_rgba(11,27,59,0.55)]',
  chromeBar: 'border-bay-line bg-bay-surface',
  chromeDot: 'bg-bay-line',
  phoneFrame: 'bg-bay-navy shadow-[0_28px_50px_-28px_rgba(11,27,59,0.6)]',
  labelBefore: 'border border-bay-control bg-white text-bay-navy',
  labelAfter: 'bg-bay-blue text-white',
  video: {
    surface: 'bg-bay-navy',
    badge: 'bg-bay-blue text-white shadow-[0_12px_30px_-10px_rgba(11,27,59,0.6)]',
    control: 'rounded-[10px] border-bay-control hover:border-bay-blue-text hover:text-bay-blue-text',
  },
  showcase: {
    desktopFrame: 'bg-white shadow-[0_30px_70px_-30px_rgba(11,27,59,0.5)]',
    bar: 'bg-bay-band',
    dot: 'bg-bay-line',
    pill: 'bg-white',
    phone: 'bg-bay-navy shadow-[0_30px_60px_-24px_rgba(11,27,59,0.6)]',
    colors: {
      frame: '#FFFFFF',
      bar: '#EAEEF5',
      barDot: '#D5DCE7',
      urlPill: '#FFFFFF',
      phone: '#0B1B3B',
      shadow: 'rgb(11, 27, 59)',
    },
  },
}
