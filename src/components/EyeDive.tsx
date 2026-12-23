import { motion, useMotionValue, useScroll } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { useEffect, useRef } from 'react'
import type { MutableRefObject, ReactNode } from 'react'
import { assetUrl } from '../content'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'

export interface EyeDiveRenderProps {
  avatarTransform: MotionValue<string>
  avatarOpacity: MotionValue<number>
  avatarVisibility: MotionValue<'visible' | 'hidden'>
  avatarRestRef: MutableRefObject<HTMLDivElement | null>
  gazeScale: MotionValue<number>
  blinkBlockedRef: MutableRefObject<boolean>
  nameLeftX: MotionValue<string>
  nameRightX: MotionValue<string>
  chromeOpacity: MotionValue<number>
  isReduced: boolean
}

interface EyeDiveProps {
  direction: 'in' | 'out'
  className?: string
  stageBgClass?: string
  background?: ReactNode
  anchorId?: string
  anchorAtEnd?: boolean
  children: (props: EyeDiveRenderProps) => ReactNode
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const range = (v: number, a: number, b: number) => clamp01((v - a) / (b - a))

interface DiveMetrics {
  W: number
  H: number
  ex: number
  ey: number
  r0: number
  rEnd: number
}

const CANVAS_W = 1464
const TARGET_X = 903.7
const TARGET_Y = 780.5
const TARGET_R = 57.5
const IRIS_IMG_SIZE = 1024

export function EyeDive({
  direction,
  className = '',
  stageBgClass = 'bg-cobalt',
  background,
  anchorId,
  anchorAtEnd = false,
  children,
}: EyeDiveProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const avatarRestRef = useRef<HTMLDivElement | null>(null)
  const blinkBlockedRef = useRef(false)
  const metricsRef = useRef<DiveMetrics>({
    W: 1440,
    H: 810,
    ex: 720,
    ey: 405,
    r0: 36,
    rEnd: 1500,
  })

  const reduced = usePrefersReducedMotion()

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  const avatarTransform = useMotionValue('translate3d(0px, 0px, 0) scale(1)')
  const avatarOpacity = useMotionValue(1)
  const avatarVisibility = useMotionValue<'visible' | 'hidden'>('visible')

  const irisTransform = useMotionValue('translate3d(-512px, -512px, 0) scale(0.1)')
  const irisOpacity = useMotionValue(0)
  const irisVisibility = useMotionValue<'visible' | 'hidden'>('hidden')

  const pupilClipPath = useMotionValue('none')
  const pupilOpacity = useMotionValue(0)
  const pupilVisibility = useMotionValue<'visible' | 'hidden'>('hidden')

  const gazeScale = useMotionValue(1)
  const nameLeftX = useMotionValue('0vw')
  const nameRightX = useMotionValue('0vw')
  const chromeOpacity = useMotionValue(1)

  const applyProgressRef = useRef<(rawScroll: number) => void>(() => {})

  applyProgressRef.current = (rawScroll: number) => {
    const p =
      direction === 'in'
        ? range(rawScroll, 0, 0.9)
        : 1 - range(rawScroll, 0, 0.9)

    const { W, H, ex, ey, r0, rEnd } = metricsRef.current
    const safeR0 = Math.max(1, r0)
    const safeREnd = Math.max(safeR0 + 1, rEnd)

    const s = Math.exp(p * Math.log(safeREnd / safeR0))
    const t = range(p, 0, 0.55)
    const k = t * t * (3 - 2 * t)
    const x = ex + (W / 2 - ex) * k
    const y = ey + (H / 2 - ey) * k

    // Scale avatar proportionally through the zoom, capping GPU texture scale at 16x
    // and keeping it visible until iris-large.webp completely covers all viewport corners
    // (so cobalt background never flashes behind the iris donut mid-dive).
    const irisRadius = safeR0 * s
    const irisCoversViewport = irisRadius >= Math.hypot(W, H) * 0.52
    const pupilRadius = irisRadius * 0.58
    const pupilCoversViewport = pupilRadius >= Math.hypot(W, H) * 0.52

    if (p <= 0.0005) {
      avatarTransform.set('translate3d(0px, 0px, 0) scale(1)')
      avatarOpacity.set(1)
      avatarVisibility.set('visible')
    } else if (irisCoversViewport || pupilCoversViewport) {
      avatarTransform.set(`translate3d(${x - ex}px, ${y - ey}px, 0) scale(16)`)
      avatarOpacity.set(0)
      avatarVisibility.set('hidden')
    } else {
      const avatarScale = Math.min(s, 16)
      avatarTransform.set(
        `translate3d(${x - ex}px, ${y - ey}px, 0) scale(${avatarScale})`,
      )
      avatarOpacity.set(1)
      avatarVisibility.set('visible')
    }

    // Close-up iris overlay: visible whenever zoomed past 3x and pupil hasn't filled screen
    const showIris = s > 3 && !pupilCoversViewport
    if (showIris) {
      const irisScale = (2 * irisRadius) / IRIS_IMG_SIZE
      irisTransform.set(
        `translate3d(${x - IRIS_IMG_SIZE / 2}px, ${y - IRIS_IMG_SIZE / 2}px, 0) scale(${irisScale})`,
      )
      irisOpacity.set(range(s, 3, 5))
      irisVisibility.set('visible')
    } else {
      irisOpacity.set(0)
      irisVisibility.set('hidden')
    }

    // Pupil black cover: keep expanding circular clip smoothly until it truly covers all 4 corners
    if (p < 0.8) {
      pupilOpacity.set(0)
      pupilVisibility.set('hidden')
      pupilClipPath.set('none')
    } else if (pupilCoversViewport) {
      pupilOpacity.set(1)
      pupilVisibility.set('visible')
      pupilClipPath.set('none')
    } else {
      pupilOpacity.set(1)
      pupilVisibility.set('visible')
      pupilClipPath.set(`circle(${pupilRadius}px at ${x}px ${y}px)`)
    }

    const nameShift = 60 * range(p, 0, 0.45)
    nameLeftX.set(`${-nameShift}vw`)
    nameRightX.set(`${nameShift}vw`)

    chromeOpacity.set(1 - range(p, 0, 0.12))
    gazeScale.set(1 - range(p, 0, 0.1))
    blinkBlockedRef.current = p > 0.01
  }

  useEffect(() => {
    if (reduced) {
      avatarTransform.set('translate3d(0px, 0px, 0) scale(1)')
      avatarOpacity.set(1)
      avatarVisibility.set('visible')
      irisOpacity.set(0)
      irisVisibility.set('hidden')
      pupilOpacity.set(0)
      pupilVisibility.set('hidden')
      pupilClipPath.set('none')
      nameLeftX.set('0vw')
      nameRightX.set('0vw')
      chromeOpacity.set(1)
      gazeScale.set(1)
      blinkBlockedRef.current = true
      return
    }

    const measure = () => {
      const stage = stageRef.current
      const restEl = avatarRestRef.current
      if (!stage || !restEl) return

      const stageRect = stage.getBoundingClientRect()
      const restRect = restEl.getBoundingClientRect()
      if (stageRect.width === 0 || restRect.width === 0) return

      const W = stageRect.width
      const H = stageRect.height
      const left = restRect.left - stageRect.left
      const top = restRect.top - stageRect.top
      const u = restRect.width / CANVAS_W

      metricsRef.current = {
        W,
        H,
        ex: left + TARGET_X * u,
        ey: top + TARGET_Y * u,
        r0: TARGET_R * u,
        rEnd: (Math.hypot(W, H) / 2 / 0.58) * 1.04,
      }

      applyProgressRef.current(scrollYProgress.get())
    }

    measure()
    const unsub = scrollYProgress.on('change', (v) => {
      applyProgressRef.current(v)
    })

    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    if (ro && stageRef.current) ro.observe(stageRef.current)
    if (ro && avatarRestRef.current) ro.observe(avatarRestRef.current)
    window.addEventListener('resize', measure, { passive: true })

    return () => {
      unsub()
      ro?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [
    reduced,
    direction,
    scrollYProgress,
    avatarTransform,
    avatarOpacity,
    avatarVisibility,
    irisOpacity,
    irisVisibility,
    pupilOpacity,
    pupilVisibility,
    pupilClipPath,
    nameLeftX,
    nameRightX,
    chromeOpacity,
    gazeScale,
  ])

  const heightClass = direction === 'in' ? 'h-[320svh]' : 'h-[260svh]'

  if (reduced) {
    return (
      <div
        id={anchorId}
        className={`relative min-h-[100svh] w-full overflow-hidden ${stageBgClass} ${className}`}
      >
        {background}
        {children({
          avatarTransform,
          avatarOpacity,
          avatarVisibility,
          avatarRestRef,
          gazeScale,
          blinkBlockedRef,
          nameLeftX,
          nameRightX,
          chromeOpacity,
          isReduced: true,
        })}
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      id={!anchorAtEnd ? anchorId : undefined}
      className={`relative w-full ${heightClass} ${className}`}
    >
      {anchorAtEnd && anchorId ? (
        <span
          id={anchorId}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-[100svh] w-px"
        />
      ) : null}

      <div
        ref={stageRef}
        className={`sticky top-0 h-[100svh] w-full overflow-hidden ${stageBgClass}`}
        style={{ contain: 'layout paint' }}
      >
        {background}
        {children({
          avatarTransform,
          avatarOpacity,
          avatarVisibility,
          avatarRestRef,
          gazeScale,
          blinkBlockedRef,
          nameLeftX,
          nameRightX,
          chromeOpacity,
          isReduced: false,
        })}

        {/* High-res close-up iris overlay to hide enlarged avatar softness */}
        <motion.img
          src={assetUrl('avatar/iris-large.webp')}
          alt=""
          aria-hidden="true"
          draggable={false}
          decoding="sync"
          width={IRIS_IMG_SIZE}
          height={IRIS_IMG_SIZE}
          className="pointer-events-none absolute left-0 top-0 z-40 max-w-none select-none"
          style={{
            width: IRIS_IMG_SIZE,
            height: IRIS_IMG_SIZE,
            transformOrigin: 'center center',
            transform: irisTransform,
            opacity: irisOpacity,
            visibility: irisVisibility,
          }}
        />

        {/* Full-screen pupil black clip layer */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-50 bg-pupil"
          style={{
            clipPath: pupilClipPath,
            opacity: pupilOpacity,
            visibility: pupilVisibility,
          }}
        />
      </div>
    </div>
  )
}
