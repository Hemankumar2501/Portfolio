import { animate, motion, useMotionValue, useSpring } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { useEffect, useId, useRef } from 'react'
import type { MutableRefObject, RefObject } from 'react'
import { EYE_PATHS, assetUrl } from '../content'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'

export interface AvatarProps {
  className?: string
  gazeEnabled?: boolean
  gazeScale?: MotionValue<number>
  blinkBlockedRef?: MutableRefObject<boolean>
  defaultTargetRef?: RefObject<HTMLElement | null>
  idleReturnMs?: number
  doubleBlinkSignal?: number
}

const CANVAS_W = 1464
const CANVAS_H = 1479
const LEFT_IRIS_X = 499
const RIGHT_IRIS_X = 840
const IRIS_Y = 716
const IRIS_SIZE = 128
const MID_X = (LEFT_IRIS_X + IRIS_SIZE / 2 + (RIGHT_IRIS_X + IRIS_SIZE / 2)) / 2 // 733.5
const MID_Y = IRIS_Y + IRIS_SIZE / 2 // 780

const MAX_OFFSET_X = 18
const MAX_OFFSET_Y = 10

// Tight eye socket viewBoxes so each SVG only covers ~12% x 8.5% of the portrait,
// preventing Chromium from re-rasterizing the 1464x1479 base image on gaze/blink.
const LEFT_BOX = { x: 454, y: 718, w: 186, h: 126 }
const RIGHT_BOX = { x: 826, y: 718, w: 188, h: 126 }

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v))
}

export function Avatar({
  className = '',
  gazeEnabled = true,
  gazeScale,
  blinkBlockedRef,
  defaultTargetRef,
  idleReturnMs = 0,
  doubleBlinkSignal = 0,
}: AvatarProps) {
  const uid = useId().replace(/:/g, '')
  const leftClipId = `${uid}-eye-l`
  const rightClipId = `${uid}-eye-r`
  const lidGradLId = `${uid}-lid-grad-l`
  const lidGradRId = `${uid}-lid-grad-r`

  const rootRef = useRef<HTMLDivElement>(null)
  const isVisibleRef = useRef(true)
  const reduced = usePrefersReducedMotion()

  const targetX = useMotionValue(0)
  const targetY = useMotionValue(0)
  const springX = useSpring(targetX, { stiffness: 180, damping: 22 })
  const springY = useSpring(targetY, { stiffness: 180, damping: 22 })

  const irisX = useMotionValue(0)
  const irisY = useMotionValue(0)

  const blinkProgress = useMotionValue(0)
  const lidYLeft = useMotionValue(-156)
  const lidYRight = useMotionValue(-156)

  // Combine spring gaze with optional dive gazeScale (1 -> 0 over first 10% of dive)
  useEffect(() => {
    const sync = () => {
      const scale = gazeScale ? gazeScale.get() : 1
      irisX.set(springX.get() * scale)
      irisY.set(springY.get() * scale)
    }
    sync()
    const unsubX = springX.on('change', sync)
    const unsubY = springY.on('change', sync)
    const unsubScale = gazeScale ? gazeScale.on('change', sync) : undefined
    return () => {
      unsubX()
      unsubY()
      unsubScale?.()
    }
  }, [springX, springY, gazeScale, irisX, irisY])

  // Map blinkProgress 0..1 to lid Y translation
  useEffect(() => {
    return blinkProgress.on('change', (v) => {
      const y = -156 + v * 156
      lidYLeft.set(y)
      lidYRight.set(y)
    })
  }, [blinkProgress, lidYLeft, lidYRight])

  // Track visibility so blinking only runs on screen
  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Gaze pointer / touch / default target handling
  useEffect(() => {
    if (!gazeEnabled || reduced) {
      targetX.set(0)
      targetY.set(0)
      return
    }

    let idleTimer: number | undefined

    const lookAtPoint = (clientX: number, clientY: number) => {
      const el = rootRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return

      const eyeCenterX = rect.left + (MID_X / CANVAS_W) * rect.width
      const eyeCenterY = rect.top + (MID_Y / CANVAS_H) * rect.height

      const nx = clamp((clientX - eyeCenterX) / (window.innerWidth / 2), -1, 1)
      const ny = clamp((clientY - eyeCenterY) / (window.innerHeight / 2), -1, 1)

      targetX.set(nx * MAX_OFFSET_X)
      targetY.set(ny * MAX_OFFSET_Y)
    }

    const lookAtDefault = () => {
      const targetEl = defaultTargetRef?.current
      if (targetEl) {
        const rect = targetEl.getBoundingClientRect()
        lookAtPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
      } else {
        targetX.set(0)
        targetY.set(0)
      }
    }

    lookAtDefault()

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      if (!isVisibleRef.current || blinkBlockedRef?.current) return
      lookAtPoint(event.clientX, event.clientY)
      if (idleReturnMs > 0) {
        if (idleTimer) window.clearTimeout(idleTimer)
        idleTimer = window.setTimeout(lookAtDefault, idleReturnMs)
      }
    }

    const handleTouchOrDown = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') return
      if (!isVisibleRef.current || blinkBlockedRef?.current) return
      lookAtPoint(event.clientX, event.clientY)
    }

    const handleScrollOrResize = () => {
      if (defaultTargetRef?.current && isVisibleRef.current) {
        lookAtDefault()
      }
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerdown', handleTouchOrDown, { passive: true })
    window.addEventListener('resize', handleScrollOrResize, { passive: true })
    window.addEventListener('scroll', handleScrollOrResize, { passive: true })

    return () => {
      if (idleTimer) window.clearTimeout(idleTimer)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerdown', handleTouchOrDown)
      window.removeEventListener('resize', handleScrollOrResize)
      window.removeEventListener('scroll', handleScrollOrResize)
    }
  }, [
    gazeEnabled,
    reduced,
    defaultTargetRef,
    idleReturnMs,
    blinkBlockedRef,
    targetX,
    targetY,
  ])

  // Random blinking every 4 to 7 seconds while visible and not blocked
  useEffect(() => {
    if (reduced) return
    let timer: number | undefined
    let cancelled = false

    const runBlinkOnce = async () => {
      await animate(blinkProgress, 1, { duration: 0.07, ease: 'easeIn' })
      if (cancelled) return
      await animate(blinkProgress, 0, { duration: 0.13, ease: 'easeOut' })
    }

    const scheduleNext = () => {
      const wait = 4000 + Math.random() * 3000
      timer = window.setTimeout(async () => {
        if (cancelled) return
        if (isVisibleRef.current && !blinkBlockedRef?.current) {
          await runBlinkOnce()
        }
        if (!cancelled) scheduleNext()
      }, wait)
    }

    scheduleNext()
    return () => {
      cancelled = true
      if (timer) window.clearTimeout(timer)
    }
  }, [reduced, blinkBlockedRef, blinkProgress])

  // Double blink trigger (used after "Copy email" in Contact)
  useEffect(() => {
    if (doubleBlinkSignal === 0 || reduced) return
    let cancelled = false
    const run = async () => {
      for (let i = 0; i < 2; i += 1) {
        if (cancelled) return
        await animate(blinkProgress, 1, { duration: 0.07, ease: 'easeIn' })
        if (cancelled) return
        await animate(blinkProgress, 0, { duration: 0.13, ease: 'easeOut' })
        if (i === 0) {
          await new Promise<void>((resolve) => {
            window.setTimeout(resolve, 90)
          })
        }
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [doubleBlinkSignal, reduced, blinkProgress])

  return (
    <div
      ref={rootRef}
      className={`relative select-none ${className}`}
      role="img"
      aria-label="3D portrait of Hemankumar C wearing glasses"
    >
      {/* Layer 1: Native decoded portrait image (never inside SVG to prevent GPU tile tearing) */}
      <img
        src={assetUrl('avatar/avatar-base.webp')}
        alt=""
        width={CANVAS_W}
        height={CANVAS_H}
        decoding="sync"
        draggable={false}
        className="w-full h-full block select-none pointer-events-none"
      />

      {/* Layer 2: Compact isolated left eye SVG */}
      <svg
        viewBox={`${LEFT_BOX.x} ${LEFT_BOX.y} ${LEFT_BOX.w} ${LEFT_BOX.h}`}
        aria-hidden="true"
        className="pointer-events-none absolute block overflow-hidden"
        style={{
          left: `${(LEFT_BOX.x / CANVAS_W) * 100}%`,
          top: `${(LEFT_BOX.y / CANVAS_H) * 100}%`,
          width: `${(LEFT_BOX.w / CANVAS_W) * 100}%`,
          height: `${(LEFT_BOX.h / CANVAS_H) * 100}%`,
        }}
      >
        <defs>
          <clipPath id={leftClipId}>
            <path d={EYE_PATHS.l} />
          </clipPath>
          <linearGradient id={lidGradLId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6E3A1F" />
            <stop offset="35%" stopColor="#A55B2E" />
            <stop offset="100%" stopColor="#B9683A" />
          </linearGradient>
        </defs>
        <g clipPath={`url(#${leftClipId})`}>
          <motion.image
            href={assetUrl('avatar/iris-l.webp')}
            x={LEFT_IRIS_X}
            y={IRIS_Y}
            width={IRIS_SIZE}
            height={IRIS_SIZE}
            style={{ x: irisX, y: irisY }}
          />
          <motion.g style={{ y: lidYLeft }}>
            <rect
              x={448}
              y={708}
              width={200}
              height={146}
              fill={`url(#${lidGradLId})`}
            />
            <path
              d="M450 848 Q546 868 644 848"
              fill="none"
              stroke="#1D110C"
              strokeWidth={9}
              strokeLinecap="round"
            />
          </motion.g>
        </g>
      </svg>

      {/* Layer 3: Compact isolated right eye SVG */}
      <svg
        viewBox={`${RIGHT_BOX.x} ${RIGHT_BOX.y} ${RIGHT_BOX.w} ${RIGHT_BOX.h}`}
        aria-hidden="true"
        className="pointer-events-none absolute block overflow-hidden"
        style={{
          left: `${(RIGHT_BOX.x / CANVAS_W) * 100}%`,
          top: `${(RIGHT_BOX.y / CANVAS_H) * 100}%`,
          width: `${(RIGHT_BOX.w / CANVAS_W) * 100}%`,
          height: `${(RIGHT_BOX.h / CANVAS_H) * 100}%`,
        }}
      >
        <defs>
          <clipPath id={rightClipId}>
            <path d={EYE_PATHS.r} />
          </clipPath>
          <linearGradient id={lidGradRId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6E3A1F" />
            <stop offset="35%" stopColor="#A55B2E" />
            <stop offset="100%" stopColor="#B9683A" />
          </linearGradient>
        </defs>
        <g clipPath={`url(#${rightClipId})`}>
          <motion.image
            href={assetUrl('avatar/iris-r.webp')}
            x={RIGHT_IRIS_X}
            y={IRIS_Y}
            width={IRIS_SIZE}
            height={IRIS_SIZE}
            style={{ x: irisX, y: irisY }}
          />
          <motion.g style={{ y: lidYRight }}>
            <rect
              x={820}
              y={708}
              width={200}
              height={146}
              fill={`url(#${lidGradRId})`}
            />
            <path
              d="M822 848 Q920 868 1018 848"
              fill="none"
              stroke="#1D110C"
              strokeWidth={9}
              strokeLinecap="round"
            />
          </motion.g>
        </g>
      </svg>
    </div>
  )
}
