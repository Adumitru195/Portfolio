import { useParams, Link, Navigate } from 'react-router-dom'
import { useState, useEffect, Suspense, lazy } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from '@phosphor-icons/react'
import { projects } from '@/data/projects'
import Tag from '@/components/Tag'
import AccentLine from '@/components/AccentLine'
import ScrollProgress from '@/components/ScrollProgress'
import Footer from '@/components/Footer'
import SheenCard from '@/components/SheenCard'
import WebGLBoundary from '@/components/WebGLBoundary'
import WaveFallback from '@/components/WaveFallback'
import { fadeUp, staggerContainer, lineReveal, imageReveal } from '@/lib/motion'
import type { CaseStudySection, CompareRow } from '@/types'

// Backwater, Bayvelto, AIC, Porchlight, Afterglow, Wovenward and Typography Systems have their own art-directed
// presentations, each loaded only on its route.
const PorchlightCaseStudy = lazy(() => import('@/pages/PorchlightCaseStudy'))
const AfterglowCaseStudy = lazy(() => import('@/pages/AfterglowCaseStudy'))
const WovenwardCaseStudy = lazy(() => import('@/pages/WovenwardCaseStudy'))
const TypographySystemsCaseStudy = lazy(() => import('@/pages/TypographySystemsCaseStudy'))
const AicCaseStudy = lazy(() => import('@/pages/AicCaseStudy'))
const BackwaterCaseStudy = lazy(() => import('@/pages/BackwaterCaseStudy'))
const BayveltoCaseStudy = lazy(() => import('@/pages/BayveltoCaseStudy'))

// Old project routes that now point to their replacements.
const REDIRECTS: Record<string, string> = {
  'sustained-company': 'wovenward',
}

// Lazy-loaded full-page Three.js backdrop: the site's wave layer, extended to
// follow the reader through the whole case study.
const CaseStudyBackdrop = lazy(() => import('@/components/CaseStudyBackdrop'))

function FullGalleryImages({ section }: { section: CaseStudySection }) {
  const [expanded, setExpanded] = useState(false)
  const [lightboxIdx, setLightboxIdx] = useState(-1)

  const images = section.images ?? []
  const captions = section.captions ?? []
  const preview = section.previewImages ?? images.slice(0, 4)
  const displayed = expanded ? images : preview
  const lightboxOpen = lightboxIdx >= 0
  const closeLightbox = () => setLightboxIdx(-1)

  useEffect(() => {
    if (!lightboxOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox()
      if (e.key === 'ArrowRight') setLightboxIdx((i) => Math.min(i + 1, images.length - 1))
      if (e.key === 'ArrowLeft') setLightboxIdx((i) => Math.max(i - 1, 0))
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [lightboxOpen, images.length])

  if (images.length === 0) return null

  return (
    <div className="mt-6">
      {/* Preview or expanded grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        {displayed.map((src) => {
          const fullIdx = images.indexOf(src)
          const caption = captions[fullIdx] ?? ''
          return (
            <button
              key={src}
              onClick={() => setLightboxIdx(fullIdx >= 0 ? fullIdx : 0)}
              className="group block rounded-xl overflow-hidden border border-subtle hover:border-text-muted transition-colors duration-200 text-left"
              aria-label={caption ? `View: ${caption}` : 'Open layout in lightbox'}
            >
              <div className="overflow-hidden">
                <img
                  src={src}
                  alt={caption || 'Typography layout study'}
                  className="w-full block group-hover:scale-[1.02] transition-transform duration-500"
                />
              </div>
              {caption && (
                <p className="px-3 py-2.5 text-xs text-text-muted border-t border-subtle">{caption}</p>
              )}
            </button>
          )
        })}
      </div>

      {/* Expand / collapse button */}
      <button
        onClick={() => setExpanded((e) => !e)}
        className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-text-primary border border-subtle hover:border-text-muted px-5 py-2.5 rounded-full transition-colors duration-200"
      >
        {expanded ? 'Show Fewer Layouts' : `View All ${images.length} Layouts`}
      </button>

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4 md:p-8"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label="Layout lightbox"
        >
          <div className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-white/40 text-xs font-mono">{lightboxIdx + 1} / {images.length}</span>
              <button
                onClick={closeLightbox}
                className="flex items-center gap-1.5 text-white/60 hover:text-white text-sm transition-colors"
                aria-label="Close lightbox"
              >
                <X size={16} weight="bold" /> Close
              </button>
            </div>

            <div className="rounded-xl overflow-hidden bg-white">
              <img
                src={images[lightboxIdx]}
                alt={captions[lightboxIdx] || `Typography layout study, page ${lightboxIdx + 1}`}
                className="w-full max-h-[68vh] object-contain block"
              />
            </div>

            {captions[lightboxIdx] && (
              <p className="text-white/60 text-sm mt-3 text-center">{captions[lightboxIdx]}</p>
            )}

            <div className="flex items-center gap-3 mt-4">
              <button
                onClick={() => setLightboxIdx((i) => Math.max(0, i - 1))}
                disabled={lightboxIdx === 0}
                className="flex items-center gap-1.5 text-white/60 hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-colors text-sm shrink-0"
                aria-label="Previous layout"
              >
                <ArrowLeft size={15} /> Prev
              </button>

              <div className="flex-1 overflow-x-auto">
                <div className="flex gap-1.5 justify-center">
                  {images.map((src, i) => (
                    <button
                      key={i}
                      onClick={() => setLightboxIdx(i)}
                      className={`shrink-0 w-10 h-7 rounded overflow-hidden border-2 transition-all duration-150 ${
                        i === lightboxIdx ? 'border-white opacity-100' : 'border-transparent opacity-40 hover:opacity-70'
                      }`}
                      aria-label={captions[i] ?? `Page ${i + 1}`}
                    >
                      <img src={src} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setLightboxIdx((i) => Math.min(images.length - 1, i + 1))}
                disabled={lightboxIdx === images.length - 1}
                className="flex items-center gap-1.5 text-white/60 hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-colors text-sm shrink-0"
                aria-label="Next layout"
              >
                Next <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function SectionImages({ section }: { section: CaseStudySection }) {
  if (!section.images || section.images.length === 0) return null

  const revealProps = {
    variants: imageReveal,
    initial: 'hidden' as const,
    whileInView: 'visible' as const,
    viewport: { once: true, margin: '-10%' },
  }

  if (section.imageLayout === 'single') {
    return (
      <motion.div {...revealProps} className="mt-6 rounded-xl overflow-hidden border border-subtle">
        <img
          src={section.images[0]}
          alt={section.title}
          className="w-full object-contain bg-surface"
        />
      </motion.div>
    )
  }

  if (section.imageLayout === 'gallery') {
    return (
      <div className="mt-6 flex flex-col gap-4">
        {section.images.map((src, i) => (
          <motion.div {...revealProps} key={i} className="rounded-xl overflow-hidden border border-subtle">
            <img
              src={src}
              alt={`${section.title} ${i + 1}`}
              className="w-full object-contain bg-surface"
            />
          </motion.div>
        ))}
      </div>
    )
  }

  if (section.imageLayout === 'grid-2') {
    return (
      <div className="mt-6 grid grid-cols-2 gap-4">
        {section.images.map((src, i) => (
          <motion.img
            {...revealProps}
            key={i}
            src={src}
            alt={`${section.title} ${i + 1}`}
            className="w-full block rounded-xl"
          />
        ))}
      </div>
    )
  }

  // grid (3-col)
  return (
    <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-3">
      {section.images.map((src, i) => (
        <motion.div {...revealProps} key={i} className="rounded-xl overflow-hidden border border-subtle">
          <img
            src={src}
            alt={`${section.title} ${i + 1}`}
            className="w-full block"
          />
        </motion.div>
      ))}
    </div>
  )
}

function CompareRows({ rows }: { rows: CompareRow[] }) {
  const revealProps = {
    variants: imageReveal,
    initial: 'hidden' as const,
    whileInView: 'visible' as const,
    viewport: { once: true, margin: '-10%' },
  }

  return (
    <div className="mt-8 flex flex-col gap-12">
      {rows.map((row) => (
        <div key={row.label}>
          <p className="text-xs text-text-muted uppercase tracking-widest mb-4">{row.label}</p>
          <div className={`grid grid-cols-2 gap-4 md:gap-6 items-start ${row.narrow ? 'max-w-xl' : ''}`}>
            {[
              { src: row.before, alt: row.beforeAlt, tag: 'Before', after: false },
              { src: row.after, alt: row.afterAlt, tag: 'After', after: true },
            ].map((item) => (
              <motion.figure {...revealProps} key={item.tag} className="m-0">
                <figcaption className="mb-2.5">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                      item.after
                        ? 'bg-accent-highlight text-accent-dim'
                        : 'bg-surface border border-subtle text-text-secondary'
                    }`}
                  >
                    {item.tag}
                  </span>
                </figcaption>
                <div className="rounded-xl overflow-hidden border border-subtle bg-surface">
                  <img src={item.src} alt={item.alt} className="w-full block" loading="lazy" />
                </div>
              </motion.figure>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// Every case study ends with the shared site footer, rendered once here.
export default function CaseStudy() {
  return (
    <>
      <CaseStudyPage />
      <Footer />
    </>
  )
}

function CaseStudyPage() {
  const { id } = useParams<{ id: string }>()
  if (id === 'backwater-journal') {
    return (
      <Suspense fallback={<div className="min-h-[100dvh] bg-[#F4F1EA]" />}>
        <BackwaterCaseStudy />
      </Suspense>
    )
  }
  if (id === 'bayvelto') {
    return (
      <Suspense fallback={<div className="min-h-[100dvh] bg-bay-paper" />}>
        <BayveltoCaseStudy />
      </Suspense>
    )
  }
  if (id === 'aic-museum-experience') {
    return (
      <Suspense fallback={<div className="min-h-[100dvh] bg-[#F6F2EB]" />}>
        <AicCaseStudy />
      </Suspense>
    )
  }
  if (id === 'porchlight') {
    return (
      <Suspense fallback={<div className="min-h-[100dvh] bg-porch-cream" />}>
        <PorchlightCaseStudy />
      </Suspense>
    )
  }
  if (id && REDIRECTS[id]) {
    return <Navigate to={`/project/${REDIRECTS[id]}`} replace />
  }
  if (id === 'wovenward') {
    return (
      <Suspense fallback={<div className="min-h-[100dvh] bg-wove-porcelain" />}>
        <WovenwardCaseStudy />
      </Suspense>
    )
  }
  if (id === 'typography-systems') {
    return (
      <Suspense fallback={<div className="min-h-[100dvh] bg-type-paper" />}>
        <TypographySystemsCaseStudy />
      </Suspense>
    )
  }
  if (id === 'afterglow-cinema') {
    return (
      <Suspense fallback={<div className="min-h-[100dvh] bg-glow-bg" />}>
        <AfterglowCaseStudy />
      </Suspense>
    )
  }
  return <StandardCaseStudy key={id} id={id} />
}

function StandardCaseStudy({ id }: { id: string | undefined }) {
  const project = projects.find((p) => p.id === id)

  if (!project) {
    return (
      <main className="min-h-[100dvh] flex flex-col items-center justify-center gap-4 px-6">
        <h1 className="font-display text-2xl font-bold text-text-primary">Project not found</h1>
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center rounded-sm text-sm text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          ← Back home
        </Link>
      </main>
    )
  }

  const sectionIds = project.sections?.map((s) => s.id) ?? []

  const [activeSection, setActiveSection] = useState<string>(sectionIds[0] ?? '')

  useEffect(() => {
    if (sectionIds.length === 0) return
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id)
        })
      },
      { rootMargin: '-20% 0px -70% 0px' },
    )
    sectionIds.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [sectionIds.join(',')])

  return (
    <div className="relative min-h-[100dvh] bg-bg">
      <ScrollProgress />

      {/* Ambient Three.js backdrop, fixed behind the content for the whole page */}
      <WebGLBoundary
        fallback={
          <div className="fixed inset-0 pointer-events-none" aria-hidden="true">
            <WaveFallback opacity={0.14} />
          </div>
        }
      >
        <Suspense fallback={null}>
          <CaseStudyBackdrop />
        </Suspense>
      </WebGLBoundary>

      {/* Back nav */}
      <nav className="relative z-10 px-6 md:px-10 py-6 border-b border-subtle">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors text-sm"
        >
          <ArrowLeft size={16} />
          Back to work
        </Link>
      </nav>

      <main className="relative z-10 px-6 md:px-10 py-16 md:py-24 max-w-4xl mx-auto">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {/* Header */}
          <motion.div variants={fadeUp} className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <AccentLine />
              <span className="text-xs text-text-muted uppercase tracking-widest">{project.year} · {project.role}</span>
            </div>
            <h1 className="font-display font-black text-4xl md:text-6xl tracking-tightest text-text-primary mb-3">
              <span className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
                <motion.span variants={lineReveal} className="block">{project.title}</motion.span>
              </span>
            </h1>
            <p className="text-text-secondary text-lg md:text-xl mb-6">{project.subtitle}</p>
            <div className="flex flex-wrap items-center gap-2 mb-8">
              {project.tags.map((tag) => (
                <Tag key={tag} label={tag} />
              ))}
              {project.link && (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-surface bg-accent hover:bg-accent-dim px-4 py-1.5 rounded-full transition-colors duration-200"
                >
                  Visit website <ArrowUpRight size={14} weight="bold" />
                </a>
              )}
            </div>
            {project.details && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-subtle">
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-widest mb-1">Role</p>
                  <p className="text-sm text-text-primary font-medium">{project.role}</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-widest mb-1">Timeline</p>
                  <p className="text-sm text-text-primary font-medium">{project.details.timeline}</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-widest mb-1">Tools</p>
                  <p className="text-sm text-text-primary font-medium">{project.details.tools}</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-widest mb-1">Platform</p>
                  <p className="text-sm text-text-primary font-medium">{project.details.platform}</p>
                </div>
              </div>
            )}
          </motion.div>

          {/* Cover image */}
          {project.image && (
            <motion.div variants={fadeUp} className="mb-16 rounded-2xl overflow-hidden border border-subtle">
              <img
                src={project.image}
                alt={project.title}
                className="w-full object-cover"
                style={{ maxHeight: '480px', objectPosition: 'top' }}
              />
            </motion.div>
          )}

          {/* Overview: problem + goal + solution */}
          {(project.problem || project.goal || project.solution) && (
            <motion.div
              variants={fadeUp}
              className={`mb-16 grid grid-cols-1 gap-6 ${project.solution ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}
            >
              {project.problem && (
                <SheenCard className="p-6 rounded-2xl border border-subtle bg-surface">
                  <p className="text-xs text-text-muted uppercase tracking-widest mb-3">Problem</p>
                  <p className="text-text-secondary text-sm leading-relaxed">{project.problem}</p>
                </SheenCard>
              )}
              {project.goal && (
                <SheenCard className="p-6 rounded-2xl border border-subtle bg-surface">
                  <p className="text-xs text-text-muted uppercase tracking-widest mb-3">Goal</p>
                  <p className="text-text-secondary text-sm leading-relaxed">{project.goal}</p>
                </SheenCard>
              )}
              {project.solution && (
                <SheenCard className="p-6 rounded-2xl border border-subtle bg-surface">
                  <p className="text-xs text-text-muted uppercase tracking-widest mb-3">Solution</p>
                  <p className="text-text-secondary text-sm leading-relaxed">{project.solution}</p>
                </SheenCard>
              )}
            </motion.div>
          )}

          {/* Jump nav */}
          {sectionIds.length > 0 && (
            <motion.div variants={fadeUp} className="mb-16 p-6 rounded-2xl border border-subtle bg-surface">
              <p className="text-xs text-text-muted uppercase tracking-widest mb-4">Jump to</p>
              <div className="flex flex-wrap gap-2">
                {project.sections!.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth' })}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                      activeSection === s.id
                        ? 'border-text-primary bg-text-primary text-surface font-semibold'
                        : 'border-subtle text-text-secondary hover:text-text-primary hover:border-text-muted'
                    }`}
                  >
                    {s.title}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Sections — each reveals on scroll for a consistent feel across projects */}
        {project.sections?.map((section) => (
          <motion.section
            key={section.id}
            id={section.id}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-15%' }}
            className="mb-24 scroll-mt-24"
          >
              <div className="flex items-center gap-4 mb-8">
                <div className="h-px flex-1 bg-subtle" />
                <h2 className="font-display font-bold text-2xl md:text-3xl text-text-primary tracking-tight whitespace-nowrap">
                  {section.title}
                </h2>
                <div className="h-px flex-1 bg-subtle" />
              </div>

              {section.body && (
                <p className="text-text-secondary text-base leading-loose">{section.body}</p>
              )}

              {/* Chips layout */}
              {section.sectionStyle === 'chips' && section.items && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {section.items.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium bg-surface border border-subtle text-text-secondary"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}

              {/* Numbered cards layout */}
              {section.sectionStyle === 'numbered-cards' && section.items && (
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {section.items.map((item, i) => {
                    const dashIdx = item.indexOf(' — ')
                    const title = dashIdx >= 0 ? item.slice(0, dashIdx) : item
                    const body = dashIdx >= 0 ? item.slice(dashIdx + 3) : ''
                    return (
                      <SheenCard key={i} className="p-6 rounded-2xl border border-subtle bg-surface">
                        <p className="font-mono text-xs text-accent font-bold mb-3">0{i + 1}</p>
                        <h3 className="font-display font-semibold text-text-primary mb-2">{title}</h3>
                        {body && <p className="text-text-secondary text-sm leading-relaxed">{body}</p>}
                      </SheenCard>
                    )
                  })}
                </div>
              )}

              {section.compareRows && <CompareRows rows={section.compareRows} />}

              {section.imageLayout === 'full-gallery'
                ? <FullGalleryImages section={section} />
                : <SectionImages section={section} />
              }
            </motion.section>
        ))}
      </main>
    </div>
  )
}
