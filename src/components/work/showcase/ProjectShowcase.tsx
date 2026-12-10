import { useId } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from '@phosphor-icons/react'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useReducedMotionPreference } from '@/hooks/useReducedMotionPreference'
import { useShowcaseMotion } from '@/components/work/showcase/useShowcaseMotion'
import type { ShowcaseArt, ShowcaseLayer } from '@/components/work/showcase/types'

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent'

type Vars = CSSProperties & Record<`--${string}`, string | number | undefined>

function layerStyle(layer: ShowcaseLayer): Vars {
  const sm = layer.placeSm
  return {
    '--l': `${layer.place.l}cqw`,
    '--t': `${layer.place.t}cqw`,
    '--w': `${layer.place.w}cqw`,
    '--l-sm': sm ? `${sm.l}cqw` : undefined,
    '--t-sm': sm ? `${sm.t}cqw` : undefined,
    '--w-sm': sm ? `${sm.w}cqw` : undefined,
    '--r': layer.rest,
    zIndex: layer.z,
  }
}

function Device({ layer, eager }: { layer: ShowcaseLayer; eager: boolean }) {
  const image = (
    <img
      src={layer.src}
      alt=""
      width={layer.width}
      height={layer.height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
    />
  )
  return (
    <div className={`sc-layer sc-device ${layer.behind ? 'sc-device-back' : ''}`} style={layerStyle(layer)}>
      <div data-depth={layer.depth}>
        {layer.kind === 'phone' ? (
          <div className="sc-phone">{image}</div>
        ) : layer.kind === 'laptop' ? (
          <div>
            <div className="sc-laptop-screen">{image}</div>
            <div className="sc-laptop-base" />
          </div>
        ) : (
          <div className={layer.kind === 'card' ? 'sc-art-card' : `sc-${layer.kind}`}>{image}</div>
        )}
      </div>
    </div>
  )
}

interface ProjectShowcaseProps {
  id: string
  title: string
  /** Category line under the title, from the project's own data. */
  label: string
  /** Release status ("Released product", "Personal concept"). */
  kind: string
  art: ShowcaseArt
  /** Load the screenshots now instead of lazily (set when the section is near). */
  eager: boolean
  size?: 'default' | 'compact'
  /** Extra content under the card, outside the link (e.g. a map credit). */
  children?: React.ReactNode
}

/**
 * One project in "Selected work": a layered, art-directed thumbnail with the
 * project's information beneath it, the whole card being one link.
 *
 * The stage is purely visual (`aria-hidden`); the same facts are in the text
 * below, and a short preview description is attached for screen readers. On
 * a fine pointer with motion allowed the stage tilts a few degrees toward
 * the pointer and its layers drift at different depths (useShowcaseMotion);
 * everywhere else, including touch and reduced motion, the composition stays
 * still and complete.
 */
export default function ProjectShowcase({ id, title, label, kind, art, eager, size = 'default', children }: ProjectShowcaseProps) {
  const uid = useId()
  const reduced = useReducedMotionPreference()
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)')
  const stageRef = useShowcaseMotion(finePointer && !reduced)
  const titleId = `${uid}-title`
  const descId = `${uid}-desc`

  return (
    <article>
      <Link
        to={`/project/${id}`}
        aria-labelledby={titleId}
        aria-describedby={descId}
        className={`sc-card group block rounded-[20px] ${focusRing}`}
      >
        <div ref={stageRef} className="sc-stage" aria-hidden="true" style={{ '--sc-shadow': art.shadow } as Vars}>
          <div data-tilt className="sc-tilt">
            <div className="sc-fill" data-depth={0.25}>
              {art.background}
            </div>
            {art.copy}
            {art.layers.map((layer) => (
              <Device key={layer.key} layer={layer} eager={eager} />
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <h3
              id={titleId}
              className={`font-display font-bold tracking-[-0.02em] text-text-primary transition-colors duration-200 group-hover:text-cobalt group-focus-visible:text-cobalt ${size === 'compact' ? 'text-xl md:text-2xl' : 'text-2xl md:text-[1.75rem]'}`}
            >
              {title}
            </h3>
            <p className="mt-1.5 text-sm text-text-secondary">{label}</p>
          </div>
          <ArrowRight
            size={22}
            aria-hidden="true"
            className="sc-arrow mt-1.5 shrink-0 text-text-muted transition-colors duration-200 group-hover:text-cobalt group-focus-visible:text-cobalt"
          />
        </div>
        <p className="mt-3 inline-block rounded-full border border-ink/15 px-3 py-1 text-xs font-medium text-text-secondary">
          {kind}
        </p>
        <span id={descId} className="sr-only">
          Preview: {art.description}
        </span>
      </Link>
      {children}
    </article>
  )
}
