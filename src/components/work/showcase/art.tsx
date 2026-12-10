import '@fontsource-variable/newsreader'
import '@fontsource-variable/sora'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/bodoni-moda/opsz.css'
import type { CSSProperties, ReactNode } from 'react'
import type { LayerPlacement, ShowcaseArt, ShowcaseLayer } from '@/components/work/showcase/types'

/*
 * The four art-directed thumbnails for "Selected work". Everything here is
 * original CSS/SVG (backgrounds, type, texture) around the project's own
 * real captures (public/projects/showcase/, built by
 * scripts/showcase-assets.py). Each uses its project's own palette and
 * typeface, kept to the project's own facts: no invented UI or copy.
 *
 * Coordinates are cqw: 1 = 1% of the stage width. Desktop stages are 16:9
 * (56.25 tall); below 40rem they are 4:3 (75 tall) and use the `Sm` values.
 */

const base = `${import.meta.env.BASE_URL}projects/showcase`

type Vars = CSSProperties & Record<`--${string}`, string | number | undefined>

interface CopyProps {
  place: LayerPlacement
  placeSm?: LayerPlacement
  fs: number
  fsSm?: number
  depth: number
  z?: number
  children: ReactNode
  className?: string
}

/** A block of stage type, positioned like a layer and sized in cqw. */
function Copy({ place, placeSm, fs, fsSm, depth, z = 5, children, className = '' }: CopyProps) {
  const style: Vars = {
    '--l': `${place.l}cqw`,
    '--t': `${place.t}cqw`,
    '--l-sm': placeSm ? `${placeSm.l}cqw` : undefined,
    '--t-sm': placeSm ? `${placeSm.t}cqw` : undefined,
    '--fs': `${fs}cqw`,
    '--fs-sm': fsSm ? `max(${Math.round(fsSm * 1.5)}px, ${fsSm}cqw)` : undefined,
    zIndex: z,
  }
  return (
    <div className={`sc-copy ${className}`} style={style}>
      <div data-depth={depth}>{children}</div>
    </div>
  )
}

const at = (l: number, t: number, w = 0): LayerPlacement => ({ l, t, w })

/** The small index number each card carries. */
function Index({ n, color, depth = 0.5 }: { n: string; color: string; depth?: number }) {
  return (
    <Copy place={at(5, 4.6)} placeSm={at(6, 6)} fs={1.35} fsSm={2.7} depth={depth}>
      <span className="font-body font-semibold tracking-[0.12em]" style={{ color }}>
        {n}
      </span>
    </Copy>
  )
}

/** Several offset wave lines: a topographic suggestion, in the given colour. */
function Contours({ color, lines = 9 }: { color: string; lines?: number }) {
  const paths = Array.from({ length: lines }, (_, i) => {
    const y = 18 + i * 8.5
    return `M-10 ${y + 14} C 20 ${y - 6}, 38 ${y + 24}, 62 ${y + 6} S 104 ${y - 14}, 112 ${y + 8}`
  })
  return (
    <svg viewBox="0 0 100 56.25" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
      {paths.map((d, i) => (
        <path key={d} d={d} fill="none" stroke={color} strokeWidth={0.18} opacity={0.2 + (i % 3) * 0.12} />
      ))}
    </svg>
  )
}

const layer = (l: ShowcaseLayer): ShowcaseLayer => l

/* 01 · Backwater Journal: forest green, warm cream, muted gold, serif type. */
const backwater: ShowcaseArt = {
  description:
    'Two iPhones showing the Dock screen with fishing conditions and the Explore map, on a forest-green background with fine contour lines.',
  shadow: '4, 14, 10',
  background: (
    <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #1B3128 0%, #20382F 48%, #2B4A3C 100%)' }}>
      <Contours color="#D9A441" />
      <div
        className="absolute"
        style={{ left: '-12%', bottom: '-48%', width: '70%', height: '90%', borderRadius: '50%', background: 'rgba(245,238,222,0.07)' }}
      />
    </div>
  ),
  copy: (
    <>
      <Index n="01" color="#D9A441" />
      <Copy place={at(5, 16)} placeSm={at(6, 15)} fs={6.2} fsSm={7.4} depth={0.55}>
        <p className="m-0 font-wove-display font-normal tracking-[-0.02em] text-[#F3ECDA]" style={{ lineHeight: 0.98 }}>
          Backwater
          <br />
          Journal
        </p>
        <div className="mt-[1.7cqw] h-[0.28cqw] w-[4.6cqw] bg-[#D9A441]" />
        <p className="m-0 mt-[1.7cqw] max-sm:hidden font-body font-medium uppercase tracking-[0.22em] text-[#D8D2BE]" style={{ fontSize: 'max(9px, 0.2em)' }}>
          Fishing · Places · Notes
        </p>
      </Copy>
    </>
  ),
  layers: [
    layer({
      key: 'explore',
      kind: 'phone',
      src: `${base}/backwater-explore-440.webp`,
      width: 440,
      height: 911,
      depth: 0.7,
      z: 2,
      behind: true,
      place: at(68, 6, 21),
      placeSm: at(66, 22, 26),
      rest: 'rotate(4deg)',
    }),
    layer({
      key: 'dock',
      kind: 'phone',
      src: `${base}/backwater-dock-440.webp`,
      width: 440,
      height: 911,
      depth: 1,
      z: 3,
      place: at(47, 14, 21),
      placeSm: at(42, 30, 26),
      rest: 'rotate(-3deg)',
    }),
  ],
}

/* 02 · Bayvelto: its own blue, white and navy; clean geometry; dimensional. */
const bayvelto: ShowcaseArt = {
  description: 'The Bayvelto overview dashboard on a laptop with its technician view on a phone, over layered blue shapes.',
  shadow: '11, 27, 59',
  background: (
    <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #F5F7FB 0%, #DCE6FB 55%, #B9CCF7 100%)' }}>
      <div className="absolute" style={{ right: '-14%', top: '-40%', width: '78%', height: '150%', borderRadius: '50%', background: '#2563FF', opacity: 0.18 }} />
      <div className="absolute" style={{ right: '-4%', bottom: '-62%', width: '62%', height: '110%', borderRadius: '50%', background: '#0B1B3B', opacity: 0.9 }} />
      <svg viewBox="0 0 100 56.25" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d="M-5 41 L45 4 L105 4" fill="none" stroke="#2563FF" strokeWidth={0.2} opacity={0.35} />
        <path d="M-5 47 L52 6 L105 6" fill="none" stroke="#2563FF" strokeWidth={0.2} opacity={0.22} />
      </svg>
    </div>
  ),
  copy: (
    <>
      <Index n="02" color="#1D4FD8" />
      <Copy place={at(5, 16)} placeSm={at(6, 15)} fs={5.4} fsSm={6.6} depth={0.55}>
        <p className="m-0 font-bay-display font-semibold tracking-[-0.035em] text-[#0B1B3B]" style={{ lineHeight: 1 }}>
          Bay<span className="text-[#2563FF]">velto</span>
        </p>
        <div className="mt-[1.7cqw] h-[0.28cqw] w-[4.6cqw] bg-[#2563FF]" />
        <p className="m-0 mt-[1.7cqw] max-sm:hidden font-body font-medium uppercase tracking-[0.2em] text-[#475569]" style={{ fontSize: 'max(9px, 0.24em)', lineHeight: 1.7 }}>
          Bookings · Work orders
          <br />
          Invoices
        </p>
      </Copy>
    </>
  ),
  layers: [
    layer({
      key: 'desktop',
      kind: 'laptop',
      src: `${base}/bayvelto-desktop-1000.webp`,
      width: 1000,
      height: 625,
      depth: 0.8,
      z: 2,
      behind: true,
      place: at(33, 12, 57),
      placeSm: at(8, 33, 84),
      rest: 'perspective(1500px) rotateY(-9deg) rotateX(3deg)',
    }),
    layer({
      key: 'mobile',
      kind: 'phone',
      src: `${base}/bayvelto-mobile-380.webp`,
      width: 380,
      height: 822,
      depth: 1.1,
      z: 3,
      place: at(79, 22, 13.5),
      placeSm: at(68, 40, 21),
      rest: 'perspective(1500px) rotateY(-9deg) rotateX(3deg)',
    }),
  ],
}

/* 03 · Afterglow Cinema: midnight and lavender, a cinema "what's on" app. */
const afterglow: ShowcaseArt = {
  description: 'The Afterglow Cinema What’s on page on a laptop and phone, over a midnight background with soft lavender light.',
  shadow: '4, 2, 14',
  background: (
    <div className="absolute inset-0" style={{ background: 'linear-gradient(140deg, #0C0A1B 0%, #141827 55%, #1C1536 100%)' }}>
      <div
        className="absolute"
        style={{ right: '-10%', top: '-30%', width: '85%', height: '130%', background: 'radial-gradient(closest-side, rgba(184,164,239,0.28), rgba(184,164,239,0))' }}
      />
      <div
        className="absolute"
        style={{ left: '-6%', bottom: '-50%', width: '60%', height: '100%', background: 'radial-gradient(closest-side, rgba(110,84,190,0.22), rgba(110,84,190,0))' }}
      />
    </div>
  ),
  copy: (
    <>
      <Index n="03" color="#B8A4EF" />
      <Copy place={at(5, 16)} placeSm={at(6, 15)} fs={5.6} fsSm={6.8} depth={0.55}>
        <p className="m-0 font-glow-display font-medium tracking-[-0.03em] text-[#F5F2EB]" style={{ lineHeight: 1 }}>
          Afterglow
          <br />
          Cinema
        </p>
        <div className="mt-[1.7cqw] h-[0.28cqw] w-[4.6cqw] bg-[#B8A4EF]" />
        <p className="m-0 mt-[1.7cqw] max-sm:hidden font-body font-medium uppercase tracking-[0.2em] text-[#C0C5D4]" style={{ fontSize: 'max(9px, 0.24em)', lineHeight: 1.7 }}>
          What’s on · Showtimes
          <br />
          Cinemas
        </p>
      </Copy>
    </>
  ),
  layers: [
    layer({
      key: 'desktop',
      kind: 'laptop',
      src: `${base}/afterglow-desktop-1000.webp`,
      width: 1000,
      height: 625,
      depth: 0.8,
      z: 2,
      behind: true,
      place: at(33, 12, 57),
      placeSm: at(8, 33, 84),
      rest: 'perspective(1500px) rotateY(-9deg) rotateX(3deg)',
    }),
    layer({
      key: 'mobile',
      kind: 'phone',
      src: `${base}/afterglow-mobile-380.webp`,
      width: 380,
      height: 822,
      depth: 1.1,
      z: 3,
      place: at(79, 22, 13.5),
      placeSm: at(68, 40, 21),
      rest: 'perspective(1500px) rotateY(-9deg) rotateX(3deg)',
    }),
  ],
}

/* 04 · Wovenward: warm linen, editorial serif, soft shadows. */
const wovenward: ShowcaseArt = {
  description: 'The Wovenward clothing shop home page on a laptop and a product page on a phone, over a warm linen background.',
  shadow: '70, 52, 36',
  background: (
    <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #F3EDE3 0%, #E9DFD0 60%, #DDCFBB 100%)' }}>
      <div
        className="absolute inset-0"
        style={{
          opacity: 0.5,
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(120,98,70,0.07) 0 1px, transparent 1px 7px), repeating-linear-gradient(90deg, rgba(120,98,70,0.07) 0 1px, transparent 1px 7px)',
        }}
      />
      <div
        className="absolute"
        style={{ left: '-10%', top: '-45%', width: '70%', height: '100%', background: 'radial-gradient(closest-side, rgba(255,250,240,0.7), rgba(255,250,240,0))' }}
      />
    </div>
  ),
  copy: (
    <>
      <Index n="04" color="#8A5A3C" />
      <Copy place={at(5, 16)} placeSm={at(6, 15)} fs={5.2} fsSm={6.6} depth={0.55}>
        <p className="m-0 font-wove-display font-normal tracking-[-0.02em] text-[#2B2622]" style={{ lineHeight: 1 }}>
          Wovenward
        </p>
        <div className="mt-[1.7cqw] h-[0.28cqw] w-[4.6cqw] bg-[#A9654A]" />
        <p className="m-0 mt-[1.7cqw] max-sm:hidden font-body font-medium uppercase tracking-[0.2em] text-[#5A4F44]" style={{ fontSize: 'max(9px, 0.24em)', lineHeight: 1.7 }}>
          Clothing · Knitwear
          <br />
          Everyday
        </p>
      </Copy>
    </>
  ),
  layers: [
    layer({
      key: 'desktop',
      kind: 'laptop',
      src: `${base}/wovenward-desktop-1000.webp`,
      width: 1000,
      height: 625,
      depth: 0.8,
      z: 2,
      behind: true,
      place: at(33, 12, 57),
      placeSm: at(8, 33, 84),
      rest: 'perspective(1500px) rotateY(-9deg) rotateX(3deg)',
    }),
    layer({
      key: 'mobile',
      kind: 'phone',
      src: `${base}/wovenward-mobile-380.webp`,
      width: 380,
      height: 822,
      depth: 1.1,
      z: 3,
      place: at(79, 22, 13.5),
      placeSm: at(68, 40, 21),
      rest: 'perspective(1500px) rotateY(-9deg) rotateX(3deg)',
    }),
  ],
}

/* 05 · Porchlight: the rental concept's cream, forest and Fraunces voice. */
const porchlight: ShowcaseArt = {
  description: 'Porchlight rental search on a laptop and phone over a warm cream field.',
  shadow: '42, 61, 48',
  background: (
    <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #FCF9F2 0%, #E7EFE9 100%)' }}>
      <div className="absolute" style={{ right: '-15%', bottom: '-55%', width: '80%', height: '125%', borderRadius: '50%', background: '#24563F', opacity: 0.12 }} />
      <div className="absolute" style={{ left: '-20%', top: '-45%', width: '60%', height: '100%', borderRadius: '50%', background: '#B8893A', opacity: 0.12 }} />
    </div>
  ),
  copy: <><Index n="05" color="#845D17" /><Copy place={at(5, 16)} placeSm={at(6, 15)} fs={5.3} fsSm={6.8} depth={0.55}><p className="m-0 font-porch-display font-semibold tracking-[-0.04em] text-[#24563F]" style={{ lineHeight: 0.96 }}>Porchlight</p><div className="mt-[1.7cqw] h-[0.28cqw] w-[4.6cqw] bg-[#B8893A]" /><p className="m-0 mt-[1.7cqw] max-sm:hidden font-body font-medium uppercase tracking-[0.2em] text-[#5A544B]" style={{ fontSize: 'max(9px, 0.24em)' }}>Rental discovery<br />· Tour requests</p></Copy></>,
  layers: [
    layer({ key: 'desktop', kind: 'laptop', src: `${base}/porchlight-desktop-760.webp`, width: 760, height: 475, depth: 0.8, z: 2, behind: true, place: at(32, 12, 58), placeSm: at(7, 34, 85), rest: 'perspective(1500px) rotateY(-8deg) rotateX(3deg)' }),
    layer({ key: 'mobile', kind: 'phone', src: `${base}/porchlight-mobile-300.webp`, width: 300, height: 649, depth: 1.1, z: 3, place: at(79, 22, 13.5), placeSm: at(68, 40, 21), rest: 'perspective(1500px) rotateY(-8deg) rotateX(3deg)' }),
  ],
}

/* 06 · AIC Museum Experience: burgundy identity, real follow-up cards and art. */
const aicMuseumExperience: ShowcaseArt = {
  description: 'Follow-up cards for an Art Institute of Chicago museum experience, fanned over Seurat’s A Sunday on La Grande Jatte.',
  shadow: '65, 24, 34',
  background: <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #F8F0E6 0%, #EAD9CC 100%)' }}><div className="absolute" style={{ left: '-16%', bottom: '-80%', width: '100%', height: '130%', borderRadius: '50%', background: '#7F2A3A', opacity: 0.12 }} /></div>,
  copy: <><Index n="06" color="#7F2A3A" /><Copy place={at(5, 16)} placeSm={at(6, 15)} fs={4.6} fsSm={5.9} depth={0.55}><p className="m-0 font-type-display font-semibold tracking-[-0.03em] text-[#54212C]" style={{ lineHeight: 0.94 }}>AIC Museum<br />Experience</p><div className="mt-[1.7cqw] h-[0.28cqw] w-[4.6cqw] bg-[#7F2A3A]" /><p className="m-0 mt-[1.7cqw] max-sm:hidden font-body font-medium uppercase tracking-[0.2em] text-[#754B50]" style={{ fontSize: 'max(9px, 0.24em)' }}>Museum visit<br />· Follow-up</p></Copy></>,
  layers: [
    layer({ key: 'artwork', kind: 'plate', src: `${base}/aic-seurat-620.webp`, width: 620, height: 415, depth: 0.65, z: 1, behind: true, place: at(44, 18, 50), placeSm: at(31, 36, 62), rest: 'rotate(5deg)' }),
    layer({ key: 'event', kind: 'card', src: `${base}/aic-event-discovery-480.webp`, width: 480, height: 456, depth: 0.85, z: 2, behind: true, place: at(57, 12, 29), placeSm: at(54, 27, 34), rest: 'rotate(7deg)' }),
    layer({ key: 'keepsake', kind: 'card', src: `${base}/aic-keepsake-480.webp`, width: 480, height: 456, depth: 1, z: 3, place: at(48, 24, 29), placeSm: at(42, 43, 34), rest: 'rotate(-4deg)' }),
    layer({ key: 'guest', kind: 'card', src: `${base}/aic-guest-access-480.webp`, width: 480, height: 456, depth: 1.1, z: 4, place: at(68, 30, 26), placeSm: at(64, 49, 31), rest: 'rotate(4deg)' }),
  ],
}

/* 07 · Typography Systems: safe full pages only, set as loose paper sheets. */
const typographySystems: ShowcaseArt = {
  description: 'Safe full pages from the Typography Systems studies: the ONE-X cover, a Kuma Lab lecture page and the ONE-X introduction.',
  shadow: '48, 35, 31',
  background: <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #F4F1E9 0%, #E7E0D6 100%)' }}><div className="absolute" style={{ right: '-14%', top: '-55%', width: '75%', height: '130%', borderRadius: '50%', background: '#7D1C24', opacity: 0.1 }} /></div>,
  copy: <><Index n="07" color="#7D1C24" /><Copy place={at(5, 16)} placeSm={at(6, 15)} fs={4.9} fsSm={6.1} depth={0.55}><p className="m-0 font-type-display font-semibold tracking-[-0.035em] text-[#141414]" style={{ lineHeight: 0.94 }}>Typography<br /><span className="text-[#7D1C24]">Systems</span></p><div className="mt-[1.7cqw] h-[0.28cqw] w-[4.6cqw] bg-[#7D1C24]" /><p className="m-0 mt-[1.7cqw] max-sm:hidden font-body font-medium uppercase tracking-[0.2em] text-[#5E5550]" style={{ fontSize: 'max(9px, 0.24em)' }}>Editorial studies<br />· Two books</p></Copy></>,
  layers: [
    layer({ key: 'kuma', kind: 'page', src: `${base}/type-kuma-lab-400.webp`, width: 400, height: 550, depth: 0.8, z: 2, behind: true, place: at(50, 10, 25), placeSm: at(38, 26, 31), rest: 'rotate(6deg)' }),
    layer({ key: 'cover', kind: 'page', src: `${base}/type-one-x-cover-400.webp`, width: 400, height: 550, depth: 1, z: 3, place: at(65, 18, 25), placeSm: at(54, 34, 31), rest: 'rotate(-3deg)' }),
    layer({ key: 'intro', kind: 'page', src: `${base}/type-one-x-intro-520.webp`, width: 520, height: 358, depth: 1.1, z: 4, place: at(49, 33, 37), placeSm: at(35, 52, 49), rest: 'rotate(-8deg)' }),
  ],
}

export const showcaseArt: Record<string, ShowcaseArt> = {
  'backwater-journal': backwater,
  bayvelto,
  'afterglow-cinema': afterglow,
  wovenward,
  porchlight,
  'aic-museum-experience': aicMuseumExperience,
  'typography-systems': typographySystems,
}
