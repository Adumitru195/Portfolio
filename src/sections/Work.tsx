import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { staggerContainer, fadeUp } from '@/lib/motion'
import { projects } from '@/data/projects'
import { workFolders } from '@/data/work-folders'
import { moreWork, selectedWork, workSection } from '@/data/work'
import MapAttribution from '@/components/MapAttribution'
import ProjectShowcase from '@/components/work/showcase/ProjectShowcase'
import { showcaseArt } from '@/components/work/showcase/art'
import { useReveal } from '@/hooks/useReveal'

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent'

const byId = (id: string) => projects.find((p) => p.id === id)
const featured = selectedWork.flatMap((id) => {
  const project = byId(id)
  const folder = workFolders[id]
  return project && folder && showcaseArt[id] ? [{ project, folder }] : []
})
const more = moreWork.order.flatMap((id) => {
  const project = byId(id)
  const folder = workFolders[id]
  return project && folder && showcaseArt[id] ? [{ project, folder }] : []
})

/**
 * "Selected work": the four featured projects as a two-column grid of
 * art-directed, layered thumbnails (ProjectShowcase), followed by three
 * quieter supporting showcases so every case study stays one click away.
 * Screenshots load lazily until the section is near, so they are ready when
 * it scrolls into view.
 */
export default function Work() {
  const headerReveal = useReveal({ once: true, margin: '-10% 0px' })
  const sectionRef = useRef<HTMLElement>(null)
  const [near, setNear] = useState(() => !('IntersectionObserver' in window))

  useEffect(() => {
    const el = sectionRef.current
    if (near || !el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true)
      },
      { rootMargin: '800px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [near])

  return (
    <section ref={sectionRef} id="work" aria-labelledby="work-heading" className="section-space">
      <div className="px-6 md:px-10">
       <div className="content-wide">
        <motion.header
          variants={staggerContainer}
          {...headerReveal}
          className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-12"
        >
          <motion.div variants={fadeUp} className="lg:col-span-7">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">{workSection.label}</p>
            <h2
              id="work-heading"
              className="mt-6 font-display text-[clamp(2.5rem,1.3rem+3.6vw,4.75rem)] font-bold leading-[1.02] tracking-[-0.035em] text-text-primary"
            >
              {workSection.heading}
            </h2>
          </motion.div>
          <motion.div variants={fadeUp} className="flex flex-col gap-6 lg:col-span-4 lg:col-start-9 lg:self-end">
            <p className="max-w-[30rem] text-pretty text-base leading-relaxed text-text-secondary md:text-lg">
              {workSection.intro}
            </p>
          </motion.div>
        </motion.header>
       </div>
      </div>

      <div className="mt-10 px-6 md:mt-12 md:px-10">
        <div className="content-wide">
          <ul role="list" aria-label={workSection.gridLabel} className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-12 p-0 md:grid-cols-2 lg:gap-x-10 lg:gap-y-16">
            {featured.map(({ project, folder }) => (
              <li key={project.id}>
                <ProjectShowcase
                  id={project.id}
                  title={project.title}
                  label={folder.label}
                  kind={folder.kind}
                  art={showcaseArt[project.id]}
                  eager={near}
                />
              </li>
            ))}
          </ul>
          <MapAttribution subject="Backwater Journal: map in the Explore screen" className="mt-8 text-text-muted" linkClassName={focusRing} />
        </div>
      </div>

      <div className="mt-14 px-6 md:mt-16 md:px-10">
       <div className="content-wide">
        <div className="border-t border-ink/10 pt-10">
          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">{moreWork.label}</h3>
            <p className="mt-3 max-w-[34rem] text-pretty text-base leading-relaxed text-text-secondary">{moreWork.intro}</p>
          </div>
          <ul role="list" aria-label={moreWork.gridLabel} className="mt-8 m-0 grid list-none grid-cols-1 gap-x-6 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
            {more.map(({ project, folder }) => (
              <li key={project.id}>
                <ProjectShowcase
                  id={project.id}
                  title={project.title}
                  label={folder.label}
                  kind={folder.kind}
                  art={showcaseArt[project.id]}
                  eager={near}
                  size="compact"
                />
              </li>
            ))}
          </ul>
        </div>
       </div>
      </div>
    </section>
  )
}
