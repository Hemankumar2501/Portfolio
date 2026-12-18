export interface PointCloudData {
  count: number
  positions: Float32Array[] // 5 target arrays: [stage1, stage2, stage3, stage4Base, stage5]
  noise: Float32Array // normal noise vector per dot for stage 4 focus drop
  colors: Float32Array // lifted RGB 0..1
  random: Float32Array // per-dot stagger 0..1
}

function createRng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gaussianPair(rng: () => number): [number, number] {
  const u1 = Math.max(rng(), 1e-7)
  const u2 = rng()
  const mag = Math.sqrt(-2 * Math.log(u1))
  const angle = 2 * Math.PI * u2
  return [mag * Math.cos(angle), mag * Math.sin(angle)]
}

const CLUSTER_CENTERS: readonly [number, number, number][] = [
  [-0.95, 0.35, 0],
  [-0.1, -0.4, 0.2],
  [0.75, 0.4, -0.1],
  [1.1, -0.45, 0.1],
]

export function parsePointsBuffer(
  buf: ArrayBuffer,
  maxPoints?: number,
): PointCloudData {
  const totalCount = new DataView(buf).getUint32(0, true)
  const xyz = new Int16Array(buf, 4, totalCount * 3)
  const rgbg = new Uint8Array(buf, 4 + totalCount * 6, totalCount * 4)

  const count = maxPoints ? Math.min(totalCount, maxPoints) : totalCount
  const rng = createRng(20260412)

  const stage1 = new Float32Array(count * 3)
  const stage2 = new Float32Array(count * 3)
  const stage3 = new Float32Array(count * 3)
  const stage4 = new Float32Array(count * 3)
  const stage5 = new Float32Array(count * 3)
  const noise = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const random = new Float32Array(count)

  // Count group sizes among the selected points
  const groupCounts = [0, 0, 0, 0]
  for (let i = 0; i < count; i += 1) {
    const g = rgbg[i * 4 + 3] & 3
    groupCounts[g] += 1
  }

  // Stage 2 grid coordinates (2.7 wide x 1.5 tall at z = 0)
  const aspect = 2.7 / 1.5
  const cols = Math.ceil(Math.sqrt(count * aspect))
  const rows = Math.ceil(count / cols)

  // Deterministic permutation so the grid mixes colors evenly
  const gridOrder = new Uint32Array(count)
  for (let i = 0; i < count; i += 1) gridOrder[i] = i
  for (let i = count - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = gridOrder[i]
    gridOrder[i] = gridOrder[j]
    gridOrder[j] = tmp
  }

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3
    const i4 = i * 4

    // Final face position (stage 5)
    const fx = (xyz[i3] / 32767) * 1.2
    const fy = (xyz[i3 + 1] / 32767) * 1.2
    const fz = (xyz[i3 + 2] / 32767) * 1.2
    stage5[i3] = fx
    stage5[i3 + 1] = fy
    stage5[i3 + 2] = fz
    stage4[i3] = fx
    stage4[i3 + 1] = fy
    stage4[i3 + 2] = fz

    // Lift dark hair & shirt colors so they read clearly on pupil black
    colors[i3] = Math.min(rgbg[i4] * 1.25 + 38, 255) / 255
    colors[i3 + 1] = Math.min(rgbg[i4 + 1] * 1.25 + 38, 255) / 255
    colors[i3 + 2] = Math.min(rgbg[i4 + 2] * 1.25 + 38, 255) / 255

    // Stage 1: random points spread evenly inside ellipsoid 1.8 x 1.1 x 1.35
    const u = rng()
    const cosTheta = 2 * rng() - 1
    const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta))
    const phi = 2 * Math.PI * rng()
    const rad = Math.cbrt(u)
    stage1[i3] = rad * sinTheta * Math.cos(phi) * 1.8
    stage1[i3 + 1] = rad * cosTheta * 1.1
    stage1[i3 + 2] = rad * sinTheta * Math.sin(phi) * 1.35

    // Stage 2: flat even grid 2.7 x 1.5 at z = 0
    const slot = gridOrder[i]
    const col = slot % cols
    const row = Math.floor(slot / cols)
    stage2[i3] = cols > 1 ? (col / (cols - 1) - 0.5) * 2.7 : 0
    stage2[i3 + 1] = rows > 1 ? (0.5 - row / (rows - 1)) * 1.5 : 0
    stage2[i3 + 2] = 0

    // Stage 3: four color-group clusters with normal noise sigma = 0.42 * sqrt(groupSize / N)
    const group = rgbg[i4 + 3] & 3
    const center = CLUSTER_CENTERS[group]
    const sigma = 0.42 * Math.sqrt(groupCounts[group] / count)
    const [gx, gy] = gaussianPair(rng)
    const [gz] = gaussianPair(rng)
    stage3[i3] = center[0] + gx * sigma
    stage3[i3 + 1] = center[1] + gy * sigma
    stage3[i3 + 2] = center[2] + gz * sigma

    // Stage 4 unit normal noise vector (scaled by 0.11 -> 0.04 in shader)
    const [nx, ny] = gaussianPair(rng)
    const [nz] = gaussianPair(rng)
    noise[i3] = nx
    noise[i3 + 1] = ny
    noise[i3 + 2] = nz

    random[i] = rng()
  }

  return {
    count,
    positions: [stage1, stage2, stage3, stage4, stage5],
    noise,
    colors,
    random,
  }
}

export async function loadPointsData(
  url: string,
  maxPoints?: number,
): Promise<PointCloudData> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to fetch points.bin (${response.status})`)
  }
  const buf = await response.arrayBuffer()
  return parsePointsBuffer(buf, maxPoints)
}

/**
 * Maps scroll progress 0..1 across 5 stages (0..4) holding each stage flat
 * for the middle 40% of its slot.
 */
export function computeStageProgress(raw: number): {
  stageProgress: number
  activeStageIndex: number
  stage4Blur: number
} {
  const clamped = Math.min(1, Math.max(0, raw))
  const slots = 5
  const slotWidth = 1 / slots // 0.20
  const holdStart = 0.3
  const holdEnd = 0.7

  let stageProgress = 0
  if (clamped <= slotWidth * holdEnd) {
    stageProgress = 0
  } else if (clamped >= 1 - slotWidth * holdStart) {
    stageProgress = 4
  } else {
    for (let k = 0; k < slots - 1; k += 1) {
      const tStart = k * slotWidth + slotWidth * holdEnd
      const tEnd = (k + 1) * slotWidth + slotWidth * holdStart
      const nextHoldEnd = (k + 1) * slotWidth + slotWidth * holdEnd
      if (clamped <= tEnd) {
        stageProgress = k + (clamped - tStart) / (tEnd - tStart)
        break
      }
      if (clamped <= nextHoldEnd) {
        stageProgress = k + 1
        break
      }
    }
  }

  const activeStageIndex = Math.min(4, Math.max(0, Math.round(stageProgress)))

  // Stage 4 slot spans raw [0.60, 0.80]; blur eases from 0.11 down to 0.04
  const focusT = Math.min(1, Math.max(0, (clamped - 0.6) / 0.2))
  const stage4Blur = 0.11 + (0.04 - 0.11) * focusT

  return { stageProgress, activeStageIndex, stage4Blur }
}
