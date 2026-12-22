import { X } from 'lucide-react'
import { motion, useMotionValue } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { assetUrl } from '../content'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'

interface Waypoint {
  id: string
  label: string
  line: string
  nextHref: string
  nextLabel: string
}

const WAYPOINTS: readonly Waypoint[] = [
  {
    id: 'intro',
    label: 'Intro',
    line: "Scroll on. I'll show you how I see data.",
    nextHref: '#raw-feed',
    nextLabel: 'Next: Raw feed',
  },
  {
    id: 'raw-feed',
    label: 'Raw feed',
    line: "Text outside the lens. Data inside.",
    nextHref: '#how-i-work',
    nextLabel: 'Next: How I work',
  },
  {
    id: 'how-i-work',
    label: 'How I work',
    line: 'Pick a book from the shelf to open it.',
    nextHref: '#work',
    nextLabel: 'Next: Work',
  },
  {
    id: 'work',
    label: 'Work',
    line: 'Try the live demos. They run right here.',
    nextHref: '#record',
    nextLabel: 'Next: Record',
  },
  {
    id: 'record',
    label: 'Record',
    line: 'Experience, degree and practice links.',
    nextHref: '#contact',
    nextLabel: 'Next: Contact',
  },
]

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

export function ScrollGuide() {
  const reduced = usePrefersReducedMotion()
  const [dismissed, setDismissed] = useState(false)
  const [visible, setVisible] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [facingRight, setFacingRight] = useState(true)
  const [nearRightEdge, setNearRightEdge] = useState(false)

  const lastScrollYRef = useRef(0)
  const lastFacingRef = useRef(true)
  const lastEdgeRef = useRef(false)
  const lastIndexRef = useRef(0)
  const lastVisibleRef = useRef(false)

  const walkerX = useMotionValue(24)
  const walkerTransform = useMotionValue('translate3d(0px, 0px, 0) rotate(0deg)')
  const progressScale = useMotionValue(0)

  useEffect(() => {
    if (dismissed) return

    let rafId = 0

    const update = () => {
      const introEl = document.getElementById('intro')
      const recordEl = document.getElementById('record')
      if (!introEl || !recordEl) return

      const y = window.scrollY
      const vw = window.innerWidth
      const vh = window.innerHeight
      const isMobile = vw < 640

      const introTop = introEl.getBoundingClientRect().top + y
      const recordBottom = recordEl.getBoundingClientRect().bottom + y

      const startY = introTop - vh * 0.5
      const endY = recordBottom - vh * 0.85
      const inRecordStage =
        recordEl.getBoundingClientRect().top <= vh * 0.35 &&
        recordEl.getBoundingClientRect().bottom >= vh * 0.35
      const show = y >= startY && y <= endY + vh * 0.15 && !inRecordStage

      if (show !== lastVisibleRef.current) {
        lastVisibleRef.current = show
        setVisible(show)
      }

      if (!show) {
        lastScrollYRef.current = y
        return
      }

      const span = Math.max(1, endY - startY)
      const progress = clamp01((y - startY) / span)
      progressScale.set(progress)

      const pad = isMobile ? 16 : Math.min(48, Math.max(20, vw * 0.024))
      const walkerW = isMobile ? 54 : 78
      const travel = Math.max(0, vw - walkerW - pad * 2)
      const xPos = reduced ? travel : pad + progress * travel
      walkerX.set(xPos)

      const onRightHalf = xPos + walkerW / 2 > vw * 0.56
      if (onRightHalf !== lastEdgeRef.current) {
        lastEdgeRef.current = onRightHalf
        setNearRightEdge(onRightHalf)
      }

      // Direction flip based on scroll delta
      const delta = y - lastScrollYRef.current
      if (!reduced && Math.abs(delta) > 1.5) {
        const right = delta > 0
        if (right !== lastFacingRef.current) {
          lastFacingRef.current = right
          setFacingRight(right)
        }
      }
      lastScrollYRef.current = y

      // Scroll-synced bouncy walk cycle (pure GPU transform, zero React state churn)
      if (reduced) {
        walkerTransform.set('translate3d(0px, 0px, 0) rotate(0deg)')
      } else {
        const phase = y / 44
        const bob = -Math.abs(Math.sin(phase)) * (isMobile ? 5 : 8)
        const dirSign = lastFacingRef.current ? 1 : -1
        const tilt = Math.sin(phase) * (isMobile ? 3.5 : 4.5) * dirSign
        walkerTransform.set(
          `translate3d(0px, ${bob.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`,
        )
      }

      // Current section waypoint
      const probe = y + vh * 0.45
      let currentIdx = 0
      WAYPOINTS.forEach((wp, idx) => {
        const el = document.getElementById(wp.id)
        if (!el) return
        const top = el.getBoundingClientRect().top + y
        if (probe >= top) currentIdx = idx
      })
      if (currentIdx !== lastIndexRef.current) {
        lastIndexRef.current = currentIdx
        setActiveIndex(currentIdx)
      }
    }

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [dismissed, reduced, walkerX, walkerTransform, progressScale])

  if (dismissed) return null

  const waypoint = WAYPOINTS[activeIndex] ?? WAYPOINTS[0]
  const onAmber = waypoint.id === 'work'

  const bubbleClass = onAmber
    ? 'bg-iris text-pupil border-2 border-pupil'
    : 'bg-iris text-pupil border-2 border-pupil/25'

  const closeClass = onAmber
    ? 'bg-pupil text-white hover:bg-cobalt'
    : 'bg-white text-pupil hover:bg-pupil hover:text-white'

  const trackBgClass = onAmber ? 'bg-pupil/25' : 'bg-white/20'
  const trackFillClass = onAmber ? 'bg-pupil' : 'bg-iris'

  const handleJumpNext = () => {
    const target = document.querySelector(waypoint.nextHref)
    if (target) {
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
    }
  }

  return (
    <aside
      aria-label="Section walking guide"
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-30 transition-opacity duration-200 ease-[cubic-bezier(0.2,0,0,1)] ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        contain: 'layout style',
        visibility: visible ? 'visible' : 'hidden',
      }}
    >
      {/* Thin scroll progress ground rail */}
      <div className="page-pad pb-2">
        <div className={`relative h-[2px] w-full overflow-hidden ${trackBgClass}`}>
          <motion.div
            aria-hidden="true"
            className={`h-full w-full origin-left ${trackFillClass}`}
            style={{ scaleX: progressScale }}
          />
        </div>
      </div>

      {/* Horizontally traveling guide pinned continuously to walkerX; bubble flips via absolute anchor so walker never jumps */}
      <motion.div
        style={{ x: walkerX }}
        className="absolute bottom-2 left-0 w-[54px] h-[72px] sm:w-[78px] sm:h-[104px]"
      >
        {/* Clickable walking character */}
        <button
          type="button"
          onClick={handleJumpNext}
          title={waypoint.nextLabel}
          aria-label={`${waypoint.label}. ${waypoint.nextLabel}`}
          className="pointer-events-auto relative w-full h-full bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-iris rounded-[10px]"
        >
          <motion.div
            style={{
              transform: walkerTransform,
              transformOrigin: 'center bottom',
            }}
            className="w-full h-full"
          >
            <img
              src={assetUrl('avatar/guide-walk.webp')}
              alt=""
              width={285}
              height={380}
              decoding="async"
              draggable={false}
              className={`w-full h-full object-contain block select-none transition-transform duration-150 ease-[cubic-bezier(0.2,0,0,1)] ${
                facingRight ? 'scale-x-100' : '-scale-x-100'
              }`}
              data-facing={facingRight ? 'right' : 'left'}
            />
          </motion.div>
        </button>

        {/* Compact contextual guide bubble (anchored beside head, never mirrored, zero walker jump) */}
        <div
          className={`pointer-events-auto absolute bottom-4 sm:bottom-8 flex items-center gap-2 rounded-[14px] px-3 py-1.5 sm:px-3.5 sm:py-2 w-max max-w-[170px] sm:max-w-[250px] ${bubbleClass} ${
            nearRightEdge ? 'right-full mr-2' : 'left-full ml-2'
          }`}
        >
          <button
            type="button"
            onClick={handleJumpNext}
            className="text-left bg-transparent border-0 p-0 cursor-pointer text-current leading-[1.25] min-w-0"
            title={waypoint.nextLabel}
          >
            <span className="block text-[12px] font-semibold sm:hidden whitespace-nowrap">
              {waypoint.label}
            </span>
            <span className="hidden sm:block text-[13px] font-medium">
              {waypoint.line}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Hide walking guide"
            className={`shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-[8px] cursor-pointer transition-colors duration-150 ${closeClass}`}
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </motion.div>
    </aside>
  )
}
