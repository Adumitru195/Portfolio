import type { ReactNode } from 'react'

/** A layer's place on the stage, in cqw (1cqw = 1% of the stage's width). */
export interface LayerPlacement {
  l: number
  t: number
  w: number
}

export interface ShowcaseLayer {
  key: string
  kind: 'phone' | 'laptop' | 'card' | 'plate' | 'page'
  src: string
  width: number
  height: number
  /** Parallax strength: small for the background, larger for what is nearer. */
  depth: number
  z: number
  place: LayerPlacement
  /** Replaces `place` below 40rem (phones), where the stage is 4:3. */
  placeSm?: LayerPlacement
  /** The resting rotation or perspective, as a CSS transform. */
  rest?: string
  /** A device behind another: it lifts less on hover. */
  behind?: boolean
}

/** Everything that makes one project's thumbnail its own. */
export interface ShowcaseArt {
  /** Preview description for screen readers (the visuals are decorative). */
  description: string
  /** `r, g, b` of the tinted shadow under the devices. */
  shadow: string
  background: ReactNode
  copy: ReactNode
  layers: ShowcaseLayer[]
}
