import { useEffect, useMemo, useRef, useState } from 'react'
import type { TourismRow } from '../sections/RawFeed'

interface CityPricesProps {
  rows: TourismRow[]
}

interface CitySummary {
  city: string
  rows: TourismRow[]
  avgPrice: number
  avgRating: number
}

interface PlottedDot {
  row: TourismRow
  cx: number
  cy: number
}

const LOG_MIN = Math.log10(25)
const LOG_MAX = Math.log10(3500)
const PRICE_TICKS_WIDE = [30, 100, 300, 1000, 3000]
const PRICE_TICKS_NARROW = [30, 300, 3000]

function deterministicOffset(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return (x - Math.floor(x)) * 2 - 1
}

export function CityPrices({ rows }: CityPricesProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [hovered, setHovered] = useState<TourismRow | null>(null)
  const [canvasSize, setCanvasSize] = useState({ width: 640, height: 248 })

  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dotsRef = useRef<PlottedDot[]>([])

  const categories = useMemo(() => {
    const unique = Array.from(new Set(rows.map((r) => r.category))).sort()
    return ['All', ...unique]
  }, [rows])

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return rows
    return rows.filter((r) => r.category === selectedCategory)
  }, [rows, selectedCategory])

  const summaries: CitySummary[] = useMemo(() => {
    const map = new Map<string, TourismRow[]>()
    for (const row of filtered) {
      const bucket = map.get(row.city)
      if (bucket) bucket.push(row)
      else map.set(row.city, [row])
    }
    const list: CitySummary[] = []
    for (const [city, cityRows] of map.entries()) {
      const totalPrice = cityRows.reduce((acc, r) => acc + r.price, 0)
      const totalRating = cityRows.reduce((acc, r) => acc + r.rating, 0)
      list.push({
        city,
        rows: cityRows,
        avgPrice: totalPrice / cityRows.length,
        avgRating: totalRating / cityRows.length,
      })
    }
    list.sort((a, b) => b.avgPrice - a.avgPrice)
    return list
  }, [filtered])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const measure = () => {
      const w = Math.max(240, Math.floor(el.clientWidth))
      const rowH = 26
      const h = Math.max(104, summaries.length * rowH + 34)
      setCanvasSize({ width: w, height: h })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [summaries.length])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const { width, height } = canvasSize
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    ctx.fillStyle = '#0E0807'
    ctx.fillRect(0, 0, width, height)

    const padLeft = width < 440 ? 60 : 72
    const padRight = width < 440 ? 84 : 104
    const padTop = 10
    const padBottom = 24
    const plotW = Math.max(70, width - padLeft - padRight)
    const rowH =
      summaries.length > 0 ? (height - padTop - padBottom) / summaries.length : 26

    const priceToX = (price: number) => {
      const safe = Math.max(25, Math.min(3500, price))
      const t = (Math.log10(safe) - LOG_MIN) / (LOG_MAX - LOG_MIN)
      return padLeft + t * plotW
    }

    const ticks = width < 420 ? PRICE_TICKS_NARROW : PRICE_TICKS_WIDE

    // Vertical log-scale gridlines and labels
    ctx.font = '12px "Instrument Sans Variable", system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    for (const tick of ticks) {
      const x = priceToX(tick)
      ctx.strokeStyle = 'rgba(243, 241, 255, 0.12)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, padTop)
      ctx.lineTo(x, height - padBottom)
      ctx.stroke()

      ctx.fillStyle = '#A79E9A'
      ctx.fillText(`₹${tick}`, x, height - padBottom + 6)
    }

    const plotted: PlottedDot[] = []

    summaries.forEach((summary, rowIdx) => {
      const cyBase = padTop + rowIdx * rowH + rowH / 2

      // Baseline separator
      ctx.strokeStyle = 'rgba(243, 241, 255, 0.08)'
      ctx.beginPath()
      ctx.moveTo(padLeft, cyBase)
      ctx.lineTo(padLeft + plotW, cyBase)
      ctx.stroke()

      // City label on left
      ctx.fillStyle = '#F3F1FF'
      ctx.font = '500 13px "Instrument Sans Variable", system-ui, sans-serif'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.fillText(summary.city, 0, cyBase)

      // Dots (1..3 stars ash first, 4..5 stars amber on top)
      const jitterSpan = Math.min(rowH * 0.34, 8)
      for (const pass of [false, true]) {
        summary.rows.forEach((row, i) => {
          const isHigh = row.rating >= 4
          if (isHigh !== pass) return
          const cx = priceToX(row.price)
          const cy =
            cyBase +
            deterministicOffset(rowIdx * 1000 + i * 7 + row.price) * jitterSpan
          ctx.fillStyle = isHigh ? '#FFB02E' : 'rgba(167, 158, 154, 0.55)'
          ctx.beginPath()
          ctx.arc(cx, cy, width < 440 ? 2.3 : 2.8, 0, Math.PI * 2)
          ctx.fill()
          plotted.push({ row, cx, cy })
        })
      }

      // Summary avg price and rating on right
      ctx.fillStyle = '#F3F1FF'
      ctx.font = '500 12px "Instrument Sans Variable", system-ui, sans-serif'
      ctx.textAlign = 'right'
      ctx.fillText(
        `₹${Math.round(summary.avgPrice)}  ${summary.avgRating.toFixed(2)}★`,
        width,
        cyBase,
      )
    })

    dotsRef.current = plotted
  }, [summaries, canvasSize])

  const findNearest = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = clientX - rect.left
    const y = clientY - rect.top
    let best: PlottedDot | null = null
    let bestDist = 14
    for (const dot of dotsRef.current) {
      const d = Math.hypot(dot.cx - x, dot.cy - y)
      if (d < bestDist) {
        bestDist = d
        best = dot
      }
    }
    setHovered(best ? best.row : null)
  }

  const headline =
    selectedCategory === 'All' || summaries.length === 0
      ? "Kerala costs the most by far, and it's near the bottom on ratings."
      : `In ${selectedCategory}, ${summaries[0].city} averages the highest price (₹${Math.round(summaries[0].avgPrice)}) in this sample.`

  return (
    <div className="flex flex-col gap-3 h-full">
      <p className="text-[15px] text-white font-medium">{headline}</p>

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 text-[14px] text-ash">
          <label htmlFor="tourism-category">Category</label>
          <select
            id="tourism-category"
            name="category"
            value={selectedCategory}
            onChange={(event) => {
              setSelectedCategory(event.target.value)
              setHovered(null)
            }}
            className="min-h-[44px] rounded-[10px] border border-white/25 bg-pupil pl-3 pr-8 text-[15px] text-white focus:border-iris cursor-pointer"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat} className="bg-pupil text-white">
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-4 text-[13px] text-ash">
          <span>
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-iris mr-1.5 align-middle" />
            4 and 5 stars
          </span>
          <span>
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-ash/60 mr-1.5 align-middle" />
            1 to 3 stars
          </span>
        </div>
      </div>

      <div ref={wrapRef} className="w-full relative overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerMove={(event) => findNearest(event.clientX, event.clientY)}
          onPointerDown={(event) => findNearest(event.clientX, event.clientY)}
          onPointerLeave={() => setHovered(null)}
          className="block w-full touch-pan-y cursor-crosshair"
          role="img"
          aria-label="Log-scale price strip plot across 8 Indian cities from tourism.json showing Kerala highest in average cost"
        />

        {/* Accessible data table mirror inside overflow-hidden wrapper */}
        <table className="sr-only">
          <caption>Average price and rating per city</caption>
          <thead>
            <tr>
              <th>City</th>
              <th>Average price (INR)</th>
              <th>Average rating</th>
              <th>Visits</th>
            </tr>
          </thead>
          <tbody>
            {summaries.map((s) => (
              <tr key={s.city}>
                <td>{s.city}</td>
                <td>₹{Math.round(s.avgPrice)}</td>
                <td>{s.avgRating.toFixed(2)}</td>
                <td>{s.rows.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        aria-live="polite"
        className="rounded-[14px] border border-white/15 px-3.5 py-2 min-h-[54px] flex flex-col justify-center text-[13px]"
      >
        {hovered ? (
          <>
            <p className="text-white font-medium">
              <span className="text-iris">{hovered.place}</span>{' '}
              <span className="text-ash">
                ({hovered.city}, {hovered.category}) ₹{hovered.price},{' '}
                {hovered.rating} {hovered.rating === 1 ? 'star' : 'stars'}
              </span>
            </p>
            <p className="text-ash text-[13px] line-clamp-2">{hovered.review}</p>
          </>
        ) : (
          <p className="text-ash">
            Showing {filtered.length} visits. Hover or tap a dot for the place, price and review.
          </p>
        )}
      </div>

      <p className="mt-auto text-[13px] text-ash">
        Sample data I generated for the project, not real visitor records.
      </p>
    </div>
  )
}
