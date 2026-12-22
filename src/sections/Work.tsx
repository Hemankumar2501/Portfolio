import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { ALSO_BUILT, CANDIDATE_SKILLS, PROJECTS, assetUrl } from '../content'
import { CityPrices } from '../demos/CityPrices'
import { JobMatch } from '../demos/JobMatch'
import { ReviewCheck } from '../demos/ReviewCheck'
import { TicketRouter } from '../demos/TicketRouter'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'
import type { TourismRow } from './RawFeed'

interface WorkProps {
  tourismRows: TourismRow[]
}

interface PageEntry {
  id: string
  numeral: string
  label: string
}

// 0 = Front Cover, 1..6 = Open two-page spreads, 7 = Back Cover
const PAGES: readonly PageEntry[] = [
  { id: 'cover', numeral: 'CVR', label: 'Cover' },
  { id: 'overview', numeral: '00', label: 'Overview' },
  { id: 'truthlens', numeral: '01', label: 'TruthLens' },
  { id: 'opsmind', numeral: '02', label: 'OpsMind' },
  { id: 'tourism', numeral: '03', label: 'Tourism' },
  { id: 'alloynext', numeral: '04', label: 'AlloyNext' },
  { id: 'exit', numeral: '05', label: 'Exit' },
  { id: 'back', numeral: 'BCK', label: 'Back' },
]

const STAMP_ITEMS: Array<{
  pageIndex?: number
  code: string
  sub: string
  tilt: string
  featured?: boolean
  href?: string
}> = [
  { pageIndex: 2, code: 'TRUTH', sub: '01 · NLP', tilt: '-rotate-[4deg]' },
  { pageIndex: 3, code: 'OPS', sub: '02 · AGENTS', tilt: 'rotate-[3deg]' },
  { pageIndex: 4, code: 'TRIP', sub: '03 · CITIES', tilt: '-rotate-[2deg]' },
  { pageIndex: 5, code: 'ALLOY', sub: '04 · MATCH', tilt: 'rotate-[5deg]', featured: true },
  { code: 'CITY', sub: 'GEMINI APP', tilt: '-rotate-[5deg]', href: ALSO_BUILT.smartCity.url },
  { code: 'MAP', sub: 'TRAVEL REPO', tilt: 'rotate-[2deg]', href: ALSO_BUILT.wanderWise.url },
]

const TOURISM_CITY_STAMPS = [
  { code: 'JAI', label: 'FORT', color: '#E89B1E', bg: '#F2E7CF', tilt: '-rotate-[2deg]' },
  { code: 'GOA', label: 'COAST', color: '#2F4BD8', bg: '#E4E8F5', tilt: 'rotate-[1.5deg]' },
  { code: 'CHE', label: 'SOUTH', color: '#C9332B', bg: '#F3DFDD', tilt: '-rotate-[1deg]' },
  { code: 'KER', label: 'WATER', color: '#2C6E49', bg: '#DCEAE1', tilt: 'rotate-[2deg]' },
] as const

const ALLOY_RADAR_BARS = [
  { angle: -115, len: 66, accent: true },
  { angle: -95, len: 52, accent: true },
  { angle: -75, len: 74, accent: true },
  { angle: -52, len: 42, accent: true },
  { angle: -30, len: 58, accent: false },
  { angle: 12, len: 48, accent: false },
  { angle: 44, len: 62, accent: false },
  { angle: 92, len: 38, accent: false },
  { angle: 140, len: 54, accent: false },
  { angle: 185, len: 46, accent: true },
] as const

const FLAP_SIGNAL_ROWS = [
  { label: 'SPC', w: '78%', op: '0.88' },
  { label: 'NUM', w: '62%', op: '0.72' },
  { label: 'DAT', w: '54%', op: '0.58' },
  { label: 'LEN', w: '70%', op: '0.68' },
  { label: 'HYP', w: '40%', op: '0.45' },
  { label: 'GEN', w: '84%', op: '0.92' },
  { label: 'REP', w: '32%', op: '0.42' },
  { label: 'TON', w: '64%', op: '0.75' },
] as const

const TURN_DURATION_MS = 920

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n))
}

// Quintic smoothstep: silky zero-jerk lift-off, buoyant mid-spine float, cushion landing
function easePaperTurn(t: number): number {
  const x = clamp01(t)
  return x * x * x * (x * (x * 6 - 15) + 10)
}

interface ActiveTurn {
  from: number
  to: number
  dir: 'forward' | 'backward'
}

// Build a crisp 32-point scalloped SVG starburst path for the embossed gold seal
function buildSealPath(cx: number, cy: number, rOuter: number, rInner: number, teeth = 32): string {
  const pts: string[] = []
  const total = teeth * 2
  for (let i = 0; i < total; i += 1) {
    const r = i % 2 === 0 ? rOuter : rInner
    const a = (i * Math.PI) / teeth - Math.PI / 2
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`)
  }
  return `M ${pts.join(' L ')} Z`
}

const GOLD_SEAL_PATH = buildSealPath(50, 50, 47, 41.5, 30)

function PageBadge({
  numeral,
  label,
  dark = false,
}: {
  numeral: string
  label: string
  dark?: boolean
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-[0.08em] tabular-nums shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] ${
          dark ? 'bg-[#F5F3EE] text-[#141312]' : 'bg-[#141312] text-[#F5F3EE]'
        }`}
      >
        № {numeral}
      </span>
      <span
        className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${
          dark ? 'text-white/85' : 'text-[#141312]/72'
        }`}
      >
        {label}
      </span>
    </div>
  )
}

function PerforatedMark({ dark = false }: { dark?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`hidden md:block writing-vertical-rl pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[10.5px] tracking-[0.42em] uppercase select-none ${
        dark ? 'text-white/24' : 'text-[#141312]/22'
      }`}
    >
      PORTFOLIO
    </span>
  )
}

function StaticDemoCard({
  title,
  metric,
  note,
}: {
  title: string
  metric: string
  note: string
}) {
  return (
    <div className="h-full w-full rounded-[14px] bg-pupil text-white p-5 flex flex-col justify-between border border-white/10">
      <div className="flex items-center justify-between border-b border-white/12 pb-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ash">
          {title}
        </span>
        <span className="rounded-full bg-iris/20 px-2.5 py-0.5 font-mono text-[10px] text-iris">
          LIVE DEMO
        </span>
      </div>
      <div className="my-auto py-6">
        <p className="font-display text-[48px] leading-none text-white tabular-nums">
          {metric}
        </p>
        <p className="text-[14px] text-ash mt-2 max-w-[30ch]">{note}</p>
      </div>
      <div className="flex gap-2">
        <span className="h-2 w-14 rounded-full bg-iris/70" />
        <span className="h-2 w-24 rounded-full bg-white/15" />
        <span className="h-2 w-10 rounded-full bg-white/10" />
      </div>
    </div>
  )
}

function CanopyShadows() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 860"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 w-full h-full z-40 overflow-hidden"
    >
      <defs>
        <filter id="canopy-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="24" />
        </filter>
      </defs>
      <g fill="rgba(8, 32, 18, 0.24)" filter="url(#canopy-blur)">
        <ellipse cx="90" cy="40" rx="165" ry="95" transform="rotate(-18 90 40)" />
        <ellipse cx="260" cy="145" rx="120" ry="62" transform="rotate(22 260 145)" />
        <ellipse cx="45" cy="310" rx="110" ry="160" transform="rotate(-12 45 310)" />
        <ellipse cx="380" cy="40" rx="110" ry="58" transform="rotate(14 380 40)" />
        <ellipse cx="760" cy="420" rx="95" ry="64" transform="rotate(-24 760 420)" opacity="0.52" />
        <ellipse cx="640" cy="540" rx="125" ry="70" transform="rotate(16 640 540)" opacity="0.58" />
        <ellipse cx="835" cy="610" rx="92" ry="58" transform="rotate(-14 835 610)" opacity="0.46" />
        <ellipse cx="1290" cy="140" rx="160" ry="88" transform="rotate(-22 1290 140)" />
        <ellipse cx="1180" cy="290" rx="112" ry="62" transform="rotate(18 1180 290)" opacity="0.68" />
        <ellipse cx="1360" cy="540" rx="150" ry="110" transform="rotate(12 1360 540)" />
        <ellipse cx="1230" cy="760" rx="190" ry="110" transform="rotate(-14 1230 760)" />
        <ellipse cx="520" cy="830" rx="145" ry="68" transform="rotate(8 520 830)" opacity="0.58" />
      </g>
    </svg>
  )
}

function CuttingMatRuler() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none hidden lg:block absolute inset-x-8 xl:inset-x-12 inset-y-6 border border-white/42"
    >
      {/* Crisp millimeter ruler tick rails */}
      <div
        className="absolute -top-[5px] inset-x-0 h-[5px]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to right, rgba(255,255,255,0.6) 0 1px, transparent 1px 10px)',
        }}
      />
      <div
        className="absolute -bottom-[5px] inset-x-0 h-[5px]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to right, rgba(255,255,255,0.6) 0 1px, transparent 1px 10px)',
        }}
      />
      <div
        className="absolute -left-[5px] inset-y-0 w-[5px]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, rgba(255,255,255,0.6) 0 1px, transparent 1px 10px)',
        }}
      />
      <div
        className="absolute -right-[5px] inset-y-0 w-[5px]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, rgba(255,255,255,0.6) 0 1px, transparent 1px 10px)',
        }}
      />

      <div className="absolute -top-5 inset-x-3 flex justify-between font-mono text-[10px] text-white/70 tabular-nums">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={`t-${i}`}>{i * 2 + 1}</span>
        ))}
      </div>
      <div className="absolute -bottom-5 inset-x-3 flex justify-between font-mono text-[10px] text-white/70 tabular-nums">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={`b-${i}`}>{i * 2 + 1}</span>
        ))}
      </div>
      <div className="absolute -left-5 inset-y-6 flex flex-col justify-between font-mono text-[10px] text-white/70 tabular-nums">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={`l-${i}`}>{i + 1}</span>
        ))}
      </div>
      <div className="absolute -right-5 inset-y-6 flex flex-col justify-between font-mono text-[10px] text-white/70 tabular-nums">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={`r-${i}`}>{i + 1}</span>
        ))}
      </div>
    </div>
  )
}

function FrontCoverFace({
  interactive,
  onOpen,
}: {
  interactive?: boolean
  onOpen?: () => void
}) {
  const inner = (
    <div className="relative h-full w-full rounded-r-[22px] rounded-l-[7px] passport-leather p-8 sm:p-11 flex flex-col justify-between items-center text-center shadow-[inset_1.5px_0_1px_rgba(255,255,255,0.28),inset_-2px_0_8px_rgba(0,0,0,0.34),inset_0_1.5px_2px_rgba(255,255,255,0.2),inset_0_-3px_8px_rgba(0,0,0,0.38)] border border-white/15 overflow-hidden">
      {/* Recessed blind-deboss saddle-stitched leather rim */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[9px] left-[28px] rounded-r-[15px] rounded-l-[2px] border border-dashed border-white/18 shadow-[inset_0_1px_1px_rgba(0,0,0,0.25)]"
      />
      {/* Deep sewn vertical spine hinge channel */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-5 w-[4px] bg-[linear-gradient(90deg,rgba(0,0,0,0.55),rgba(255,255,255,0.24),rgba(0,0,0,0.3))]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-8 w-px bg-black/32 shadow-[1px_0_0_rgba(255,255,255,0.12)]"
      />
      {/* Subtle diagonal softbox sheen over pebbled grain */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(128deg,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.03)_36%,transparent_58%,rgba(8,14,44,0.22)_100%)]"
      />

      <div className="relative z-10 w-full flex items-start justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-[#DCE4FF]/90 pl-4">
        <span>PORTFOLIO</span>
        <span>2026</span>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-7 pl-4">
        <p className="font-display text-[clamp(2.25rem,3.6vw,3.2rem)] leading-[0.88] tracking-[0.06em] passport-foil-text">
          PROJECT
          <br />
          PASSPORT
        </p>

        {/* Metallic foil dot-matrix split parallelogram emblem */}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 148"
          className="w-[174px] sm:w-[208px] h-auto drop-shadow-[0_1.5px_1px_rgba(12,18,52,0.72)]"
        >
          <defs>
            <linearGradient id="cover-foil-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5F7FF" />
              <stop offset="35%" stopColor="#B8C6F5" />
              <stop offset="62%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#8A9CD8" />
            </linearGradient>
            <pattern id="passport-cover-dots" width="8" height="8" patternUnits="userSpaceOnUse">
              <circle cx="4" cy="4" r="2.65" fill="url(#cover-foil-grad)" />
            </pattern>
          </defs>
          <path
            d="M18 10 H148 Q168 10 154 28 L112 70 H18 Q4 70 4 54 V24 Q4 10 18 10 Z"
            fill="url(#passport-cover-dots)"
          />
          <path
            d="M68 78 H162 Q176 78 176 94 V124 Q176 138 162 138 H32 Q12 138 26 120 Z"
            fill="url(#passport-cover-dots)"
            opacity="0.92"
          />
        </svg>
      </div>

      <div className="relative z-10 w-full flex flex-col items-center gap-2.5 pl-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#EEF2FF]/92 drop-shadow-[0_1px_0_rgba(0,0,0,0.45)]">
          HEMANKUMAR CHANDRASEKAR
        </p>
        {interactive ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-white/16 px-3.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs border border-white/20">
            <span className="hidden lg:inline">Click or drag to open</span>
            <span className="lg:hidden">Tap to open</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        ) : null}
      </div>
    </div>
  )

  if (!interactive) return inner

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Open Project Passport"
      className="relative h-full w-full block cursor-pointer text-left transition-transform duration-300 ease-out hover:rotate-[-0.6deg] hover:-translate-y-0.5 focus-visible:outline-iris rounded-r-[22px]"
    >
      {inner}
    </button>
  )
}

function BackCoverFace({
  interactive,
  onOpen,
}: {
  interactive?: boolean
  onOpen?: () => void
}) {
  const inner = (
    <div className="relative h-full w-full rounded-l-[22px] rounded-r-[7px] passport-leather p-8 sm:p-11 flex flex-col justify-between items-center text-center shadow-[inset_-1.5px_0_1px_rgba(255,255,255,0.26),inset_2px_0_8px_rgba(0,0,0,0.34),inset_0_1.5px_2px_rgba(255,255,255,0.2),inset_0_-3px_8px_rgba(0,0,0,0.38)] border border-white/15 overflow-hidden">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[9px] right-[28px] rounded-l-[15px] rounded-r-[2px] border border-dashed border-white/18"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-5 w-[4px] bg-[linear-gradient(90deg,rgba(0,0,0,0.3),rgba(255,255,255,0.24),rgba(0,0,0,0.55))]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(218deg,rgba(255,255,255,0.12)_0%,transparent_48%,rgba(8,14,44,0.24)_100%)]"
      />
      <div />
      <svg
        aria-hidden="true"
        viewBox="0 0 120 100"
        className="relative z-10 w-[76px] h-auto text-[#151F52]/80 drop-shadow-[0_1px_0_rgba(255,255,255,0.2)]"
        fill="currentColor"
      >
        <path d="M12 6 H98 Q112 6 102 20 L74 46 H12 Q2 46 2 35 V17 Q2 6 12 6 Z" />
        <path d="M46 54 H108 Q118 54 118 65 V83 Q118 94 108 94 H22 Q8 94 18 80 Z" />
      </svg>
      <div className="relative z-10 flex flex-col items-center gap-2 pr-4">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#E6ECFF]/85">
          HEMANKUMAR · PROJECT PASSPORT
        </p>
        {interactive ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[11px] text-white border border-white/20">
            <ChevronLeft className="w-3.5 h-3.5" />
            Reopen passport
          </span>
        ) : null}
      </div>
    </div>
  )

  if (!interactive) return inner

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Reopen Project Passport from back cover"
      className="relative h-full w-full block cursor-pointer text-left transition-transform duration-300 ease-out hover:rotate-[0.6deg] hover:-translate-y-0.5 focus-visible:outline-iris rounded-l-[22px]"
    >
      {inner}
    </button>
  )
}

function ActionLinks({
  codeUrl,
  liveUrl,
  tone = 'dark-on-light',
}: {
  codeUrl: string
  liveUrl?: string
  tone?: 'dark-on-light' | 'light-on-dark' | 'dark-on-coral'
}) {
  const codeClass =
    tone === 'light-on-dark'
      ? 'text-white hover:text-[#F5CE4E]'
      : 'text-[#141312] hover:text-[#3345DC]'
  const liveClass =
    tone === 'light-on-dark'
      ? 'text-[#F5CE4E] hover:text-white underline decoration-2 underline-offset-4'
      : tone === 'dark-on-coral'
        ? 'rounded-full bg-[#141312] text-[#F5F3EE] px-3 py-1 no-underline hover:bg-white hover:text-[#141312]'
        : 'text-[#3345DC] hover:text-[#141312] underline decoration-2 underline-offset-4'

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <a
        href={codeUrl}
        target="_blank"
        rel="noreferrer"
        className={`inline-flex min-h-[38px] items-center gap-1 text-[13.5px] font-semibold underline decoration-2 underline-offset-4 transition-colors ${codeClass}`}
      >
        Code on GitHub
        <ArrowUpRight className="w-3.5 h-3.5" />
      </a>
      {liveUrl ? (
        <a
          href={liveUrl}
          target="_blank"
          rel="noreferrer"
          className={`inline-flex min-h-[38px] items-center gap-1 text-[13.5px] font-semibold transition-colors ${liveClass}`}
        >
          Open live app
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      ) : null}
    </div>
  )
}

export function Work({ tourismRows }: WorkProps) {
  const [currentIndex, setCurrentIndex] = useState(0) // Starts on closed leather cover
  const [turn, setTurn] = useState<ActiveTurn | null>(null)
  const [flapOpen, setFlapOpen] = useState(false)
  const [edgePeek, setEdgePeek] = useState<'none' | 'left' | 'right'>('none')
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  )
  const reduced = usePrefersReducedMotion()

  // Direct DOM refs for 60–120fps silky curved paper-turn physics (zero React re-renders per frame)
  const bookRef = useRef<HTMLDivElement>(null)
  const leafRef = useRef<HTMLDivElement>(null)
  const frontSheenRef = useRef<HTMLDivElement>(null)
  const backSheenRef = useRef<HTMLDivElement>(null)
  const leftCastShadowRef = useRef<HTMLDivElement>(null)
  const rightCastShadowRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number>(0)
  const dragRef = useRef<{
    active: boolean
    startX: number
    dir: 'forward' | 'backward'
    from: number
    to: number
    progress: number
  } | null>(null)

  const textureVars = useMemo(
    () =>
      ({
        '--tex-mat': `url("${assetUrl('passport/cutting-mat.webp')}")`,
        '--tex-leather': `url("${assetUrl('passport/leather-cobalt.webp')}")`,
        '--tex-paper': `url("${assetUrl('passport/paper-cotton.webp')}")`,
      }) as CSSProperties,
    [],
  )

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktop(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  // Applies physically modeled curved paper transforms & cylindrical specular light for p in [0..1]
  // p = 0 means leaf flat on RIGHT side; p = 1 means leaf flat on LEFT side
  const applyPaperPhysics = useCallback((pRaw: number, from: number, to: number, dir: 'forward' | 'backward') => {
    const p = clamp01(pRaw)
    const bow = Math.sin(p * Math.PI) // 0 flat -> 1 vertical arch -> 0 flat
    const angleY = -180 * p
    const curlX = -Math.sin(p * Math.PI * 2) * 1.4 // gentle corner lift & cushion settle
    const liftZ = 10 + bow * 36 // strictly clear above z=0 pages, stitches, and z=-24px leather backing

    if (leafRef.current) {
      leafRef.current.style.transform = `translate3d(0, 0, ${liftZ.toFixed(2)}px) rotateY(${angleY.toFixed(3)}deg) rotateX(${curlX.toFixed(3)}deg)`
    }

    // Cylindrical specular highlight rolling smoothly across the arching cotton paper
    if (frontSheenRef.current) {
      const centerPct = 94 - p * 110
      const shadeAlpha = (bow * 0.34).toFixed(3)
      const hiAlpha = (bow * 0.24).toFixed(3)
      frontSheenRef.current.style.background = `linear-gradient(90deg, rgba(0,0,0,${(p * 0.28).toFixed(3)}) 0%, rgba(255,255,255,${hiAlpha}) ${Math.max(0, centerPct - 10).toFixed(1)}%, rgba(0,0,0,${shadeAlpha}) ${Math.min(100, centerPct + 22).toFixed(1)}%, rgba(0,0,0,0.04) 100%)`
    }

    if (backSheenRef.current) {
      const centerPct = 8 + (1 - p) * 100
      const shadeAlpha = (bow * 0.32).toFixed(3)
      const hiAlpha = (bow * 0.22).toFixed(3)
      backSheenRef.current.style.background = `linear-gradient(90deg, rgba(0,0,0,0.04) 0%, rgba(0,0,0,${shadeAlpha}) ${Math.max(0, centerPct - 20).toFixed(1)}%, rgba(255,255,255,${hiAlpha}) ${Math.min(100, centerPct + 12).toFixed(1)}%, rgba(0,0,0,${((1 - p) * 0.28).toFixed(3)}) 100%)`
    }

    // Cast shadows gliding softly across stationary pages beneath the turning leaf
    if (rightCastShadowRef.current) {
      const op = clamp01(bow * (1 - p * 0.85) * 0.52)
      rightCastShadowRef.current.style.opacity = op.toFixed(3)
      rightCastShadowRef.current.style.background = `linear-gradient(90deg, rgba(10,12,18,0.62) 0%, rgba(10,12,18,0.18) ${(22 + (1 - p) * 44).toFixed(1)}%, transparent 100%)`
    }
    if (leftCastShadowRef.current) {
      const op = clamp01(bow * (0.2 + p * 0.8) * 0.5)
      leftCastShadowRef.current.style.opacity = op.toFixed(3)
      leftCastShadowRef.current.style.background = `linear-gradient(270deg, rgba(10,12,18,0.62) 0%, rgba(10,12,18,0.18) ${(22 + p * 44).toFixed(1)}%, transparent 100%)`
    }

    // Keep closed single covers dead-center on cutting mat smoothly during flip
    if (bookRef.current) {
      const startX = from === 0 ? -25 : from === PAGES.length - 1 ? 25 : 0
      const endX = to === 0 ? -25 : to === PAGES.length - 1 ? 25 : 0
      const progressTowardEnd = dir === 'forward' ? p : 1 - p
      const x = startX + (endX - startX) * progressTowardEnd
      bookRef.current.style.transform = `translate3d(${x.toFixed(3)}%, 0, 0)`
    }
  }, [])

  const animateTurn = useCallback(
    (from: number, to: number, startP: number, endP: number, durationMs: number) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      const dir: 'forward' | 'backward' = to > from ? 'forward' : 'backward'
      const t0 = performance.now()
      const delta = endP - startP

      const tick = (now: number) => {
        const raw = clamp01((now - t0) / durationMs)
        const eased = easePaperTurn(raw)
        const p = startP + delta * eased
        applyPaperPhysics(p, from, to, dir)

        if (raw < 1) {
          rafRef.current = requestAnimationFrame(tick)
        } else {
          rafRef.current = 0
          const commitTo =
            (dir === 'forward' && endP >= 0.5) || (dir === 'backward' && endP <= 0.5)
              ? to
              : from
          setCurrentIndex(commitTo)
          setTurn(null)
        }
      }

      rafRef.current = requestAnimationFrame(tick)
    },
    [applyPaperPhysics],
  )

  const goTo = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(PAGES.length - 1, target))
      if (clamped === currentIndex || turn) return
      setFlapOpen(false)
      setEdgePeek('none')

      if (reduced || !isDesktop) {
        setCurrentIndex(clamped)
        return
      }

      const dir: 'forward' | 'backward' = clamped > currentIndex ? 'forward' : 'backward'
      setTurn({ from: currentIndex, to: clamped, dir })
      requestAnimationFrame(() => {
        const startP = dir === 'forward' ? 0 : 1
        const endP = dir === 'forward' ? 1 : 0
        applyPaperPhysics(startP, currentIndex, clamped, dir)
        animateTurn(currentIndex, clamped, startP, endP, TURN_DURATION_MS)
      })
    },
    [currentIndex, turn, reduced, isDesktop, applyPaperPhysics, animateTurn],
  )

  const stepPage = useCallback((delta: number) => goTo(currentIndex + delta), [currentIndex, goTo])

  // Pointer drag-to-scrub on the outer page edges (feels like peeling back real cotton paper!)
  const startEdgeDrag = useCallback(
    (event: PointerEvent<HTMLDivElement>, dir: 'forward' | 'backward') => {
      if (reduced || !isDesktop || turn || event.button !== 0) return
      const to = dir === 'forward' ? currentIndex + 1 : currentIndex - 1
      if (to < 0 || to >= PAGES.length) return
      event.currentTarget.setPointerCapture(event.pointerId)
      setFlapOpen(false)
      setEdgePeek('none')
      const initialP = dir === 'forward' ? 0.02 : 0.98
      dragRef.current = {
        active: true,
        startX: event.clientX,
        dir,
        from: currentIndex,
        to,
        progress: initialP,
      }
      setTurn({ from: currentIndex, to, dir })
      requestAnimationFrame(() => applyPaperPhysics(initialP, currentIndex, to, dir))
    },
    [reduced, isDesktop, turn, currentIndex, applyPaperPhysics],
  )

  const moveEdgeDrag = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current
      if (!drag?.active) return
      const dx = event.clientX - drag.startX
      const span = 460
      const p =
        drag.dir === 'forward'
          ? clamp01(-dx / span)
          : clamp01(1 - dx / span)
      drag.progress = p
      applyPaperPhysics(p, drag.from, drag.to, drag.dir)
    },
    [applyPaperPhysics],
  )

  const endEdgeDrag = useCallback(() => {
    const drag = dragRef.current
    if (!drag?.active) return
    dragRef.current = null
    const p = drag.progress
    const finishTurn = drag.dir === 'forward' ? p > 0.24 : p < 0.76
    const endP = finishTurn
      ? drag.dir === 'forward'
        ? 1
        : 0
      : drag.dir === 'forward'
        ? 0
        : 1
    const remaining = Math.max(240, Math.abs(endP - p) * TURN_DURATION_MS)
    animateTurn(drag.from, drag.to, p, endP, remaining)
  }, [animateTurn])

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        stepPage(1)
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        stepPage(-1)
      }
    },
    [stepPage],
  )

  const truthlens = PROJECTS[0]
  const opsmind = PROJECTS[1]
  const tourism = PROJECTS[2]
  const alloynext = PROJECTS[3]

  const renderLeftPage = (idx: number): ReactNode => {
    switch (idx) {
      case 1:
        return (
          <div className="relative h-full w-full rounded-l-[17px] bg-[#F5F3EE] passport-paper p-7 xl:p-9 flex flex-col justify-between text-[#141312] overflow-hidden">
            <PageBadge numeral="00" label="YOUR PROJECTS" />

            <div className="grid grid-cols-12 gap-4 items-start my-auto py-3">
              <div className="col-span-7 relative">
                <div className="relative aspect-[4/4.35] bg-[#ECEAE4] border-r-[9px] border-b-[9px] border-[#F3646A] overflow-hidden shadow-[0_6px_16px_rgba(20,16,12,0.12)]">
                  <img
                    src={assetUrl('avatar/avatar-full.webp')}
                    alt="Hemankumar C cobalt halftone passport portrait"
                    className="w-full h-full object-cover object-top scale-[1.06]"
                    style={{ filter: 'url(#passport-cobalt-duotone)' }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-24 mix-blend-multiply"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle, rgba(24,42,148,0.88) 0.9px, transparent 1.1px)',
                      backgroundSize: '3.5px 3.5px',
                    }}
                  />
                </div>
              </div>

              <div className="col-span-5 flex flex-col gap-4 pt-1">
                <div className="border-b border-[#141312]/16 pb-2.5">
                  <span className="block text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#141312]/55">
                    Live Demos
                  </span>
                  <span className="font-display text-[36px] leading-none text-[#3B50E2] tabular-nums">
                    4
                  </span>
                </div>
                <div className="border-b border-[#141312]/16 pb-2.5">
                  <span className="block text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#141312]/55">
                    Apps Built
                  </span>
                  <span className="font-display text-[36px] leading-none text-[#141312] tabular-nums">
                    6
                  </span>
                </div>
                <div>
                  <span className="block text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#141312]/55">
                    Skills
                  </span>
                  <span className="font-display text-[28px] leading-none text-[#141312] tabular-nums">
                    {CANDIDATE_SKILLS.length}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <p className="font-display text-[clamp(1.45rem,2.1vw,1.95rem)] leading-[0.94] tracking-[0.03em] text-[#3B50E2] drop-shadow-[2px_1px_0_#F3646A] uppercase">
                HEMANKUMAR CHANDRASEKAR
              </p>
              <div className="rounded-[6px] bg-[#E8E5DC]/90 border border-black/5 px-3 py-2 font-mono text-[9px] xl:text-[9.5px] leading-[1.6] tracking-[0.07em] text-[#141312]/74 whitespace-nowrap overflow-hidden">
                <p>P&lt;IND&lt;&lt;HEMANKUMAR&lt;&lt;PORTFOLIO&lt;&lt;2026&lt;&lt;&lt;&lt;&lt;&lt;&lt;</p>
                <p>HMN2026&lt;&lt;6APPS&lt;&lt;4DEMOS&lt;&lt;CHENNAI&lt;&lt;&lt;&lt;&lt;&lt;&lt;26</p>
              </div>
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 passport-page-arch-left" />
          </div>
        )

      case 2:
        return (
          <div className="relative h-full w-full rounded-l-[17px] bg-[#F4646A] passport-speckle p-7 xl:p-9 flex flex-col justify-between text-[#1B1815] overflow-hidden">
            <PageBadge numeral="01" label="TRUTHLENS AI" />

            <div className="flex flex-col gap-2 my-auto">
              <span className="font-display text-[clamp(7.5rem,14vw,11.5rem)] leading-[0.8] text-[#1F1C18] tabular-nums select-none">
                01
              </span>
              <h3 className="font-serif text-[clamp(2rem,3vw,2.7rem)] leading-[1.04] text-[#1B1815]">
                {truthlens.name}.
              </h3>
              <p className="text-[15px] leading-[1.52] text-[#1B1815]/90 max-w-[34ch]">
                {truthlens.summary}
              </p>
              <p className="font-mono text-[11.5px] text-[#1B1815]/78 pt-1">
                {truthlens.stack}
              </p>
            </div>

            <div className="pt-3 border-t border-[#1B1815]/22">
              <ActionLinks
                codeUrl={truthlens.codeUrl}
                liveUrl={truthlens.liveUrl}
                tone="dark-on-coral"
              />
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 passport-page-arch-left" />
          </div>
        )

      case 3:
        return (
          <div className="relative h-full w-full rounded-l-[17px] bg-[#F5F3EE] passport-paper p-7 xl:p-9 flex flex-col justify-between text-[#141312] overflow-hidden">
            <PageBadge numeral="02" label="OPSMIND AI" />

            <div className="flex flex-col gap-5 my-auto">
              <div className="flex flex-col">
                <span className="font-display text-[clamp(4rem,7vw,5.6rem)] leading-[0.86] text-[#3B50E2] tabular-nums">
                  5
                </span>
                <span className="font-serif text-[23px] text-[#141312]">
                  specialist agents sorting.
                </span>
              </div>

              <div className="flex items-baseline gap-3">
                <span className="font-display text-[clamp(3rem,5vw,4rem)] leading-[0.86] text-[#3B50E2] tabular-nums">
                  01
                </span>
                <span className="font-serif text-[18px] leading-[1.2] text-[#141312]">
                  human approves
                  <br />
                  every reply.
                </span>
              </div>

              <p className="text-[14.5px] leading-[1.5] text-[#2C2824] max-w-[34ch]">
                {opsmind.summary}
              </p>
              <p className="font-mono text-[11.5px] text-[#141312]/65">
                {opsmind.stack}
              </p>
            </div>

            <div className="flex flex-col gap-3 relative">
              <ActionLinks codeUrl={opsmind.codeUrl} />
              {/* Friendly brass AI robot sticker resting cleanly on the cream margin */}
              <img
                src={assetUrl('passport/sticker-robot.png')}
                alt=""
                aria-hidden="true"
                className="hidden sm:block pointer-events-none select-none absolute -top-20 right-0 w-[92px] h-auto rotate-[7deg] drop-shadow-[0_10px_18px_rgba(14,8,7,0.28)]"
              />
              <div className="-mx-7 xl:-mx-9 mb-[-28px] xl:mb-[-36px] bg-[#78D2AF] h-[54px] rounded-tl-full ml-0 px-6 flex items-center text-[13px] font-serif text-[#122D22] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
                Supervisor routes every request…
              </div>
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 passport-page-arch-left" />
          </div>
        )

      case 4:
        return (
          <div className="relative h-full w-full rounded-l-[17px] bg-[#F5CE4E] passport-speckle p-7 xl:p-9 flex flex-col justify-between text-[#1A1815] overflow-hidden">
            <PageBadge numeral="03" label="SMART TOURISM" />

            <div className="flex flex-col gap-4 my-auto">
              <span className="font-display text-[clamp(4.4rem,7.8vw,6.8rem)] leading-[0.84] tabular-nums">
                8 CITIES
              </span>
              <p className="font-serif text-[18px] leading-[1.35] max-w-[28ch]">
                {tourism.summary}
              </p>
              <div className="border-t border-[#1A1815]/30 pt-4 flex items-baseline gap-3">
                <span className="font-display text-[38px] leading-none tabular-nums">
                  {tourismRows.length || 1000}
                </span>
                <span className="font-serif text-[14px] leading-[1.25] text-[#1A1815]/85">
                  sample visitor records
                  <br />
                  plotted on log scale.
                </span>
              </div>
              <p className="font-mono text-[11.5px] text-[#1A1815]/78">
                {tourism.stack}
              </p>
            </div>

            <ActionLinks codeUrl={tourism.codeUrl} />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 passport-page-arch-left" />
          </div>
        )

      case 5:
        return (
          <div className="relative h-full w-full rounded-l-[17px] bg-[#3345DC] passport-speckle p-7 xl:p-9 flex flex-col justify-between text-white overflow-hidden">
            <PageBadge numeral="04" label="ALLOYNEXT" dark />

            <div className="flex flex-col gap-3 my-auto">
              <p className="font-serif text-[16px] text-white/90">
                Career tracker &amp; matcher
              </p>
              <h3 className="font-serif text-[clamp(2.3rem,4vw,3.3rem)] leading-[0.96] text-white">
                {alloynext.name}
                <span className="block text-[#F5CE4E] italic">resume fit.</span>
              </h3>
              <p className="text-[14.5px] leading-[1.52] text-white/88 max-w-[34ch]">
                {alloynext.summary}
              </p>
              <p className="font-mono text-[11.5px] text-white/90">
                {alloynext.stack}
              </p>

              <svg aria-hidden="true" viewBox="0 0 180 116" className="w-[168px] h-[108px] mt-1">
                <circle
                  cx="90"
                  cy="62"
                  r="24"
                  fill="none"
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                {ALLOY_RADAR_BARS.map((bar, i) => (
                  <g key={i} transform={`translate(90 62) rotate(${bar.angle})`}>
                    <rect
                      x="24"
                      y="-4"
                      width={Math.round(bar.len * 0.48)}
                      height="8"
                      rx="1.5"
                      fill={bar.accent ? '#F5CE4E' : 'rgba(255,255,255,0.3)'}
                    />
                  </g>
                ))}
                <text x="90" y="59" textAnchor="middle" fill="#F5CE4E" fontSize="9" fontWeight="700">
                  {CANDIDATE_SKILLS.length}
                </text>
                <text x="90" y="70" textAnchor="middle" fill="#FFFFFF" fontSize="7">
                  SKILLS
                </text>
              </svg>
            </div>

            <ActionLinks
              codeUrl={alloynext.codeUrl}
              liveUrl={alloynext.liveUrl}
              tone="light-on-dark"
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 passport-page-arch-left" />
          </div>
        )

      case 6:
        return (
          <div className="relative h-full w-full rounded-l-[17px] bg-[#F5F3EE] passport-paper p-7 xl:p-9 flex flex-col justify-between text-[#141312] overflow-hidden">
            <PageBadge numeral="05" label="EXIT 2026" />

            <div className="flex flex-col gap-1 my-auto">
              <h3 className="font-serif text-[28px] leading-[1.1] mb-3">
                Your archive,
                <br />
                by the numbers.
              </h3>

              <div className="border-t border-[#141312]/18 py-3.5 flex items-center justify-between">
                <span className="font-sans font-light text-[50px] leading-none tabular-nums">6</span>
                <span className="rounded-full bg-[#E95D70] px-4 py-1.5 text-[12px] font-semibold">
                  apps built
                </span>
              </div>
              <div className="border-t border-[#141312]/18 py-3.5 flex items-center justify-between">
                <span className="font-sans font-light text-[50px] leading-none tabular-nums">4</span>
                <span className="rounded-full bg-[#F5CE4E] px-4 py-1.5 text-[12px] font-semibold">
                  live demos
                </span>
              </div>
              <div className="border-y border-[#141312]/18 py-3.5 flex items-center justify-between">
                <span className="font-sans font-light text-[50px] leading-none tabular-nums">
                  {CANDIDATE_SKILLS.length}
                </span>
                <span className="rounded-full bg-[#78D2AF] px-4 py-1.5 text-[12px] font-semibold">
                  tracked skills
                </span>
              </div>
            </div>

            <div className="rounded-[12px] bg-[#ECE9E0] border border-black/8 p-3 flex flex-col gap-2">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#141312]/60">
                Also built &amp; stamped
              </span>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={ALSO_BUILT.smartCity.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-[8px] border border-dashed border-[#141312]/28 bg-[#FAF8F4] px-2.5 py-2 flex items-center justify-between gap-1 hover:border-[#3345DC] transition-colors"
                >
                  <span className="text-[12px] font-semibold truncate">
                    {ALSO_BUILT.smartCity.name}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                </a>
                <a
                  href={ALSO_BUILT.wanderWise.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-[8px] border border-dashed border-[#141312]/28 bg-[#FAF8F4] px-2.5 py-2 flex items-center justify-between gap-1 hover:border-[#3345DC] transition-colors"
                >
                  <span className="text-[12px] font-semibold truncate">
                    {ALSO_BUILT.wanderWise.name}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                </a>
              </div>
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 passport-page-arch-left" />
          </div>
        )

      case 7:
        return <BackCoverFace interactive={!turn} onOpen={() => goTo(6)} />

      default:
        return null
    }
  }

  const renderRightPage = (idx: number, isStatic: boolean): ReactNode => {
    switch (idx) {
      case 0:
        return <FrontCoverFace interactive={!turn} onOpen={() => goTo(1)} />

      case 1:
        return (
          <div className="relative h-full w-full rounded-r-[17px] bg-[#F5F3EE] passport-paper p-7 xl:p-9 pr-9 flex flex-col justify-between text-[#141312]">
            <PerforatedMark />

            <div className="flex flex-col gap-2 max-w-[38ch]">
              <h3 className="font-display text-[clamp(2.2rem,3.6vw,3.15rem)] leading-[0.9] tracking-[0.02em] uppercase">
                PROJECTS, STAMPED
              </h3>
              <p className="font-serif text-[16px] leading-[1.4] text-[#2C2824]">
                Four live interactive demos inside, plus two shipped travel builds. Click any stamp to flip directly to its page.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-x-3 gap-y-5 my-auto py-2 max-w-[400px]">
              {STAMP_ITEMS.map((stamp) => {
                const circle = (
                  <span
                    className={`flex flex-col items-center justify-center w-[92px] h-[92px] xl:w-[100px] xl:h-[100px] rounded-full transition-transform duration-200 hover:scale-[1.07] ${stamp.tilt} ${
                      stamp.featured
                        ? 'bg-[#3B50E2] text-white border-[2px] border-[#3B50E2] ring-[3px] ring-[#F3646A] ring-offset-[2.5px] ring-offset-[#F5F3EE] shadow-[0_6px_14px_rgba(40,56,160,0.3)]'
                        : 'text-[#3B50E2] mix-blend-multiply border-[2px] border-[#3B50E2]/78 border-dashed shadow-[inset_0_0_0_3px_transparent,inset_0_0_0_4px_rgba(59,80,226,0.28)] hover:border-solid hover:bg-[#3B50E2]/6'
                    }`}
                  >
                    <span className="font-display text-[17px] leading-none tracking-[0.04em]">
                      {stamp.code}
                    </span>
                    <span
                      className={`text-[8px] font-semibold tracking-[0.12em] uppercase mt-1 ${
                        stamp.featured ? 'text-white/90' : 'text-[#3B50E2]/80'
                      }`}
                    >
                      {stamp.sub}
                    </span>
                  </span>
                )

                if (stamp.href && !isStatic) {
                  return (
                    <a
                      key={stamp.code}
                      href={stamp.href}
                      target="_blank"
                      rel="noreferrer"
                      className="flex justify-center rounded-full focus-visible:outline-cobalt"
                      aria-label={`${stamp.code} external link`}
                    >
                      {circle}
                    </a>
                  )
                }

                return (
                  <button
                    key={stamp.code}
                    type="button"
                    disabled={isStatic}
                    onClick={() => stamp.pageIndex !== undefined && goTo(stamp.pageIndex)}
                    className="flex justify-center cursor-pointer rounded-full focus-visible:outline-cobalt"
                    aria-label={`Flip to ${stamp.code}`}
                  >
                    {circle}
                  </button>
                )
              })}
            </div>

            <div className="flex items-end justify-between gap-3">
              <button
                type="button"
                disabled={isStatic}
                onClick={() => goTo(2)}
                className="relative z-10 inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#141312] text-[#F5F3EE] px-4 text-[12.5px] font-medium hover:bg-[#3B50E2] transition-colors cursor-pointer"
              >
                Open 01 · TruthLens
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* Glossy die-cut red HELLO my name is sticker overlapping bottom-right corner */}
              <div
                aria-hidden="true"
                className="hidden sm:flex relative flex-col rounded-[11px] overflow-hidden border-[3.5px] border-white shadow-[0_14px_28px_rgba(14,8,7,0.34),inset_0_1px_0_rgba(255,255,255,0.85)] -rotate-[9deg] w-[178px] mb-1 -mr-10 z-30 bg-[#F05A5E]"
              >
                <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.28)_0%,transparent_42%,transparent_100%)]" />
                <div className="px-3 pt-1.5 pb-1 text-center text-white leading-none">
                  <p className="font-display text-[18px] tracking-[0.06em]">HELLO</p>
                  <p className="font-serif italic text-[9px] opacity-95">my name is</p>
                </div>
                <div className="bg-[#FAF8F4] mx-1.5 rounded-[4px] py-2 text-center shadow-inner">
                  <p className="font-serif italic font-bold text-[19px] text-[#141312] -rotate-2">
                    Hemankumar
                  </p>
                </div>
                <p className="text-[6.5px] uppercase tracking-[0.14em] text-white/95 text-center py-1">
                  BUILDER · CLASS OF 2026
                </p>
              </div>
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 passport-page-arch-right rounded-r-[17px]" />
          </div>
        )

      case 2:
        return (
          <div className="relative h-full w-full rounded-r-[17px] bg-[#F4646A] passport-speckle p-6 xl:p-7 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1B1815]/22">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#1B1815]/85">
                Interactive Review Scorer
              </span>
              {!isStatic && isDesktop ? (
                <button
                  type="button"
                  onClick={() => setFlapOpen((o) => !o)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#1B1815] text-[#F5F3EE] px-2.5 py-1 font-mono text-[10px] hover:bg-white hover:text-[#1B1815] transition-colors cursor-pointer"
                >
                  {flapOpen ? (
                    <>
                      <X className="w-3 h-3" /> Close cover
                    </>
                  ) : (
                    <>
                      Preview flap <ArrowRight className="w-3 h-3" />
                    </>
                  )}
                </button>
              ) : (
                <span className="font-mono text-[10.5px] text-[#1B1815]/65">PAGE 01</span>
              )}
            </div>

            <div
              data-surface="pupil"
              className="flex-1 mt-3 rounded-[16px] bg-pupil text-white p-3.5 shadow-[0_14px_30px_-10px_rgba(20,12,12,0.45)] border border-black/15 overflow-y-auto"
            >
              {isStatic ? (
                <StaticDemoCard
                  title="TruthLens AI · Scorer"
                  metric="73 / 100"
                  note="Paste an Amazon review to inspect authenticity signals live."
                />
              ) : (
                <ReviewCheck />
              )}
            </div>

            {/* Real 3D Hinged Gatefold Flap */}
            {!isStatic && isDesktop ? (
              <div
                style={{
                  transformOrigin: 'right center',
                  transform: flapOpen ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  transition: reduced
                    ? 'none'
                    : 'transform 820ms cubic-bezier(0.32, 0.08, 0.24, 1)',
                }}
                className="preserve-3d absolute inset-y-0 right-0 w-[44%] z-30"
              >
                <button
                  type="button"
                  onClick={() => setFlapOpen(true)}
                  aria-label="Open TruthLens live demo flap"
                  className="backface-hidden absolute inset-0 rounded-[16px] bg-[#1D1B18] passport-speckle p-6 flex flex-col justify-between items-start text-left shadow-[-12px_0_30px_rgba(0,0,0,0.36),inset_1px_0_0_rgba(255,255,255,0.1)] border border-white/10 cursor-pointer"
                >
                  <div className="flex flex-col gap-3 pt-4">
                    <span className="font-display text-[clamp(2.8rem,4.4vw,4rem)] leading-[0.86] text-[#F4646A] uppercase">
                      THE
                      <br />
                      LENS
                    </span>
                    <p className="font-serif text-[15px] leading-[1.35] text-white/92 max-w-[18ch]">
                      Every review word scored for trust.
                    </p>
                  </div>

                  <div className="self-end flex flex-col items-center justify-center w-[74px] h-[74px] rounded-full border-2 border-[#FAF8F4]/72 bg-[#2C2824] text-[#FAF8F4] rotate-[8deg] shadow-inner">
                    <span className="text-[6px] font-bold tracking-[0.14em] uppercase opacity-80">
                      NLP
                    </span>
                    <span className="font-display text-[15px] leading-none">TRUST</span>
                  </div>

                  <span className="font-serif italic text-[17px] font-semibold text-[#F4646A] inline-flex items-center gap-2">
                    OPEN ME
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </button>

                <div
                  style={{ transform: 'rotateY(180deg)' }}
                  className="backface-hidden absolute inset-0 rounded-r-[16px] bg-[linear-gradient(180deg,#C9CBCF_0%,#EAEBE9_48%,#C5C7CA_100%)] p-6 flex flex-col justify-between text-[#141312] shadow-[16px_18px_38px_rgba(0,0,0,0.38)] border border-white/60"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.14em]">
                    <span>2026</span>
                    <button
                      type="button"
                      onClick={() => setFlapOpen(false)}
                      className="rounded-full bg-[#141312]/12 hover:bg-[#141312] hover:text-white px-2.5 py-0.5 text-[9.5px] transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                  </div>

                  <div className="flex flex-col gap-2.5 my-auto">
                    {FLAP_SIGNAL_ROWS.map((row) => (
                      <div key={row.label} className="flex items-center gap-3">
                        <span className="font-mono text-[9.5px] font-semibold w-7 text-[#141312]/65">
                          {row.label}
                        </span>
                        <span className="flex-1 h-2 bg-black/8 rounded-[2px] overflow-hidden">
                          <span
                            className="block h-full bg-[#141312]"
                            style={{ width: row.w, opacity: row.op }}
                          />
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between font-mono text-[8.5px] tracking-[0.1em] uppercase text-[#141312]/70">
                    <span>LESS ■■■ MORE</span>
                    <span>SIGNALS</span>
                  </div>
                </div>
              </div>
            ) : null}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 passport-page-arch-right rounded-r-[17px]" />
          </div>
        )

      case 3:
        return (
          <div className="relative h-full w-full rounded-r-[17px] bg-[#F5F3EE] passport-paper p-6 xl:p-7 pr-8 flex flex-col justify-between overflow-hidden">
            <PerforatedMark />
            <div className="relative z-10 rounded-[16px] overflow-hidden shadow-[0_18px_36px_-12px_rgba(14,8,7,0.3)] border border-black/10 bg-pupil flex flex-col my-auto -rotate-[0.6deg]">
              <div className="bg-[#78D2AF] px-4 py-2 flex items-center justify-between text-[#10281F]">
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em]">
                  OPSMIND DESK · 2026
                </span>
                <span className="font-mono text-[10px] font-semibold">
                  LIVE ROUTER
                </span>
              </div>
              <div data-surface="pupil" className="bg-pupil text-white p-3.5">
                {isStatic ? (
                  <StaticDemoCard
                    title="OpsMind AI · Ticket Router"
                    metric="5 Agents"
                    note="Supervisor classifies and routes requests for human approval."
                  />
                ) : (
                  <TicketRouter />
                )}
              </div>
            </div>

            <div className="-mx-6 xl:-mx-7 -mb-6 xl:-mb-7 mt-2 h-[54px] flex items-center justify-between">
              <div className="flex-1 h-full bg-[#78D2AF] rounded-r-full px-5 flex items-center justify-end text-[12px] font-serif text-[#122D22] mr-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
                Human approval gate
              </div>
              <span className="font-mono text-[9.5px] font-bold bg-[#141312] text-white px-2.5 py-1 rounded-full mr-7">
                SHIP ✓
              </span>
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 passport-page-arch-right rounded-r-[17px]" />
          </div>
        )

      case 4:
        return (
          <div className="relative h-full w-full rounded-r-[17px] bg-[#F5F3EE] passport-paper p-6 xl:p-7 pr-8 flex flex-col justify-between gap-3 overflow-hidden">
            <PerforatedMark />
            <div className="flex flex-col gap-2">
              <h3 className="font-serif text-[21px] text-[#141312] leading-tight">
                Destinations, plotted by cost &amp; rating.
              </h3>
              <div className="flex flex-wrap gap-2">
                {TOURISM_CITY_STAMPS.map((stamp) => (
                  <div
                    key={stamp.code}
                    style={{ backgroundColor: stamp.bg }}
                    className={`rounded-[4px] border border-dashed border-[#141312]/32 px-2 py-1 flex items-center gap-1.5 shadow-[0_2px_6px_rgba(0,0,0,0.08)] ${stamp.tilt}`}
                  >
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: stamp.color }}
                      className="w-2 h-2 rounded-full"
                    />
                    <span className="font-mono text-[9.5px] font-bold text-[#141312]">
                      {stamp.code}
                    </span>
                    <span className="text-[8.5px] text-[#141312]/60 uppercase">
                      {stamp.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div
              data-surface="pupil"
              className="relative z-10 flex-1 rounded-[15px] bg-pupil text-white p-3.5 shadow-[0_14px_30px_-10px_rgba(14,8,7,0.32)] overflow-y-auto"
            >
              {isStatic ? (
                <StaticDemoCard
                  title="Smart Tourism · Strip Plot"
                  metric="8 Cities"
                  note="Log-scale INR cost and visitor ratings across Indian cities."
                />
              ) : (
                <CityPrices rows={tourismRows} />
              )}
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 passport-page-arch-right rounded-r-[17px]" />
          </div>
        )

      case 5:
        return (
          <div className="relative h-full w-full rounded-r-[17px] bg-[#F5F3EE] passport-paper p-6 xl:p-7 pr-8 flex flex-col justify-between gap-3 overflow-hidden">
            <PerforatedMark />
            <div className="flex items-center justify-between gap-2">
              <span className="font-serif text-[20px] text-[#141312]">
                Paste any job post to check fit.
              </span>
              <span className="shrink-0 rounded-[6px] bg-[#F5CE4E] px-2.5 py-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#1A1815] rotate-[3deg] shadow-sm border border-white/60">
                WHOLE-TERM
              </span>
            </div>

            <div
              data-surface="pupil"
              className="relative z-10 flex-1 rounded-[15px] bg-pupil text-white p-3 shadow-[0_14px_30px_-10px_rgba(14,8,7,0.32)] overflow-y-auto"
            >
              {isStatic ? (
                <StaticDemoCard
                  title="AlloyNext · Skill Matcher"
                  metric="20 Skills"
                  note="Whole-term matching compares requirements with your skill list."
                />
              ) : (
                <JobMatch />
              )}
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 passport-page-arch-right rounded-r-[17px]" />
          </div>
        )

      case 6:
        return (
          <div className="relative h-full w-full rounded-r-[17px] bg-[#F5F3EE] passport-paper p-7 xl:p-9 pr-9 flex flex-col justify-between text-[#141312] overflow-hidden">
            <PerforatedMark />
            <div className="flex flex-col gap-4 pt-2 relative">
              {/* Tilted vintage Chennai coastal lighthouse postcard (matches media reference!) */}
              <div
                aria-hidden="true"
                className="hidden sm:block pointer-events-none select-none absolute -top-1 -right-12 w-[166px] rounded-[6px] border-[3px] border-white bg-[#FAF8F4] shadow-[0_14px_28px_rgba(14,8,7,0.28)] rotate-[5deg] overflow-hidden z-20"
              >
                <img
                  src={assetUrl('passport/postcard-chennai.webp')}
                  alt=""
                  className="w-full h-auto block"
                />
              </div>
              <h3 className="font-display text-[clamp(3.2rem,5.4vw,4.8rem)] leading-[0.86] text-[#D84E5A] uppercase">
                SHIP
                <br />
                IN 2026?
              </h3>
              <div className="h-px w-full bg-[#141312]/18" />
              <p className="text-[14.5px] leading-[1.58] text-[#2C2824] max-w-[38ch]">
                Looking for my first full-time role in AI or data science. Jump back into any interactive demo, or turn to close the passport.
              </p>
              <div className="flex flex-wrap gap-2">
                {PROJECTS.map((project, i) => (
                  <button
                    key={project.id}
                    type="button"
                    disabled={isStatic}
                    onClick={() => goTo(i + 2)}
                    className="relative z-10 min-h-[36px] rounded-full border border-[#141312]/25 px-3 text-[12.5px] font-medium hover:bg-[#141312] hover:text-white transition-colors cursor-pointer"
                  >
                    0{i + 1} · {project.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-around gap-5 pt-4">
              {/* Hand-inked rubber stamp */}
              <div
                aria-hidden="true"
                className="rounded-[8px] border-[3px] border-[#141312]/88 px-5 py-2.5 text-center -rotate-[6deg] shadow-[inset_0_0_0_1px_rgba(20,19,18,0.85)] mix-blend-multiply bg-transparent"
              >
                <p className="font-mono text-[8px] font-bold tracking-[0.2em] text-[#141312]/82">
                  HEMANKUMAR C
                </p>
                <p className="font-display text-[26px] leading-none tracking-[0.04em] text-[#141312]/90">
                  EXIT 2026
                </p>
                <p className="font-mono text-[8.5px] font-bold tracking-[0.24em] text-[#141312]/82 mt-0.5">
                  CLEARED
                </p>
              </div>

              {/* Real 30-tooth scalloped embossed gold foil seal */}
              <div aria-hidden="true" className="relative w-[98px] h-[98px] drop-shadow-[0_8px_16px_rgba(14,8,7,0.28)]">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <defs>
                    <radialGradient id="gold-foil-rim" cx="35%" cy="30%" r="72%">
                      <stop offset="0%" stopColor="#FFF5C2" />
                      <stop offset="32%" stopColor="#E4BF5C" />
                      <stop offset="68%" stopColor="#AA7E20" />
                      <stop offset="100%" stopColor="#DFB74E" />
                    </radialGradient>
                    <radialGradient id="gold-foil-core" cx="35%" cy="32%" r="70%">
                      <stop offset="0%" stopColor="#FFF3BA" />
                      <stop offset="55%" stopColor="#D8AD42" />
                      <stop offset="100%" stopColor="#9C7118" />
                    </radialGradient>
                  </defs>
                  <path d={GOLD_SEAL_PATH} fill="url(#gold-foil-rim)" stroke="#7F5C13" strokeWidth="0.6" />
                  <circle cx="50" cy="50" r="35" fill="url(#gold-foil-core)" stroke="#7F5C13" strokeWidth="0.9" strokeOpacity="0.65" />
                  <circle cx="50" cy="50" r="30.5" fill="none" stroke="#FFF4BE" strokeWidth="0.8" strokeOpacity="0.7" />
                  <text
                    x="50"
                    y="45"
                    textAnchor="middle"
                    fill="#4A3406"
                    fontSize="7.2"
                    fontWeight="700"
                    letterSpacing="1.6"
                  >
                    VERIFIED
                  </text>
                  <text
                    x="50"
                    y="61"
                    textAnchor="middle"
                    fill="#3E2B04"
                    fontSize="16"
                    fontWeight="800"
                    fontFamily="Anybody Variable, sans-serif"
                  >
                    2026
                  </text>
                </svg>
              </div>
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 passport-page-arch-right rounded-r-[17px]" />
          </div>
        )

      default:
        return null
    }
  }

  // Resting book horizontal shift (when animating, applyPaperPhysics drives bookRef directly!)
  const restingBookX =
    currentIndex === 0
      ? '-25%'
      : currentIndex === PAGES.length - 1
        ? '25%'
        : currentIndex === 2 && flapOpen
          ? '-13%'
          : '0%'

  const restingLeftIdx = turn ? (turn.dir === 'forward' ? turn.from : turn.to) : currentIndex
  const restingRightIdx = turn ? (turn.dir === 'forward' ? turn.to : turn.from) : currentIndex
  const leafFrontIdx = turn ? (turn.dir === 'forward' ? turn.from : turn.to) : 0
  const leafBackIdx = turn ? (turn.dir === 'forward' ? turn.to : turn.from) : 0

  const showOpenLeatherFrame =
    restingLeftIdx >= 1 && restingLeftIdx <= 6 && restingRightIdx >= 1 && restingRightIdx <= 6
  const showStitchSeam = !turn && currentIndex >= 1 && currentIndex <= 6

  return (
    <section
      id="work"
      data-surface="iris"
      aria-label="Work"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      style={textureVars}
      className="cutting-mat relative z-20 w-full min-h-[100svh] rounded-t-[40px] -mt-10 pt-20 pb-12 sm:pt-20 sm:pb-14 lg:pt-20 lg:pb-12 flex flex-col justify-between overflow-x-clip text-white outline-none"
    >
      {/* Inline SVG cobalt duotone filter (preserves transparent portrait alpha) */}
      <svg aria-hidden="true" className="absolute w-0 h-0 overflow-hidden">
        <defs>
          <filter id="passport-cobalt-duotone" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="
                0.2126 0.7152 0.0722 0 0
                0.2126 0.7152 0.0722 0 0
                0.2126 0.7152 0.0722 0 0
                0      0      0      1 0"
              result="gray"
            />
            <feComponentTransfer in="gray" result="duotone">
              <feFuncR type="table" tableValues="0.22 0.28 0.94" />
              <feFuncG type="table" tableValues="0.29 0.36 0.94" />
              <feFuncB type="table" tableValues="0.90 0.94 0.96" />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>

      <CuttingMatRuler />
      <CanopyShadows />

      {/* Minimal top chrome */}
      <div className="page-pad relative z-50 flex flex-wrap items-center justify-between gap-3 max-w-[1440px] w-full mx-auto">
        <div className="flex items-center gap-3">
          <h2 className="rounded-full bg-black/32 backdrop-blur-xs border border-white/18 px-4 py-1.5 font-display text-[18px] tracking-[0.06em] text-[#F5F3EE] uppercase">
            Work
          </h2>
          <span className="hidden sm:inline text-[13px] font-medium text-white/85">
            Project Passport · 2026
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Passport pages"
          className="flex flex-wrap items-center gap-1 rounded-full bg-black/28 backdrop-blur-xs border border-white/16 p-1"
        >
          {PAGES.map((p, i) => {
            const active = i === currentIndex
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => goTo(i)}
                className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#F5F3EE] text-[#141312]'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                {p.numeral === 'CVR' || p.numeral === 'BCK' ? p.label : p.numeral}
              </button>
            )
          })}
        </div>
      </div>

      {/* Floating side arrow buttons */}
      <button
        type="button"
        onClick={() => stepPage(-1)}
        disabled={currentIndex === 0 || Boolean(turn)}
        aria-label="Previous passport page"
        className="hidden lg:flex absolute left-5 xl:left-7 top-1/2 -translate-y-1/2 z-50 w-11 h-11 rounded-full bg-black/38 backdrop-blur-xs border border-white/20 items-center justify-center text-white hover:bg-black/65 disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={() => stepPage(1)}
        disabled={currentIndex === PAGES.length - 1 || Boolean(turn)}
        aria-label="Next passport page"
        className="hidden lg:flex absolute right-5 xl:right-7 top-1/2 -translate-y-1/2 z-50 w-11 h-11 rounded-full bg-black/38 backdrop-blur-xs border border-white/20 items-center justify-center text-white hover:bg-black/65 disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Main 3D Passport Book Stage (Desktop lg+) */}
      {isDesktop ? (
        <div
          className="relative z-20 flex-1 flex items-center justify-center px-16 xl:px-20 py-10"
          style={{ perspective: '2400px', isolation: 'isolate' }}
        >
          <div
            ref={bookRef}
            style={{
              width: 'min(100%, 1060px)',
              height: '648px',
              transform: turn ? undefined : `translate3d(${restingBookX}, 0, 0)`,
              transition:
                !turn && !reduced
                  ? 'transform 680ms cubic-bezier(0.32, 0.08, 0.24, 1)'
                  : 'none',
            }}
            className="relative preserve-3d"
          >
            {/* Stationary peeking vintage Chennai postcard (hidden on 05 Exit where it's shown in full) & left tab */}
            {currentIndex >= 1 && currentIndex <= 6 && !turn ? (
              <>
                {currentIndex !== 6 ? (
                  <div
                    aria-hidden="true"
                    style={{ transform: 'translateZ(-30px) rotate(-1.5deg)' }}
                    className="absolute -top-11 left-[53%] z-0 w-[164px] rounded-[6px] border-[2.5px] border-white bg-[#FAF8F4] shadow-[0_-6px_16px_rgba(0,0,0,0.24)] overflow-hidden"
                  >
                    <img
                      src={assetUrl('passport/postcard-chennai.webp')}
                      alt=""
                      className="w-full h-auto block"
                    />
                  </div>
                ) : null}
                <div
                  aria-hidden="true"
                  style={{ transform: 'translateZ(-30px)' }}
                  className="absolute -left-5 bottom-[12%] z-0 w-10 h-[96px] rounded-l-[10px] bg-[#EAE7E0] passport-paper shadow-[-4px_6px_14px_rgba(0,0,0,0.24)] border border-black/10"
                />
              </>
            ) : null}

            {/* Floating die-cut Nano Banana stickers overlapping right book edge onto cutting mat */}
            {!turn && currentIndex === 4 ? (
              <img
                src={assetUrl('passport/sticker-compass.png')}
                alt=""
                aria-hidden="true"
                style={{ transform: 'translateZ(12px) rotate(6deg)' }}
                className="pointer-events-none select-none absolute -right-[80px] bottom-[18%] z-30 w-[112px] h-auto drop-shadow-[0_14px_24px_rgba(8,22,12,0.42)]"
              />
            ) : null}
            {!turn && currentIndex === 5 ? (
              <img
                src={assetUrl('passport/sticker-whale.png')}
                alt=""
                aria-hidden="true"
                style={{ transform: 'translateZ(12px) rotate(-6deg)' }}
                className="pointer-events-none select-none absolute -right-[82px] bottom-[11%] z-30 w-[116px] h-auto drop-shadow-[0_14px_24px_rgba(8,22,12,0.42)]"
              />
            ) : null}

            {/* Peeking vintage postcard & stickers behind closed front cover (-30px Z) */}
            {currentIndex === 0 && !turn ? (
              <>
                <div
                  aria-hidden="true"
                  style={{ transform: 'translateZ(-30px) rotate(-3deg)' }}
                  className="absolute -top-14 left-[53%] z-0 w-[166px] rounded-[6px] border-[2.5px] border-white bg-[#FAF8F4] shadow-[0_-6px_18px_rgba(0,0,0,0.26)] overflow-hidden"
                >
                  <img
                    src={assetUrl('passport/postcard-chennai.webp')}
                    alt=""
                    className="w-full h-auto block"
                  />
                </div>
                <img
                  src={assetUrl('passport/sticker-robot.png')}
                  alt=""
                  aria-hidden="true"
                  style={{ transform: 'translateZ(-30px) rotate(8deg)' }}
                  className="pointer-events-none select-none absolute -right-[62px] top-[38%] z-0 w-[112px] h-auto drop-shadow-[0_10px_20px_rgba(6,22,12,0.38)]"
                />
                <div
                  aria-hidden="true"
                  style={{ transform: 'translateZ(-30px) rotate(4deg)' }}
                  className="absolute -right-7 bottom-[11%] z-0 w-16 h-[92px] rounded-r-[10px] bg-[#F5F3EE] border-[4px] border-[#F05A5B] shadow-lg flex items-center justify-end pr-2.5"
                >
                  <span className="font-mono text-[11px] font-bold text-[#141312]">AR</span>
                </div>
              </>
            ) : null}

            {/* Cobalt leather outer frame recessed safely behind page planes (-24px Z) */}
            {showOpenLeatherFrame ? (
              <div
                aria-hidden="true"
                style={{ transform: 'translateZ(-24px)' }}
                className="pointer-events-none absolute -inset-[7px] z-0 rounded-[23px] passport-leather shadow-[0_34px_76px_-12px_rgba(5,20,11,0.66),0_12px_26px_rgba(5,20,11,0.38)] border border-white/14"
              />
            ) : null}

            {/* Stationary LEFT half + layered paper edge stack */}
            {restingLeftIdx >= 1 ? (
              <div
                style={{
                  transformOrigin: 'right center',
                  transform:
                    !turn && edgePeek === 'left' && restingLeftIdx <= 6
                      ? 'translate3d(0, 0, 2px) rotateY(3.5deg)'
                      : 'translate3d(0, 0, 0px)',
                  transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className={`absolute inset-y-0 left-0 w-1/2 z-10 ${
                  restingLeftIdx === 7
                    ? 'shadow-[0_34px_72px_-14px_rgba(5,20,11,0.68)] rounded-l-[22px]'
                    : 'rounded-l-[17px] passport-stack-left'
                }`}
              >
                {renderLeftPage(restingLeftIdx)}
                <div
                  ref={leftCastShadowRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-l-[17px] opacity-0"
                />
              </div>
            ) : null}

            {/* Stationary RIGHT half + layered paper edge stack */}
            {restingRightIdx <= 6 ? (
              <div
                style={{
                  transformOrigin: 'left center',
                  transform:
                    !turn && edgePeek === 'right' && restingRightIdx >= 1
                      ? 'translate3d(0, 0, 2px) rotateY(-3.5deg)'
                      : 'translate3d(0, 0, 0px)',
                  transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className={`absolute inset-y-0 right-0 w-1/2 z-10 ${
                  restingRightIdx === 0
                    ? 'shadow-[0_34px_72px_-14px_rgba(5,20,11,0.68)] rounded-r-[22px]'
                    : 'rounded-r-[17px] passport-stack-right'
                }`}
              >
                {renderRightPage(restingRightIdx, Boolean(turn))}
                <div
                  ref={rightCastShadowRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-r-[17px] opacity-0"
                />
              </div>
            ) : null}

            {/* Center gutter crease, tension groove, needle puncture holes & waxed linen cord */}
            {showStitchSeam ? (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 z-20"
                  style={{
                    transform: 'translateZ(3px)',
                    background:
                      'linear-gradient(90deg, rgba(14,8,7,0) 0%, rgba(14,8,7,0.16) 45%, rgba(14,8,7,0.34) 50%, rgba(14,8,7,0.14) 55%, rgba(14,8,7,0) 100%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  style={{ transform: 'translateZ(5px)' }}
                  className="pointer-events-none absolute inset-y-[9%] left-1/2 -translate-x-1/2 flex flex-col justify-between items-center z-20"
                >
                  {[0, 1, 2, 3, 4].map((s) => (
                    <span key={s} className="relative flex flex-col items-center">
                      <span className="w-[3.5px] h-[3.5px] rounded-full bg-black/48 -mb-[1.5px]" />
                      <span className="w-[2.4px] h-7 rounded-full bg-[#FAF6EC] shadow-[0_1px_2px_rgba(0,0,0,0.38),inset_0.5px_0_0_rgba(255,255,255,0.9)]" />
                      <span className="w-[3.5px] h-[3.5px] rounded-full bg-black/48 -mt-[1.5px]" />
                    </span>
                  ))}
                </div>
              </>
            ) : null}

            {/* Edge drag-to-scrub & hover-peek grips (never block buttons/inputs inside demos) */}
            {!turn && !reduced ? (
              <>
                {currentIndex > 0 ? (
                  <div
                    aria-hidden="true"
                    onPointerEnter={() => setEdgePeek('left')}
                    onPointerLeave={() => setEdgePeek('none')}
                    onPointerDown={(e) => startEdgeDrag(e, 'backward')}
                    onPointerMove={moveEdgeDrag}
                    onPointerUp={endEdgeDrag}
                    onPointerCancel={endEdgeDrag}
                    className="absolute inset-y-4 left-0 w-8 z-30 cursor-grab active:cursor-grabbing"
                  />
                ) : null}
                {currentIndex < PAGES.length - 1 && !(currentIndex === 2 && !flapOpen) ? (
                  <div
                    aria-hidden="true"
                    onPointerEnter={() => setEdgePeek('right')}
                    onPointerLeave={() => setEdgePeek('none')}
                    onPointerDown={(e) => startEdgeDrag(e, 'forward')}
                    onPointerMove={moveEdgeDrag}
                    onPointerUp={endEdgeDrag}
                    onPointerCancel={endEdgeDrag}
                    className="absolute inset-y-4 right-0 w-7 z-30 cursor-grab active:cursor-grabbing"
                  />
                ) : null}
              </>
            ) : null}

            {/* REAL-TIME CURVED 3D PAPER-TURN LEAF */}
            {turn ? (
              <div
                ref={leafRef}
                style={{
                  transformOrigin: 'left center',
                  transform: `translate3d(0, 0, 10px) rotateY(${turn.dir === 'forward' ? 0 : -180}deg)`,
                  willChange: 'transform',
                }}
                className="preserve-3d pointer-events-none absolute inset-y-0 left-1/2 w-1/2 z-30"
              >
                {/* Front face (0deg -> -90deg) */}
                <div className="backface-hidden absolute inset-0 overflow-hidden rounded-r-[17px] shadow-[-12px_8px_32px_rgba(0,0,0,0.28)]">
                  {renderRightPage(leafFrontIdx, true)}
                  <div
                    ref={frontSheenRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                  />
                </div>

                {/* Back face (-90deg -> -180deg) */}
                <div
                  style={{ transform: 'rotateY(180deg)' }}
                  className="backface-hidden absolute inset-0 overflow-hidden rounded-l-[17px] shadow-[12px_8px_32px_rgba(0,0,0,0.28)]"
                >
                  {renderLeftPage(leafBackIdx)}
                  <div
                    ref={backSheenRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                  />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        /* Mobile / Tablet clean stacked passport view (< 1024px) */
        <div className="page-pad relative z-20 flex-1 flex flex-col justify-center py-6 max-w-[540px] w-full mx-auto gap-4">
          <div className="rounded-[20px] p-[5px] passport-leather shadow-[0_24px_48px_-12px_rgba(6,24,13,0.58)]">
            {currentIndex === 0 ? (
              <div className="aspect-[3/4]">
                <FrontCoverFace interactive onOpen={() => goTo(1)} />
              </div>
            ) : currentIndex === 7 ? (
              <div className="aspect-[3/4]">
                <BackCoverFace interactive onOpen={() => goTo(6)} />
              </div>
            ) : (
              <div className="flex flex-col rounded-[16px] overflow-hidden divide-y divide-black/10">
                <div>{renderLeftPage(currentIndex)}</div>
                <div>{renderRightPage(currentIndex, false)}</div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => stepPage(-1)}
              disabled={currentIndex === 0}
              aria-label="Previous passport page"
              className="w-11 h-11 rounded-full bg-black/35 border border-white/25 flex items-center justify-center text-white disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="font-mono text-[12px] tracking-[0.08em] text-white/90 tabular-nums">
              {PAGES[currentIndex]?.numeral} · {PAGES[currentIndex]?.label.toUpperCase()}
            </span>
            <button
              type="button"
              onClick={() => stepPage(1)}
              disabled={currentIndex === PAGES.length - 1}
              aria-label="Next passport page"
              className="w-11 h-11 rounded-full bg-black/35 border border-white/25 flex items-center justify-center text-white disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Minimal bottom cutting-mat footer mark (clears ruler ticks) */}
      <div className="px-14 xl:px-20 relative z-50 flex items-center justify-between max-w-[1440px] w-full mx-auto text-[11px] font-mono tracking-[0.12em] uppercase text-white/78 pb-1">
        <span>HEMANKUMAR C</span>
        <span className="tabular-nums">
          {PAGES[currentIndex]?.numeral} / {PAGES.length - 1}
        </span>
      </div>
    </section>
  )
}
