import { ArrowUpRight, Pause, Play, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  AWARD,
  COURSES,
  EDUCATION,
  EXPERIENCE,
  PERSON,
  PRACTICE_LINKS,
  assetUrl,
} from '../content'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'

interface RecordCardData {
  id: string
  category: string
  title: string
  subtitle: string
  dates?: string
  details: readonly string[]
  links?: ReadonlyArray<{ label: string; url: string }>
}

const RECORD_CARDS: readonly RecordCardData[] = [
  {
    id: 'arjun',
    category: 'Experience',
    title: 'Data Science Intern',
    subtitle: EXPERIENCE[0].org,
    dates: EXPERIENCE[0].dates,
    details: [EXPERIENCE[0].detail, 'Tools: Python, Pandas, NumPy, Matplotlib'],
  },
  {
    id: 'nsic',
    category: 'Experience',
    title: 'AI and ML Intern',
    subtitle: EXPERIENCE[1].org,
    dates: EXPERIENCE[1].dates,
    details: [EXPERIENCE[1].detail, 'Focus: Feature preparation, supervised & unsupervised models'],
  },
  {
    id: 'education',
    category: 'Education',
    title: 'B.Tech AI & Data Science',
    subtitle: EDUCATION[0].org,
    dates: EDUCATION[0].dates,
    details: [
      EDUCATION[0].degree,
      `${EDUCATION[1].degree} — ${EDUCATION[1].org} (${EDUCATION[1].dates})`,
    ],
  },
  {
    id: 'award',
    category: 'Award',
    title: 'UI/UX Design Symposium',
    subtitle: 'Second place · Gojan School of Business and Technology',
    details: [AWARD],
  },
  {
    id: 'courses',
    category: 'Courses',
    title: '5 Verified Courses',
    subtitle: 'Cloud, Data Engineering, Analytics & Python',
    details: COURSES,
  },
  {
    id: 'practice',
    category: 'Practice',
    title: 'Competitive Coding',
    subtitle: 'LeetCode · CodeChef · Codeforces',
    details: ['Consistent problem solving across algorithms, data structures, and timed contests.'],
    links: PRACTICE_LINKS,
  },
]

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n))
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n))
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function easeOutCubic(t: number): number {
  const x = clamp01(t)
  return 1 - (1 - x) * (1 - x) * (1 - x)
}

function RecordCardVisual({ id, inModal = false }: { id: string; inModal?: boolean }): ReactNode {
  switch (id) {
    case 'arjun':
      // Crisp white editorial poster echoing the "LOOSE SKETCHES" card
      return (
        <div className="relative h-full w-full bg-[#F5F4F2] text-[#141416] p-4 sm:p-5 flex flex-col justify-between overflow-hidden select-none">
          <div className="flex items-center justify-between text-[8.5px] font-mono uppercase tracking-[0.14em] text-[#141416]/55">
            <span>01 · Experience</span>
            <span>2024</span>
          </div>

          <div className="grid grid-cols-12 gap-2.5 items-center my-auto">
            <div className="col-span-5 aspect-square rounded-[4px] bg-[#DE4B2B] p-2.5 flex flex-col justify-between text-white">
              <span className="font-mono text-[8px] opacity-85">SEP–OCT</span>
              <svg viewBox="0 0 60 32" className="w-full h-auto" fill="none" stroke="currentColor" strokeWidth="2.4">
                <polyline points="2,26 15,16 26,20 40,8 58,12" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="40" cy="8" r="3" fill="currentColor" stroke="none" />
              </svg>
            </div>
            <div className="col-span-7 flex flex-col leading-[0.95]">
              <p className="font-display text-[clamp(1.05rem,1.8vw,1.6rem)] uppercase tracking-[0.01em] text-[#141416]">
                DATA
                <br />
                SCIENCE
                <br />
                INTERN
              </p>
            </div>
          </div>

          <div className="flex items-end justify-between gap-2 text-[8.5px] text-[#141416]/70">
            <span className="truncate font-medium">Arjun Vision Tech, Chennai</span>
            <span className="font-mono shrink-0">Python</span>
          </div>
        </div>
      )

    case 'nsic':
      // Rich warm stone/espresso editorial card with crisp accessible white text
      return (
        <div className="relative h-full w-full bg-[#695D54] text-white p-4 sm:p-5 flex flex-col justify-between overflow-hidden select-none">
          <div className="flex items-center justify-between text-[8.5px] font-mono uppercase tracking-[0.14em] text-white/90">
            <span>02 · Experience</span>
            <span>NSIC</span>
          </div>

          <div className="flex items-end justify-between gap-3 my-auto">
            <div className="flex flex-col gap-1">
              <p className="font-sans font-semibold text-[clamp(1rem,1.6vw,1.35rem)] leading-[1.06] uppercase tracking-[-0.01em]">
                AI &amp; ML
                <br />
                INTERN
                <br />
                MODELS.
              </p>
            </div>
            <div
              aria-hidden="true"
              className="w-[44%] h-[92px] sm:h-[106px] rounded-t-full bg-[linear-gradient(180deg,#3D332D_0%,#1F1916_100%)] opacity-95 flex items-center justify-center shrink-0"
            >
              <span className="font-mono text-[8px] tracking-[0.18em] text-white/85 rotate-90">
                AUG–SEP 24
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[8.5px] text-white/90">
            <span className="truncate">NSIC Technical Services Centre</span>
            <span className="font-mono shrink-0">ML</span>
          </div>
        </div>
      )

    case 'education':
      // Deep espresso poster echoing the "SWANK®" card
      return (
        <div className="relative h-full w-full bg-[#241612] text-[#F5EFEA] p-4 sm:p-5 flex flex-col justify-between overflow-hidden select-none">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-8 w-36 h-36 rounded-full bg-[radial-gradient(circle,rgba(255,176,46,0.28)_0%,transparent_72%)]"
          />
          <div className="relative z-10 flex items-center justify-between text-[8.5px] font-mono uppercase tracking-[0.14em] text-white/60">
            <span>03 · Education</span>
            <span>2022–2026</span>
          </div>

          <div className="relative z-10 my-auto">
            <p className="font-display text-[clamp(1.65rem,2.8vw,2.6rem)] leading-[0.88] tracking-[0.02em] uppercase text-white">
              B.TECH AI
            </p>
            <p className="text-[10.5px] font-medium text-[#FFB02E] mt-1">
              Artificial Intelligence &amp; Data Science
            </p>
          </div>

          <div className="relative z-10 flex items-end justify-between text-[8.5px] text-white/70">
            <span className="truncate">Tagore Engineering College</span>
            <span className="font-mono shrink-0">Class XII</span>
          </div>
        </div>
      )

    case 'award':
      // High-contrast monochrome UI card echoing the watch wireframe card
      return (
        <div className="relative h-full w-full bg-[#1A1B1E] text-white p-3.5 sm:p-4 flex flex-col justify-between overflow-hidden select-none">
          <div className="bg-white text-[#141416] rounded-[4px] h-full w-full p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[8px] font-mono uppercase tracking-[0.12em] text-[#141416]/55">
              <span>04 · Award</span>
              <span>UI/UX</span>
            </div>

            <div className="grid grid-cols-12 gap-2 items-center my-auto">
              <div className="col-span-5 flex items-center justify-center">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-[2px] border-[#141416] flex flex-col items-center justify-center leading-none">
                  <span className="font-display text-[19px] sm:text-[22px]">2nd</span>
                  <span className="text-[6.5px] font-bold uppercase tracking-[0.14em]">PLACE</span>
                </div>
              </div>
              <div className="col-span-7 grid grid-cols-2 gap-1.5">
                <span className="h-5 rounded-[3px] border border-[#141416]/20 bg-[#F2F2F4]" />
                <span className="h-5 rounded-[3px] border border-[#141416]/20 bg-[#141416]" />
                <span className="h-5 rounded-[3px] border border-[#141416]/20 bg-[#F2F2F4]" />
                <span className="h-5 rounded-[3px] border border-[#141416]/20 bg-[#F2F2F4]" />
              </div>
            </div>

            <p className="text-[8px] font-medium text-[#141416]/75 truncate">
              Gojan School of Business and Technology
            </p>
          </div>
        </div>
      )

    case 'courses':
      // Crisp Swiss white poster echoing the giant "2026" card
      return (
        <div className="relative h-full w-full bg-[#FAFAFA] text-[#121214] p-4 sm:p-5 flex flex-col justify-between overflow-hidden select-none">
          <div className="flex items-center justify-between text-[8.5px] font-mono uppercase tracking-[0.14em] text-[#121214]/55">
            <span>05 · Courses</span>
            <span>5 Completed</span>
          </div>

          <div className="flex flex-wrap gap-1 my-auto py-1">
            {['AWS', 'Google Cloud', 'GUVI & HCL', 'HP LIFE', 'Udemy'].map((label) => (
              <span
                key={label}
                className="rounded-full border border-[#121214]/20 bg-[#F0F0F2] px-1.5 py-0.5 text-[7.8px] font-medium text-[#121214] whitespace-nowrap"
              >
                {label}
              </span>
            ))}
          </div>

          <div className="flex items-end justify-between gap-2">
            <span className="font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[0.82] tracking-[-0.02em] text-[#121214] tabular-nums">
              2026
            </span>
            <span className="text-[8px] font-mono uppercase tracking-[0.1em] text-[#121214]/60 whitespace-nowrap">
              Cloud · Data · Python
            </span>
          </div>
        </div>
      )

    case 'practice':
    default:
      // Vibrant rose-to-indigo gradient poster echoing the "NOVAGLAM" card
      return (
        <div
          className="relative h-full w-full text-white p-4 sm:p-5 flex flex-col justify-between overflow-hidden select-none"
          style={{
            background:
              'radial-gradient(circle at 75% 22%, #E882BD 0%, transparent 56%), radial-gradient(circle at 18% 82%, #7D4E7B 0%, transparent 60%), linear-gradient(135deg, #BA5A94 0%, #3E284E 100%)',
          }}
        >
          <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.14em] text-white/85">
            <span>↗ Practice</span>
            <span>DSA ↗</span>
          </div>

          <div className="my-auto text-center">
            <p className="font-display text-[clamp(1.6rem,2.7vw,2.4rem)] leading-[0.9] tracking-[0.02em] uppercase text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.28)]">
              133 SOLVED
            </p>
            <p className="text-[9.5px] font-medium text-white/92 mt-1">
              CodeChef 3 Stars · Codeforces Pupil
            </p>
          </div>

          <div className="flex items-center justify-between text-[8.5px] font-mono text-white/85">
            <span>LeetCode</span>
            <span>{inModal ? 'External links below' : 'Profiles inside →'}</span>
          </div>
        </div>
      )
  }
}

export function Record() {
  const sectionRef = useRef<HTMLElement>(null)
  const wordTopRef = useRef<HTMLDivElement>(null)
  const wordBottomRef = useRef<HTMLDivElement>(null)
  const centerNoteRef = useRef<HTMLParagraphElement>(null)
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([])
  const rangeRef = useRef<HTMLInputElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const stageLabelRef = useRef<HTMLSpanElement>(null)

  const targetPRef = useRef(0)
  const currentPRef = useRef(0)
  const autoPlayRef = useRef(false)
  const speedRef = useRef<0.5 | 1 | 1.8>(1)
  const metricsRef = useRef({ vw: 1440, vh: 900 })

  const [selectedCard, setSelectedCard] = useState<RecordCardData | null>(null)
  const [indexOpen, setIndexOpen] = useState(false)
  const [autoPlay, setAutoPlay] = useState(false)
  const [speed, setSpeed] = useState<0.5 | 1 | 1.8>(1)
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  )
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    autoPlayRef.current = autoPlay
  }, [autoPlay])

  useEffect(() => {
    speedRef.current = speed
  }, [speed])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktop(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const applyFrame = useCallback((pRaw: number) => {
    const p = clamp01(pRaw)
    const { vw, vh } = metricsRef.current

    // Sync subtle progress scrubber without React re-renders
    if (rangeRef.current) {
      rangeRef.current.value = String(Math.round(p * 1000))
    }
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`
    }
    if (stageLabelRef.current) {
      stageLabelRef.current.textContent =
        p < 0.14 ? 'INTRO' : p < 0.61 ? 'RIBBON' : 'ARCHIVE GRID'
    }

    // 1. Split Monumental Typography: "RECORD IN" & "MOTION" (legible on entry, zero sub-caption collision!)
    const titleIn = easeOutCubic(clamp01(p / 0.18))
    const titleParallax = clamp01((p - 0.16) / 0.5)
    const titleFade = p < 0.52 ? 1 : 1 - clamp01((p - 0.52) / 0.1)

    if (wordTopRef.current) {
      const xVw = lerp(-28, -6, titleIn) + titleParallax * 46
      wordTopRef.current.style.transform = `translate3d(${xVw.toFixed(2)}vw, -94px, 0)`
      wordTopRef.current.style.opacity = titleFade.toFixed(3)
    }
    if (wordBottomRef.current) {
      const xVw = lerp(28, 6, titleIn) - titleParallax * 46
      wordBottomRef.current.style.transform = `translate3d(${xVw.toFixed(2)}vw, 94px, 0)`
      wordBottomRef.current.style.opacity = titleFade.toFixed(3)
    }
    if (centerNoteRef.current) {
      const noteOp = clamp01((p + 0.04) / 0.08) * (1 - clamp01((p - 0.5) / 0.1))
      centerNoteRef.current.style.opacity = noteOp.toFixed(3)
    }

    // 2. Card dimensions for both 3D Ribbon & final 3×2 Grid
    const cardW = Math.min(340, Math.max(230, vw * 0.232))
    const cardH = cardW * 0.625
    const gap = Math.min(26, Math.max(16, vw * 0.018))
    const total = RECORD_CARDS.length

    const rt = clamp01((p - 0.08) / 0.54) // Ribbon phase 0..1
    const bell = Math.sin(Math.PI * clamp01((rt - 0.1) / 0.8))
    const focus = lerp(-1.1, total + 0.7, rt)

    for (let i = 0; i < total; i += 1) {
      const el = cardRefs.current[i]
      if (!el) continue

      el.style.width = `${cardW.toFixed(1)}px`
      el.style.height = `${cardH.toFixed(1)}px`

      const col = i % 3
      const row = Math.floor(i / 3)
      const gridX = (col - 1) * (cardW + gap)
      const gridY = (row - 0.5) * (cardH + gap) + 8

      if (p < 0.61) {
        // ACT 2: Swooping 3D Curved Ribbon across viewport center
        const d = i - focus
        const x = d * (cardW * 0.85)
        const curveLift = -d * d * 20
        const waveY = lerp(vh * 0.22, -vh * 0.36, rt) + d * lerp(-18, -26, rt)
        const y = waveY + curveLift
        const swell = bell * Math.exp(-d * d * 0.26)
        const scale = 0.64 + swell * 0.72
        const z = swell * 180 - Math.abs(d) * 52
        const rotY = clamp(d * -24, -46, 46)
        const rotZ = clamp(d * -3.5, -14, 14) + (0.5 - rt) * 5
        const op =
          p < 0.08
            ? 0
            : clamp01((p - 0.08) / 0.06) *
              (1 - clamp01((p - 0.56) / 0.05)) *
              (Math.abs(x) > vw * 0.78 ? 0 : 1)

        el.style.transform = `perspective(1400px) translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`
        el.style.opacity = op.toFixed(3)
        el.style.zIndex = String(Math.round(50 - Math.abs(d) * 8))
        el.style.pointerEvents = op > 0.25 ? 'auto' : 'none'
      } else {
        // ACT 3: Immediate Staggered 3D Drop-In to Dead-Symmetric 3×2 Grid (ZERO slicing!)
        const dropStart = 0.61 + i * 0.025
        const dropEnd = dropStart + 0.16
        const dt = easeOutCubic(clamp01((p - dropStart) / (dropEnd - dropStart)))

        const x = gridX
        const y = lerp(gridY - vh * 0.34, gridY, dt)
        const rotX = lerp(-20, 0, dt)
        const rotY = lerp((col - 1) * -8, 0, dt)
        const scale = lerp(0.92, 1, dt)
        const op = clamp01(dt * 1.4)

        el.style.transform = `perspective(1400px) translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`
        el.style.opacity = op.toFixed(3)
        el.style.zIndex = String(10 + i)
        el.style.pointerEvents = dt > 0.2 ? 'auto' : 'none'
      }
    }
  }, [])

  // Main silky damped RAF scroll/autoplay engine
  useEffect(() => {
    if (!isDesktop || reduced) return

    let rafId = 0
    let lastTime = performance.now()

    const measureScroll = () => {
      metricsRef.current = { vw: window.innerWidth, vh: window.innerHeight }
      const section = sectionRef.current
      if (!section) return
      if (autoPlayRef.current) return
      const rect = section.getBoundingClientRect()
      const maxScroll = Math.max(1, section.offsetHeight - window.innerHeight)
      targetPRef.current = clamp01(-rect.top / maxScroll)
    }

    const tick = (now: number) => {
      const dtSec = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now

      if (autoPlayRef.current) {
        const next = targetPRef.current + dtSec * 0.085 * speedRef.current
        targetPRef.current = next >= 1 ? 0 : next
      }

      // Smooth exponential damping — adjustable responsiveness by speed selector!
      const damp = speedRef.current === 0.5 ? 4.2 : speedRef.current === 1.8 ? 11.5 : 7.5
      const k = 1 - Math.exp(-damp * dtSec)
      currentPRef.current += (targetPRef.current - currentPRef.current) * k
      if (Math.abs(targetPRef.current - currentPRef.current) < 0.00025) {
        currentPRef.current = targetPRef.current
      }

      applyFrame(currentPRef.current)
      rafId = requestAnimationFrame(tick)
    }

    measureScroll()
    currentPRef.current = targetPRef.current
    applyFrame(currentPRef.current)

    const stopAutoOnWheel = () => {
      if (autoPlayRef.current) {
        autoPlayRef.current = false
        setAutoPlay(false)
      }
    }

    window.addEventListener('scroll', measureScroll, { passive: true })
    window.addEventListener('wheel', stopAutoOnWheel, { passive: true })
    window.addEventListener('resize', measureScroll, { passive: true })
    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', measureScroll)
      window.removeEventListener('wheel', stopAutoOnWheel)
      window.removeEventListener('resize', measureScroll)
    }
  }, [isDesktop, reduced, applyFrame])

  const jumpToProgress = useCallback(
    (p: number) => {
      const clamped = clamp01(p)
      targetPRef.current = clamped
      const section = sectionRef.current
      if (!section || !isDesktop || reduced) return
      const maxScroll = Math.max(1, section.offsetHeight - window.innerHeight)
      const top = section.getBoundingClientRect().top + window.scrollY
      window.scrollTo({
        top: top + maxScroll * clamped,
        behavior: 'smooth',
      })
    },
    [isDesktop, reduced],
  )

  const handleScrub = useCallback(
    (value: number) => {
      setAutoPlay(false)
      autoPlayRef.current = false
      const p = clamp01(value / 1000)
      targetPRef.current = p
      const section = sectionRef.current
      if (section && isDesktop && !reduced) {
        const maxScroll = Math.max(1, section.offsetHeight - window.innerHeight)
        const top = section.getBoundingClientRect().top + window.scrollY
        window.scrollTo({ top: top + maxScroll * p, behavior: 'auto' })
      }
    },
    [isDesktop, reduced],
  )

  useEffect(() => {
    if (!selectedCard && !indexOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedCard(null)
        setIndexOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedCard, indexOpen])

  // Static clean gallery grid fallback (Mobile < 1024px OR reduced-motion)
  if (!isDesktop || reduced) {
    return (
      <section
        id="record"
        data-surface="white"
        aria-label="Record"
        className="page-pad relative w-full bg-[#C0C1C4] text-[#171719] py-16 sm:py-24 overflow-x-clip"
      >
        <div className="max-w-[1160px] mx-auto flex flex-col gap-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#171719]/15 pb-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#171719]/60 mb-1">
                Archive · 2020–2026
              </p>
              <h2 className="font-display text-[clamp(2.5rem,7vw,4.5rem)] leading-[0.88] text-[#171719] uppercase">
                Record in motion
              </h2>
            </div>

            <a
              href={assetUrl(PERSON.resumePath)}
              download="Hemankumar_C_Resume.pdf"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#171719] text-white px-5 text-[13.5px] font-medium no-underline hover:bg-[#2F4BD8] transition-colors"
            >
              Download resume
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {RECORD_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                aria-label={`${card.category}: ${card.title}`}
                onClick={() => setSelectedCard(card)}
                className="group aspect-[16/10] rounded-[6px] overflow-hidden shadow-[0_14px_30px_-12px_rgba(0,0,0,0.28)] cursor-pointer text-left transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-cobalt"
              >
                <RecordCardVisual id={card.id} />
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#171719]/75 pt-2">
            {PRACTICE_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-[#2F4BD8]"
              >
                {link.label}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>
        </div>

        {selectedCard ? (
          <RecordDetailModal card={selectedCard} onClose={() => setSelectedCard(null)} />
        ) : null}
      </section>
    )
  }

  return (
    <section
      id="record"
      ref={sectionRef}
      data-surface="white"
      aria-label="Record"
      className="relative w-full h-[360svh] bg-[#C0C1C4] text-[#171719]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#C0C1C4] flex flex-col justify-between">
        {/* Top Minimal Chrome (mirrors reference layout) */}
        <div className="page-pad relative z-40 flex items-center justify-between pt-5 sm:pt-6">
          <div className="flex items-center gap-4">
            <span className="font-display text-[17px] tracking-[0.04em] text-[#171719] uppercase">
              Record
            </span>
            <span className="hidden sm:inline font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#171719]/55">
              2020 — 2026
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIndexOpen((o) => !o)}
              className="min-h-[34px] rounded-full border border-[#171719]/28 bg-white/30 px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#171719] hover:bg-white/65 transition-colors cursor-pointer"
            >
              {indexOpen ? 'Close Index' : 'Index'}
            </button>
            <a
              href={assetUrl(PERSON.resumePath)}
              download="Hemankumar_C_Resume.pdf"
              className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-[#171719] text-white px-4 text-[11px] font-semibold uppercase tracking-[0.12em] no-underline hover:bg-[#2F4BD8] transition-colors"
            >
              Resume PDF
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Central 3D Scroll Stage (no preserve-3d parent so cards never slice through each other!) */}
        <div className="relative flex-1 w-full overflow-hidden">
          {/* Monumental Parting Display Typography ("RECORD IN" / "MOTION") */}
          <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0 overflow-hidden">
            <div
              ref={wordTopRef}
              className="absolute font-sans font-medium text-[clamp(3.8rem,8.4vw,7.4rem)] leading-[0.86] tracking-[-0.04em] text-[#222224] whitespace-nowrap will-change-transform"
            >
              RECORD IN
            </div>
            <p
              ref={centerNoteRef}
              className="absolute text-center text-[10px] font-mono uppercase tracking-[0.14em] leading-[1.35] text-[#171719]/62 max-w-[30ch]"
            >
              Internships, degree, award &amp; practice
              <br />
              scroll to control speed
            </p>
            <div
              ref={wordBottomRef}
              className="absolute font-sans font-medium text-[clamp(3.8rem,8.4vw,7.4rem)] leading-[0.86] tracking-[-0.04em] text-[#222224] whitespace-nowrap will-change-transform"
            >
              MOTION
            </div>
          </div>

          {/* 6 Interactive 3D Cards riding Ribbon → Dropping into 3×2 Grid */}
          <div className="absolute inset-0">
            {RECORD_CARDS.map((card, i) => (
              <button
                key={card.id}
                ref={(el) => {
                  cardRefs.current[i] = el
                }}
                type="button"
                onClick={() => setSelectedCard(card)}
                aria-label={`${card.category}: ${card.title}`}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  opacity: 0,
                  willChange: 'transform, opacity',
                }}
                className="group rounded-[4px] overflow-hidden shadow-[0_22px_50px_-14px_rgba(12,12,16,0.42)] hover:shadow-[0_28px_60px_-12px_rgba(12,12,16,0.58)] cursor-pointer text-left focus-visible:outline-cobalt"
              >
                <RecordCardVisual id={card.id} />
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Minimal Bar + Scroll Speed / Scrub Controller */}
        <div className="page-pad relative z-40 pb-5 pt-2 flex items-center justify-between gap-4">
          <p className="hidden md:block text-[10.5px] leading-[1.35] text-[#171719]/65 max-w-[30ch]">
            Scroll slowly or drag the timeline to glide through all six milestones. Click any card for full details.
          </p>

          {/* Minimal Speed & Scrub Control Pill */}
          <div className="mx-auto md:mx-0 flex items-center gap-3 rounded-full bg-[#171719]/8 border border-[#171719]/16 backdrop-blur-xs px-3.5 py-1.5">
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              aria-label={autoPlay ? 'Pause auto glide' : 'Play auto glide'}
              className="w-7 h-7 rounded-full bg-[#171719] text-white flex items-center justify-center hover:bg-[#2F4BD8] transition-colors cursor-pointer shrink-0"
            >
              {autoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 ml-0.5" />}
            </button>

            <div className="flex items-center gap-2">
              <span
                ref={stageLabelRef}
                className="font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#171719]/75 w-[86px] shrink-0"
              >
                INTRO
              </span>
              <div className="relative w-28 sm:w-40 flex items-center">
                <div className="pointer-events-none absolute inset-x-0 h-[2px] rounded-full bg-[#171719]/18 overflow-hidden">
                  <div
                    ref={progressBarRef}
                    className="h-full w-full origin-left bg-[#171719]"
                    style={{ transform: 'scaleX(0)' }}
                  />
                </div>
                <input
                  ref={rangeRef}
                  type="range"
                  min={0}
                  max={1000}
                  defaultValue={0}
                  aria-label="Scrub record showcase progress"
                  onChange={(e) => handleScrub(Number(e.target.value))}
                  className="relative z-10 w-full h-5 opacity-0 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center gap-1 border-l border-[#171719]/18 pl-2">
              {([0.5, 1, 1.8] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`rounded-full px-2 py-0.5 font-mono text-[9.5px] font-semibold transition-colors cursor-pointer ${
                    speed === s
                      ? 'bg-[#171719] text-white'
                      : 'text-[#171719]/65 hover:text-[#171719]'
                  }`}
                >
                  {s === 1.8 ? 'Fast' : `${s}×`}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => jumpToProgress(0.96)}
            className="hidden sm:inline-flex items-center gap-1.5 text-[10.5px] font-mono font-semibold uppercase tracking-[0.12em] text-[#171719]/80 border-b border-[#171719]/40 pb-0.5 hover:text-[#2F4BD8] hover:border-[#2F4BD8] transition-colors cursor-pointer whitespace-nowrap"
          >
            Jump to Grid →
          </button>
        </div>

        {/* Full Record Index Drawer (portaled to body so it covers fixed nav & mascot cleanly!) */}
        {indexOpen && typeof document !== 'undefined'
          ? createPortal(
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Complete Record Index"
                className="fixed inset-0 z-[80] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
                onClick={() => setIndexOpen(false)}
              >
            <div
              className="w-full max-w-[780px] max-h-[85svh] overflow-y-auto rounded-[18px] bg-[#F5F4F2] text-[#171719] p-6 sm:p-8 shadow-[0_32px_80px_rgba(0,0,0,0.4)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#171719]/15">
                <h3 className="font-display text-[28px] leading-none uppercase">
                  Full Record Index
                </h3>
                <button
                  type="button"
                  onClick={() => setIndexOpen(false)}
                  aria-label="Close index"
                  className="w-9 h-9 rounded-full border border-[#171719]/20 flex items-center justify-center hover:bg-[#171719] hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <table className="w-full border-collapse text-left text-[14.5px] mt-2">
                <tbody>
                  {EXPERIENCE.map((item, idx) => (
                    <tr key={item.role} className="border-b border-[#171719]/12 align-top">
                      <th scope="row" className="py-3.5 pr-5 w-[30%] font-normal text-[#171719]/60">
                        {idx === 0 ? (
                          <span className="block font-semibold text-[#171719] mb-0.5">Experience</span>
                        ) : null}
                        {item.dates}
                      </th>
                      <td className="py-3.5">
                        <p className="font-semibold">{item.role}, {item.org}</p>
                        <p className="text-[#171719]/70 mt-0.5">{item.detail}</p>
                      </td>
                    </tr>
                  ))}
                  {EDUCATION.map((item, idx) => (
                    <tr key={item.degree} className="border-b border-[#171719]/12 align-top">
                      <th scope="row" className="py-3.5 pr-5 font-normal text-[#171719]/60">
                        {idx === 0 ? (
                          <span className="block font-semibold text-[#171719] mb-0.5">Education</span>
                        ) : null}
                        {item.dates}
                      </th>
                      <td className="py-3.5">
                        <p className="font-semibold">{item.degree}</p>
                        <p className="text-[#171719]/70 mt-0.5">{item.org}</p>
                      </td>
                    </tr>
                  ))}
                  <tr className="border-b border-[#171719]/12 align-top">
                    <th scope="row" className="py-3.5 pr-5 font-semibold">Award</th>
                    <td className="py-3.5">{AWARD}</td>
                  </tr>
                  <tr className="border-b border-[#171719]/12 align-top">
                    <th scope="row" className="py-3.5 pr-5 font-semibold">Courses</th>
                    <td className="py-3.5">
                      <ul className="flex flex-col gap-1">
                        {COURSES.map((c) => <li key={c}>{c}</li>)}
                      </ul>
                    </td>
                  </tr>
                  <tr className="align-top">
                    <th scope="row" className="py-3.5 pr-5 font-semibold">Practice</th>
                    <td className="py-3.5 flex flex-wrap gap-x-5 gap-y-2">
                      {PRACTICE_LINKS.map((link) => (
                        <a
                          key={link.label}
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-[#2F4BD8]"
                        >
                          {link.label}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      ))}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>,
              document.body,
            )
          : null}

        {selectedCard ? (
          <RecordDetailModal card={selectedCard} onClose={() => setSelectedCard(null)} />
        ) : null}
      </div>
    </section>
  )
}

function RecordDetailModal({
  card,
  onClose,
}: {
  card: RecordCardData
  onClose: () => void
}) {
  if (typeof document === 'undefined') return null
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${card.category}: ${card.title}`}
      className="fixed inset-0 z-[80] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[540px] rounded-[18px] overflow-hidden bg-[#F5F4F2] text-[#171719] shadow-[0_32px_80px_rgba(0,0,0,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[220px] w-full">
          <RecordCardVisual id={card.id} inModal />
        </div>
        <div className="p-6 flex flex-col gap-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#171719]/60">
                {card.category}{card.dates ? ` · ${card.dates}` : ''}
              </p>
              <h3 className="font-display text-[28px] leading-[0.98] mt-1">
                {card.title}
              </h3>
              <p className="text-[14.5px] text-[#171719]/75 mt-0.5">
                {card.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail"
              className="w-9 h-9 rounded-full border border-[#171719]/20 flex items-center justify-center hover:bg-[#171719] hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <ul className="flex flex-col gap-1.5 border-t border-[#171719]/15 pt-3 text-[14.5px] leading-[1.48] text-[#171719]/85">
            {card.details.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>

          {card.links ? (
            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2">
              {card.links.map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[14px] text-[#2F4BD8] underline underline-offset-4 hover:text-[#171719]"
                >
                  {link.label}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  )
}
