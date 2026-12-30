import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'

const TAU = Math.PI * 2
const DEG = Math.PI / 180

type Pt = { x: number; y: number }
type Box = { x: number; y: number; w: number; h: number }
type Loop = { cx: number; cy: number; rx: number; ry: number }
type Chain = {
  xs: Float32Array
  ys: Float32Array
  cum: Float32Array
  bounds: number[]
  loops: Loop[]
}
type End = { fromU: number; toU: number; t0: number; dur: number; v0: number }

const LOOP_CFG = {
  startAngle: 240,
  sweep: 310,
  spiral: 4,
  topFlatten: 8,
  bottomBulge: 6,
  tilt: -2,
  seed: 7,
  detail: 120,
  wobble: 0.5,
  moveMs: 780,
  skipExtra: 28,
  drawMs: 560,
  stretch: 0.34,
  demoFirstMs: 1200,
  demoEveryMs: 2400,
  demoHideMs: 850,
  leanPx: 4,
} as const

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
const fix = (v: number) => v.toFixed(2)

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function norm(x: number, y: number): Pt {
  const l = Math.hypot(x, y) || 1
  return { x: x / l, y: y / l }
}

function quad(a: Pt, c: Pt, b: Pt, steps: number): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const u = 1 - t
    out.push({
      x: u * u * a.x + 2 * u * t * c.x + t * t * b.x,
      y: u * u * a.y + 2 * u * t * c.y + t * t * b.y,
    })
  }
  return out
}

function cubic(a: Pt, b: Pt, c: Pt, d: Pt, steps: number): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const u = 1 - t
    const w0 = u * u * u
    const w1 = 3 * u * u * t
    const w2 = 3 * u * t * t
    const w3 = t * t * t
    out.push({
      x: w0 * a.x + w1 * b.x + w2 * c.x + w3 * d.x,
      y: w0 * a.y + w1 * b.y + w2 * c.y + w3 * d.y,
    })
  }
  return out
}

function buildChain(boxes: Box[], padX: number, padY: number): Chain {
  const loops: Loop[] = []
  const loopPts: Pt[][] = []
  const starts: Pt[] = []
  const startDirs: Pt[] = []
  const ends: Pt[] = []
  const endDirs: Pt[] = []
  const wob = LOOP_CFG.wobble
  const leadLen = Math.max(6, padX * 1.15)
  const curlLen = Math.max(4, padX * 0.72)
  const sag = Math.max(1.5, padY * 0.25)

  boxes.forEach((b, i) => {
    const rnd = rng(LOOP_CFG.seed * 977 + i * 131 + 1)
    const p1 = rnd() * TAU
    const p2 = rnd() * TAU
    const tj = rnd() - 0.5
    const cx = b.x + b.w / 2
    const cy = b.y + b.h / 2
    const rx = b.w / 2 + padX
    const ry = b.h / 2 + padY
    const th0 = LOOP_CFG.startAngle * DEG
    const th1 = th0 + LOOP_CFG.sweep * DEG
    const tiltR = (LOOP_CFG.tilt + tj * 3.5 * wob) * DEG
    const ct = Math.cos(tiltR)
    const st = Math.sin(tiltR)

    const at = (th: number, t: number): Pt => {
      const r =
        1 +
        wob *
          (0.03 * Math.sin(2 * th + p1) + 0.018 * Math.sin(3 * th + p2)) +
        (LOOP_CFG.spiral / 100) * (t - 0.5)
      const s = Math.sin(th)
      const c = Math.cos(th)
      const dx = rx * r * c
      let dy = ry * r * s
      if (s < 0) dy *= 1 - (LOOP_CFG.topFlatten / 100) * -s
      if (s > 0 && c > 0)
        dy += ry * (LOOP_CFG.bottomBulge / 100) * 2.4 * s * c * c
      return { x: cx + dx * ct - dy * st, y: cy + dx * st + dy * ct }
    }

    const J = at(th0, 0)
    const J2 = at(th0 + 0.01, 0)
    const T0 = norm(J2.x - J.x, J2.y - J.y)
    const L0 = { x: J.x - 0.65 * leadLen, y: J.y + 0.65 * leadLen }
    const C0 = { x: J.x - T0.x * leadLen * 0.45, y: J.y - T0.y * leadLen * 0.45 }
    const lead = quad(L0, C0, J, 10)

    const body: Pt[] = []
    for (let k = 1; k <= LOOP_CFG.detail; k++) {
      const t = k / LOOP_CFG.detail
      body.push(at(th0 + (th1 - th0) * t, t))
    }

    const E = at(th1, 1)
    const E0 = at(th1 - 0.01, 1)
    const T1 = norm(E.x - E0.x, E.y - E0.y)
    const C2 = { x: E.x + T1.x * curlLen * 0.45, y: E.y + T1.y * curlLen * 0.45 }
    const TE = { x: E.x + curlLen * 0.9, y: E.y - curlLen * 0.4 }
    const curl = quad(E, C2, TE, 8).slice(1)

    loops.push({ cx, cy, rx, ry })
    loopPts.push([...lead, ...body, ...curl])
    starts.push(L0)
    startDirs.push(norm(C0.x - L0.x, C0.y - L0.y))
    ends.push(TE)
    endDirs.push(norm(TE.x - C2.x, TE.y - C2.y))
  })

  const segs: Pt[][] = []
  for (let i = 0; i < boxes.length; i++) {
    segs.push(loopPts[i])
    if (i < boxes.length - 1) {
      const A = ends[i]
      const B = starts[i + 1]
      const D = Math.hypot(B.x - A.x, B.y - A.y)
      const c1 = {
        x: A.x + endDirs[i].x * D * 0.35,
        y: A.y + endDirs[i].y * D * 0.35 + sag,
      }
      const c2 = {
        x: B.x - startDirs[i + 1].x * D * 0.1,
        y: B.y - startDirs[i + 1].y * D * 0.1 + sag,
      }
      segs.push(cubic(A, c1, c2, B, 28))
    }
  }

  const all: Pt[] = []
  const startIdx: number[] = []
  for (const s of segs) {
    if (all.length === 0) {
      startIdx.push(0)
      all.push(...s)
    } else {
      startIdx.push(all.length - 1)
      for (let k = 1; k < s.length; k++) all.push(s[k])
    }
  }
  startIdx.push(all.length - 1)

  const xs = new Float32Array(all.length)
  const ys = new Float32Array(all.length)
  const cum = new Float32Array(all.length)
  for (let i = 0; i < all.length; i++) {
    xs[i] = all[i].x
    ys[i] = all[i].y
    cum[i] =
      i === 0 ? 0 : cum[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1])
  }
  return { xs, ys, cum, bounds: startIdx.map((k) => cum[k]), loops }
}

function search(cum: Float32Array, s: number) {
  let lo = 0
  let hi = cum.length - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (cum[mid] <= s) lo = mid
    else hi = mid - 1
  }
  return lo
}

function pointAt(ch: Chain, s: number): Pt {
  const n = ch.cum.length
  const i = search(ch.cum, s)
  if (i >= n - 1) return { x: ch.xs[n - 1], y: ch.ys[n - 1] }
  const span = ch.cum[i + 1] - ch.cum[i] || 1
  const t = clamp((s - ch.cum[i]) / span, 0, 1)
  return {
    x: ch.xs[i] + (ch.xs[i + 1] - ch.xs[i]) * t,
    y: ch.ys[i] + (ch.ys[i + 1] - ch.ys[i]) * t,
  }
}

function uToS(ch: Chain, u: number) {
  const last = ch.bounds.length - 1
  const uu = clamp(u, 0, last)
  const m = Math.min(Math.floor(uu), last - 1)
  return ch.bounds[m] + (uu - m) * (ch.bounds[m + 1] - ch.bounds[m])
}

function sToU(ch: Chain, s: number) {
  const b = ch.bounds
  if (s <= b[0]) return 0
  for (let m = 0; m < b.length - 1; m++) {
    if (s < b[m + 1]) return m + (s - b[m]) / (b[m + 1] - b[m] || 1)
  }
  return b.length - 1
}

function tracePath(ch: Chain, a: number, b: number) {
  const total = ch.cum[ch.cum.length - 1]
  const lo = clamp(a, 0, total)
  const hi = clamp(b, 0, total)
  const p0 = pointAt(ch, lo)
  const p1 = pointAt(ch, hi)
  let d = `M${fix(p0.x)} ${fix(p0.y)}`
  let j = search(ch.cum, lo) + 1
  while (j < ch.cum.length && ch.cum[j] < hi) {
    const inside = j + 1 < ch.cum.length && ch.cum[j + 1] < hi
    const nx = inside ? ch.xs[j + 1] : p1.x
    const ny = inside ? ch.ys[j + 1] : p1.y
    d += `Q${fix(ch.xs[j])} ${fix(ch.ys[j])} ${fix((ch.xs[j] + nx) / 2)} ${fix((ch.ys[j] + ny) / 2)}`
    j++
  }
  return `${d}L${fix(p1.x)} ${fix(p1.y)}`
}

function makeEnd(): End {
  return { fromU: 0, toU: 0, t0: 0, dur: 0, v0: 0 }
}

function endS(ch: Chain, e: End, t: number) {
  const to = uToS(ch, e.toU)
  if (e.dur <= 0 || t >= e.t0 + e.dur) return to
  const from = uToS(ch, e.fromU)
  if (t <= e.t0) return from
  const s = (t - e.t0) / e.dur
  const s2 = s * s
  const s3 = s2 * s
  return (
    from * (2 * s3 - 3 * s2 + 1) +
    to * (-2 * s3 + 3 * s2) +
    e.v0 * e.dur * (s3 - 2 * s2 + s)
  )
}

interface ScribbleLoopOverlayProps {
  /** Ref to the parent nav element whose direct `<a>` / `<button>` children get looped. */
  containerRef: React.RefObject<HTMLElement | null>
  /** Zero-based index of the active section button, or -1 if none. */
  activeIndex: number
  /** Cycle subtly across buttons when idle and not hovered. */
  demo?: boolean
  strokeColor?: string
  strokeWidth?: number
}

/**
 * Hand-drawn continuous scribble loop SVG overlay derived from Originkit's
 * ScribbleLoopNav, wrapping existing section nav buttons without replacing
 * their markup, links, or click handlers.
 */
export function ScribbleLoopOverlay({
  containerRef,
  activeIndex,
  demo = false,
  strokeColor = '#FFFFFF',
  strokeWidth = 2.2,
}: ScribbleLoopOverlayProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const reduced = usePrefersReducedMotion()
  const activeRef = useRef(activeIndex)
  const demoRef = useRef(demo)
  const reducedRef = useRef(reduced)
  activeRef.current = activeIndex
  demoRef.current = demo
  reducedRef.current = reduced

  useEffect(() => {
    const nav = containerRef.current
    const svg = svgRef.current
    const path = pathRef.current
    if (!nav || !svg || !path) return

    const ptr = { x: 0, y: 0, inside: false }
    let hovered = -1
    let focused = -1

    const getItems = () =>
      Array.from(nav.querySelectorAll<HTMLElement>(':scope > a, :scope > button'))

    const updatePointer = (e: PointerEvent) => {
      const r = nav.getBoundingClientRect()
      ptr.x = e.clientX - r.left
      ptr.y = e.clientY - r.top
      ptr.inside = true
    }

    const onLeave = () => {
      ptr.inside = false
      hovered = -1
    }

    const onFocusIn = (e: FocusEvent) => {
      const items = getItems()
      const idx = items.findIndex(
        (el) => el === e.target || el.contains(e.target as Node),
      )
      focused = idx
    }

    const onFocusOut = (e: FocusEvent) => {
      if (!nav.contains(e.relatedTarget as Node | null)) focused = -1
    }

    nav.addEventListener('pointermove', updatePointer)
    nav.addEventListener('pointerenter', updatePointer)
    nav.addEventListener('pointerleave', onLeave)
    nav.addEventListener('focusin', onFocusIn)
    nav.addEventListener('focusout', onFocusOut)

    let chain: Chain | null = null
    let sig = ''
    let clock = 0
    let last = -1
    let raf = 0
    let visible = true
    const head = makeEnd()
    const tail = makeEnd()
    let target = -1
    let hidden = true
    let wasIn = false
    let prevAct = -99
    let demoDir = 1
    let nextDemo = 0
    let leanX = 0
    let leanY = 0
    let drawnChain: Chain | null = null
    let drawnLo = -1
    let drawnHi = -1
    let drawnPose = ''

    const setEnd = (e: End, u: number) => {
      e.fromU = u
      e.toU = u
      e.dur = 0
      e.v0 = 0
      e.t0 = clock
    }

    const aim = (e: End, u: number, dur: number, delay: number) => {
      if (!chain) return
      const cur = endS(chain, e, clock)
      const v = (cur - endS(chain, e, clock - 8)) / 8
      e.fromU = sToU(chain, cur)
      e.toU = u
      e.dur = Math.max(0, dur)
      e.v0 = e.dur > 0 ? v : 0
      e.t0 = clock + (Math.abs(v) > 0.001 ? 0 : delay)
      if (e.dur <= 0) e.fromU = u
    }

    const go = (k: number, durMove: number, durDraw: number) => {
      if (!chain) return
      if (hidden) {
        setEnd(tail, 2 * k)
        setEnd(head, 2 * k)
        aim(head, 2 * k + 1, durDraw, 0)
        hidden = false
        target = k
        return
      }
      if (k === target) return
      const steps = Math.max(1, Math.abs(k - target))
      const D = durMove * (1 + (LOOP_CFG.skipExtra / 100) * (steps - 1))
      const lag = D * LOOP_CFG.stretch
      const curU = sToU(chain, endS(chain, tail, clock))
      if (2 * k > curU) {
        aim(head, 2 * k + 1, D, 0)
        aim(tail, 2 * k, D, lag)
      } else {
        aim(tail, 2 * k, D, 0)
        aim(head, 2 * k + 1, D, lag)
      }
      target = k
    }

    const hide = (durDraw: number) => {
      if (hidden) return
      hidden = true
      aim(tail, head.toU, durDraw, 0)
    }

    const frame = (t: number) => {
      if (!visible) {
        raf = 0
        return
      }
      raf = requestAnimationFrame(frame)
      const dt = last < 0 ? 0 : Math.min((t - last) / 1000, 1 / 20)
      last = t
      clock += dt * 1000
      const reduce = reducedRef.current
      const durMove = reduce ? 0 : LOOP_CFG.moveMs
      const durDraw = reduce ? 0 : LOOP_CFG.drawMs

      const items = getItems()
      const n = items.length
      if (n === 0) return
      const navRect = nav.getBoundingClientRect()
      if (navRect.width === 0 || navRect.height === 0) return

      const boxes: Box[] = items.map((el) => {
        const r = el.getBoundingClientRect()
        return {
          x: r.left - navRect.left,
          y: r.top - navRect.top,
          w: r.width,
          h: r.height,
        }
      })

      const compact = navRect.width < 460
      const padX = compact ? 5 : 8
      const padY = compact ? 4.5 : 6.5
      const nextSig = JSON.stringify([
        boxes.map((b) => [
          Math.round(b.x * 2),
          Math.round(b.y * 2),
          Math.round(b.w * 2),
          Math.round(b.h * 2),
        ]),
        padX,
        padY,
      ])
      if (nextSig !== sig) {
        chain = buildChain(boxes, padX, padY)
        sig = nextSig
      }
      const ch = chain as Chain

      const rawAct = activeRef.current
      const act = rawAct >= 0 && rawAct < n ? rawAct : -1

      // Initialize cleanly on first valid measurement
      if (prevAct === -99) {
        prevAct = act
        if (act >= 0) {
          target = act
          hidden = false
          setEnd(tail, 2 * act)
          setEnd(head, 2 * act + 1)
          demoDir = act >= n - 1 ? -1 : 1
          nextDemo = clock + LOOP_CFG.demoFirstMs
        } else if (demoRef.current && !reduce) {
          target = 0
          hidden = false
          setEnd(tail, 0)
          setEnd(head, 1)
          demoDir = 1
          nextDemo = clock + LOOP_CFG.demoFirstMs
        } else {
          hidden = true
          nextDemo = clock + LOOP_CFG.demoFirstMs
        }
      } else if (prevAct !== act) {
        prevAct = act
        if (!ptr.inside && focused < 0) {
          if (act >= 0) go(act, durMove, durDraw)
          else if (!demoRef.current) hide(durDraw)
          nextDemo = clock + LOOP_CFG.demoEveryMs
        }
      }

      // Hit-test buttons when pointer is inside nav (guard against missed pointerleave
      // when sticky navs slide out with pointer-events: none under a stationary cursor)
      if (ptr.inside && !nav.matches(':hover')) {
        ptr.inside = false
      }
      hovered = -1
      if (ptr.inside) {
        let best = Infinity
        ch.loops.forEach((L, i) => {
          if (Math.abs(ptr.y - L.cy) > L.ry * 1.45) return
          const dx = Math.abs(ptr.x - L.cx)
          if (dx <= L.rx + 12 && dx < best) {
            best = dx
            hovered = i
          }
        })
      }

      const activeHover = hovered >= 0 ? hovered : focused
      if (activeHover >= 0 && (hidden || activeHover !== target)) {
        go(activeHover, durMove, durDraw)
      }

      if (ptr.inside || focused >= 0) {
        wasIn = true
        nextDemo = clock + LOOP_CFG.demoEveryMs
      } else if (wasIn) {
        wasIn = false
        if (act >= 0) go(act, durMove, durDraw)
        else if (!demoRef.current) hide(durDraw)
        nextDemo = clock + LOOP_CFG.demoEveryMs
      }

      if (demoRef.current && !reduce && !ptr.inside && focused < 0 && clock >= nextDemo) {
        if (hidden) {
          const startAt = act >= 0 ? act : 0
          demoDir = startAt >= n - 1 ? -1 : 1
          go(startAt, durMove, durDraw)
          nextDemo = clock + LOOP_CFG.demoFirstMs
        } else {
          const next = target + demoDir
          if (n > 1 && next >= 0 && next < n) {
            go(next, durMove, durDraw)
            nextDemo = clock + LOOP_CFG.demoEveryMs
          } else {
            demoDir = -demoDir
            hide(durDraw)
            nextDemo = clock + durDraw + LOOP_CFG.demoHideMs
          }
        }
      }

      // Subtle lean toward cursor
      const kk = 1 - Math.exp(-dt * 8)
      const L = ch.loops[clamp(target >= 0 ? target : 0, 0, n - 1)]
      const tx =
        ptr.inside && !reduce
          ? clamp((ptr.x - L.cx) / Math.max(1, L.rx * 2), -1, 1) * LOOP_CFG.leanPx
          : 0
      const ty =
        ptr.inside && !reduce
          ? clamp((ptr.y - L.cy) / Math.max(1, L.ry * 2), -1, 1) *
            LOOP_CFG.leanPx *
            0.55
          : 0
      leanX += (tx - leanX) * kk
      leanY += (ty - leanY) * kk

      const sT = endS(ch, tail, clock)
      const sH = endS(ch, head, clock)
      const lo = Math.min(sT, sH)
      const hi = Math.max(sT, sH)

      if (ch !== drawnChain || lo !== drawnLo || hi !== drawnHi) {
        path.setAttribute('d', hi - lo > 0.5 ? tracePath(ch, lo, hi) : '')
        drawnChain = ch
        drawnLo = lo
        drawnHi = hi
      }
      const pose = `translate(${fix(leanX)} ${fix(leanY)})`
      if (pose !== drawnPose) {
        path.setAttribute('transform', pose)
        drawnPose = pose
      }
    }

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([e]) => {
            visible = e.isIntersecting
            if (!visible) {
              ptr.inside = false
              hovered = -1
            } else if (!raf) {
              last = -1
              raf = requestAnimationFrame(frame)
            }
          })
        : null
    io?.observe(nav)
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
      nav.removeEventListener('pointermove', updatePointer)
      nav.removeEventListener('pointerenter', updatePointer)
      nav.removeEventListener('pointerleave', onLeave)
      nav.removeEventListener('focusin', onFocusIn)
      nav.removeEventListener('focusout', onFocusOut)
    }
  }, [containerRef])

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
      style={{
        filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.55))',
      }}
    >
      <path
        ref={pathRef}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          stroke: strokeColor,
          strokeWidth,
        }}
      />
    </svg>
  )
}
