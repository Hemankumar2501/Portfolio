import {
  ArrowUpRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  X,
} from 'lucide-react'
import { motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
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

interface RecordSlide {
  id: string
  num: string
  kicker: string
  category: string
  headline: readonly [string, string]
  cardTitle: readonly [string, string]
  cardMeta: string
  subtitle: string
  summary: string
  dates?: string
  ctaLabel: string
  details: readonly string[]
  links?: ReadonlyArray<{ label: string; url: string }>
  imagePath: string
  imageAlt: string
  bgColor: string
  bgGradient: string
  swatch: string
  light?: boolean
  cardFit?: 'cover' | 'contain'
  cardObjectPos?: string
  heroTall?: boolean // lets portrait artwork extend cleanly deeper behind the preview cards
  framedHero?: boolean // adds subtle crisp rounding/shadow for infographic/code collage art
}

const SLIDES: readonly RecordSlide[] = [
  {
    id: 'arjun',
    num: '01',
    kicker: `Experience · ${EXPERIENCE[0].dates}`,
    category: 'Experience',
    headline: ['DATA SCIENCE', 'INTERN'],
    cardTitle: ['DATA SCIENCE', 'INTERN'],
    cardMeta: 'Experience · 2024',
    subtitle: EXPERIENCE[0].org,
    summary: EXPERIENCE[0].detail,
    dates: EXPERIENCE[0].dates,
    ctaLabel: 'View details',
    details: [EXPERIENCE[0].detail, 'Tools: Python, Pandas, NumPy, Matplotlib'],
    imagePath: 'record/while.webp',
    imageAlt: 'while alive eat sleep code repeat snippet',
    bgColor: '#000000',
    bgGradient:
      'radial-gradient(ellipse 68% 66% at 68% 36%, #141A15 0%, #050705 55%, #000000 100%)',
    swatch: '#39B54A',
    cardFit: 'contain',
  },
  {
    id: 'nsic',
    num: '02',
    kicker: `Experience · ${EXPERIENCE[1].dates}`,
    category: 'Experience',
    headline: ['AI AND ML', 'INTERN'],
    cardTitle: ['AI AND ML', 'INTERN'],
    cardMeta: 'NSIC · 2024',
    subtitle: EXPERIENCE[1].org,
    summary: EXPERIENCE[1].detail,
    dates: EXPERIENCE[1].dates,
    ctaLabel: 'View details',
    details: [
      EXPERIENCE[1].detail,
      'Focus: Feature preparation, supervised and unsupervised models',
    ],
    imagePath: 'record/cat.webp',
    imageAlt: 'Thinking cat over SQL and JavaScript code',
    bgColor: '#1E1F1A',
    bgGradient:
      'radial-gradient(ellipse 75% 70% at 68% 36%, #2F3128 0%, #1C1D18 55%, #11120E 100%)',
    swatch: '#9FA36E',
    cardFit: 'cover',
    cardObjectPos: 'center 72%',
    framedHero: true,
  },
  {
    id: 'education',
    num: '03',
    kicker: `Education · ${EDUCATION[0].dates}`,
    category: 'Education',
    headline: ['B.TECH AI &', 'DATA SCIENCE'],
    cardTitle: ['B.TECH', 'AI & DATA'],
    cardMeta: 'Tagore · 2022–26',
    subtitle: EDUCATION[0].org,
    summary: `${EDUCATION[0].degree}. Prior: ${EDUCATION[1].degree} (${EDUCATION[1].dates}).`,
    dates: EDUCATION[0].dates,
    ctaLabel: 'View details',
    details: [
      EDUCATION[0].degree,
      EDUCATION[0].org,
      `${EDUCATION[1].degree} — ${EDUCATION[1].org} (${EDUCATION[1].dates})`,
    ],
    imagePath: 'record/ai.webp',
    imageAlt: 'Pixel art AI portrait on a bold crimson background',
    bgColor: '#B80B0B',
    bgGradient:
      'radial-gradient(ellipse 70% 72% at 70% 40%, #D91414 0%, #9E0808 48%, #470303 100%)',
    swatch: '#E02424',
    cardFit: 'cover',
    cardObjectPos: 'center 18%',
  },
  {
    id: 'award',
    num: '04',
    kicker: 'Award · UI/UX Symposium',
    category: 'Award',
    headline: ['SECOND', 'PLACE'],
    cardTitle: ['UI/UX', 'SYMPOSIUM'],
    cardMeta: 'Award · 2nd Place',
    subtitle: 'Gojan School of Business and Technology',
    summary: `${AWARD}.`,
    ctaLabel: 'View details',
    details: [AWARD],
    imagePath: 'record/uiux.webp',
    imageAlt: 'UI versus UX high-fidelity and wireframe comparison diagram',
    bgColor: '#1E1F22',
    bgGradient:
      'radial-gradient(ellipse 72% 72% at 70% 38%, #34363B 0%, #1F2024 52%, #111214 100%)',
    swatch: '#D4D6DC',
    cardFit: 'cover',
    cardObjectPos: 'center top',
    framedHero: true,
  },
  {
    id: 'courses',
    num: '05',
    kicker: 'Courses · 5 Completed',
    category: 'Courses',
    headline: ['5 VERIFIED', 'COURSES'],
    cardTitle: ['5 VERIFIED', 'COURSES'],
    cardMeta: 'Cloud · Data · Python',
    subtitle: 'AWS · Google Cloud · GUVI & HCL · HP LIFE · Udemy',
    summary:
      'Focused training across cloud fundamentals, data engineering, big data, analytics, and Python programming.',
    ctaLabel: 'See all courses',
    details: COURSES,
    imagePath: 'record/courses.webp',
    imageAlt: 'Colorful magazine cutout lettering spelling Courses',
    bgColor: '#FFFFFF',
    bgGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 100%)',
    swatch: '#C9332B',
    light: true,
    cardFit: 'contain',
  },
  {
    id: 'practice',
    num: '06',
    kicker: 'Practice · Algorithms & DSA',
    category: 'Practice',
    headline: ['COMPETITIVE', 'CODING'],
    cardTitle: ['133 SOLVED', 'PRACTICE'],
    cardMeta: 'LeetCode · CodeChef',
    subtitle: 'LeetCode · CodeChef · Codeforces',
    summary:
      'LeetCode: 133 solved. CodeChef: 3 stars. Codeforces: Pupil. Consistent problem solving across algorithms and contests.',
    ctaLabel: 'View profiles',
    details: [
      'Consistent problem solving across algorithms, data structures, and timed contests.',
    ],
    links: PRACTICE_LINKS,
    imagePath: 'record/practice.webp',
    imageAlt: 'Every programmer loves and hates coding at the same time',
    bgColor: '#FFFFFF',
    bgGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 100%)',
    swatch: '#171719',
    light: true,
    cardFit: 'contain',
  },
]

const AUTO_INTERVAL_MS = 5600
const EXPAND_MS = 720

interface ExpandAnim {
  slide: RecordSlide
  clipFrom: string
  active: boolean
}

function SlideBackdrop({ slide }: { slide: RecordSlide }) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden"
      style={{ backgroundColor: slide.bgColor }}
    >
      <div className="absolute inset-0" style={{ background: slide.bgGradient }} />

      {/* Desktop dedicated art stage right of headline (keeps memes/infographics crisp & un-cropped) */}
      <div
        className={`hidden lg:flex pointer-events-none absolute right-[3%] xl:right-[4%] left-[44%] xl:left-[43%] top-[68px] items-center justify-center p-3 ${
          slide.heroTall ? 'bottom-[130px]' : 'bottom-[372px] xl:bottom-[398px]'
        }`}
      >
        <img
          src={assetUrl(slide.imagePath)}
          alt=""
          decoding="async"
          draggable={false}
          className={`max-h-full max-w-full object-contain select-none ${
            slide.framedHero
              ? 'rounded-[16px] shadow-[0_28px_72px_rgba(0,0,0,0.48)]'
              : ''
          }`}
          style={{ objectPosition: 'center center' }}
        />
      </div>

      {/* Subtle left contrast fade only on dark slides so text stays razor-sharp */}
      {!slide.light ? (
        <div
          className="hidden lg:block pointer-events-none absolute inset-y-0 left-0 w-[52%]"
          style={{
            background: `linear-gradient(90deg, ${slide.bgColor} 0%, ${slide.bgColor}E8 56%, transparent 100%)`,
          }}
        />
      ) : null}
    </div>
  )
}

export function Record() {
  const sectionRef = useRef<HTMLElement>(null)
  const queueScrollRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const expandTimerRef = useRef<number | undefined>(undefined)

  const [activeIndex, setActiveIndex] = useState(0)
  const [baseIndex, setBaseIndex] = useState(0)
  const [expandAnim, setExpandAnim] = useState<ExpandAnim | null>(null)
  const [autoPlay, setAutoPlay] = useState(true)
  const [pausedByHover, setPausedByHover] = useState(false)
  const [timerKey, setTimerKey] = useState(0)
  const [selectedSlide, setSelectedSlide] = useState<RecordSlide | null>(null)
  const [indexOpen, setIndexOpen] = useState(false)
  const reduced = usePrefersReducedMotion()

  const activeSlide = SLIDES[activeIndex] ?? SLIDES[0]
  const baseSlide = SLIDES[baseIndex] ?? SLIDES[0]
  const isLight = Boolean(activeSlide.light)

  // Ordered upcoming cards cycling endlessly just like the reference video
  const queueSlides = SLIDES.slice(1).map((_, offset) => {
    const idx = (activeIndex + offset + 1) % SLIDES.length
    return { slide: SLIDES[idx], index: idx }
  })

  const goToIndex = useCallback(
    (nextIdx: number, sourceEl?: HTMLElement | null) => {
      const normalized = ((nextIdx % SLIDES.length) + SLIDES.length) % SLIDES.length
      if (normalized === activeIndex) return

      const nextSlide = SLIDES[normalized]
      const section = sectionRef.current

      if (expandTimerRef.current) {
        window.clearTimeout(expandTimerRef.current)
        expandTimerRef.current = undefined
      }

      if (reduced || !section) {
        setActiveIndex(normalized)
        setBaseIndex(normalized)
        setExpandAnim(null)
        setTimerKey((k) => k + 1)
        return
      }

      const sRect = section.getBoundingClientRect()
      const cardEl = sourceEl ?? cardRefs.current[nextSlide.id] ?? null
      let clipFrom = 'inset(38% 12% 18% 58% round 18px)'
      if (cardEl) {
        const cRect = cardEl.getBoundingClientRect()
        const top = Math.max(0, cRect.top - sRect.top)
        const left = Math.max(0, cRect.left - sRect.left)
        const right = Math.max(0, sRect.right - cRect.right)
        const bottom = Math.max(0, sRect.bottom - cRect.bottom)
        clipFrom = `inset(${top.toFixed(1)}px ${right.toFixed(1)}px ${bottom.toFixed(1)}px ${left.toFixed(1)}px round 18px)`
      }

      setActiveIndex(normalized)
      setTimerKey((k) => k + 1)
      setExpandAnim({ slide: nextSlide, clipFrom, active: false })

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setExpandAnim((prev) =>
            prev && prev.slide.id === nextSlide.id ? { ...prev, active: true } : prev,
          )
        })
      })

      expandTimerRef.current = window.setTimeout(() => {
        setBaseIndex(normalized)
        setExpandAnim(null)
      }, EXPAND_MS + 40)
    },
    [activeIndex, reduced],
  )

  const handleNext = useCallback(() => {
    const nextIdx = (activeIndex + 1) % SLIDES.length
    goToIndex(nextIdx, cardRefs.current[SLIDES[nextIdx].id])
  }, [activeIndex, goToIndex])

  const handlePrev = useCallback(() => {
    const prevIdx = (activeIndex - 1 + SLIDES.length) % SLIDES.length
    goToIndex(prevIdx, null)
  }, [activeIndex, goToIndex])

  // Auto-advance timer matching the top gold bar in the reference video
  useEffect(() => {
    if (reduced || !autoPlay || pausedByHover || indexOpen || selectedSlide) return
    const id = window.setTimeout(() => {
      handleNext()
    }, AUTO_INTERVAL_MS)
    return () => window.clearTimeout(id)
  }, [reduced, autoPlay, pausedByHover, indexOpen, selectedSlide, timerKey, handleNext])

  // Reset horizontal queue scroll on mobile whenever the active slide changes
  useEffect(() => {
    queueScrollRef.current?.scrollTo({
      left: 0,
      behavior: reduced ? 'auto' : 'smooth',
    })
  }, [activeIndex, reduced])

  useEffect(() => {
    return () => {
      if (expandTimerRef.current) window.clearTimeout(expandTimerRef.current)
    }
  }, [])

  // Keyboard shortcuts while Index or Detail modal is open
  useEffect(() => {
    if (!indexOpen && !selectedSlide) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIndexOpen(false)
        setSelectedSlide(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [indexOpen, selectedSlide])

  const isAutoRunning = !reduced && autoPlay && !pausedByHover && !indexOpen && !selectedSlide
  const progressPct = ((activeIndex + 1) / SLIDES.length) * 100

  // Adaptive foreground tokens for dark slides (01–04) vs crisp white slides (05–06)
  const inkPrimary = isLight ? 'text-[#141416]' : 'text-white'
  const inkBody = isLight ? 'text-[#141416]/80' : 'text-white/85'
  const inkMuted = isLight ? 'text-[#141416]/60' : 'text-white/65'
  const barRule = isLight ? 'bg-[#141416]/85' : 'bg-white/90'
  const btnOutline = isLight
    ? 'border-[#141416]/32 bg-black/4 text-[#141416] hover:bg-[#141416] hover:text-white'
    : 'border-white/40 bg-black/18 text-white hover:bg-white hover:text-[#110C18]'
  const ctaSolid = isLight
    ? 'bg-[#141416] text-white hover:bg-iris hover:text-[#140F08]'
    : 'bg-white text-[#120D1A] hover:bg-iris hover:text-[#140F08]'
  const trackBg = isLight ? 'bg-[#141416]/16' : 'bg-white/25'

  return (
    <section
      id="record"
      ref={sectionRef}
      data-surface={isLight ? 'white' : 'pupil'}
      aria-label="Record"
      onMouseEnter={() => setPausedByHover(true)}
      onMouseLeave={() => setPausedByHover(false)}
      className={`relative w-full min-h-[100svh] overflow-hidden flex flex-col justify-between transition-colors duration-300 ${inkPrimary}`}
      style={{ backgroundColor: baseSlide.bgColor }}
    >
      {/* 1. Base Full-Bleed Image Stage */}
      <SlideBackdrop slide={baseSlide} />

      {/* 2. Expanding Card Morph Layer (exact video transition via GPU clip-path) */}
      {expandAnim ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            clipPath: expandAnim.active
              ? 'inset(0px 0px 0px 0px round 0px)'
              : expandAnim.clipFrom,
            transition: `clip-path ${EXPAND_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
        >
          <SlideBackdrop slide={expandAnim.slide} />
        </div>
      ) : null}

      {/* Top thin amber timer progress bar */}
      <div
        aria-hidden="true"
        className={`pointer-events-none relative z-30 h-[3px] w-full overflow-hidden ${
          isLight ? 'bg-black/8' : 'bg-white/12'
        }`}
      >
        {isAutoRunning ? (
          <motion.div
            key={timerKey}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: AUTO_INTERVAL_MS / 1000, ease: 'linear' }}
            className="h-full w-full origin-left bg-iris"
          />
        ) : (
          <div
            className="h-full origin-left bg-iris transition-transform duration-300"
            style={{ transform: `scaleX(${progressPct / 100})` }}
          />
        )}
      </div>

      {/* Top Minimal Header Chrome */}
      <div className="page-pad relative z-20 flex items-center justify-between pt-3.5 sm:pt-6">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className={`w-2.5 h-2.5 rounded-full border shrink-0 ${
              isLight ? 'border-[#141416]/50' : 'border-white/75'
            }`}
            style={{ backgroundColor: activeSlide.swatch }}
          />
          <span
            className={`font-mono text-[11px] uppercase tracking-[0.2em] whitespace-nowrap transition-colors duration-300 ${inkPrimary}`}
          >
            Record<span className="hidden sm:inline"> · 2020 — 2026</span>
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setIndexOpen(true)}
            className={`min-h-[34px] rounded-full border backdrop-blur-xs px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${btnOutline}`}
          >
            Index
          </button>
          <a
            href={assetUrl(PERSON.resumePath)}
            download="Hemankumar_C_Resume.pdf"
            className={`inline-flex min-h-[34px] items-center gap-1 rounded-full px-3.5 sm:px-4 text-[11px] font-semibold uppercase tracking-[0.12em] no-underline transition-colors ${ctaSolid}`}
          >
            Resume
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Main Split Editorial Showcase */}
      <div className="page-pad relative z-20 flex-1 w-full max-w-[1440px] mx-auto py-3 sm:py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 items-end gap-3.5 sm:gap-5 lg:gap-6">
        {/* Mobile Active Image Frame (shows full relatable graphic clearly above headline) */}
        <div
          className={`lg:hidden w-full h-[142px] sm:h-[200px] flex items-center justify-center rounded-[14px] overflow-hidden p-2 ${
            isLight ? 'border border-black/10' : 'border border-white/14'
          }`}
        >
          <img
            key={`mob-${activeSlide.id}`}
            src={assetUrl(activeSlide.imagePath)}
            alt={activeSlide.imageAlt}
            decoding="async"
            draggable={false}
            className="max-h-full max-w-full object-contain rounded-[8px] select-none"
          />
        </div>

        {/* LEFT: Giant Condensed Headline + Real Summary + Amber Bookmark & Pill CTA */}
        <div className="lg:col-span-5 xl:col-span-5 flex flex-col justify-end pb-0.5 sm:pb-6">
          <motion.div
            key={activeSlide.id}
            initial={reduced ? undefined : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-2 sm:gap-4"
          >
            <span aria-hidden="true" className={`block w-8 h-[2px] ${barRule}`} />

            <p className={`text-[13px] sm:text-[15.5px] font-medium tracking-[0.02em] ${inkBody}`}>
              {activeSlide.kicker}
            </p>

            <h2
              className={`font-display uppercase leading-[0.88] tracking-[0.015em] ${inkPrimary}`}
              style={{ fontSize: 'clamp(2.35rem, 5.5vw, 5.0rem)' }}
            >
              {activeSlide.headline[0]}
              <br />
              {activeSlide.headline[1]}
            </h2>

            <p className={`text-[13px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] max-w-[38ch] line-clamp-3 sm:line-clamp-none ${inkBody}`}>
              {activeSlide.summary}
            </p>

            <p className={`text-[10.5px] sm:text-[12.5px] font-mono uppercase tracking-[0.1em] truncate ${inkMuted}`}>
              {activeSlide.subtitle}
            </p>

            <div className="flex items-center gap-3 pt-1 sm:pt-2">
              <button
                type="button"
                onClick={() => setIndexOpen(true)}
                aria-label="Open full record index"
                title="Open full index"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-iris text-[#140F08] flex items-center justify-center hover:scale-105 transition-transform cursor-pointer shrink-0 shadow-[0_8px_24px_rgba(255,176,46,0.35)]"
              >
                <Bookmark className="w-4 h-4 fill-current" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setSelectedSlide(activeSlide)}
                className={`min-h-[40px] sm:min-h-[44px] rounded-full border backdrop-blur-xs px-5 sm:px-6 text-[11px] sm:text-[11.5px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${btnOutline}`}
              >
                {activeSlide.ctaLabel}
              </button>
            </div>
          </motion.div>
        </div>

        {/* RIGHT: Horizontal Row of Vertical Image Cards (3 full + 1 peeking edge on desktop) */}
        <div className="lg:col-span-7 xl:col-span-7 flex flex-col justify-end lg:pb-6 overflow-hidden lg:-mr-[clamp(20px,2.4vw,48px)]">
          <div
            ref={queueScrollRef}
            className="flex items-end gap-3.5 sm:gap-5 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {queueSlides.slice(0, 4).map(({ slide, index }, pos) => {
              const cardLight = Boolean(slide.light)
              return (
                <motion.button
                  key={slide.id}
                  ref={(el) => {
                    cardRefs.current[slide.id] = el
                  }}
                  type="button"
                  layout={!reduced}
                  onClick={(e) => goToIndex(index, e.currentTarget)}
                  aria-label={`Show ${slide.num} ${slide.category}: ${slide.headline.join(' ')}`}
                  initial={reduced ? undefined : { opacity: 0.72, x: 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.55, delay: pos * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  style={{ backgroundColor: slide.bgColor }}
                  className={`group relative shrink-0 snap-start w-[158px] sm:w-[196px] xl:w-[214px] h-[176px] sm:h-[272px] xl:h-[302px] rounded-[16px] overflow-hidden border text-left cursor-pointer shadow-[0_24px_54px_-14px_rgba(0,0,0,0.48)] transition-transform duration-300 hover:-translate-y-2 focus-visible:outline-iris ${
                    cardLight ? 'border-black/14' : 'border-white/20'
                  }`}
                >
                  {/* Card Artwork */}
                  <img
                    src={assetUrl(slide.imagePath)}
                    alt=""
                    decoding="async"
                    draggable={false}
                    className={`absolute inset-0 w-full h-full transition-transform duration-500 group-hover:scale-105 select-none ${
                      slide.cardFit === 'contain'
                        ? 'object-contain p-3 pb-16'
                        : 'object-cover'
                    }`}
                    style={{ objectPosition: slide.cardObjectPos ?? 'center center' }}
                  />

                  {/* Bottom legibility fade matched to light vs dark card */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: cardLight
                        ? 'linear-gradient(180deg, rgba(255,255,255,0) 46%, rgba(255,255,255,0.9) 74%, rgba(255,255,255,0.98) 100%)'
                        : 'linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.08) 32%, rgba(0,0,0,0.82) 68%, rgba(0,0,0,0.96) 100%)',
                    }}
                  />

                  {/* Top corner crisp pill numeral (always high-contrast even over light infographics) */}
                  <span
                    className={`absolute top-2.5 left-3 font-mono text-[10px] tracking-[0.14em] tabular-nums px-1.5 py-0.5 rounded-[4px] ${
                      cardLight
                        ? 'bg-white/85 text-[#141416]'
                        : 'bg-black/62 text-white backdrop-blur-xs'
                    }`}
                  >
                    {slide.num}
                  </span>

                  {/* Bottom card title matching Globe Express card hierarchy */}
                  <div className="relative z-10 h-full p-3 sm:p-5 flex flex-col justify-end gap-0.5 sm:gap-1">
                    <span
                      aria-hidden="true"
                      className={`block w-4 h-[1.5px] mb-0.5 ${
                        cardLight ? 'bg-[#141416]/75' : 'bg-white/85'
                      }`}
                    />
                    <p
                      className={`text-[10px] sm:text-[10.5px] leading-tight truncate ${
                        cardLight ? 'text-[#141416]/75' : 'text-white/88'
                      }`}
                    >
                      {slide.cardMeta}
                    </p>
                    <p
                      className={`font-display text-[19px] sm:text-[25px] uppercase leading-[0.9] tracking-[0.015em] ${
                        cardLight ? 'text-[#141416]' : 'text-white'
                      }`}
                    >
                      {slide.cardTitle[0]}
                      <br />
                      {slide.cardTitle[1]}
                    </p>
                  </div>
                </motion.button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Bottom Controls Strip: ‹ › + Play/Pause + Progress Line + Bold Slide Counter */}
      <div className="page-pad relative z-20 w-full max-w-[1440px] mx-auto pb-4 sm:pb-9 flex items-center gap-4 sm:gap-6">
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous milestone"
            className={`w-11 h-11 rounded-full border backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer ${btnOutline}`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next milestone"
            className={`w-11 h-11 rounded-full border backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer ${btnOutline}`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          {!reduced ? (
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              aria-label={autoPlay ? 'Pause auto advance' : 'Play auto advance'}
              title={autoPlay ? 'Pause auto advance' : 'Resume auto advance'}
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${btnOutline}`}
            >
              {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>
          ) : null}
        </div>

        {/* Thin horizontal track line */}
        <div className={`flex-1 h-[2px] overflow-hidden rounded-full ${trackBg}`}>
          <div
            className="h-full bg-iris transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Bold Display Counter ("01" .. "06") */}
        <span
          aria-live="polite"
          className={`font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-none tabular-nums shrink-0 ${inkPrimary}`}
        >
          {activeSlide.num}
        </span>
      </div>

      {/* Portaled Full Record Index Drawer */}
      {indexOpen && typeof document !== 'undefined'
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Complete Record Index"
              className="fixed inset-0 z-[80] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
              onClick={() => setIndexOpen(false)}
            >
              <div
                className="w-full max-w-[780px] max-h-[85svh] overflow-y-auto rounded-[18px] bg-[#120D1A] border border-white/14 text-white p-6 sm:p-8 shadow-[0_32px_80px_rgba(0,0,0,0.65)]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/14">
                  <h3 className="font-display text-[28px] leading-none uppercase">
                    Full Record Index
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIndexOpen(false)}
                    aria-label="Close index"
                    className="w-9 h-9 rounded-full border border-white/25 flex items-center justify-center hover:bg-white hover:text-[#120D1A] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <table className="w-full border-collapse text-left text-[14.5px] mt-2">
                  <tbody>
                    {EXPERIENCE.map((item, idx) => (
                      <tr key={item.role} className="border-b border-white/12 align-top">
                        <th scope="row" className="py-3.5 pr-5 w-[30%] font-normal text-white/60">
                          {idx === 0 ? (
                            <span className="block font-semibold text-white mb-0.5">Experience</span>
                          ) : null}
                          {item.dates}
                        </th>
                        <td className="py-3.5">
                          <p className="font-semibold text-white">
                            {item.role}, {item.org}
                          </p>
                          <p className="text-white/75 mt-0.5">{item.detail}</p>
                        </td>
                      </tr>
                    ))}
                    {EDUCATION.map((item, idx) => (
                      <tr key={item.degree} className="border-b border-white/12 align-top">
                        <th scope="row" className="py-3.5 pr-5 font-normal text-white/60">
                          {idx === 0 ? (
                            <span className="block font-semibold text-white mb-0.5">Education</span>
                          ) : null}
                          {item.dates}
                        </th>
                        <td className="py-3.5">
                          <p className="font-semibold text-white">{item.degree}</p>
                          <p className="text-white/75 mt-0.5">{item.org}</p>
                        </td>
                      </tr>
                    ))}
                    <tr className="border-b border-white/12 align-top">
                      <th scope="row" className="py-3.5 pr-5 font-semibold text-white">
                        Award
                      </th>
                      <td className="py-3.5 text-white/85">{AWARD}</td>
                    </tr>
                    <tr className="border-b border-white/12 align-top">
                      <th scope="row" className="py-3.5 pr-5 font-semibold text-white">
                        Courses
                      </th>
                      <td className="py-3.5 text-white/85">
                        <ul className="flex flex-col gap-1">
                          {COURSES.map((c) => (
                            <li key={c}>{c}</li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                    <tr className="align-top">
                      <th scope="row" className="py-3.5 pr-5 font-semibold text-white">
                        Practice
                      </th>
                      <td className="py-3.5 flex flex-wrap gap-x-5 gap-y-2">
                        {PRACTICE_LINKS.map((link) => (
                          <a
                            key={link.label}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-iris underline underline-offset-4 hover:text-white"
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

      {/* Portaled Slide Detail Modal */}
      {selectedSlide ? (
        <RecordDetailModal slide={selectedSlide} onClose={() => setSelectedSlide(null)} />
      ) : null}
    </section>
  )
}

function RecordDetailModal({
  slide,
  onClose,
}: {
  slide: RecordSlide
  onClose: () => void
}) {
  if (typeof document === 'undefined') return null
  const isLight = Boolean(slide.light)
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${slide.category}: ${slide.headline.join(' ')}`}
      className="fixed inset-0 z-[80] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[540px] rounded-[18px] overflow-hidden bg-[#120D1A] border border-white/15 text-white shadow-[0_32px_80px_rgba(0,0,0,0.65)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="relative h-[200px] w-full p-5 flex items-center justify-center overflow-hidden"
          style={{ backgroundColor: slide.bgColor }}
        >
          <img
            src={assetUrl(slide.imagePath)}
            alt={slide.imageAlt}
            className="max-h-full max-w-full object-contain rounded-[8px] select-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail"
            className={`absolute top-4 right-4 w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              isLight
                ? 'border-[#141416]/25 bg-white/85 text-[#141416] hover:bg-[#141416] hover:text-white'
                : 'border-white/30 bg-black/40 text-white hover:bg-white hover:text-[#120D1A]'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-3">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/60">
              {slide.num} · {slide.kicker}
            </p>
            <h3 className="font-display text-[30px] leading-[0.92] uppercase text-white mt-1">
              {slide.headline[0]} {slide.headline[1]}
            </h3>
            <p className="text-[14px] text-white/75 mt-1">{slide.subtitle}</p>
          </div>
          <ul className="flex flex-col gap-2 border-t border-white/14 pt-3 text-[14.5px] leading-[1.5] text-white/85">
            {slide.details.map((line) => (
              <li key={line} className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 rounded-full bg-iris shrink-0" />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          {slide.links ? (
            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2">
              {slide.links.map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[14px] text-iris underline underline-offset-4 hover:text-white"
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
