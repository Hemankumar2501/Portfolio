import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { PROJECTS, STAGES, assetUrl } from '../content'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'

type BookId = 'collect' | 'clean' | 'explore' | 'model' | 'ship' | 'process'

interface BookLink {
  label: string
  meta: string
  href: string
  external?: boolean
}

interface BookSpec {
  id: BookId
  code: string
  chapterLabel: string
  spineTitle: string
  title: string
  subtitle: string
  lead: string
  tools: string
  where: string
  bullets: readonly string[]
  checklist: readonly string[]
  links: readonly BookLink[]
  spineBg: string
  spineText: string
  spineBorder: string
  endpaperBg: string
  endpaperInk: string
  accentInk: string
}

const PROJECT_BY_ID = Object.fromEntries(PROJECTS.map((p) => [p.id, p])) as Record<
  (typeof PROJECTS)[number]['id'],
  (typeof PROJECTS)[number]
>

const BOOKS: readonly BookSpec[] = [
  {
    id: 'collect',
    code: '01',
    chapterLabel: 'Stage 01 · Collect',
    spineTitle: 'Collect Data',
    title: STAGES[0].title,
    subtitle: 'Gathering raw evidence before shaping a single chart.',
    lead: STAGES[0].text,
    tools: STAGES[0].tools,
    where: STAGES[0].where,
    bullets: [
      'Pull raw text, tables, and reviews from web pages, APIs, and SQL databases.',
      'Keep original source fields intact so every downstream insight stays traceable.',
      'Handle pagination, retries, and messy encodings before cleaning starts.',
    ],
    checklist: [
      'Preserve raw source snapshots separately from cleaned working tables.',
      'Record where each field came from so claims can always be audited.',
      'Catch broken pages, empty responses, and encoding glitches early.',
    ],
    links: [
      {
        label: PROJECT_BY_ID.truthlens.name,
        meta: 'Python · Streamlit · spaCy · TextBlob',
        href: PROJECT_BY_ID.truthlens.codeUrl,
        external: true,
      },
      {
        label: 'Arjun Vision Tech Solutions',
        meta: 'Data Science Intern · Sep to Oct 2024',
        href: '#record',
      },
    ],
    spineBg: '#DF5A3B',
    spineText: '#FAF6F0',
    spineBorder: 'rgba(255,255,255,0.14)',
    endpaperBg: '#C84C30',
    endpaperInk: '#FAF2EB',
    accentInk: '#B83D22',
  },
  {
    id: 'clean',
    code: '02',
    chapterLabel: 'Stage 02 · Clean',
    spineTitle: 'Clean & Structure',
    title: STAGES[1].title,
    subtitle: 'Turning rough dumps into dependable, typed tables.',
    lead: STAGES[1].text,
    tools: STAGES[1].tools,
    where: STAGES[1].where,
    bullets: [
      'Fix inconsistent dates, currency strings, whitespace, and broken rows.',
      'Deduplicate repeated entries and flag missing values instead of hiding them.',
      'Shape raw dumps into typed, tidy columns ready for charts and modeling.',
    ],
    checklist: [
      'Normalize text case, dates, and numeric units before aggregating.',
      'Report dropped or missing rows openly instead of silently filtering them.',
      'Verify column types and uniqueness so downstream joins stay honest.',
    ],
    links: [
      {
        label: 'Arjun Vision Tech Solutions',
        meta: 'Data Science Intern · Pandas · NumPy',
        href: '#record',
      },
      {
        label: 'NSIC Technical Services Centre',
        meta: 'AI and ML Intern · Aug to Sep 2024',
        href: '#record',
      },
    ],
    spineBg: '#A6A7A8',
    spineText: '#141414',
    spineBorder: 'rgba(0,0,0,0.14)',
    endpaperBg: '#3A3A3D',
    endpaperInk: '#F0EDE7',
    accentInk: '#3D3D42',
  },
  {
    id: 'explore',
    code: '03',
    chapterLabel: 'Stage 03 · Explore',
    spineTitle: 'Explore Patterns',
    title: STAGES[2].title,
    subtitle: 'Checking real distributions before reaching for models.',
    lead: STAGES[2].text,
    tools: STAGES[2].tools,
    where: STAGES[2].where,
    bullets: [
      'Inspect distributions, price ranges, ratings, and outliers before picking a model.',
      'Group records visually to catch skew, sparse categories, or noisy clusters.',
      'Write plain hypotheses and verify each one against the real sample.',
    ],
    checklist: [
      'Plot counts, ranges, and extremes before trusting any single average.',
      'Inspect outliers directly—sometimes they hold the real story or a bug.',
      'Pair every chart with one plain sentence explaining what changed.',
    ],
    links: [
      {
        label: PROJECT_BY_ID.tourism.name,
        meta: 'Python · FastAPI · Streamlit · Power BI',
        href: PROJECT_BY_ID.tourism.codeUrl,
        external: true,
      },
      {
        label: 'See the live tourism demo',
        meta: 'Interactive city guide inside Work',
        href: '#work',
      },
    ],
    spineBg: '#1E1F21',
    spineText: '#F4F4F4',
    spineBorder: 'rgba(255,255,255,0.1)',
    endpaperBg: '#191A1D',
    endpaperInk: '#EBEAE6',
    accentInk: '#1F2024',
  },
  {
    id: 'model',
    code: '04',
    chapterLabel: 'Stage 04 · Model',
    spineTitle: 'The Model Book',
    title: STAGES[3].title,
    subtitle: 'Simple baselines, honest error checks, human approval.',
    lead: STAGES[3].text,
    tools: STAGES[3].tools,
    where: STAGES[3].where,
    bullets: [
      'Start with a simple baseline rule or model you can explain in one sentence.',
      'Measure where guesses fail and inspect real error examples by hand.',
      'Combine retrieval (RAG), prompt structure, and human review gates where needed.',
    ],
    checklist: [
      'Compare every new approach against a plain, explainable baseline.',
      'Read false positives and false negatives directly, not just aggregate scores.',
      'Ground generative answers in retrieved source rules and human review.',
    ],
    links: [
      {
        label: PROJECT_BY_ID.opsmind.name,
        meta: 'React 19 · TypeScript · Express · Gemini',
        href: PROJECT_BY_ID.opsmind.codeUrl,
        external: true,
      },
      {
        label: 'NSIC Technical Services Centre',
        meta: 'Supervised & unsupervised model evaluation',
        href: '#record',
      },
    ],
    spineBg: '#DCDDE0',
    spineText: '#161618',
    spineBorder: 'rgba(0,0,0,0.12)',
    endpaperBg: '#3E476E',
    endpaperInk: '#F4F5FA',
    accentInk: '#2F4BD8',
  },
  {
    id: 'ship',
    code: '05',
    chapterLabel: 'Stage 05 · Ship',
    spineTitle: 'Principles to Ship',
    title: STAGES[4].title,
    subtitle: 'Wrapping data pipelines in tools anyone can test.',
    lead: STAGES[4].text,
    tools: STAGES[4].tools,
    where: STAGES[4].where,
    bullets: [
      'Wrap pipelines in fast APIs and clear interfaces anyone can try right away.',
      'Surface honest caveats, confidence limits, and sample-data notes in the UI.',
      'Test core logic with unit tests so edits keep working behavior intact.',
    ],
    checklist: [
      'Make the primary task playable on the first screen with real sample input.',
      'Label sample data, heuristics, and limits clearly right next to the output.',
      'Back core routing, parsing, and scoring rules with repeatable unit tests.',
    ],
    links: PROJECTS.map((p) => ({
      label: p.name,
      meta: p.stack,
      href: p.codeUrl,
      external: true,
    })),
    spineBg: '#1D1820',
    spineText: '#F2EFF4',
    spineBorder: 'rgba(255,255,255,0.1)',
    endpaperBg: '#271E2C',
    endpaperInk: '#F2EEF5',
    accentInk: '#4A315A',
  },
  {
    id: 'process',
    code: '★',
    chapterLabel: 'Summary · How To Build',
    spineTitle: 'How To Build',
    title: 'How To Build',
    subtitle: 'Put noise in. Ship clarity out.',
    lead: 'Five plain steps from messy input to something a person can actually use.',
    tools: 'Python · SQL · Pandas · ML · React · TypeScript',
    where: 'TruthLens AI, OpsMind AI, Smart Tourism, AlloyNext',
    bullets: [
      'Show the evidence: highlight which words, rules, or records drove a score.',
      'Keep humans in the loop: AI sorts and drafts, a person approves what ships.',
      'Stay honest about limits: mark sample data and heuristic rules clearly.',
    ],
    checklist: [
      'Collect cleanly and preserve the raw input trail.',
      'Explore first so the model fits the real data shape.',
      'Ship a clear UI with honest caveats and working tests.',
    ],
    links: [
      {
        label: 'Open the Project Passport',
        meta: 'Inspect all four interactive builds',
        href: '#work',
      },
      {
        label: 'See internships & degree',
        meta: 'Jump to the Record section',
        href: '#record',
      },
    ],
    spineBg: '#BCBDC0',
    spineText: '#171718',
    spineBorder: 'rgba(0,0,0,0.12)',
    endpaperBg: '#2B2B2E',
    endpaperInk: '#F4F4F5',
    accentInk: '#171719',
  },
]

const COTTON_PAPER_STYLE: CSSProperties = {
  backgroundColor: '#F6F0E4',
  backgroundImage: `linear-gradient(180deg, rgba(255,252,246,0.44) 0%, rgba(232,223,206,0.34) 100%), url("${assetUrl('passport/paper-cotton.webp')}")`,
  backgroundSize: 'cover',
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'center',
}

const RIGHT_PAGE_STACK_SHADOW =
  '1px 0 0 #E6DDCF, 2.5px 0 0 #CBBFA8, 4px 0 0 #EFE8DA, 5.5px 0 0 #C4B79F, 7px 0 0 #F2ECE0, 8.5px 0 0 #BCAE95, 0 2px 0 #DFD5C3, 0 4px 0 #C5B9A1'

const LEFT_PAGE_STACK_SHADOW =
  '-1px 0 0 #E6DDCF, -2.5px 0 0 #CBBFA8, -4px 0 0 #EFE8DA, -5.5px 0 0 #C4B79F, -7px 0 0 #F2ECE0, -8.5px 0 0 #BCAE95, 0 2px 0 #DFD5C3, 0 4px 0 #C5B9A1'

const OPEN_DURATION_MS = 1120
const CLOSE_DURATION_MS = 780
const PAGE_TURN_MS = 760

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n))
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function easeOutCubic(t: number): number {
  const x = clamp01(t)
  return 1 - (1 - x) * (1 - x) * (1 - x)
}

// Quintic smoothstep: weighted hardcover lift, fluid mid-air swing, cushioned rest on the table
function easeWeightedBook(t: number): number {
  const x = clamp01(t)
  return x * x * x * (x * (x * 6 - 15) + 10)
}

function BookCover({ id }: { id: BookId }): ReactNode {
  switch (id) {
    case 'collect':
      return (
        <div className="relative h-full w-full bg-[#DF5A3B] text-[#171210] p-5 flex flex-col justify-between overflow-hidden select-none">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 border-t border-b border-[#171210]/16 grid grid-cols-2 gap-x-2 opacity-60"
          >
            <div className="border-r border-[#171210]/15 flex flex-col justify-between py-1">
              <span className="h-px bg-[#171210]/12" />
              <span className="h-px bg-[#171210]/12" />
              <span className="h-px bg-[#171210]/12" />
            </div>
            <div className="flex flex-col justify-between py-1">
              <span className="h-px bg-[#171210]/12" />
              <span className="h-px bg-[#171210]/12" />
              <span className="h-px bg-[#171210]/12" />
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between text-[8.5px] font-mono uppercase tracking-[0.14em] text-[#171210]/70">
            <span>Stage 01</span>
            <span>Collect</span>
          </div>

          <div className="relative z-10 my-auto flex flex-col gap-5 pt-4">
            <div className="border-t border-[#171210]/30 pt-2">
              <p className="font-sans font-bold text-[30px] xl:text-[33px] leading-[0.95] tracking-[-0.03em]">
                Collect data
              </p>
              <p className="text-[10px] leading-[1.35] text-[#171210]/75 mt-1 max-w-[20ch]">
                Web pages, SQL tables, APIs &amp; raw review exports.
              </p>
            </div>
            <div className="border-t border-[#171210]/30 pt-2">
              <p className="font-sans font-bold text-[26px] xl:text-[29px] leading-[0.95] tracking-[-0.03em]">
                Raw sources
              </p>
              <p className="text-[10px] leading-[1.35] text-[#171210]/75 mt-1 max-w-[22ch]">
                Python, Selenium, SQL
              </p>
            </div>
          </div>

          <p className="relative z-10 text-[8.5px] font-mono uppercase tracking-[0.12em] text-[#171210]/65">
            TruthLens · Arjun Vision Tech
          </p>
        </div>
      )

    case 'clean':
      return (
        <div className="relative h-full w-full bg-[#ECEAE6] text-[#1E1E1E] p-6 flex flex-col justify-between items-center text-center overflow-hidden select-none">
          <div className="flex flex-col items-center gap-1 pt-2">
            <span className="text-[9px] font-serif uppercase tracking-[0.26em] text-[#4B4B4B]">
              THE
            </span>
            <p className="font-serif text-[34px] xl:text-[38px] leading-[0.92] tracking-[0.06em] text-[#1A1A1A]">
              CLEAN
            </p>
            <span className="text-[9px] uppercase tracking-[0.28em] text-[#4B4B4B] mt-0.5">
              HANDBOOK
            </span>
          </div>

          <svg
            aria-hidden="true"
            viewBox="0 0 180 150"
            className="w-[164px] h-auto my-auto"
          >
            <polygon points="10,148 92,70 176,148" fill="#DCDAD4" opacity="0.9" />
            <g stroke="#222222" strokeWidth="2.2" strokeLinecap="round">
              <line x1="56" y1="28" x2="124" y2="28" />
              <line x1="56" y1="46" x2="112" y2="46" />
              <line x1="56" y1="64" x2="124" y2="64" />
              <line x1="56" y1="82" x2="98" y2="82" />
            </g>
            <g fill="#222222">
              <circle cx="44" cy="28" r="3" />
              <circle cx="44" cy="46" r="3" />
              <circle cx="44" cy="64" r="3" />
              <circle cx="44" cy="82" r="3" />
            </g>
            <rect x="34" y="106" width="112" height="1.5" fill="#222222" opacity="0.35" />
          </svg>

          <div className="flex flex-col items-center gap-0.5">
            <p className="text-[8.5px] uppercase tracking-[0.18em] text-[#333333]">
              FIX, ALIGN &amp; DEDUPLICATE
            </p>
            <p className="text-[8px] font-mono uppercase tracking-[0.14em] text-[#666666]">
              Pandas · NumPy
            </p>
          </div>
        </div>
      )

    case 'explore':
      return (
        <div className="relative h-full w-full bg-[#151517] text-[#F2F2F2] overflow-hidden select-none">
          <svg
            aria-hidden="true"
            viewBox="0 0 180 400"
            preserveAspectRatio="xMinYMid slice"
            className="absolute inset-y-0 left-0 w-[48%] h-full opacity-90"
          >
            <defs>
              <radialGradient id="exp-orb" cx="35%" cy="38%" r="62%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="48%" stopColor="#B8B8BC" />
                <stop offset="82%" stopColor="#38383C" />
                <stop offset="100%" stopColor="#151517" />
              </radialGradient>
            </defs>
            <circle cx="14" cy="186" r="88" fill="url(#exp-orb)" />
            <circle cx="14" cy="186" r="40" fill="#151517" opacity="0.88" />
            <circle cx="14" cy="186" r="14" fill="#FFFFFF" opacity="0.92" />
            <circle
              cx="14"
              cy="186"
              r="118"
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            <circle
              cx="14"
              cy="186"
              r="148"
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
          </svg>

          <div className="relative z-10 h-full flex flex-col justify-center pl-[44%] pr-5 gap-3">
            <span className="font-serif italic text-[9.5px] text-white/65">
              Stage 03 · EDA
            </span>
            <div>
              <p className="font-sans font-bold text-[19px] leading-[1.08] text-white">
                Explore
              </p>
              <p className="font-sans text-[12px] leading-[1.35] text-white/75 mt-1">
                Look for groups and outliers before guessing at answers.
              </p>
            </div>
            <div className="pt-2 border-t border-white/15">
              <p className="text-[10px] font-medium text-white/90">
                Matplotlib · Power BI
              </p>
              <p className="text-[8.5px] text-white/50 mt-0.5">
                Smart Tourism
              </p>
            </div>
          </div>
        </div>
      )

    case 'model':
      return (
        <div className="relative h-full w-full bg-[#F4F4F6] text-[#151517] p-6 flex flex-col items-center justify-between text-center overflow-hidden select-none">
          <div className="pt-1" />
          <div
            aria-hidden="true"
            className="w-[148px] h-[148px] xl:w-[164px] xl:h-[164px] rounded-[34px] shadow-[0_14px_30px_-10px_rgba(95,120,235,0.34),inset_0_1px_1px_rgba(255,255,255,0.85)]"
            style={{
              background:
                'radial-gradient(circle at 22% 22%, #FF8FC7 0%, transparent 56%), radial-gradient(circle at 82% 24%, #FFE18D 0%, transparent 54%), radial-gradient(circle at 24% 82%, #7D95FF 0%, transparent 58%), radial-gradient(circle at 80% 80%, #B9FAEA 0%, transparent 58%), linear-gradient(135deg, #D9C4FF 0%, #FFFFFF 100%)',
            }}
          />
          <div className="flex flex-col items-center gap-0.5 pb-1">
            <span className="font-serif italic text-[14px] text-[#2A2A2D]">
              The AI
            </span>
            <p className="font-display text-[22px] xl:text-[24px] leading-[0.95] tracking-[0.02em] uppercase text-[#111113]">
              MODEL BOOK
            </p>
            <span className="text-[9px] text-[#66666B] mt-1">
              ML · GenAI · RAG
            </span>
          </div>
        </div>
      )

    case 'ship':
      return (
        <div className="relative h-full w-full bg-[#1C161F] text-[#F2EFF4] p-5 grid grid-cols-12 gap-3 overflow-hidden select-none">
          <div className="col-span-6 flex flex-col justify-between">
            <div>
              <p className="font-sans font-semibold text-[15px] leading-[1.12] tracking-[-0.01em] text-white">
                Universal
                <br />
                Rules to
                <br />
                Ship
              </p>
            </div>

            <svg
              aria-hidden="true"
              viewBox="0 0 110 150"
              className="w-full max-w-[100px] h-auto my-auto text-white/85"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            >
              <line x1="6" y1="38" x2="96" y2="38" opacity="0.45" />
              <path d="M36 38 C32 10, 62 12, 54 38 C46 14, 70 20, 48 38" />
              <line x1="6" y1="84" x2="96" y2="84" opacity="0.45" />
              <rect x="34" y="52" width="32" height="32" rx="12" />
              <line x1="6" y1="130" x2="96" y2="130" opacity="0.45" />
              <rect x="34" y="96" width="32" height="34" rx="1" />
              <circle cx="58" cy="113" r="1.5" fill="currentColor" />
            </svg>

            <p className="text-[8.5px] font-mono text-white/55">
              React · TS · FastAPI
            </p>
          </div>

          <div className="col-span-6 flex flex-col justify-center gap-[5px] py-3 opacity-35">
            {Array.from({ length: 28 }, (_, i) => (
              <span
                key={i}
                className="block h-[2px] rounded-full bg-white"
                style={{ width: `${68 + ((i * 19) % 30)}%` }}
              />
            ))}
          </div>
        </div>
      )

    case 'process':
      return (
        <div className="relative h-full w-full bg-[#C7C8CB] text-[#151517] p-6 flex flex-col justify-between overflow-hidden select-none">
          <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.14em] text-[#151517]/65">
            <span>Hemankumar C</span>
            <span>2026</span>
          </div>

          <div className="my-auto flex flex-col gap-3">
            <p className="font-sans font-bold text-[34px] xl:text-[38px] leading-[0.9] tracking-[-0.03em]">
              How To
              <br />
              Build
            </p>
            <ol className="flex flex-col gap-1.5 border-t border-[#151517]/25 pt-3 text-[11px] font-medium">
              {STAGES.map((s) => (
                <li key={s.number} className="flex items-center justify-between">
                  <span>
                    0{s.number} {s.title}
                  </span>
                  <span className="text-[#151517]/45 font-mono text-[9.5px]">→</span>
                </li>
              ))}
            </ol>
          </div>

          <p className="text-[9.5px] text-[#151517]/70">
            Put noise in. Ship clarity out.
          </p>
        </div>
      )
  }
}

function ChapterMotif({ book }: { book: BookSpec }): ReactNode {
  switch (book.id) {
    case 'collect':
      return (
        <svg aria-hidden="true" viewBox="0 0 220 74" className="w-full max-w-[220px] h-auto">
          <g fill="none" stroke={book.accentInk} strokeOpacity="0.28" strokeWidth="1">
            <rect x="2" y="8" width="60" height="58" rx="3" />
            <rect x="80" y="8" width="60" height="58" rx="3" />
            <rect x="158" y="8" width="60" height="58" rx="3" />
          </g>
          <g stroke={book.accentInk} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.72">
            <line x1="14" y1="26" x2="48" y2="26" />
            <line x1="14" y1="38" x2="40" y2="38" />
            <line x1="92" y1="26" x2="128" y2="26" />
            <line x1="92" y1="38" x2="116" y2="38" />
            <line x1="170" y1="26" x2="206" y2="26" />
            <line x1="170" y1="38" x2="196" y2="38" />
          </g>
          <g fill={book.accentInk}>
            <circle cx="62" cy="37" r="3" />
            <circle cx="140" cy="37" r="3" />
            <line x1="65" y1="37" x2="77" y2="37" stroke={book.accentInk} strokeWidth="1.5" />
            <line x1="143" y1="37" x2="155" y2="37" stroke={book.accentInk} strokeWidth="1.5" />
          </g>
          <g fontSize="7" fontFamily="monospace" fill="#5A5044" letterSpacing="1">
            <text x="14" y="54">WEB</text>
            <text x="92" y="54">SQL</text>
            <text x="170" y="54">API</text>
          </g>
        </svg>
      )

    case 'clean':
      return (
        <svg aria-hidden="true" viewBox="0 0 220 72" className="w-full max-w-[220px] h-auto">
          <g stroke="#2B2926" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round">
            <line x1="8" y1="16" x2="78" y2="24" />
            <line x1="18" y1="38" x2="68" y2="30" />
            <line x1="4" y1="54" x2="80" y2="58" />
          </g>
          <text x="97" y="40" fontSize="14" fill="#2B2926" fontFamily="serif">→</text>
          <g stroke="#2B2926" strokeWidth="2.2" strokeLinecap="round">
            <line x1="130" y1="18" x2="210" y2="18" />
            <line x1="130" y1="36" x2="202" y2="36" />
            <line x1="130" y1="54" x2="210" y2="54" />
          </g>
          <g fill="#2B2926">
            <circle cx="120" cy="18" r="2.5" />
            <circle cx="120" cy="36" r="2.5" />
            <circle cx="120" cy="54" r="2.5" />
          </g>
        </svg>
      )

    case 'explore':
      return (
        <svg aria-hidden="true" viewBox="0 0 220 74" className="w-full max-w-[220px] h-auto">
          <line x1="12" y1="62" x2="208" y2="62" stroke="#1E1E22" strokeOpacity="0.32" strokeWidth="1.2" />
          <g fill="#1E1E22" fillOpacity="0.82">
            <rect x="24" y="44" width="14" height="18" rx="1" />
            <rect x="46" y="30" width="14" height="32" rx="1" />
            <rect x="68" y="16" width="14" height="46" rx="1" />
            <rect x="90" y="24" width="14" height="38" rx="1" />
            <rect x="112" y="38" width="14" height="24" rx="1" />
            <rect x="134" y="50" width="14" height="12" rx="1" />
          </g>
          <circle cx="186" cy="20" r="6" fill="none" stroke="#1E1E22" strokeWidth="2" />
          <circle cx="186" cy="20" r="2" fill="#DF5A3B" />
        </svg>
      )

    case 'model':
      return (
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="w-12 h-12 rounded-[14px] shrink-0 shadow-[0_8px_18px_-6px_rgba(47,75,216,0.38)]"
            style={{
              background:
                'radial-gradient(circle at 24% 22%, #FF8FC7 0%, transparent 56%), radial-gradient(circle at 80% 28%, #FFE18D 0%, transparent 56%), radial-gradient(circle at 30% 80%, #7D95FF 0%, transparent 60%), linear-gradient(135deg, #D9C4FF 0%, #FFFFFF 100%)',
            }}
          />
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#3E476E] leading-[1.4]">
            Baseline → Measure
            <br />
            Retrieve → Review
          </p>
        </div>
      )

    case 'ship':
      return (
        <svg aria-hidden="true" viewBox="0 0 220 70" className="w-full max-w-[220px] h-auto" fill="none" stroke="#271E2C">
          <rect x="6" y="10" width="90" height="50" rx="4" strokeOpacity="0.4" strokeDasharray="4 3" />
          <path d="M22 44 C30 16, 48 18, 44 44 C48 22, 72 28, 76 42" strokeWidth="1.5" />
          <text x="108" y="40" fontSize="14" fill="#271E2C" stroke="none" fontFamily="serif">→</text>
          <rect x="132" y="10" width="82" height="50" rx="5" strokeWidth="1.8" />
          <line x1="132" y1="22" x2="214" y2="22" strokeOpacity="0.35" />
          <rect x="144" y="32" width="38" height="6" rx="3" fill="#271E2C" fillOpacity="0.8" stroke="none" />
          <rect x="144" y="44" width="58" height="5" rx="2.5" fill="#271E2C" fillOpacity="0.22" stroke="none" />
        </svg>
      )

    case 'process':
      return (
        <div className="flex items-center gap-1.5 flex-wrap">
          {STAGES.map((s) => (
            <span
              key={s.number}
              className="font-mono text-[9.5px] uppercase tracking-[0.08em] px-2 py-0.5 rounded-[3px] border border-[#1B1917]/20 text-[#1B1917]/75"
            >
              0{s.number} {s.title}
            </span>
          ))}
        </div>
      )
  }
}

function LeftGutterShade() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 w-16"
      style={{
        background:
          'linear-gradient(to left, rgba(20,15,10,0.28) 0%, rgba(20,15,10,0.11) 18%, rgba(255,255,255,0.24) 46%, rgba(255,255,255,0) 100%)',
      }}
    />
  )
}

function RightGutterShade() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 w-16"
      style={{
        background:
          'linear-gradient(to right, rgba(20,15,10,0.26) 0%, rgba(20,15,10,0.10) 18%, rgba(255,255,255,0.22) 46%, rgba(255,255,255,0) 100%)',
      }}
    />
  )
}

function FlyleafFront({ book }: { book: BookSpec }) {
  return (
    <div
      style={COTTON_PAPER_STYLE}
      className="relative h-full w-full p-8 sm:p-10 flex flex-col justify-between text-[#1B1815] overflow-hidden select-none"
    >
      <RightGutterShade />
      <div className="flex items-center justify-between text-[9.5px] font-mono uppercase tracking-[0.18em] text-[#5B5247]">
        <span>Hemankumar C</span>
        <span>How I Work</span>
      </div>

      <div className="my-auto flex flex-col items-start gap-3 border-l-2 pl-5" style={{ borderColor: book.spineBg }}>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#665C50]">
          {book.chapterLabel}
        </span>
        <h3 className="font-serif text-[38px] leading-[0.98] tracking-[-0.02em] text-[#171412]">
          {book.title}
        </h3>
        <p className="text-[13.5px] leading-[1.45] text-[#4C443B] max-w-[28ch]">
          {book.subtitle}
        </p>
      </div>

      <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.18em] text-[#7A7064]">
        <span>Vol. {book.code}</span>
        <span>First Edition</span>
      </div>
    </div>
  )
}

function SpreadOneLeft({ book }: { book: BookSpec }) {
  return (
    <div
      style={COTTON_PAPER_STYLE}
      className="relative h-full w-full p-7 sm:p-9 flex flex-col justify-between text-[#1B1815] overflow-hidden select-none"
    >
      <LeftGutterShade />
      <div className="relative z-10 flex items-center justify-between text-[9.5px] font-mono uppercase tracking-[0.16em] text-[#63594D] border-b border-[#1B1815]/14 pb-2.5">
        <span>{book.chapterLabel}</span>
        <span className="tabular-nums">01</span>
      </div>

      <div className="relative z-10 flex flex-col gap-4 my-auto py-4">
        <span
          className="font-serif text-[62px] leading-[0.82] tracking-[-0.03em] tabular-nums"
          style={{ color: book.accentInk }}
        >
          {book.code}
        </span>
        <h3 className="font-serif text-[34px] leading-[0.98] tracking-[-0.02em] text-[#171412]">
          {book.title}
        </h3>
        <p className="text-[15px] leading-[1.5] text-[#2F2A25] max-w-[34ch]">
          {book.lead}
        </p>
        <div className="pt-2">
          <ChapterMotif book={book} />
        </div>
      </div>

      <div className="relative z-10 border-t border-[#1B1815]/14 pt-3 text-[11px] leading-[1.45] text-[#4E463D] flex flex-col gap-0.5">
        <p>
          <span className="font-mono uppercase tracking-[0.1em] text-[9px] text-[#7A7064] mr-2">
            Tools
          </span>
          {book.tools}
        </p>
        <p>
          <span className="font-mono uppercase tracking-[0.1em] text-[9px] text-[#7A7064] mr-2">
            Used in
          </span>
          {book.where}
        </p>
      </div>
    </div>
  )
}

function SpreadOneRight({
  book,
  onTurnForward,
}: {
  book: BookSpec
  onTurnForward: () => void
}) {
  return (
    <div
      style={COTTON_PAPER_STYLE}
      className="relative h-full w-full p-7 sm:p-9 flex flex-col justify-between text-[#1B1815] overflow-hidden"
    >
      <RightGutterShade />
      <div className="relative z-10 flex items-center justify-between text-[9.5px] font-mono uppercase tracking-[0.16em] text-[#63594D] border-b border-[#1B1815]/14 pb-2.5">
        <span>In Practice</span>
        <span className="tabular-nums">02</span>
      </div>

      <div className="relative z-10 flex flex-col gap-5 my-auto py-4">
        <p className="font-serif italic text-[17px] leading-[1.38] text-[#352F29] border-l-2 pl-4" style={{ borderColor: book.spineBg }}>
          {book.subtitle}
        </p>

        <ol className="flex flex-col gap-4">
          {book.bullets.map((bullet, idx) => (
            <li key={bullet} className="grid grid-cols-[24px_1fr] gap-2.5 items-start">
              <span
                className="font-mono text-[10px] font-semibold tabular-nums mt-0.5"
                style={{ color: book.accentInk }}
              >
                0{idx + 1}
              </span>
              <p className="text-[13.5px] leading-[1.52] text-[#282420]">
                {bullet}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* Tactile corner page-turn control */}
      <div className="relative z-10 flex items-center justify-between border-t border-[#1B1815]/14 pt-3">
        <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#7A7064]">
          Page 1 of 2
        </span>
        <button
          type="button"
          onClick={onTurnForward}
          className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#1B1815] hover:opacity-70 transition-opacity cursor-pointer"
        >
          Turn page
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Subtle curled paper dog-ear button on outer bottom-right corner */}
      <button
        type="button"
        onClick={onTurnForward}
        aria-label="Turn to next page"
        title="Turn page"
        className="group absolute bottom-0 right-0 w-10 h-10 cursor-pointer bg-transparent border-0 p-0 z-20"
      >
        <span
          aria-hidden="true"
          className="block w-full h-full transition-transform duration-200 origin-bottom-right group-hover:scale-125"
          style={{
            background:
              'linear-gradient(135deg, transparent 48%, rgba(20,15,10,0.14) 50%, #EFE8D8 52%, #DCD2BE 100%)',
          }}
        />
      </button>
    </div>
  )
}

function SpreadTwoLeft({
  book,
  onTurnBack,
}: {
  book: BookSpec
  onTurnBack: () => void
}) {
  return (
    <div
      style={COTTON_PAPER_STYLE}
      className="relative h-full w-full p-7 sm:p-9 flex flex-col justify-between text-[#1B1815] overflow-hidden"
    >
      <LeftGutterShade />
      <div className="relative z-10 flex items-center justify-between text-[9.5px] font-mono uppercase tracking-[0.16em] text-[#63594D] border-b border-[#1B1815]/14 pb-2.5">
        <span>Field Checklist</span>
        <span className="tabular-nums">03</span>
      </div>

      <div className="relative z-10 flex flex-col gap-5 my-auto py-4">
        <div>
          <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#7A7064]">
            Working Notes
          </span>
          <h4 className="font-serif text-[27px] leading-[1.06] text-[#171412] mt-1">
            Before moving on
          </h4>
        </div>

        <ul className="flex flex-col gap-3.5">
          {book.checklist.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 border-b border-[#1B1815]/10 pb-3 last:border-b-0"
            >
              <span
                aria-hidden="true"
                className="mt-1 w-3.5 h-3.5 rounded-[2px] border flex items-center justify-center shrink-0 text-[9px] font-bold"
                style={{ borderColor: book.accentInk, color: book.accentInk }}
              >
                ✓
              </span>
              <span className="text-[13.5px] leading-[1.5] text-[#282420]">
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-[#1B1815]/14 pt-3">
        <button
          type="button"
          onClick={onTurnBack}
          className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#1B1815] hover:opacity-70 transition-opacity cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Previous page
        </button>
        <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#7A7064]">
          Page 2 of 2
        </span>
      </div>
    </div>
  )
}

function SpreadTwoRight({
  book,
  onNextBook,
  onClose,
}: {
  book: BookSpec
  onNextBook: () => void
  onClose: () => void
}) {
  return (
    <div
      style={COTTON_PAPER_STYLE}
      className="relative h-full w-full p-7 sm:p-9 flex flex-col justify-between text-[#1B1815] overflow-hidden"
    >
      <RightGutterShade />
      <div className="relative z-10 flex items-center justify-between text-[9.5px] font-mono uppercase tracking-[0.16em] text-[#63594D] border-b border-[#1B1815]/14 pb-2.5">
        <span>Where This Lives</span>
        <span className="tabular-nums">04</span>
      </div>

      <div className="relative z-10 flex flex-col gap-4 my-auto py-4">
        <h4 className="font-serif text-[27px] leading-[1.06] text-[#171412]">
          Real work &amp; code
        </h4>

        <div className="flex flex-col gap-2.5">
          {book.links.map((link) => (
            <a
              key={`${link.label}-${link.href}`}
              href={link.href}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noreferrer' : undefined}
              onClick={link.external ? undefined : () => onClose()}
              className="group flex items-center justify-between gap-3 rounded-[4px] border border-[#1B1815]/16 bg-white/45 hover:bg-white/80 px-3.5 py-2.5 transition-colors no-underline text-[#1B1815]"
            >
              <div className="min-w-0">
                <p className="text-[13px] font-semibold leading-[1.25] truncate">
                  {link.label}
                </p>
                <p className="text-[10.5px] text-[#5F564C] truncate mt-0.5">
                  {link.meta}
                </p>
              </div>
              <ArrowUpRight className="w-4 h-4 shrink-0 opacity-60 group-hover:opacity-100 transition-opacity" />
            </a>
          ))}
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between gap-3 border-t border-[#1B1815]/14 pt-3">
        <button
          type="button"
          onClick={onClose}
          className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#5C5348] hover:text-[#171412] transition-colors cursor-pointer"
        >
          Close book
        </button>
        <button
          type="button"
          onClick={onNextBook}
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-white cursor-pointer hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#1B1815' }}
        >
          Next book
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

interface OriginRect {
  left: number
  top: number
  width: number
  height: number
}

interface OpenBookDialogProps {
  book: BookSpec
  originRect: OriginRect | null
  reduced: boolean
  onSelectBook: (id: BookId) => void
  onStepBook: (delta: number) => void
  onFinishedClosing: () => void
}

function OpenBookDialog({
  book,
  originRect,
  reduced,
  onSelectBook,
  onStepBook,
  onFinishedClosing,
}: OpenBookDialogProps) {
  const [spread, setSpread] = useState<0 | 1>(0)
  const [viewport, setViewport] = useState(() => ({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1440,
    vh: typeof window !== 'undefined' ? window.innerHeight : 900,
  }))

  // 0 = closed sitting at shelf slot, 1 = completely open centered spread
  const [openProgress, setOpenProgress] = useState(() => (reduced ? 1 : 0))
  // 0 = Spread 1 (pages 01–02), 1 = Spread 2 (pages 03–04)
  const [leafProgress, setLeafProgress] = useState(0)
  const [isClosing, setIsClosing] = useState(false)

  const openTargetRef = useRef(1)
  const openCurrentRef = useRef(reduced ? 1 : 0)
  const leafTargetRef = useRef(0)
  const leafCurrentRef = useRef(0)
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)
  const finishedRef = useRef(false)

  // Responsive book geometry (each page = half of open spread)
  const pageW = Math.min(428, Math.max(310, Math.floor((viewport.vw - 120) / 2)))
  const pageH = Math.min(542, Math.max(410, Math.floor(viewport.vh - 180)))
  const boardPad = 9

  useEffect(() => {
    const onResize = () => setViewport({ vw: window.innerWidth, vh: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Reset to Spread 1 whenever user flips to another book while open
  useEffect(() => {
    setSpread(0)
    leafTargetRef.current = 0
    leafCurrentRef.current = 0
    setLeafProgress(0)
  }, [book.id])

  // Focus close button on mount for clean keyboard accessibility
  useEffect(() => {
    closeBtnRef.current?.focus({ preventScroll: true })
  }, [])

  // Lock background page scroll while reading a book
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  const triggerClose = useCallback(() => {
    if (reduced) {
      onFinishedClosing()
      return
    }
    setIsClosing(true)
    leafTargetRef.current = 0
    openTargetRef.current = 0
  }, [reduced, onFinishedClosing])

  const turnToSpread = useCallback(
    (next: 0 | 1) => {
      setSpread(next)
      leafTargetRef.current = next
      if (reduced) {
        leafCurrentRef.current = next
        setLeafProgress(next)
      }
    },
    [reduced],
  )

  // Smooth wall-clock animation driver for opening, closing & page turns
  useEffect(() => {
    if (reduced) {
      setOpenProgress(1)
      return
    }

    let rafId = 0
    let lastTime = performance.now()

    const tick = (now: number) => {
      const dtMs = Math.min(48, now - lastTime)
      lastTime = now

      let active = false

      // Advance interior leaf turn first (or snap when closing)
      const leafTarget = leafTargetRef.current
      if (Math.abs(leafTarget - leafCurrentRef.current) > 0.001) {
        const step = dtMs / (openTargetRef.current === 0 ? 280 : PAGE_TURN_MS)
        if (leafTarget > leafCurrentRef.current) {
          leafCurrentRef.current = Math.min(leafTarget, leafCurrentRef.current + step)
        } else {
          leafCurrentRef.current = Math.max(leafTarget, leafCurrentRef.current - step)
        }
        setLeafProgress(leafCurrentRef.current)
        active = true
      } else if (leafCurrentRef.current !== leafTarget) {
        leafCurrentRef.current = leafTarget
        setLeafProgress(leafTarget)
      }

      // Advance main hardcover open/close timeline (only start closing cover once leaf nearly settles)
      const openTarget = openTargetRef.current
      const readyToCloseCover = openTarget === 1 || leafCurrentRef.current < 0.25
      if (readyToCloseCover && Math.abs(openTarget - openCurrentRef.current) > 0.001) {
        const duration = openTarget === 1 ? OPEN_DURATION_MS : CLOSE_DURATION_MS
        const step = dtMs / duration
        if (openTarget > openCurrentRef.current) {
          openCurrentRef.current = Math.min(openTarget, openCurrentRef.current + step)
        } else {
          openCurrentRef.current = Math.max(openTarget, openCurrentRef.current - step)
        }
        setOpenProgress(openCurrentRef.current)
        active = true
      } else if (openTarget === 0 && readyToCloseCover && !finishedRef.current) {
        finishedRef.current = true
        onFinishedClosing()
        return
      }

      if (active) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [reduced, isClosing, spread, onFinishedClosing])

  // Keyboard shortcuts inside open book
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        triggerClose()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        if (spread === 0) turnToSpread(1)
        else onStepBook(1)
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        if (spread === 1) turnToSpread(0)
        else onStepBook(-1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [spread, triggerClose, turnToSpread, onStepBook])

  // Derived real-world opening curves
  const t = openProgress
  const liftT = easeOutCubic(clamp01(t / 0.34))
  const centerSlideT = easeWeightedBook(clamp01((t - 0.14) / 0.54))
  const coverT = easeWeightedBook(clamp01((t - 0.18) / 0.58))
  const flyleafT = easeWeightedBook(clamp01((t - 0.34) / 0.62))
  const leafT = easeWeightedBook(leafProgress)

  const coverDeg = -180 * coverT
  const flyleafDeg = -180 * flyleafT
  const leafDeg = -180 * leafT

  // Compute starting shelf transform so book lifts seamlessly out of its clicked slot
  const originCenterX = originRect
    ? originRect.left + originRect.width / 2
    : viewport.vw / 2
  const originCenterY = originRect
    ? originRect.top + originRect.height / 2
    : viewport.vh / 2
  const originScale = originRect
    ? clamp01(originRect.height / pageH) * 0.92 + 0.08
    : 0.72

  const dx = lerp(originCenterX - viewport.vw / 2, 0, liftT)
  const dy = lerp(originCenterY - viewport.vh / 2, 0, liftT)
  const scale = lerp(originScale, 1, liftT)
  const tiltX = lerp(7, 0, liftT)
  const centerShiftX = lerp(-pageW / 2, 0, centerSlideT)

  // Dynamic lighting & physical shadows (pure RGBA gradients — zero mix-blend glitches!)
  const backdropOpacity = easeOutCubic(clamp01(t / 0.42))
  const controlsOpacity = clamp01((t - 0.72) / 0.28)
  const coverShadowOpacity = Math.sin(Math.PI * coverT) * 0.46
  const flyleafShadowOpacity = Math.sin(Math.PI * flyleafT) * 0.34
  const leafShadowOpacity = Math.sin(Math.PI * leafT) * 0.38
  const coverSheen = Math.sin(Math.PI * clamp01(coverT * 1.9)) * 0.28
  const coverEdgeOpacity = Math.sin(Math.PI * coverT)

  // Left-side page block reveals cleanly once the heavy cover flips past vertical (-90°)
  const leftBoardOpacity = clamp01((coverT - 0.46) / 0.08)

  // Explicit flat painter's-order z-indexes so zero leaves ever slice diagonally!
  const coverZ = coverT < 0.5 ? 50 : 10
  const flyleafZ = flyleafT < 0.5 ? 40 : 28
  const spreadLeafZ = leafT < 0.5 ? 34 : 36

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${book.chapterLabel}: ${book.title}`}
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center p-4"
      style={{ isolation: 'isolate' }}
    >
      {/* Dim gallery desk spotlight backdrop (click to close book) */}
      <button
        type="button"
        aria-label="Close book"
        onClick={triggerClose}
        style={{
          opacity: backdropOpacity,
          background:
            'radial-gradient(circle at 50% 48%, rgba(28,25,22,0.88) 0%, rgba(5,5,6,0.96) 68%)',
        }}
        className="absolute inset-0 w-full h-full border-0 p-0 cursor-pointer backdrop-blur-[6px]"
      />

      {/* Top minimal chrome */}
      <div
        style={{ opacity: controlsOpacity }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[90] page-pad pt-5 flex items-center justify-between transition-opacity duration-200"
      >
        <div className="pointer-events-auto flex items-center gap-2.5 text-white/75 text-[12px] font-mono uppercase tracking-[0.14em]">
          <BookOpen className="w-4 h-4 text-iris" aria-hidden="true" />
          <span>{book.chapterLabel}</span>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={triggerClose}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/22 bg-[#141312]/80 px-4 py-2 text-[12px] font-medium text-white hover:bg-white hover:text-[#0B0B0C] transition-colors cursor-pointer"
        >
          <span>Return to shelf</span>
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Physical Hardcover Book Assembly */}
      <div
        className="relative z-[85] pointer-events-none"
        style={{
          width: `${pageW * 2}px`,
          height: `${pageH}px`,
          transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale.toFixed(4)}) perspective(2400px) rotateX(${tiltX.toFixed(2)}deg) translate3d(${centerShiftX.toFixed(1)}px, 0, 0)`,
          transformOrigin: 'center center',
        }}
      >
        {/* 1. LEFT HARDCOVER BOARD BACKING (appears as front board swings onto the left) */}
        <div
          style={{
            left: `${-boardPad}px`,
            top: `${-boardPad}px`,
            width: `${pageW + boardPad}px`,
            height: `${pageH + boardPad * 2}px`,
            backgroundColor: book.endpaperBg,
            opacity: leftBoardOpacity,
            boxShadow: '0 40px 92px -20px rgba(0,0,0,0.92), inset -12px 0 24px rgba(0,0,0,0.28)',
            borderRadius: '5px 0 0 5px',
          }}
          className="absolute pointer-events-none"
        >
          {/* Left cream page stack peeking inside board overhang */}
          <div
            style={{
              left: `${boardPad}px`,
              top: `${boardPad}px`,
              width: `${pageW}px`,
              height: `${pageH}px`,
              boxShadow: LEFT_PAGE_STACK_SHADOW,
              backgroundColor: '#F1EADF',
            }}
            className="absolute"
          />
        </div>

        {/* 2. RIGHT HARDCOVER BOARD BACKING + LAYERED CREAM PAGE BLOCK */}
        <div
          style={{
            left: '50%',
            top: `${-boardPad}px`,
            width: `${pageW + boardPad}px`,
            height: `${pageH + boardPad * 2}px`,
            backgroundColor: book.spineBg,
            boxShadow: '0 40px 92px -20px rgba(0,0,0,0.92), inset 10px 0 20px rgba(0,0,0,0.25)',
            borderRadius: '0 5px 5px 0',
          }}
          className="absolute pointer-events-none"
        >
          {/* Subtle cloth texture highlight on right overhanging board */}
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-r-[5px] bg-gradient-to-l from-black/22 via-transparent to-black/14"
          />
        </div>

        {/* 3. STATIONARY RIGHT BASE PAGE (Spread 2 Right: Where This Lives) */}
        <div
          style={{
            left: '50%',
            top: 0,
            width: `${pageW}px`,
            height: `${pageH}px`,
            boxShadow: RIGHT_PAGE_STACK_SHADOW,
            zIndex: 12,
          }}
          className="absolute pointer-events-auto"
        >
          <SpreadTwoRight
            book={book}
            onNextBook={() => onStepBook(1)}
            onClose={triggerClose}
          />
          {/* Cast shadow from heavy hardcover lifting away */}
          <div
            aria-hidden="true"
            style={{
              opacity: coverShadowOpacity,
              background:
                'linear-gradient(to right, rgba(12,9,6,0.68) 0%, rgba(12,9,6,0.28) 38%, rgba(12,9,6,0) 82%)',
            }}
            className="pointer-events-none absolute inset-0"
          />
          {/* Cast shadow from interior turning leaf */}
          <div
            aria-hidden="true"
            style={{
              opacity: leafShadowOpacity,
              background:
                'linear-gradient(to right, rgba(12,9,6,0.62) 0%, rgba(12,9,6,0.22) 32%, rgba(12,9,6,0) 72%)',
            }}
            className="pointer-events-none absolute inset-0"
          />
        </div>

        {/* 4. HINGED FLYLEAF (Front: Half-Title Leaf · Back: Spread 1 Left Content Page) */}
        <div
          style={{
            left: '50%',
            top: 0,
            width: `${pageW}px`,
            height: `${pageH}px`,
            transformOrigin: 'left center',
            transform: `perspective(2400px) rotateY(${flyleafDeg.toFixed(2)}deg)`,
            zIndex: flyleafZ,
            boxShadow:
              flyleafT > 0.03 && flyleafT < 0.97
                ? '0 24px 50px -12px rgba(0,0,0,0.45)'
                : undefined,
          }}
          className="absolute pointer-events-auto"
        >
          {flyleafT < 0.5 ? (
            <div className="relative h-full w-full overflow-hidden">
              <FlyleafFront book={book} />
              {/* Soft shadow trailing behind cover board */}
              <div
                aria-hidden="true"
                style={{
                  opacity: flyleafShadowOpacity,
                  background:
                    'linear-gradient(to right, rgba(14,10,7,0.48) 0%, rgba(14,10,7,0.14) 36%, transparent 76%)',
                }}
                className="pointer-events-none absolute inset-0"
              />
            </div>
          ) : (
            <div
              className="relative h-full w-full overflow-hidden"
              style={{ transform: 'scaleX(-1)' }}
            >
              <SpreadOneLeft book={book} />
              {/* Gentle landing shadow as flyleaf settles flat on left board */}
              <div
                aria-hidden="true"
                style={{
                  opacity: flyleafShadowOpacity * 0.65,
                  background:
                    'linear-gradient(to left, rgba(14,10,7,0.34) 0%, transparent 55%)',
                }}
                className="pointer-events-none absolute inset-0"
              />
            </div>
          )}
        </div>

        {/* 5. HINGED INTERIOR LEAF (Front: Spread 1 Right · Back: Spread 2 Left) */}
        <div
          style={{
            left: '50%',
            top: 0,
            width: `${pageW}px`,
            height: `${pageH}px`,
            transformOrigin: 'left center',
            transform: `perspective(2400px) rotateY(${leafDeg.toFixed(2)}deg)`,
            zIndex: spreadLeafZ,
            boxShadow:
              leafT > 0.03 && leafT < 0.97
                ? '0 24px 54px -12px rgba(0,0,0,0.48)'
                : undefined,
            opacity: coverT > 0.14 ? 1 : 0,
          }}
          className="absolute pointer-events-auto"
        >
          {leafT < 0.5 ? (
            <div className="relative h-full w-full overflow-hidden">
              <SpreadOneRight book={book} onTurnForward={() => turnToSpread(1)} />
              {/* Shadow while flyleaf passes overhead */}
              <div
                aria-hidden="true"
                style={{
                  opacity: Math.max(coverShadowOpacity * 0.85, flyleafShadowOpacity * 0.9),
                  background:
                    'linear-gradient(to right, rgba(12,9,6,0.58) 0%, rgba(12,9,6,0.22) 34%, transparent 78%)',
                }}
                className="pointer-events-none absolute inset-0"
              />
            </div>
          ) : (
            <div
              className="relative h-full w-full overflow-hidden"
              style={{ transform: 'scaleX(-1)' }}
            >
              <SpreadTwoLeft book={book} onTurnBack={() => turnToSpread(0)} />
            </div>
          )}
        </div>

        {/* 6. HINGED HEAVY HARDCOVER BOARD (Front: Shelf Book Cover · Back: Inside Endpaper) */}
        <div
          style={{
            left: '50%',
            top: `${-boardPad}px`,
            width: `${pageW + boardPad}px`,
            height: `${pageH + boardPad * 2}px`,
            transformOrigin: 'left center',
            transform: `perspective(2400px) rotateY(${coverDeg.toFixed(2)}deg)`,
            zIndex: coverZ,
            borderRadius: '0 5px 5px 0',
          }}
          className="absolute pointer-events-none"
        >
          {coverT < 0.5 ? (
            <div className="relative h-full w-full overflow-hidden rounded-r-[5px] shadow-[18px_28px_60px_-14px_rgba(0,0,0,0.88)]">
              <BookCover id={book.id} />
              {/* Specular light sweep crossing the hardcover board as it lifts open */}
              <div
                aria-hidden="true"
                style={{
                  opacity: coverSheen,
                  background:
                    'linear-gradient(112deg, rgba(255,255,255,0) 20%, rgba(255,255,255,0.58) 48%, rgba(255,255,255,0) 76%)',
                }}
                className="pointer-events-none absolute inset-0"
              />
              {/* Hinged spine cloth groove shadow */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-black/32 via-white/10 to-transparent"
              />
              {/* Subtle visible board thickness rim while mid-swing */}
              <span
                aria-hidden="true"
                style={{
                  opacity: coverEdgeOpacity,
                  backgroundColor: book.endpaperBg,
                }}
                className="pointer-events-none absolute inset-y-0 right-0 w-[6px]"
              />
            </div>
          ) : (
            <div
              className="relative h-full w-full overflow-hidden rounded-r-[5px] p-8 flex flex-col justify-between"
              style={{
                backgroundColor: book.endpaperBg,
                color: book.endpaperInk,
                transform: 'scaleX(-1)',
              }}
            >
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] opacity-70">
                Ex Libris · Hemankumar C
              </span>
              <span className="font-serif italic text-[14px] opacity-65">
                {book.chapterLabel}
              </span>
            </div>
          )}
        </div>

        {/* 7. CENTER STITCHED SPINE CREVICE (binds left & right pages into one real volume) */}
        <div
          aria-hidden="true"
          style={{
            left: '50%',
            top: `${-boardPad}px`,
            height: `${pageH + boardPad * 2}px`,
            transform: 'translateX(-50%)',
            opacity: clamp01((coverT - 0.15) / 0.3),
            zIndex: 60,
          }}
          className="pointer-events-none absolute w-[6px] flex flex-col items-center justify-evenly"
        >
          <span
            className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px]"
            style={{ backgroundColor: 'rgba(18,12,8,0.52)' }}
          />
          <span className="relative z-10 w-[2px] h-3 rounded-full bg-white/65" />
          <span className="relative z-10 w-[2px] h-3 rounded-full bg-white/65" />
          <span className="relative z-10 w-[2px] h-3 rounded-full bg-white/65" />
        </div>
      </div>

      {/* Bottom Reading Navigation Pill */}
      <div
        style={{ opacity: controlsOpacity }}
        className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[90] flex items-center gap-2 rounded-full border border-white/16 bg-[#141312]/88 backdrop-blur-xs px-3 py-1.5 text-white transition-opacity duration-200"
      >
        <button
          type="button"
          onClick={() => onStepBook(-1)}
          aria-label="Previous book"
          className="w-8 h-8 rounded-full flex items-center justify-center text-white/80 hover:bg-white/14 hover:text-white transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1 border-x border-white/14 px-2">
          {BOOKS.map((b) => {
            const isActive = b.id === book.id
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onSelectBook(b.id)}
                aria-label={`Open ${b.title}`}
                aria-current={isActive ? 'true' : undefined}
                className={`min-w-[28px] h-7 rounded-full px-2 font-mono text-[10.5px] transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#121213] font-bold'
                    : 'text-white/65 hover:text-white hover:bg-white/10'
                }`}
              >
                {b.code}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={() => turnToSpread(spread === 0 ? 1 : 0)}
          className="px-2.5 h-8 rounded-full text-[11px] font-mono uppercase tracking-[0.1em] text-white/85 hover:bg-white/12 transition-colors cursor-pointer whitespace-nowrap"
        >
          {spread === 0 ? 'Page 2 →' : '← Page 1'}
        </button>

        <button
          type="button"
          onClick={() => onStepBook(1)}
          aria-label="Next book"
          className="w-8 h-8 rounded-full flex items-center justify-center text-white/80 hover:bg-white/14 hover:text-white transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>,
    document.body,
  )
}

export function Stages() {
  const [activeId, setActiveId] = useState<BookId>('collect')
  const [openBookId, setOpenBookId] = useState<BookId | null>(null)
  const [openOriginRect, setOpenOriginRect] = useState<OriginRect | null>(null)
  const [mobileSpread, setMobileSpread] = useState<0 | 1>(0)
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  )
  const reduced = usePrefersReducedMotion()
  const bookButtonRefs = useRef<Partial<Record<BookId, HTMLButtonElement | null>>>({})
  const lastOpenedByRef = useRef<BookId | null>(null)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktop(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const activeIndex = BOOKS.findIndex((b) => b.id === activeId)
  const activeBook = BOOKS[activeIndex] ?? BOOKS[0]
  const openBook = openBookId ? BOOKS.find((b) => b.id === openBookId) ?? null : null

  const stepBook = useCallback((delta: number) => {
    setActiveId((prev) => {
      const idx = BOOKS.findIndex((b) => b.id === prev)
      const next = BOOKS[(idx + delta + BOOKS.length) % BOOKS.length]
      return next?.id ?? 'collect'
    })
  }, [])

  const handleOpenBook = useCallback((id: BookId) => {
    setActiveId(id)
    lastOpenedByRef.current = id
    const el = bookButtonRefs.current[id]
    if (el) {
      const r = el.getBoundingClientRect()
      setOpenOriginRect({ left: r.left, top: r.top, width: r.width, height: r.height })
    } else {
      setOpenOriginRect(null)
    }
    setOpenBookId(id)
  }, [])

  const handleStepOpenBook = useCallback((delta: number) => {
    setOpenBookId((prev) => {
      const current = prev ?? activeId
      const idx = BOOKS.findIndex((b) => b.id === current)
      const next = BOOKS[(idx + delta + BOOKS.length) % BOOKS.length]
      if (next) {
        setActiveId(next.id)
        lastOpenedByRef.current = next.id
        const el = bookButtonRefs.current[next.id]
        if (el) {
          const r = el.getBoundingClientRect()
          setOpenOriginRect({ left: r.left, top: r.top, width: r.width, height: r.height })
        }
        return next.id
      }
      return prev
    })
  }, [activeId])

  const handleSelectOpenBook = useCallback((id: BookId) => {
    setActiveId(id)
    lastOpenedByRef.current = id
    const el = bookButtonRefs.current[id]
    if (el) {
      const r = el.getBoundingClientRect()
      setOpenOriginRect({ left: r.left, top: r.top, width: r.width, height: r.height })
    }
    setOpenBookId(id)
  }, [])

  const handleFinishedClosing = useCallback(() => {
    setOpenBookId(null)
    const restoreId = lastOpenedByRef.current
    if (restoreId) {
      requestAnimationFrame(() => {
        bookButtonRefs.current[restoreId]?.focus({ preventScroll: true })
      })
    }
  }, [])

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (openBookId) return
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        stepBook(1)
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        stepBook(-1)
      }
    },
    [openBookId, stepBook],
  )

  const spineW = 58
  const coverW = 282
  const bookH = 364
  const spineProjW = Math.round(spineW * Math.cos((56 * Math.PI) / 180))
  const coverProjW = Math.round(coverW * Math.cos((16 * Math.PI) / 180))
  const openW = spineProjW + coverProjW
  const animMs = reduced ? '0ms' : '640ms'
  const ease = 'cubic-bezier(0.22, 1, 0.36, 1)'

  return (
    <section
      id="how-i-work"
      data-surface="pupil"
      aria-label="How I work"
      onKeyDown={handleKeyDown}
      className="page-pad relative z-10 w-full min-h-[100svh] bg-[#060606] text-white pt-14 pb-20 sm:pt-16 sm:pb-24 flex flex-col justify-between overflow-x-clip"
    >
      <div className="max-w-[1320px] w-full mx-auto flex flex-col justify-between gap-7 flex-1">
        {/* Minimal Gallery Hairline Heading */}
        <div className="flex flex-col items-center gap-2.5 pt-2">
          <div className="flex items-center justify-center gap-5 sm:gap-7 w-full max-w-[640px]">
            <span aria-hidden="true" className="h-px flex-1 bg-white/38" />
            <h2 className="font-serif text-[clamp(1.75rem,3vw,2.35rem)] uppercase tracking-[0.04em] text-white leading-none whitespace-nowrap">
              How I Work
            </h2>
            <span aria-hidden="true" className="h-px flex-1 bg-white/38" />
          </div>
          <p className="text-[14px] text-white/55 text-center">
            <span className="hidden lg:inline">
              Hover any spine to see its cover. Click a book to open it and read inside.
            </span>
            <span className="lg:hidden">
              Tap any book on the shelf to open it and read inside.
            </span>
          </p>
        </div>

        {/* Desktop 3D Rotating Book-Spine Shelf */}
        {isDesktop ? (
          <div
            className="flex items-center justify-center gap-6 xl:gap-7 my-auto py-2"
            style={{ perspective: '1600px' }}
          >
            {BOOKS.map((book) => {
              const isPreview = book.id === activeId
              const isPulled = book.id === openBookId
              return (
                <button
                  key={book.id}
                  ref={(el) => {
                    bookButtonRefs.current[book.id] = el
                  }}
                  type="button"
                  aria-haspopup="dialog"
                  aria-expanded={isPulled}
                  aria-label={`Open ${book.code === '★' ? 'Summary' : `Stage ${book.code}`}: ${book.title}`}
                  onMouseEnter={() => {
                    if (!openBookId) setActiveId(book.id)
                  }}
                  onFocus={() => {
                    if (!openBookId) setActiveId(book.id)
                  }}
                  onClick={() => handleOpenBook(book.id)}
                  style={{
                    width: `${isPreview ? openW : spineW}px`,
                    height: `${bookH}px`,
                    opacity: isPulled ? 0.14 : 1,
                    transition: `width ${animMs} ${ease}, opacity 240ms ease`,
                    transformStyle: 'preserve-3d',
                  }}
                  className="group relative shrink-0 cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-iris focus-visible:outline-offset-8"
                >
                  {/* Shared vertical spine-to-cover hinge line */}
                  <div
                    style={{
                      transform: `translate3d(${isPreview ? spineProjW : spineW}px, 0, 0)`,
                      transition: `transform ${animMs} ${ease}`,
                      transformStyle: 'preserve-3d',
                    }}
                    className="absolute inset-y-0 left-0 w-0"
                  >
                    {/* LEFT SPINE FACE */}
                    <div
                      style={{
                        width: `${spineW}px`,
                        right: 0,
                        backgroundColor: book.spineBg,
                        color: book.spineText,
                        borderLeft: `1px solid ${book.spineBorder}`,
                        transformOrigin: 'right center',
                        transform: isPreview ? 'rotateY(-56deg)' : 'rotateY(0deg)',
                        transition: `transform ${animMs} ${ease}, filter ${animMs} ${ease}`,
                        filter: isPreview ? 'brightness(0.76)' : 'brightness(1)',
                        backfaceVisibility: 'hidden',
                      }}
                      className="absolute inset-y-0 flex flex-col items-center justify-between py-6 overflow-hidden shadow-[0_24px_48px_-14px_rgba(0,0,0,0.85)]"
                    >
                      <span className="writing-vertical-rl text-[14px] font-medium tracking-[0.02em] whitespace-nowrap">
                        {book.spineTitle}
                      </span>
                      <span className="font-mono text-[10px] opacity-55 tabular-nums">
                        {book.code}
                      </span>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 right-0 w-2 bg-gradient-to-l from-black/28 to-transparent"
                      />
                    </div>

                    {/* RIGHT FRONT COVER FACE */}
                    <div
                      style={{
                        width: `${coverW}px`,
                        left: 0,
                        transformOrigin: 'left center',
                        transform: isPreview ? 'rotateY(16deg)' : 'rotateY(88deg)',
                        opacity: isPreview ? 1 : 0,
                        transition: `transform ${animMs} ${ease}, opacity ${reduced ? '0ms' : '320ms'} ease`,
                        backfaceVisibility: 'hidden',
                      }}
                      className="absolute inset-y-0 overflow-hidden shadow-[18px_24px_56px_-12px_rgba(0,0,0,0.92)]"
                    >
                      <BookCover id={book.id} />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/22 via-white/10 to-transparent"
                      />
                      {/* Subtle tactile open hint pill on the turned-out cover */}
                      <span className="pointer-events-none absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#0E0C0A]/78 px-3 py-1 text-[10px] font-mono uppercase tracking-[0.12em] text-white backdrop-blur-xs opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200">
                        <BookOpen className="w-3 h-3" aria-hidden="true" />
                        Open book
                      </span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        ) : (
          /* Mobile / Tablet tappable book shelf (< 1024px) */
          <div className="flex flex-col gap-2.5 w-full max-w-[460px] mx-auto">
            {BOOKS.map((book) => {
              const isOpen = book.id === activeId
              return (
                <div key={book.id} className="overflow-hidden rounded-[6px] border border-white/10">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      setActiveId(book.id)
                      setMobileSpread(0)
                    }}
                    style={{
                      backgroundColor: book.spineBg,
                      color: book.spineText,
                    }}
                    className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-[11px] opacity-70 tabular-nums shrink-0">
                        {book.code}
                      </span>
                      <span className="font-medium text-[16px] truncate">
                        {book.spineTitle}
                      </span>
                    </span>
                    <span className="font-mono text-[11px] opacity-75 shrink-0">
                      {isOpen ? 'OPEN' : 'READ'}
                    </span>
                  </button>

                  {isOpen ? (
                    <div className="bg-[#0E0C0A] p-3">
                      <div className="rounded-[4px] overflow-hidden shadow-[0_14px_30px_rgba(0,0,0,0.45)]">
                        {mobileSpread === 0 ? (
                          <div className="min-h-[340px]">
                            <SpreadOneRight
                              book={book}
                              onTurnForward={() => setMobileSpread(1)}
                            />
                          </div>
                        ) : (
                          <div className="min-h-[340px]">
                            <SpreadTwoRight
                              book={book}
                              onNextBook={() => {
                                stepBook(1)
                                setMobileSpread(0)
                              }}
                              onClose={() => setMobileSpread(0)}
                            />
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between pt-2.5 px-1 text-[11px] font-mono text-white/65">
                        <button
                          type="button"
                          onClick={() => setMobileSpread(0)}
                          className={`cursor-pointer ${mobileSpread === 0 ? 'text-white underline underline-offset-4' : ''}`}
                        >
                          01 · Practice
                        </button>
                        <button
                          type="button"
                          onClick={() => setMobileSpread(1)}
                          className={`cursor-pointer ${mobileSpread === 1 ? 'text-white underline underline-offset-4' : ''}`}
                        >
                          02 · Links
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>
        )}

        {/* Calm Editorial Detail Strip beneath the Shelf */}
        <div
          aria-live="polite"
          className="border-t border-white/15 pt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          <div className="lg:col-span-5 flex flex-col gap-1.5">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                style={{ backgroundColor: activeBook.spineBg }}
                className="inline-block w-3 h-3 rounded-[2px] border border-white/25"
              />
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ash tabular-nums">
                {activeBook.code === '★' ? 'Overview' : `Stage ${activeBook.code} / 05`}
              </span>
            </div>
            <h3 className="font-display text-[clamp(1.9rem,3.1vw,2.75rem)] leading-[0.95] text-white">
              {activeBook.title}
            </h3>
            <p className="text-[15.5px] leading-[1.45] text-white/85 max-w-[50ch]">
              {activeBook.lead}
            </p>
            <div className="text-[12.5px] text-ash pt-0.5 flex flex-col gap-0.5">
              <p>
                <strong className="text-white/90 font-medium">Tools:</strong> {activeBook.tools}
              </p>
              <p>
                <strong className="text-white/90 font-medium">Used in:</strong> {activeBook.where}
              </p>
            </div>
          </div>

          <ul className="lg:col-span-5 flex flex-col gap-2 text-[14.5px] leading-[1.5] text-white/78">
            {activeBook.bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-2 h-1 w-1 rounded-full bg-iris shrink-0" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>

          <div className="lg:col-span-2 flex flex-col lg:items-end gap-2.5">
            {isDesktop ? (
              <button
                type="button"
                onClick={() => handleOpenBook(activeBook.id)}
                className="inline-flex items-center gap-2 rounded-full bg-white text-[#0B0B0C] px-4 py-2 text-[12px] font-semibold hover:bg-iris transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                Open book
              </button>
            ) : null}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepBook(-1)}
                aria-label="Previous book"
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-[#060606] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => stepBook(1)}
                aria-label="Next book"
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-[#060606] transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Real-Life 3D Opening Hardcover Book Dialog */}
      {openBook ? (
        <OpenBookDialog
          book={openBook}
          originRect={openOriginRect}
          reduced={reduced}
          onSelectBook={handleSelectOpenBook}
          onStepBook={handleStepOpenBook}
          onFinishedClosing={handleFinishedClosing}
        />
      ) : null}
    </section>
  )
}
