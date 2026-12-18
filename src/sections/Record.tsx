import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { LinkButton } from '../components/Button'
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

type RecordCategory = 'Experience' | 'Education' | 'Award' | 'Courses' | 'Practice'

interface DiscCreditRow {
  label: string
  lines: string[]
  links?: ReadonlyArray<{ label: string; url: string }>
}

interface DiscQuote {
  source: string
  text: string
}

interface RecordDisc {
  id: string
  indexLabel: string
  category: RecordCategory
  titleLines: string[]
  rimText: string
  discVariant: 'arjun' | 'nsic' | 'education' | 'award' | 'courses' | 'practice'
  credits: DiscCreditRow[]
  highlights: [DiscQuote, DiscQuote]
}

const RECORD_DISCS: RecordDisc[] = [
  {
    id: 'exp-arjun',
    indexLabel: '01',
    category: 'Experience',
    titleLines: ['DATA', 'SCIENCE', 'INTERN'],
    rimText: '01 · ARJUN VISION TECH SOLUTIONS · CHENNAI · SEP TO OCT 2024 · PYTHON · PANDAS · NUMPY · ',
    discVariant: 'arjun',
    credits: [
      { label: 'Organization', lines: [EXPERIENCE[0].org] },
      { label: 'Timeline', lines: [EXPERIENCE[0].dates] },
      { label: 'Toolkit', lines: ['Python, Pandas, NumPy, Matplotlib'] },
    ],
    highlights: [
      {
        source: 'ARJUN VISION TECH',
        text: '“COLLECTED AND CLEANED DATA, EXPLORED IT IN PYTHON.”',
      },
      {
        source: 'CORE TOOLKIT',
        text: '“CHARTED THE PATTERNS WITH PANDAS, NUMPY & MATPLOTLIB.”',
      },
    ],
  },
  {
    id: 'exp-nsic',
    indexLabel: '02',
    category: 'Experience',
    titleLines: ['AI & ML', 'TECHNICAL', 'INTERN'],
    rimText: '02 · NSIC TECHNICAL SERVICES CENTRE · CHENNAI · AUG TO SEP 2024 · SUPERVISED & UNSUPERVISED ML · ',
    discVariant: 'nsic',
    credits: [
      { label: 'Organization', lines: [EXPERIENCE[1].org] },
      { label: 'Timeline', lines: [EXPERIENCE[1].dates] },
      { label: 'Focus', lines: ['Feature engineering', 'Supervised learning', 'Unsupervised models'] },
    ],
    highlights: [
      {
        source: 'NSIC CHENNAI',
        text: '“PREPARED DATA AND FEATURES, THEN TRAINED MODELS.”',
      },
      {
        source: 'MODEL EVALUATION',
        text: '“SUPERVISED AND UNSUPERVISED WORKFLOWS END TO END.”',
      },
    ],
  },
  {
    id: 'education',
    indexLabel: '03',
    category: 'Education',
    titleLines: ['B.TECH', 'AI & DATA', 'SCIENCE'],
    rimText: '03 · TAGORE ENGINEERING COLLEGE · 2022–2026 · CLASS XII COMPUTER SCIENCE & MATHS · 2020–2022 · ',
    discVariant: 'education',
    credits: [
      { label: 'Degree', lines: [EDUCATION[0].degree, EDUCATION[0].dates] },
      { label: 'College', lines: [EDUCATION[0].org] },
      { label: 'Class XII', lines: ['CS & Maths · 2020–2022'] },
    ],
    highlights: [
      {
        source: 'TAGORE ENGINEERING COLLEGE',
        text: '“B.TECH IN ARTIFICIAL INTELLIGENCE AND DATA SCIENCE.”',
      },
      {
        source: 'FOUNDATION · 2020–2022',
        text: '“COMPUTER SCIENCE AND MATHEMATICS IN CHENNAI.”',
      },
    ],
  },
  {
    id: 'award',
    indexLabel: '04',
    category: 'Award',
    titleLines: ['UI/UX', 'DESIGN', 'AWARD'],
    rimText: '04 · SECOND PLACE · UI/UX DESIGN SYMPOSIUM · GOJAN SCHOOL OF BUSINESS AND TECHNOLOGY · ',
    discVariant: 'award',
    credits: [
      { label: 'Placement', lines: ['Second place'] },
      { label: 'Event', lines: ['UI/UX Design Symposium'] },
      { label: 'Host', lines: ['Gojan School of Business and Technology'] },
    ],
    highlights: [
      {
        source: 'DESIGN SYMPOSIUM',
        text: '“SECOND PLACE FOR INTERFACE AND USER EXPERIENCE CRAFT.”',
      },
      {
        source: 'GOJAN SCHOOL',
        text: '“RECOGNIZED FOR CLARITY, LAYOUT AND INTERACTION.”',
      },
    ],
  },
  {
    id: 'courses',
    indexLabel: '05',
    category: 'Courses',
    titleLines: ['CLOUD &', 'DATA', 'COURSES'],
    rimText: '05 · AWS CLF-C02 · GOOGLE CLOUD DATA ENG · GUVI & HCL BIG DATA · HP LIFE · UDEMY PYTHON · ',
    discVariant: 'courses',
    credits: [
      {
        label: 'Credentials',
        lines: [
          'AWS Cloud Practitioner prep',
          'Google Cloud Data Eng.',
          'GUVI & HCL Big Data',
          'HP LIFE Analytics',
          'Udemy Python Mastery',
        ],
      },
    ],
    highlights: [
      {
        source: 'CLOUD & BIG DATA',
        text: '“AWS CLF-C02 PREP, GOOGLE CLOUD AND GUVI & HCL.”',
      },
      {
        source: 'PYTHON & ANALYTICS',
        text: '“DATA SCIENCE WITH HP LIFE AND PYTHON MASTERY.”',
      },
    ],
  },
  {
    id: 'practice',
    indexLabel: '06',
    category: 'Practice',
    titleLines: ['CODING', 'PRACTICE', 'RECORD'],
    rimText: '06 · LEETCODE 133 SOLVED · CODECHEF 3 STARS · CODEFORCES PUPIL · ALGORITHMS & DATA STRUCTURES · ',
    discVariant: 'practice',
    credits: [
      {
        label: 'Profiles',
        lines: [],
        links: PRACTICE_LINKS,
      },
      { label: 'Focus', lines: ['Algorithms', 'Data structures', 'Timed contests'] },
    ],
    highlights: [
      {
        source: 'COMPETITIVE & DSA',
        text: '“133 SOLVED ON LEETCODE · 3 STARS ON CODECHEF.”',
      },
      {
        source: 'CODEFORCES',
        text: '“PUPIL RANK THROUGH REGULAR CONTEST PRACTICE.”',
      },
    ],
  },
]

const NAV_CATEGORIES: Array<{ label: RecordCategory; discId: string }> = [
  { label: 'Experience', discId: 'exp-arjun' },
  { label: 'Education', discId: 'education' },
  { label: 'Award', discId: 'award' },
  { label: 'Courses', discId: 'courses' },
  { label: 'Practice', discId: 'practice' },
]

function DiscArtwork({ variant }: { variant: RecordDisc['discVariant'] }) {
  switch (variant) {
    case 'arjun':
      return (
        <div className="relative h-full w-full rounded-full bg-[#151414] text-white overflow-hidden select-none">
          {/* Atmospheric lower terrain band echoing The Zone of Interest disc */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(180deg,rgba(21,20,20,0)_0%,rgba(28,58,40,0.62)_38%,rgba(54,104,68,0.88)_74%,rgba(22,36,26,0.96)_100%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-[10%] h-[16%] bg-[radial-gradient(ellipse_at_50%_60%,rgba(170,224,184,0.28)_0%,transparent_72%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-35 binder-grain"
          />
          <div className="absolute inset-x-0 top-[18%] text-center -rotate-3 px-6">
            <p className="font-display text-[clamp(1rem,1.85vw,1.5rem)] leading-[0.92] tracking-[0.04em] text-[#ECEAE4] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
              DATA SCIENCE
              <br />
              INTERN
            </p>
          </div>
          <span className="absolute bottom-[9%] inset-x-0 text-center text-[8.5px] font-semibold tracking-[0.26em] uppercase text-white/85">
            ARJUN VISION
          </span>
        </div>
      )

    case 'nsic':
      return (
        <div className="relative h-full w-full rounded-full bg-[#EDE7DC] overflow-hidden select-none">
          {/* Kaleidoscopic collage-style radial disc face */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[conic-gradient(from_18deg_at_50%_50%,#203CC8_0deg,#FFB02E_58deg,#C93826_118deg,#1D1B1A_176deg,#2A4BE0_234deg,#F29E24_296deg,#203CC8_360deg)] opacity-90"
          />
          <div
            aria-hidden="true"
            className="absolute inset-[12%] rounded-full border-[5px] border-[#F4F2ED]/90 bg-[radial-gradient(circle_at_50%_50%,rgba(244,242,237,0.18)_0%,rgba(255,176,46,0.48)_54%,rgba(22,34,110,0.88)_100%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-[24%] rounded-full border-[3px] border-[#141312]/70 bg-[conic-gradient(from_90deg,#F4F2ED_0deg,#FFB02E_90deg,#2F4BD8_180deg,#C93826_270deg,#F4F2ED_360deg)] opacity-80"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 240 240"
            className="absolute inset-0 h-full w-full"
          >
            <circle cx="120" cy="120" r="94" fill="none" stroke="#F4F3F1" strokeWidth="1.2" strokeDasharray="3 5" opacity="0.75" />
            <circle cx="120" cy="120" r="68" fill="none" stroke="#0E0807" strokeWidth="1.4" opacity="0.45" />
            <path d="M120 18 L128 52 L112 52 Z" fill="#F4F2ED" opacity="0.9" />
            <path d="M214 148 L180 138 L186 154 Z" fill="#FFB02E" opacity="0.95" />
            <path d="M26 146 L58 134 L54 152 Z" fill="#2F4BD8" opacity="0.95" />
            <circle cx="120" cy="40" r="11" fill="#FFB02E" stroke="#0E0807" strokeWidth="1.4" />
            <circle cx="188" cy="156" r="10" fill="#F4F3F1" stroke="#0E0807" strokeWidth="1.4" />
            <circle cx="52" cy="156" r="11" fill="#C93826" stroke="#0E0807" strokeWidth="1.4" />
          </svg>
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-30 binder-grain"
          />
          <div className="absolute bottom-[12%] inset-x-0 text-center">
            <span className="inline-block rounded-full bg-pupil/90 px-3 py-0.5 text-[8.5px] font-semibold tracking-[0.2em] uppercase text-[#F4F2ED] shadow-sm">
              NSIC · AI &amp; ML
            </span>
          </div>
        </div>
      )

    case 'education':
      return (
        <div className="relative h-full w-full rounded-full bg-[#151414] text-white overflow-hidden select-none">
          {/* High-contrast monochrome portrait crop on lower-right echoing Uncut Gems disc */}
          <img
            src={assetUrl('avatar/avatar-full.webp')}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="pointer-events-none absolute -bottom-[8%] -right-[6%] w-[64%] h-[64%] object-cover object-top grayscale contrast-125 brightness-90 opacity-80"
            style={{
              WebkitMaskImage:
                'radial-gradient(circle at 60% 55%, black 22%, rgba(0,0,0,0.6) 52%, transparent 78%)',
              maskImage:
                'radial-gradient(circle at 60% 55%, black 22%, rgba(0,0,0,0.6) 52%, transparent 78%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-35 binder-grain"
          />
          <div className="absolute top-[17%] inset-x-0 text-center -rotate-12 px-5">
            <p className="font-display text-[clamp(1.15rem,2.1vw,1.75rem)] leading-[0.9] tracking-[0.03em] text-[#ECEAE4] drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]">
              B.Tech AI &amp; DS
            </p>
          </div>
          <div className="absolute bottom-[14%] left-[14%] text-left">
            <p className="text-[9.5px] font-semibold tracking-[0.18em] uppercase text-white/85">
              2022–2026
            </p>
            <p className="text-[8.5px] tracking-[0.14em] uppercase text-white/55">
              TAGORE ENGG
            </p>
          </div>
        </div>
      )

    case 'award':
      return (
        <div className="relative h-full w-full rounded-full bg-[#E89B1E] text-pupil overflow-hidden select-none">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[conic-gradient(from_110deg_at_50%_50%,rgba(255,232,165,0.55),rgba(205,130,15,0.25)_35%,rgba(14,8,7,0.16)_68%,rgba(255,232,165,0.5))]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-25 binder-grain"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 200 200"
            className="absolute inset-0 h-full w-full opacity-40"
          >
            <rect x="42" y="42" width="116" height="116" rx="16" fill="none" stroke="#0E0807" strokeWidth="1.5" />
            <circle cx="100" cy="100" r="76" fill="none" stroke="#0E0807" strokeWidth="1" strokeDasharray="3 5" />
          </svg>
          <div className="absolute top-[19%] inset-x-0 text-center px-6">
            <p className="font-display text-[clamp(1.05rem,1.9vw,1.55rem)] leading-[0.95] text-pupil">
              2ND PLACE
            </p>
          </div>
          <span className="absolute bottom-[13%] inset-x-0 text-center text-[8.5px] font-semibold tracking-[0.2em] uppercase text-pupil/85">
            UI/UX SYMPOSIUM
          </span>
        </div>
      )

    case 'courses':
      return (
        <div className="relative h-full w-full rounded-full bg-[#DCDAD4] text-[#141312] overflow-hidden select-none">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[conic-gradient(from_45deg_at_50%_50%,rgba(255,255,255,0.65),rgba(170,195,245,0.32)_25%,rgba(255,210,150,0.28)_55%,rgba(255,255,255,0.6))]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-25 binder-grain"
          />
          <div className="absolute top-[18%] inset-x-0 text-center px-6">
            <p className="font-display text-[clamp(1.05rem,1.8vw,1.45rem)] leading-[0.95] text-[#141312]">
              5 COURSES
            </p>
          </div>
          <p className="absolute bottom-[13%] inset-x-7 text-center text-[8px] font-semibold tracking-[0.16em] uppercase text-[#141312]/75">
            AWS · GCP · GUVI · HP · UDEMY
          </p>
        </div>
      )

    case 'practice':
      return (
        <div className="relative h-full w-full rounded-full bg-[#1F3BD0] text-white overflow-hidden select-none">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.22),transparent_58%),linear-gradient(155deg,#2F4BD8_0%,#11227D_100%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-25 binder-grain"
          />
          <div className="absolute top-[18%] inset-x-0 text-center px-6">
            <p className="font-display text-[clamp(1.05rem,1.85vw,1.5rem)] leading-[0.95] text-white">
              133 SOLVED
            </p>
          </div>
          <p className="absolute bottom-[13%] inset-x-7 text-center text-[8.5px] font-semibold tracking-[0.16em] uppercase text-iris">
            LEETCODE · CODECHEF · CF
          </p>
        </div>
      )
  }
}

interface OpticalDiscProps {
  disc: RecordDisc
  isCenter: boolean
  isSpinning: boolean
  onClick: () => void
  className?: string
  style?: React.CSSProperties
}

function OpticalDisc({
  disc,
  isCenter,
  isSpinning,
  onClick,
  className = '',
  style,
}: OpticalDiscProps) {
  const pathId = `rim-path-${disc.id}`

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isCenter}
      aria-label={`${disc.indexLabel} ${disc.category}: ${disc.titleLines.join(' ')}`}
      style={style}
      className={`group rounded-full cursor-pointer focus-visible:outline-cobalt ${className}`}
    >
      <div
        className={`relative h-full w-full rounded-full transition-shadow duration-300 ${
          isCenter
            ? 'shadow-[0_32px_64px_-12px_rgba(14,8,7,0.42),0_10px_24px_-6px_rgba(14,8,7,0.22)]'
            : 'shadow-[0_20px_42px_-10px_rgba(14,8,7,0.32)] group-hover:shadow-[0_26px_48px_-10px_rgba(14,8,7,0.4)]'
        }`}
      >
        {/* Disc body with real transparent center spindle hole cutout */}
        <div
          style={{
            WebkitMaskImage: 'radial-gradient(circle, transparent 10.6%, black 11%)',
            maskImage: 'radial-gradient(circle, transparent 10.6%, black 11%)',
          }}
          className="relative h-full w-full rounded-full overflow-hidden ring-1 ring-black/25 bg-[#151414]"
        >
          {/* Outer metallic polycarbonate silver rim (unprinted disc margin) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[conic-gradient(from_25deg,#E2E0DC,#8F8D88_65deg,#F7F6F3_145deg,#7A7873_225deg,#E5E3DF_310deg,#E2E0DC_360deg)]"
          />

          {/* SPINNING PRINTED LAYER: rotates smoothly like a record under studio lights */}
          <div
            className={`absolute inset-[2.2%] rounded-full overflow-hidden ${
              isSpinning ? 'animate-record-spin' : ''
            }`}
          >
            <DiscArtwork variant={disc.discVariant} />

            {/* Concentric vinyl / CD micro-grooves across the surface */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full opacity-55"
              style={{
                backgroundImage:
                  'repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,0.045) 0px, rgba(255,255,255,0.045) 1px, rgba(0,0,0,0.05) 1.5px, transparent 3px)',
              }}
            />

            {/* Curved perimeter copyright / record text (rotates visibly with the disc) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 200 200"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <path
                  id={pathId}
                  d="M 100,100 m -90,0 a 90,90 0 1,1 180,0 a 90,90 0 1,1 -180,0"
                />
              </defs>
              <text
                fill={
                  disc.discVariant === 'award' || disc.discVariant === 'courses'
                    ? 'rgba(17,16,16,0.62)'
                    : 'rgba(244,243,241,0.58)'
                }
                fontSize="4.6"
                fontWeight="600"
                letterSpacing="1.35"
              >
                <textPath href={`#${pathId}`} startOffset="0%">
                  {disc.rimText}
                </textPath>
              </text>
            </svg>

            {/* Mirror-silver inner matrix ring (r = 25% to 33%) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[34%] h-[34%] rounded-full border border-white/40 bg-[conic-gradient(from_0deg,#C8C6C1,#FFFFFF_45deg,#8F8D88_110deg,#ECEAE6_180deg,#7F7D78_255deg,#D5D3CE_320deg,#C8C6C1)] shadow-[inset_0_0_6px_rgba(0,0,0,0.35)]"
            >
              {/* Tiny stamped hub ticks so spin is unmistakably crisp */}
              <div className="absolute inset-[10%] rounded-full border border-dashed border-black/25" />
            </div>
          </div>

          {/* STATIONARY STUDIO LIGHTING: anisotropic CD rainbow sheen & fixed specular wedges */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full mix-blend-screen opacity-80"
            style={{
              background:
                'conic-gradient(from 32deg at 50% 50%, transparent 0deg, rgba(255,255,255,0.28) 16deg, rgba(145,210,255,0.2) 28deg, rgba(255,165,230,0.16) 38deg, transparent 58deg, transparent 178deg, rgba(255,255,255,0.24) 196deg, rgba(255,228,150,0.16) 210deg, transparent 234deg)',
            }}
          />

          {/* Subtle radial gloss curve from top-left studio softbox */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_28%_22%,rgba(255,255,255,0.22)_0%,transparent_48%)]"
          />

          {/* Stationary 3D translucent polycarbonate clamping hub */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[27.5%] h-[27.5%] rounded-full border border-white/60 bg-[radial-gradient(circle,rgba(248,247,244,0.25)_0%,rgba(210,207,201,0.48)_65%,rgba(255,255,255,0.68)_100%)] backdrop-blur-[2px] shadow-[inset_1px_1px_4px_rgba(255,255,255,0.7),inset_-1px_-1px_6px_rgba(0,0,0,0.3)]"
          >
            {/* Raised inner stacking ring */}
            <div className="absolute inset-[16.5%] rounded-full border-[2px] border-white/80 shadow-[0_1px_3px_rgba(0,0,0,0.35),inset_0_1px_2px_rgba(0,0,0,0.28)]" />
          </div>

          {/* Outer bevel rim highlight & bottom shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.72),inset_-1.5px_-1.5px_4px_rgba(0,0,0,0.48)]"
          />
        </div>

        {/* Crisp inner spindle hole bevel */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[11.2%] h-[11.2%] rounded-full border border-black/30 shadow-[inset_0_2px_5px_rgba(0,0,0,0.28)]"
        />
      </div>
    </button>
  )
}

function wrappedOffset(index: number, activeIndex: number, total: number): number {
  let diff = index - activeIndex
  if (diff > total / 2) diff -= total
  if (diff < -total / 2) diff += total
  return diff
}

export function Record() {
  const [activeIndex, setActiveIndex] = useState(1) // Starts on vibrant center disc (02 NSIC)
  const [paused, setPaused] = useState(false)
  const [indexOpen, setIndexOpen] = useState(false)
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  )
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktop(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const activeDisc = RECORD_DISCS[activeIndex] ?? RECORD_DISCS[0]
  const spinningActive = !paused && !reduced

  const stepDisc = useCallback((delta: number) => {
    setActiveIndex((prev) => (prev + delta + RECORD_DISCS.length) % RECORD_DISCS.length)
  }, [])

  const selectById = useCallback((id: string) => {
    const idx = RECORD_DISCS.findIndex((d) => d.id === id)
    if (idx !== -1) setActiveIndex(idx)
  }, [])

  const handleStageKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        stepDisc(1)
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        stepDisc(-1)
      } else if (event.key === ' ') {
        event.preventDefault()
        setPaused((p) => !p)
      }
    },
    [stepDisc],
  )

  const transitionClass = useMemo(
    () =>
      reduced
        ? ''
        : 'transition-[left,top,width,height,transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
    [reduced],
  )

  return (
    <section
      id="record"
      data-surface="white"
      aria-label="Record"
      className="page-pad relative w-full bg-[#F4F3F1] text-[#111010] py-16 sm:py-24 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto">
        <h2 className="sr-only">Record</h2>

        {/* A24-style Top Navigation & Resume Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 sm:pb-10 border-b border-[#111010]/12">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="font-display text-[22px] tracking-[0.04em] text-[#111010]">
              RECORD
            </span>
            <nav aria-label="Record categories" className="flex flex-wrap items-center gap-1 sm:gap-2">
              {NAV_CATEGORIES.map((item) => {
                const isCatActive = activeDisc.category === item.label
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => selectById(item.discId)}
                    className={`min-h-[36px] rounded-full px-3 text-[13px] transition-colors cursor-pointer ${
                      isCatActive
                        ? 'bg-[#111010] text-white font-medium'
                        : 'text-[#111010]/70 hover:text-[#111010] hover:bg-black/5'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}

              <button
                type="button"
                aria-expanded={indexOpen}
                aria-controls="record-full-index"
                onClick={() => setIndexOpen((open) => !open)}
                className={`min-h-[36px] inline-flex items-center gap-1 rounded-full px-3 text-[13px] font-medium border transition-colors cursor-pointer ${
                  indexOpen
                    ? 'border-[#111010] bg-[#111010] text-white'
                    : 'border-[#111010]/20 text-[#111010] hover:border-[#111010]'
                }`}
              >
                Index
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    indexOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </nav>
          </div>

          <LinkButton
            href={assetUrl(PERSON.resumePath)}
            download="Hemankumar_C_Resume.pdf"
            variant="pupil-on-white"
            className="text-[14px] px-5"
          >
            Download resume (PDF)
          </LinkButton>
        </div>

        {/* Optional Expandable Full Index Table (toggled by "Index v") */}
        {indexOpen ? (
          <div
            id="record-full-index"
            className="my-8 rounded-[20px] border border-[#111010]/15 bg-white/80 p-5 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#111010]/60">
                Complete Record Index
              </p>
              <button
                type="button"
                onClick={() => setIndexOpen(false)}
                className="text-[13px] font-medium text-[#111010] underline underline-offset-4 hover:text-cobalt cursor-pointer"
              >
                Close index
              </button>
            </div>

            <table className="w-full border-collapse text-left text-[15px]">
              <tbody>
                {EXPERIENCE.map((item, idx) => (
                  <tr
                    key={item.role}
                    className={`${idx === 0 ? 'border-t' : ''} border-b border-[#111010]/15 align-top`}
                  >
                    <th scope="row" className="py-4 pr-6 w-[30%] font-normal text-[#111010]/65">
                      {idx === 0 ? (
                        <span className="block font-semibold text-[#111010] mb-0.5">Experience</span>
                      ) : null}
                      {item.dates}
                    </th>
                    <td className="py-4">
                      <p className="font-semibold text-[#111010]">
                        {item.role}, {item.org}
                      </p>
                      <p className="text-[#111010]/70 mt-0.5">{item.detail}</p>
                    </td>
                  </tr>
                ))}

                {EDUCATION.map((item, idx) => (
                  <tr key={item.degree} className="border-b border-[#111010]/15 align-top">
                    <th scope="row" className="py-4 pr-6 font-normal text-[#111010]/65">
                      {idx === 0 ? (
                        <span className="block font-semibold text-[#111010] mb-0.5">Education</span>
                      ) : null}
                      {item.dates}
                    </th>
                    <td className="py-4">
                      <p className="font-semibold text-[#111010]">{item.degree}</p>
                      <p className="text-[#111010]/70 mt-0.5">{item.org}</p>
                    </td>
                  </tr>
                ))}

                <tr className="border-b border-[#111010]/15 align-top">
                  <th scope="row" className="py-4 pr-6 font-semibold text-[#111010]">
                    Award
                  </th>
                  <td className="py-4 text-[#111010]">{AWARD}</td>
                </tr>

                <tr className="border-b border-[#111010]/15 align-top">
                  <th scope="row" className="py-4 pr-6 font-semibold text-[#111010]">
                    Courses
                  </th>
                  <td className="py-4">
                    <ul className="flex flex-col gap-1.5 text-[#111010]">
                      {COURSES.map((course) => (
                        <li key={course}>{course}</li>
                      ))}
                    </ul>
                  </td>
                </tr>

                <tr className="border-b border-[#111010]/15 align-top">
                  <th scope="row" className="py-4 pr-6 font-semibold text-[#111010]">
                    Practice
                  </th>
                  <td className="py-4">
                    <ul className="flex flex-wrap gap-x-6 gap-y-2">
                      {PRACTICE_LINKS.map((link) => (
                        <li key={link.label}>
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[#111010] underline underline-offset-4 hover:text-cobalt"
                          >
                            {link.label}
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : null}

        {/* Desktop A24 Optical Disc Stage */}
        {isDesktop ? (
          <div
            tabIndex={0}
            onKeyDown={handleStageKeyDown}
            aria-label="Interactive record disc showcase. Use Left and Right arrow keys to cycle records, or Space to pause spin."
            className="relative mt-8 min-h-[640px] xl:min-h-[680px] focus-visible:outline-cobalt"
          >
            {/* Top-Left Credit Sheet */}
            <div className="relative z-30 w-[252px] xl:w-[276px] pt-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111010]/55 mb-1.5 tabular-nums">
                {activeDisc.indexLabel} · {activeDisc.category}
              </p>
              <h3 className="font-display text-[clamp(1.9rem,2.8vw,2.55rem)] leading-[0.92] tracking-[0.015em] text-[#111010] uppercase mb-4">
                {activeDisc.titleLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h3>

              <dl className="flex flex-col">
                {activeDisc.credits.map((row) => (
                  <div
                    key={row.label}
                    className="border-t border-[#111010]/30 py-1.5 grid grid-cols-12 gap-2 items-start text-[11px] leading-[1.35]"
                  >
                    <dt className="col-span-5 uppercase tracking-[0.1em] text-[#111010]/55 font-medium">
                      {row.label}
                    </dt>
                    <dd className="col-span-7 text-right font-medium text-[#111010]">
                      {row.links ? (
                        <ul className="flex flex-col items-end gap-1">
                          {row.links.map((link) => (
                            <li key={link.label}>
                              <a
                                href={link.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-0.5 underline underline-offset-2 hover:text-cobalt"
                              >
                                {link.label}
                                <ArrowUpRight className="w-3 h-3" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        row.lines.map((line) => (
                          <span key={line} className="block">
                            {line}
                          </span>
                        ))
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Diagonal Sweeping Disc Arc */}
            <div className="absolute inset-0 pointer-events-none">
              {RECORD_DISCS.map((disc, idx) => {
                const offset = wrappedOffset(idx, activeIndex, RECORD_DISCS.length)

                let layoutStyle: React.CSSProperties = {
                  left: '115%',
                  top: '15%',
                  width: '220px',
                  height: '220px',
                  transform: 'translate(-50%, -50%) rotate(28deg) scale(0.7)',
                  opacity: 0,
                  zIndex: 5,
                  pointerEvents: 'none',
                }

                if (offset === -2) {
                  layoutStyle = {
                    left: '0%',
                    top: '79%',
                    width: 'clamp(135px, 13vw, 185px)',
                    height: 'clamp(135px, 13vw, 185px)',
                    transform: 'translate(-50%, -50%) rotate(-24deg)',
                    opacity: 0.72,
                    zIndex: 10,
                    pointerEvents: 'auto',
                  }
                } else if (offset === -1) {
                  layoutStyle = {
                    left: '28%',
                    top: '70%',
                    width: 'clamp(195px, 19.5vw, 270px)',
                    height: 'clamp(195px, 19.5vw, 270px)',
                    transform: 'translate(-50%, -50%) rotate(-12deg)',
                    opacity: 0.96,
                    zIndex: 20,
                    pointerEvents: 'auto',
                  }
                } else if (offset === 0) {
                  layoutStyle = {
                    left: '56%',
                    top: '46%',
                    width: 'clamp(300px, 28vw, 405px)',
                    height: 'clamp(300px, 28vw, 405px)',
                    transform: 'translate(-50%, -50%) rotate(0deg)',
                    opacity: 1,
                    zIndex: 30,
                    pointerEvents: 'auto',
                  }
                } else if (offset === 1) {
                  layoutStyle = {
                    left: '90%',
                    top: '23%',
                    width: 'clamp(245px, 24vw, 340px)',
                    height: 'clamp(245px, 24vw, 340px)',
                    transform: 'translate(-50%, -50%) rotate(16deg)',
                    opacity: 0.96,
                    zIndex: 22,
                    pointerEvents: 'auto',
                  }
                }

                return (
                  <OpticalDisc
                    key={disc.id}
                    disc={disc}
                    isCenter={offset === 0}
                    isSpinning={offset === 0 && spinningActive}
                    onClick={() => setActiveIndex(idx)}
                    style={layoutStyle}
                    className={`absolute ${transitionClass}`}
                  />
                )
              })}
            </div>

            {/* Bottom Centered Highlights + Disc & Spin Controls */}
            <div className="absolute bottom-0 left-[56%] -translate-x-1/2 z-30 w-full max-w-[560px] flex flex-col items-center gap-5">
              <div className="grid grid-cols-2 gap-8 w-full text-center">
                {activeDisc.highlights.map((quote) => (
                  <div key={quote.source} className="flex flex-col items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="text-[11px] tracking-[0.2em] text-[#111010]"
                    >
                      ★★★★★
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#111010]/55">
                      {quote.source}
                    </span>
                    <p className="text-[12px] font-semibold leading-[1.3] tracking-[0.02em] text-[#111010] max-w-[26ch]">
                      {quote.text}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => stepDisc(-1)}
                  aria-label="Previous record disc"
                  className="w-10 h-10 rounded-full border border-[#111010]/20 flex items-center justify-center text-[#111010] hover:bg-[#111010] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5">
                  {RECORD_DISCS.map((disc, idx) => (
                    <button
                      key={disc.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Select record ${disc.indexLabel}: ${disc.category}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === activeIndex
                          ? 'w-7 bg-[#111010]'
                          : 'w-2 bg-[#111010]/25 hover:bg-[#111010]/50'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => stepDisc(1)}
                  aria-label="Next record disc"
                  className="w-10 h-10 rounded-full border border-[#111010]/20 flex items-center justify-center text-[#111010] hover:bg-[#111010] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                {!reduced ? (
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-pressed={paused}
                    aria-label={paused ? 'Spin record disc' : 'Pause record spin'}
                    className="ml-1 inline-flex h-10 items-center gap-1.5 rounded-full border border-[#111010]/20 px-3.5 text-[12px] font-medium text-[#111010] hover:bg-[#111010] hover:text-white transition-colors cursor-pointer"
                  >
                    {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    {paused ? 'Spin' : 'Pause'}
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          /* Mobile & Tablet Gallery Stage (< lg) */
          <div className="mt-8 flex flex-col items-center gap-8">
            <div className="flex items-center justify-center gap-4 w-full">
              <button
                type="button"
                onClick={() => stepDisc(-1)}
                aria-label="Previous record disc"
                className="w-11 h-11 rounded-full border border-[#111010]/20 flex items-center justify-center text-[#111010] hover:bg-[#111010] hover:text-white transition-colors shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <OpticalDisc
                disc={activeDisc}
                isCenter
                isSpinning={spinningActive}
                onClick={() => stepDisc(1)}
                className="w-[230px] h-[230px] sm:w-[290px] sm:h-[290px] shrink-0"
              />

              <button
                type="button"
                onClick={() => stepDisc(1)}
                aria-label="Next record disc"
                className="w-11 h-11 rounded-full border border-[#111010]/20 flex items-center justify-center text-[#111010] hover:bg-[#111010] hover:text-white transition-colors shrink-0 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Disc number selector dots + spin toggle */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                {RECORD_DISCS.map((disc, idx) => (
                  <button
                    key={disc.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Select record ${disc.indexLabel}: ${disc.category}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === activeIndex ? 'w-7 bg-[#111010]' : 'w-2 bg-[#111010]/25'
                    }`}
                  />
                ))}
              </div>
              {!reduced ? (
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-pressed={paused}
                  aria-label={paused ? 'Spin record disc' : 'Pause record spin'}
                  className="inline-flex h-9 items-center gap-1 rounded-full border border-[#111010]/20 px-3 text-[12px] font-medium text-[#111010] cursor-pointer"
                >
                  {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                  {paused ? 'Spin' : 'Pause'}
                </button>
              ) : null}
            </div>

            {/* Credit Table */}
            <div className="w-full max-w-[440px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111010]/55 mb-1 tabular-nums">
                {activeDisc.indexLabel} · {activeDisc.category}
              </p>
              <h3 className="font-display text-[32px] leading-[0.95] text-[#111010] uppercase mb-4">
                {activeDisc.titleLines.join(' ')}
              </h3>
              <dl className="flex flex-col">
                {activeDisc.credits.map((row) => (
                  <div
                    key={row.label}
                    className="border-t border-[#111010]/25 py-2.5 grid grid-cols-12 gap-2 items-start text-[12px] leading-[1.4]"
                  >
                    <dt className="col-span-5 uppercase tracking-[0.1em] text-[#111010]/55 font-medium">
                      {row.label}
                    </dt>
                    <dd className="col-span-7 text-right font-medium text-[#111010]">
                      {row.links ? (
                        <ul className="flex flex-col items-end gap-1.5">
                          {row.links.map((link) => (
                            <li key={link.label}>
                              <a
                                href={link.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-0.5 underline underline-offset-2 hover:text-cobalt"
                              >
                                {link.label}
                                <ArrowUpRight className="w-3 h-3" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        row.lines.map((line) => (
                          <span key={line} className="block">
                            {line}
                          </span>
                        ))
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full max-w-[440px] text-center pt-2">
              {activeDisc.highlights.map((quote) => (
                <div key={quote.source} className="flex flex-col items-center gap-1">
                  <span aria-hidden="true" className="text-[11px] tracking-[0.2em] text-[#111010]">
                    ★★★★★
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#111010]/55">
                    {quote.source}
                  </span>
                  <p className="text-[12px] font-semibold leading-[1.35] text-[#111010]">
                    {quote.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
