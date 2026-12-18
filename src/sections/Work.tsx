import { motion, useScroll, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { ALSO_BUILT, PROJECTS } from '../content'
import type { ProjectMeta } from '../content'
import { CityPrices } from '../demos/CityPrices'
import { JobMatch } from '../demos/JobMatch'
import { ReviewCheck } from '../demos/ReviewCheck'
import { TicketRouter } from '../demos/TicketRouter'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'
import type { TourismRow } from './RawFeed'

interface WorkProps {
  tourismRows: TourismRow[]
}

function renderDemo(id: ProjectMeta['id'], tourismRows: TourismRow[]) {
  switch (id) {
    case 'truthlens':
      return <ReviewCheck />
    case 'opsmind':
      return <TicketRouter />
    case 'tourism':
      return <CityPrices rows={tourismRows} />
    case 'alloynext':
      return <JobMatch />
  }
}

interface ProjectPanelProps {
  project: ProjectMeta
  index: number
  total: number
  stacked: boolean
  progress: MotionValue<number>
  tourismRows: TourismRow[]
}

function ProjectPanel({
  project,
  index,
  total,
  stacked,
  progress,
  tourismRows,
}: ProjectPanelProps) {
  const targetScale = 1 - (total - 1 - index) * 0.03
  const rangeStart = index / total
  const scale = useTransform(progress, [rangeStart, 1], [1, targetScale])

  const cardBody = (
    <article
      data-surface="white"
      className={`w-full rounded-[28px] bg-white text-pupil border border-pupil/15 p-5 sm:p-7 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch ${
        stacked ? 'max-h-[calc(100svh-140px)] overflow-y-auto' : ''
      }`}
    >
      {/* Left 5 columns */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-6">
        <div className="flex flex-col gap-4">
          <h3 className="font-display text-[clamp(2.5rem,4.5vw,4rem)] leading-[0.9] tracking-[0.015em] text-pupil">
            {project.name}
          </h3>
          <p className="text-[18px] leading-[1.5] text-pupil max-w-[34ch]">
            {project.summary}
          </p>
          <p className="text-[16px] leading-[1.5] text-pupil/75 max-w-[34ch]">
            {project.stack}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2">
          <a
            href={project.codeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center text-[16px] font-medium text-pupil underline decoration-2 underline-offset-4 hover:text-cobalt transition-colors duration-150"
          >
            Code on GitHub
          </a>
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center text-[16px] font-medium text-pupil underline decoration-2 underline-offset-4 hover:text-cobalt transition-colors duration-150"
            >
              Open the live app
            </a>
          ) : null}
        </div>
      </div>

      {/* Right 7 columns: live demo on pupil black */}
      <div
        data-surface="pupil"
        className="lg:col-span-7 rounded-[20px] bg-pupil text-white p-4 sm:p-5 flex flex-col"
      >
        {renderDemo(project.id, tourismRows)}
      </div>
    </article>
  )

  if (!stacked) {
    return <div>{cardBody}</div>
  }

  return (
    <div
      className="sticky"
      style={{
        top: `${60 + index * 28}px`,
        paddingBottom: index === total - 1 ? '0px' : '48px',
      }}
    >
      <motion.div
        style={{
          scale,
          transformOrigin: 'top center',
          willChange: 'transform',
        }}
      >
        {cardBody}
      </motion.div>
    </div>
  )
}

export function Work({ tourismRows }: WorkProps) {
  const stackRef = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()
  const [canStack, setCanStack] = useState(false)

  useEffect(() => {
    const check = () => {
      setCanStack(window.innerWidth >= 1024 && window.innerHeight >= 760)
    }
    check()
    window.addEventListener('resize', check, { passive: true })
    return () => window.removeEventListener('resize', check)
  }, [])

  const stacked = canStack && !reduced

  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ['start start', 'end end'],
  })

  return (
    <section
      id="work"
      data-surface="iris"
      aria-label="Work"
      className="page-pad relative z-20 w-full bg-iris text-pupil rounded-t-[40px] -mt-10 pt-20 sm:pt-28 pb-24 sm:pb-32"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="mb-12 sm:mb-16 flex flex-col gap-4">
          <h2 className="section-heading text-pupil">Work</h2>
          <p className="text-[22px] leading-[1.4] text-pupil max-w-[44ch]">
            Four things I built. Each one works right here, so try it.
          </p>
        </div>

        <div
          ref={stackRef}
          className={stacked ? 'relative' : 'flex flex-col gap-8'}
        >
          {PROJECTS.map((project, index) => (
            <ProjectPanel
              key={project.id}
              project={project}
              index={index}
              total={PROJECTS.length}
              stacked={stacked}
              progress={scrollYProgress}
              tourismRows={tourismRows}
            />
          ))}
        </div>

        <p className="mt-14 sm:mt-16 text-[22px] leading-[1.45] text-pupil max-w-[60ch]">
          Also built:{' '}
          <a
            href={ALSO_BUILT.smartCity.url}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-pupil underline decoration-2 underline-offset-4 hover:text-cobalt"
          >
            {ALSO_BUILT.smartCity.name}
          </a>
          , a trip planner with Gemini, and{' '}
          <a
            href={ALSO_BUILT.wanderWise.url}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-pupil underline decoration-2 underline-offset-4 hover:text-cobalt"
          >
            {ALSO_BUILT.wanderWise.name}
          </a>
          , a travel map.
        </p>
      </div>
    </section>
  )
}
