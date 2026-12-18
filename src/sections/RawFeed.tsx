import { motion, useMotionValue } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { RAW_FEED_CAPTION, assetUrl } from '../content'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'

export interface TourismRow {
  city: string
  category: string
  place: string
  review: string
  rating: number
  price: number
}

const FALLBACK_ROWS: TourismRow[] = [
  {
    city: 'Jaipur',
    category: 'Fort',
    place: 'Amber Fort',
    review: 'Stunning architecture and panoramic views of the hills.',
    rating: 5,
    price: 250,
  },
  {
    city: 'Goa',
    category: 'Beach',
    place: 'Palolem Beach',
    review: 'Visited Palolem Beach on a weekday. Average experience, not too crowded.',
    rating: 3,
    price: 83,
  },
  {
    city: 'Chennai',
    category: 'Market',
    place: 'T. Nagar',
    review: 'Wonderful experience! T. Nagar has great facilities and friendly locals.',
    rating: 5,
    price: 246,
  },
]

function ratingSummary(row: TourismRow): string {
  const sentiment =
    row.rating >= 4 ? 'Positive' : row.rating === 3 ? 'Neutral' : 'Negative'
  const starWord = row.rating === 1 ? 'star' : 'stars'
  return `${sentiment}, ${row.rating} ${starWord}, ${row.city}`
}

function renderReviewWithPlace(row: TourismRow, highlighted: boolean) {
  if (!highlighted) return row.review
  const index = row.review.toLowerCase().indexOf(row.place.toLowerCase())
  if (index === -1) {
    return (
      <>
        <span className="text-iris">{row.place}</span> {row.review}
      </>
    )
  }
  const before = row.review.slice(0, index)
  const match = row.review.slice(index, index + row.place.length)
  const after = row.review.slice(index + row.place.length)
  return (
    <>
      {before}
      <span className="text-iris">{match}</span>
      {after}
    </>
  )
}

interface RawFeedProps {
  tourismRows: TourismRow[]
}

export function RawFeed({ tourismRows }: RawFeedProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const reduced = usePrefersReducedMotion()
  const [lensWidth, setLensWidth] = useState(480)

  const row1X = useMotionValue(0)
  const row2X = useMotionValue(0)

  // Pick 12 distinct reviews for each row (24 total)
  const { row1, row2 } = useMemo(() => {
    const source = tourismRows.length >= 24 ? tourismRows : FALLBACK_ROWS
    const picked: TourismRow[] = []
    const seen = new Set<string>()
    for (const row of source) {
      if (seen.has(row.review)) continue
      seen.add(row.review)
      picked.push(row)
      if (picked.length === 24) break
    }
    while (picked.length < 24) {
      picked.push(source[picked.length % source.length])
    }
    return {
      row1: picked.slice(0, 12),
      row2: picked.slice(12, 24),
    }
  }, [tourismRows])

  useEffect(() => {
    const updateLens = () => {
      const vw = window.innerWidth
      setLensWidth(Math.max(260, Math.round(vw * 0.34)))
    }
    updateLens()
    window.addEventListener('resize', updateLens, { passive: true })
    return () => window.removeEventListener('resize', updateLens)
  }, [])

  useEffect(() => {
    if (reduced) {
      row1X.set(0)
      row2X.set(0)
      return
    }

    let rafId = 0
    const update = () => {
      const el = sectionRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const sectionStart = rect.top + window.scrollY - window.innerHeight
      const scrolled = Math.max(0, window.scrollY - sectionStart)
      const shift = scrolled * 0.3
      row1X.set(shift - 400)
      row2X.set(-shift + 400)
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
  }, [reduced, row1X, row2X])

  const renderTracks = (insideLens: boolean) => (
    <div
      className="flex flex-col justify-center gap-8 sm:gap-10 py-10 sm:py-12 w-full"
      aria-hidden={insideLens ? true : undefined}
    >
      {/* Top row: moves RIGHT */}
      <div className="w-full flex justify-center overflow-hidden">
        <motion.div
          style={{ x: row1X, willChange: 'transform' }}
          className="flex items-start gap-12 sm:gap-16 w-max shrink-0"
        >
          {[...row1, ...row1].map((row, idx) => (
            <div key={`r1-${idx}`} className="shrink-0 flex flex-col gap-2">
              <p
                className={`font-display leading-[0.95] whitespace-nowrap ${
                  insideLens ? 'text-white' : 'text-ash/45'
                }`}
                style={{ fontSize: 'clamp(2rem, 5vw, 4.5rem)' }}
              >
                {renderReviewWithPlace(row, insideLens)}
              </p>
              <span
                className={`font-sans text-[16px] leading-snug whitespace-nowrap ${
                  insideLens ? 'text-white' : 'opacity-0 select-none'
                }`}
              >
                {ratingSummary(row)}
              </span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom row: moves LEFT */}
      <div className="w-full flex justify-center overflow-hidden">
        <motion.div
          style={{ x: row2X, willChange: 'transform' }}
          className="flex items-start gap-12 sm:gap-16 w-max shrink-0"
        >
          {[...row2, ...row2].map((row, idx) => (
            <div key={`r2-${idx}`} className="shrink-0 flex flex-col gap-2">
              <p
                className={`font-display leading-[0.95] whitespace-nowrap ${
                  insideLens ? 'text-white' : 'text-ash/45'
                }`}
                style={{ fontSize: 'clamp(2rem, 5vw, 4.5rem)' }}
              >
                {renderReviewWithPlace(row, insideLens)}
              </p>
              <span
                className={`font-sans text-[16px] leading-snug whitespace-nowrap ${
                  insideLens ? 'text-white' : 'opacity-0 select-none'
                }`}
              >
                {ratingSummary(row)}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  )

  return (
    <section
      id="raw-feed"
      ref={sectionRef}
      aria-label="Raw review feed"
      className="relative z-20 w-full bg-pupil rounded-t-[40px] -mt-10 py-20 sm:py-28 overflow-x-clip"
      style={{ contain: 'layout paint' }}
    >
      {/* Dual identical tracks clipped to central glasses lens */}
      <div className="relative w-full">
        {/* Track 1: outside lens (dimmed ash 45%) */}
        <div className="w-full overflow-hidden">{renderTracks(false)}</div>

        {/* Track 2: exact same position, clipped strictly inside the lens */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden bg-pupil"
          style={{
            clipPath: `inset(0px calc(50% - ${lensWidth / 2}px) 0px calc(50% - ${lensWidth / 2}px) round 28px)`,
          }}
        >
          {renderTracks(true)}
        </div>

        {/* Amber glasses-lens outline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 rounded-[28px] border-[3px] border-iris"
          style={{ width: `${lensWidth}px` }}
        />
      </div>

      <div className="page-pad mt-10 sm:mt-14 max-w-[1440px] mx-auto">
        <p className="text-[22px] leading-[1.4] text-ash max-w-[42ch]">
          {RAW_FEED_CAPTION}
        </p>
      </div>

      <span className="sr-only" data-source={assetUrl('data/tourism.json')}>
        Sample travel reviews from tourism.json showing sentiment, star rating, and city inside the lens.
      </span>
    </section>
  )
}
