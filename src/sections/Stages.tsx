import { useScroll } from 'motion/react'
import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { STAGES, assetUrl } from '../content'
import { computeStageProgress } from '../lib/points'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'

const LazyPointCloud = lazy(() => import('../stages/PointCloud'))

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

interface ErrorBoundaryState {
  hasError: boolean
}

class CloudErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

export function Stages() {
  const containerRef = useRef<HTMLElement>(null)
  const reduced = usePrefersReducedMotion()

  const [shouldLoadCloud, setShouldLoadCloud] = useState(false)
  const [webglFailed, setWebglFailed] = useState(false)
  const [hasWebGL, setHasWebGL] = useState(true)
  const [activeStageIndex, setActiveStageIndex] = useState(0)

  const progressRef = useRef(reduced ? 4 : 0)
  const blurRef = useRef(0.11)
  const activeStageRef = useRef(reduced ? 4 : 0)
  const listenersRef = useRef(new Set<() => void>())

  const subscribe = useCallback((fn: () => void) => {
    listenersRef.current.add(fn)
    return () => {
      listenersRef.current.delete(fn)
    }
  }, [])

  const notify = useCallback(() => {
    listenersRef.current.forEach((fn) => fn())
  }, [])

  const handleCloudError = useCallback(() => {
    setWebglFailed(true)
  }, [])

  useEffect(() => {
    setHasWebGL(detectWebGL())
  }, [])

  // Lazy-load R3F canvas when section is one screen away
  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoadCloud(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadCloud(true)
          observer.disconnect()
        }
      },
      { rootMargin: '100% 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  useEffect(() => {
    if (reduced) {
      progressRef.current = 4
      blurRef.current = 0
      activeStageRef.current = 4
      setActiveStageIndex(4)
      notify()
      return
    }

    const update = (raw: number) => {
      const { stageProgress, activeStageIndex: idx, stage4Blur } =
        computeStageProgress(raw)
      progressRef.current = stageProgress
      blurRef.current = stage4Blur
      activeStageRef.current = idx
      setActiveStageIndex((prev) => (prev === idx ? prev : idx))
      notify()
    }

    update(scrollYProgress.get())
    return scrollYProgress.on('change', update)
  }, [reduced, scrollYProgress, notify])

  const useFallback = !hasWebGL || webglFailed

  // Fallback / reduced motion: plain list beside the finished face
  if (reduced || useFallback) {
    return (
      <section
        id="how-i-work"
        ref={containerRef}
        aria-label="How I work"
        className="page-pad w-full bg-pupil py-24 sm:py-32"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6">
            <h2 className="section-heading text-white mb-12">How I work</h2>
            <ol className="flex flex-col border-t border-white/15">
              {STAGES.map((stage) => (
                <li
                  key={stage.number}
                  className="py-6 border-b border-white/15 flex flex-col gap-2"
                >
                  <h3 className="font-display text-[32px] leading-[0.98] tracking-[0.015em] text-iris">
                    {stage.number}. {stage.title}
                  </h3>
                  <p className="text-[18px] text-white max-w-[52ch]">
                    {stage.text}
                  </p>
                  <p className="text-[16px] text-ash">{stage.tools}</p>
                  <p className="text-[16px] text-ash">{stage.where}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-6 flex items-center justify-center lg:sticky lg:top-24">
            <img
              src={assetUrl('avatar/avatar-full.webp')}
              alt="Portrait of Hemankumar C"
              width={1464}
              height={1479}
              decoding="sync"
              className="w-full max-w-[520px] h-auto rounded-[28px]"
            />
          </div>
        </div>
      </section>
    )
  }

  const currentStage = STAGES[activeStageIndex] ?? STAGES[0]

  const fallbackImg = (
    <div className="flex h-full w-full items-center justify-center bg-pupil p-6">
      <img
        src={assetUrl('avatar/avatar-full.webp')}
        alt="Portrait of Hemankumar C"
        className="max-h-full max-w-full object-contain"
      />
    </div>
  )

  return (
    <section
      id="how-i-work"
      ref={containerRef}
      aria-label="How I work"
      className="relative w-full h-[500svh] bg-pupil"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-pupil">
        {/* Right 8 columns on desktop (overlapping slightly), top 55% on mobile */}
        <div className="absolute inset-x-0 top-0 h-[55%] lg:h-full lg:left-[34%] lg:right-0 lg:w-auto z-0">
          {shouldLoadCloud ? (
            <CloudErrorBoundary fallback={fallbackImg}>
              <Suspense fallback={<div className="h-full w-full bg-pupil" />}>
                <LazyPointCloud
                  progressRef={progressRef}
                  blurRef={blurRef}
                  activeStageRef={activeStageRef}
                  subscribe={subscribe}
                  reduced={reduced}
                  onError={handleCloudError}
                />
              </Suspense>
            </CloudErrorBoundary>
          ) : (
            <div className="h-full w-full bg-pupil" />
          )}
        </div>

        {/* Left 5 columns on desktop, bottom 45% on mobile */}
        <div className="page-pad relative z-10 h-full w-full max-w-[1440px] mx-auto flex flex-col justify-end lg:justify-center pb-24 lg:pb-0 pointer-events-none">
          <div className="w-full lg:w-[44%] flex flex-col gap-4 lg:gap-8 pointer-events-auto">
            <h2 className="section-heading text-white text-[clamp(2.5rem,7vw,6.2rem)] lg:text-[clamp(3.5rem,8vw,8.5rem)]">
              How I work
            </h2>

            <div className="flex flex-col gap-2 sm:gap-3" aria-live="polite">
              <p className="font-display text-iris text-[28px] sm:text-[40px] lg:text-[48px] leading-[0.98] tracking-[0.015em]">
                {currentStage.number}. {currentStage.title}
              </p>
              <p className="text-[16px] sm:text-[18px] lg:text-[22px] leading-[1.4] text-white max-w-[34ch]">
                {currentStage.text}
              </p>
              <p className="text-[15px] sm:text-[16px] text-ash pt-1">
                {currentStage.tools}
              </p>
              <p className="text-[15px] sm:text-[16px] text-ash">
                {currentStage.where}
              </p>
            </div>

            {/* Progress steps (plain numbered indicators 1..5) */}
            <div className="flex items-center gap-2 pt-1" aria-hidden="true">
              {STAGES.map((stage, idx) => (
                <span
                  key={stage.number}
                  className={`h-1.5 rounded-[10px] transition-[background-color,width] duration-150 ease-[cubic-bezier(0.2,0,0,1)] ${
                    idx === activeStageIndex
                      ? 'w-10 bg-iris'
                      : 'w-5 bg-white/25'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
