import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight } from '@phosphor-icons/react'
import { staggerContainer, fadeUp } from '@/lib/motion'
import { heroCopy } from '@/data/hero'
import { sectionTo, useSiteNavigation } from '@/hooks/useSiteNavigation'
import HeroSculpture from '@/components/hero/HeroSculpture'

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent'

/**
 * The homepage opening: an editorial column of copy on the left and the
 * real-time woven-metal sculpture on the right. On desktop the sculpture
 * sits behind the copy and bleeds off the right edge; on phones and tablets
 * it follows the copy as a cropped band. It never takes pointer events and
 * the copy never waits on it.
 */
export default function Hero() {
  const { goToSection } = useSiteNavigation()
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden px-6 pt-28 md:px-10 md:pt-32 lg:flex lg:min-h-[min(100dvh,54rem)] lg:items-center lg:pb-12 lg:pt-24"
    >

      <div className="content-wide relative z-10 lg:grid lg:grid-cols-12">
        <motion.div className="lg:col-span-6 xl:col-span-8" variants={staggerContainer} initial="hidden" animate="visible">
          <motion.p
            variants={fadeUp}
            className="mb-8 text-xs font-medium uppercase tracking-[0.18em] text-text-secondary md:mb-10"
          >
            {heroCopy.eyebrow}
          </motion.p>

          <motion.h1
            id="hero-heading"
            variants={fadeUp}
            className="mb-8 md:mb-10 font-display text-[clamp(3rem,1.4rem+7.4vw,5.25rem)] lg:text-[clamp(3.75rem,1rem+5.4vw,7rem)] xl:text-[clamp(3.5rem,4.9vw,7.25rem)] font-bold text-balance leading-[0.95] tracking-[-0.035em] text-text-primary md:mb-10"
          >
            {heroCopy.headline.map((line, i) => (
              <span key={line} className={`block xl:whitespace-nowrap ${i === heroCopy.headline.length - 1 ? 'text-cobalt' : ''}`}>
                {line}
              </span>
            ))}
          </motion.h1>

          <motion.p variants={fadeUp} className="max-w-[30rem] text-pretty text-base leading-relaxed text-text-secondary md:text-lg">
            {heroCopy.description}
          </motion.p>

          <motion.div variants={fadeUp} className="mt-9 flex flex-wrap items-center gap-3 sm:gap-4 md:mt-10">
            <Link
              to={sectionTo('work')}
              state={{ scrollTo: 'work' }}
              onClick={(e) => goToSection(e, 'work')}
              className={`group inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-white transition-colors duration-200 hover:bg-accent-dim ${focusRing}`}
            >
              {heroCopy.primaryCta}
              <ArrowRight
                size={14}
                weight="bold"
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none"
              />
            </Link>
            <Link
              to={sectionTo('contact')}
              state={{ scrollTo: 'contact' }}
              onClick={(e) => goToSection(e, 'contact')}
              className={`inline-flex min-h-[44px] items-center rounded-full border border-cobalt px-6 text-sm font-medium text-cobalt transition-colors duration-200 hover:bg-cobalt-soft hover:text-cobalt-deep ${focusRing}`}
            >
              {heroCopy.secondaryCta}
            </Link>
          </motion.div>

          <motion.p variants={fadeUp} className="mt-10 max-w-[26rem] text-pretty border-t border-ink/10 pt-5 text-sm text-text-muted md:mt-16">
            {heroCopy.attribution}
          </motion.p>
        </motion.div>
      </div>
      <HeroSculpture className="-mx-6 mt-8 h-[26rem] sm:h-[30rem] md:-mx-10 lg:absolute lg:inset-y-0 lg:left-auto lg:right-0 lg:mx-0 lg:mt-0 lg:h-auto lg:w-[58%] xl:w-[52%] lg:[mask-image:linear-gradient(to_right,transparent_0%,transparent_20%,#000_50%)]" />
    </section>
  )
}
