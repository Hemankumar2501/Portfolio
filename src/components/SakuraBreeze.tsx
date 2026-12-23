import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'

interface Petal {
  x: number
  y: number
  size: number // tiny delicate radius (2.4..6.2 px)
  vx: number
  vy: number
  rot: number
  vRot: number
  flipPhase: number
  flipSpeed: number
  swayPhase: number
  swayAmp: number
  swayFreq: number
  alpha: number
  color: string
}

const PETAL_COLORS = ['#FFEAF1', '#FFD3E2', '#FFBED5', '#F8ABC6', '#FFF3F7'] as const

function drawSakuraPetal(ctx: CanvasRenderingContext2D, size: number, color: string) {
  // Delicate notched cherry-blossom petal silhouette
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, size * 0.95)
  ctx.bezierCurveTo(-size * 0.95, size * 0.45, -size * 0.92, -size * 0.65, -size * 0.24, -size * 0.95)
  ctx.lineTo(0, -size * 0.62)
  ctx.lineTo(size * 0.24, -size * 0.95)
  ctx.bezierCurveTo(size * 0.92, -size * 0.65, size * 0.95, size * 0.45, 0, size * 0.95)
  ctx.closePath()
  ctx.fill()
}

export function SakuraBreeze() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 1440
    let height = 900
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let petals: Petal[] = []
    let inView = true

    const createPetal = (w: number, h: number, idx: number, scatter = true): Petal => {
      const s1 = ((idx * 0.61803398875) % 1 + 1) % 1
      const s2 = ((idx * 0.38196601125 + 0.29) % 1 + 1) % 1
      const s3 = ((idx * 0.75487766625 + 0.13) % 1 + 1) % 1
      const size = 2.6 + s1 * 3.8 // very small delicate petals (2.6..6.4px)

      // Gentle breeze favors the cherry tree side (right) & lower scenic band of the page
      const startX = scatter ? s2 * w : w * (0.45 + s2 * 0.65)
      const startY = scatter ? h * (0.12 + s3 * 0.88) : -12 - s3 * 80

      return {
        x: startX,
        y: startY,
        size,
        vx: -(18 + s1 * 28), // soft breeze drifting right -> left
        vy: 14 + s3 * 22, // airy gentle downward float
        rot: s2 * Math.PI * 2,
        vRot: (s1 - 0.5) * 1.4,
        flipPhase: idx * 1.1,
        flipSpeed: 1.4 + s2 * 1.8,
        swayPhase: idx * 2.03,
        swayAmp: 12 + s3 * 16,
        swayFreq: 0.7 + s1 * 0.8,
        alpha: 0.48 + s2 * 0.44,
        color: PETAL_COLORS[idx % PETAL_COLORS.length],
      }
    }

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      width = Math.max(1, Math.round(rect.width))
      height = Math.max(1, Math.round(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      const count = width < 640 ? 22 : width < 1024 ? 32 : 44
      petals = Array.from({ length: count }, (_, i) => createPetal(width, height, i, true))
    }

    const render = (timeSec: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      for (const p of petals) {
        const flip = Math.max(0.28, Math.abs(Math.cos(timeSec * p.flipSpeed + p.flipPhase)))
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.scale(flip, 1)
        ctx.globalAlpha = p.alpha
        drawSakuraPetal(ctx, p.size, p.color)
        ctx.restore()
      }
    }

    resize()
    render(0)

    if (reduced) {
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
        resize()
        render(0)
      }) : null
      ro?.observe(wrap)
      return () => ro?.disconnect()
    }

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
    ro?.observe(wrap)

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true
            },
            { threshold: 0.02 },
          )
        : null
    io?.observe(wrap)

    let rafId = 0
    let lastNow = performance.now()
    let elapsed = 0

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - lastNow) / 1000)
      lastNow = now
      if (inView) {
        elapsed += dt
        // Gentle waxing and waning coastal breeze gust
        const gust = 0.78 + Math.sin(elapsed * 0.45) * 0.34
        for (let i = 0; i < petals.length; i += 1) {
          const p = petals[i]
          const swayX = Math.sin(elapsed * p.swayFreq + p.swayPhase) * p.swayAmp * dt
          p.x += p.vx * gust * dt + swayX
          p.y += p.vy * (0.85 + Math.cos(elapsed * 0.6 + p.swayPhase) * 0.2) * dt
          p.rot += p.vRot * dt

          // Seamless respawn drifting off upper-right cherry tree / right edge
          if (p.x < -16 || p.y > height + 16) {
            if (i % 3 === 0) {
              // Enter along right edge (mid/lower breeze stream)
              p.x = width + 10 + (i % 7) * 8
              p.y = height * (0.18 + ((i * 0.37) % 0.72))
            } else {
              // Enter gently from upper canopy
              p.x = width * (0.35 + ((i * 0.29) % 0.75))
              p.y = -10 - (i % 5) * 14
            }
          }
        }
        render(elapsed)
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      ro?.disconnect()
      io?.disconnect()
    }
  }, [reduced])

  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  )
}
