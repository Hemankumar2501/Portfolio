import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'

type Axis = 'x' | 'y' | 'z'

interface CubeMove {
  axis: Axis
  slice: -1 | 0 | 1
  dir: 1 | -1
}

// Curated kinetic sequence: plays forward to scramble, pauses briefly, then reverses back to solved
const MOVE_SEQUENCE: readonly CubeMove[] = [
  { axis: 'x', slice: -1, dir: 1 },
  { axis: 'y', slice: 1, dir: -1 },
  { axis: 'z', slice: 1, dir: 1 },
  { axis: 'x', slice: 1, dir: -1 },
  { axis: 'y', slice: -1, dir: 1 },
  { axis: 'z', slice: -1, dir: -1 },
  { axis: 'x', slice: 0, dir: 1 },
  { axis: 'y', slice: 0, dir: -1 },
  { axis: 'z', slice: 1, dir: -1 },
  { axis: 'x', slice: 1, dir: 1 },
]

const GRID = 18 // 18×18 crisp retro pixel art grid across each 3×3 face (6×6 pixels per tile)
const FACE_PX = 576
const TILE_PX = FACE_PX / 3 // 192px per sticker tile

const C = {
  black: '#0E0A08',
  white: '#F5F3FF',
  cobalt: '#2B4DF0',
  iris: '#FFB02E',
  lime: '#DCE891',
} as const

// Paint each 18×18 face canvas so the 3×3 cubies form cohesive bold pixel art when solved
function paintFace(faceKey: 'front' | 'back' | 'right' | 'left' | 'top' | 'bottom'): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = FACE_PX
  canvas.height = FACE_PX
  const ctx = canvas.getContext('2d')!
  const px = FACE_PX / GRID

  const fillBg = (color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, FACE_PX, FACE_PX)
  }

  const rect = (gx: number, gy: number, gw: number, gh: number, color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(gx * px), Math.round(gy * px), Math.round(gw * px), Math.round(gh * px))
  }

  const circle = (cx: number, cy: number, r: number, color: string) => {
    for (let y = 0; y < GRID; y += 1) {
      for (let x = 0; x < GRID; x += 1) {
        if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r) {
          rect(x, y, 1, 1, color)
        }
      }
    }
  }

  switch (faceKey) {
    case 'front': {
      // Electric cobalt with bold off-white twin bolts & stepped waves (echoing reference front face)
      fillBg(C.cobalt)
      // Top left block corner
      rect(0, 0, 5, 4, C.black)
      rect(0, 4, 2, 2, C.black)
      rect(1, 0, 3, 2, C.white)
      // Center-top white twin bolt glyph
      rect(7, 2, 2, 5, C.white)
      rect(8, 5, 2, 5, C.white)
      rect(11, 2, 2, 5, C.white)
      rect(12, 5, 2, 5, C.white)
      // Lower stepped data wave
      rect(1, 12, 3, 5, C.white)
      rect(4, 14, 3, 3, C.white)
      rect(7, 11, 4, 6, C.white)
      rect(11, 13, 3, 4, C.white)
      rect(14, 9, 4, 8, C.white)
      rect(15, 11, 2, 2, C.iris)
      // Upper-right white stepped badge
      rect(13, 1, 4, 4, C.white)
      rect(14, 2, 2, 2, C.cobalt)
      // Tiny iris accent dot
      rect(4, 8, 2, 2, C.iris)
      break
    }

    case 'right': {
      // Signature Iris Gold face with bold graphic black pixel eye/aperture
      fillBg(C.iris)
      // Large black rounded eye silhouette
      circle(9, 9, 6.9, C.black)
      // Inner iris cutout in gold + crisp off-white glint
      circle(9, 9, 3.6, C.iris)
      circle(9, 9, 1.9, C.black)
      rect(10, 7, 2, 2, C.white)
      // Sharp corner tick marks
      rect(0, 0, 2, 1, C.black)
      rect(16, 0, 2, 1, C.black)
      rect(0, 17, 2, 1, C.black)
      rect(16, 17, 2, 1, C.black)
      break
    }

    case 'top': {
      // Reference Acid Lime face with minimalist retro glyph (• _ •) & black corners
      fillBg(C.lime)
      // Upper & lower dark crescent bands
      circle(9, 9, 7.2, C.black)
      circle(9, 9, 4.9, C.lime)
      // Center white retro screen block with crisp eyes & bar mouth
      rect(6, 6, 6, 6, C.white)
      rect(7, 8, 1, 1, C.black)
      rect(10, 8, 1, 1, C.black)
      rect(7, 10, 4, 1, C.black)
      // Subtle lime notches on corners
      rect(0, 0, 3, 3, C.lime)
      rect(15, 0, 3, 3, C.lime)
      break
    }

    case 'back': {
      // Clean Off-White with bold graphic black '+' cross & quarter-arcs
      fillBg(C.white)
      // Bold center-left cross
      rect(3, 5, 2, 8, C.black)
      rect(1, 8, 6, 2, C.black)
      // Right stacked cobalt-black pixel blocks
      rect(10, 2, 6, 6, C.black)
      rect(11, 3, 4, 4, C.lime)
      rect(12, 4, 2, 2, C.black)
      rect(9, 11, 7, 5, C.cobalt)
      rect(11, 13, 3, 2, C.white)
      // Subtle dot pattern
      rect(2, 15, 1, 1, C.black)
      rect(4, 15, 1, 1, C.black)
      rect(6, 15, 1, 1, C.black)
      break
    }

    case 'left': {
      // Off-White & Cobalt ascending pixel bar-chart / signal blocks
      fillBg(C.white)
      // Frame accents
      rect(0, 0, 18, 2, C.cobalt)
      rect(0, 16, 18, 2, C.black)
      // Ascending pixel bars
      rect(2, 11, 3, 5, C.cobalt)
      rect(6, 8, 3, 8, C.black)
      rect(10, 5, 3, 11, C.cobalt)
      rect(14, 3, 3, 13, C.iris)
      // Crisp floating squares above bars
      rect(2, 7, 2, 2, C.black)
      rect(6, 4, 2, 2, C.iris)
      break
    }

    case 'bottom': {
      // Bold Acid Lime + Black concentric target ring with iris center
      fillBg(C.lime)
      circle(9, 9, 7.3, C.black)
      circle(9, 9, 4.8, C.lime)
      circle(9, 9, 2.7, C.iris)
      rect(8, 8, 2, 2, C.black)
      // Crosshair notches
      rect(8, 0, 2, 3, C.white)
      rect(8, 15, 2, 3, C.white)
      rect(0, 8, 3, 2, C.white)
      rect(15, 8, 3, 2, C.white)
      break
    }
  }

  return canvas
}

// Extract a single rounded-corner vinyl sticker tile texture from the solved 3×3 face artwork
function makeTileTexture(sourceCanvas: HTMLCanvasElement, col: number, row: number): THREE.CanvasTexture {
  const tile = document.createElement('canvas')
  tile.width = TILE_PX
  tile.height = TILE_PX
  const ctx = tile.getContext('2d')!

  const pad = 6
  const radius = 18
  const size = TILE_PX - pad * 2

  ctx.clearRect(0, 0, TILE_PX, TILE_PX)
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(pad + radius, pad)
  ctx.lineTo(pad + size - radius, pad)
  ctx.quadraticCurveTo(pad + size, pad, pad + size, pad + radius)
  ctx.lineTo(pad + size, pad + size - radius)
  ctx.quadraticCurveTo(pad + size, pad + size, pad + size - radius, pad + size)
  ctx.lineTo(pad + radius, pad + size)
  ctx.quadraticCurveTo(pad, pad + size, pad, pad + size - radius)
  ctx.lineTo(pad, pad + radius)
  ctx.quadraticCurveTo(pad, pad, pad + radius, pad)
  ctx.closePath()
  ctx.clip()

  ctx.imageSmoothingEnabled = false
  ctx.drawImage(
    sourceCanvas,
    col * TILE_PX,
    row * TILE_PX,
    TILE_PX,
    TILE_PX,
    pad,
    pad,
    size,
    size,
  )

  // Subtle physical sticker top-left sheen
  const sheen = ctx.createLinearGradient(0, 0, TILE_PX, TILE_PX)
  sheen.addColorStop(0, 'rgba(255,255,255,0.14)')
  sheen.addColorStop(0.32, 'rgba(255,255,255,0.03)')
  sheen.addColorStop(1, 'rgba(0,0,0,0.06)')
  ctx.fillStyle = sheen
  ctx.fillRect(pad, pad, size, size)
  ctx.restore()

  // Crisp subtle vinyl edge border
  ctx.strokeStyle = 'rgba(10,12,22,0.18)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(pad + 1, pad + 1, size - 2, size - 2, radius - 1)
  ctx.stroke()

  const tex = new THREE.CanvasTexture(tile)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

function easeMechanical(t: number): number {
  const x = Math.max(0, Math.min(1, t))
  // Weighted quintic smoothstep for snappy, satisfying Rubik's detent feel
  return x * x * x * (x * (x * 6 - 15) + 10)
}

// Snap orthogonal rotation matrix entries to exact {-1, 0, 1} so zero float drift ever accumulates
function snapOrthogonalQuaternion(obj: THREE.Object3D) {
  const m = new THREE.Matrix4().makeRotationFromQuaternion(obj.quaternion)
  const e = m.elements
  for (let col = 0; col < 3; col += 1) {
    for (let row = 0; row < 3; row += 1) {
      const idx = col * 4 + row
      const v = e[idx]
      e[idx] = Math.abs(v) < 0.5 ? 0 : Math.sign(v)
    }
  }
  obj.quaternion.setFromRotationMatrix(m)
}

function CubeFallbackSvg() {
  return (
    <svg
      viewBox="0 0 260 260"
      role="img"
      aria-label="Animated geometric Rubik's cube"
      className="w-full h-full max-w-[380px] max-h-[380px]"
    >
      <g transform="translate(130, 130)">
        {/* Top face */}
        <polygon points="0,-96 86,-48 0,0 -86,-48" fill="#DCE891" stroke="#0E0A08" strokeWidth="6" strokeLinejoin="round" />
        {/* Left face */}
        <polygon points="-86,-48 0,0 0,96 -86,48" fill="#F5F3FF" stroke="#0E0A08" strokeWidth="6" strokeLinejoin="round" />
        {/* Right face */}
        <polygon points="86,-48 0,0 0,96 86,48" fill="#FFB02E" stroke="#0E0A08" strokeWidth="6" strokeLinejoin="round" />
        <circle cx="43" cy="24" r="18" fill="#0E0A08" />
        <circle cx="43" cy="24" r="8" fill="#FFB02E" />
        <circle cx="43" cy="24" r="4" fill="#0E0A08" />
      </g>
    </svg>
  )
}

export function RubiksCube() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasHostRef = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()
  const [webglFailed, setWebglFailed] = useState(false)

  // Drag rotation state kept in refs for zero React re-renders
  const dragRef = useRef<{
    active: boolean
    lastX: number
    lastY: number
    offsetX: number
    offsetY: number
    velX: number
    velY: number
  }>({
    active: false,
    lastX: 0,
    lastY: 0,
    offsetX: 0,
    offsetY: 0,
    velX: 0,
    velY: 0,
  })

  useEffect(() => {
    const host = canvasHostRef.current
    if (!host) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglFailed(true)
      return
    }

    renderer.setClearColor(0x000000, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40)
    camera.position.set(0, 0, 9.2)

    // Crisp studio lighting so rounded dark bevels gleam cleanly against cobalt blue
    scene.add(new THREE.HemisphereLight('#FFFFFF', '#18245E', 1.15))

    const keyLight = new THREE.DirectionalLight('#FFF7E8', 1.9)
    keyLight.position.set(5.5, 7.5, 8.5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight('#C8D8FF', 1.15)
    rimLight.position.set(-7.5, 2.5, 4.5)
    scene.add(rimLight)

    const underLight = new THREE.DirectionalLight('#FFB02E', 0.42)
    underLight.position.set(2, -7, 4)
    scene.add(underLight)

    // Outer tumble rig + inner slice-twisting cube root
    const floatRig = new THREE.Group()
    const cubeRoot = new THREE.Group()
    floatRig.add(cubeRoot)
    scene.add(floatRig)

    // Classic hero 3/4 isometric starting pose matching frame 0 of reference video
    floatRig.rotation.set(0.46, -0.62, 0.08)

    // Build shared cubie body geometry & sticker plane geometry
    const cubieGeo = new RoundedBoxGeometry(0.955, 0.955, 0.955, 4, 0.088)
    const stickerGeo = new THREE.PlaneGeometry(0.84, 0.84)

    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: '#101424',
      roughness: 0.22,
      metalness: 0.1,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    })

    const faceCanvases = {
      front: paintFace('front'),
      back: paintFace('back'),
      right: paintFace('right'),
      left: paintFace('left'),
      top: paintFace('top'),
      bottom: paintFace('bottom'),
    }

    const textures: THREE.Texture[] = []
    const materials: THREE.Material[] = [bodyMaterial]
    const cubies: THREE.Group[] = []
    const stickerOffset = 0.483
    const step = 1.0

    const attachSticker = (
      parent: THREE.Group,
      canvas: HTMLCanvasElement,
      col: number,
      row: number,
      pos: [number, number, number],
      rot: [number, number, number],
    ) => {
      const tex = makeTileTexture(canvas, col, row)
      textures.push(tex)
      const mat = new THREE.MeshPhysicalMaterial({
        map: tex,
        transparent: true,
        roughness: 0.26,
        metalness: 0.02,
        clearcoat: 0.72,
        clearcoatRoughness: 0.14,
      })
      materials.push(mat)
      const mesh = new THREE.Mesh(stickerGeo, mat)
      mesh.position.set(pos[0], pos[1], pos[2])
      mesh.rotation.set(rot[0], rot[1], rot[2])
      parent.add(mesh)
    }

    for (let ix = -1; ix <= 1; ix += 1) {
      for (let iy = -1; iy <= 1; iy += 1) {
        for (let iz = -1; iz <= 1; iz += 1) {
          if (ix === 0 && iy === 0 && iz === 0) continue

          const cubie = new THREE.Group()
          cubie.position.set(ix * step, iy * step, iz * step)

          const body = new THREE.Mesh(cubieGeo, bodyMaterial)
          cubie.add(body)

          if (iz === 1) {
            attachSticker(cubie, faceCanvases.front, ix + 1, 1 - iy, [0, 0, stickerOffset], [0, 0, 0])
          }
          if (iz === -1) {
            attachSticker(cubie, faceCanvases.back, 1 - ix, 1 - iy, [0, 0, -stickerOffset], [0, Math.PI, 0])
          }
          if (ix === 1) {
            attachSticker(cubie, faceCanvases.right, 1 - iz, 1 - iy, [stickerOffset, 0, 0], [0, Math.PI / 2, 0])
          }
          if (ix === -1) {
            attachSticker(cubie, faceCanvases.left, iz + 1, 1 - iy, [-stickerOffset, 0, 0], [0, -Math.PI / 2, 0])
          }
          if (iy === 1) {
            attachSticker(cubie, faceCanvases.top, ix + 1, iz + 1, [0, stickerOffset, 0], [-Math.PI / 2, 0, 0])
          }
          if (iy === -1) {
            attachSticker(cubie, faceCanvases.bottom, ix + 1, 1 - iz, [0, -stickerOffset, 0], [Math.PI / 2, 0, 0])
          }

          cubeRoot.add(cubie)
          cubies.push(cubie)
        }
      }
    }

    const resize = () => {
      const rect = host.getBoundingClientRect()
      const w = Math.max(1, Math.round(rect.width))
      const h = Math.max(1, Math.round(rect.height))
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
    ro?.observe(host)

    // Render crisp static solved pose if user prefers reduced motion
    if (reduced) {
      renderer.render(scene, camera)
      return () => {
        ro?.disconnect()
        cubieGeo.dispose()
        stickerGeo.dispose()
        materials.forEach((m) => m.dispose())
        textures.forEach((t) => t.dispose())
        renderer.dispose()
        if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement)
      }
    }

    // Automatic Rubik's layer twist state machine
    let moveIndex = 0
    let reversing = false
    let phase: 'pause' | 'twist' = 'pause'
    let phaseTimer = 0.55
    let activeMove: CubeMove | null = null
    let activePivot: THREE.Group | null = null
    let activeSlice: THREE.Group[] = []
    const MOVE_DURATION = 0.54 // snappy 540ms mechanical turn
    const PAUSE_BETWEEN_MOVES = 0.36
    const PAUSE_AT_SOLVED = 1.1

    const startNextMove = () => {
      let raw: CubeMove
      if (!reversing) {
        raw = MOVE_SEQUENCE[moveIndex]
        moveIndex += 1
        if (moveIndex >= MOVE_SEQUENCE.length) {
          reversing = true
        }
      } else {
        moveIndex -= 1
        const orig = MOVE_SEQUENCE[moveIndex]
        raw = { axis: orig.axis, slice: orig.slice, dir: (orig.dir * -1) as 1 | -1 }
        if (moveIndex <= 0) {
          reversing = false
        }
      }

      const pivot = new THREE.Group()
      cubeRoot.add(pivot)
      const slice = cubies.filter((c) => Math.round(c.position[raw.axis] / step) === raw.slice)
      cubeRoot.updateMatrixWorld(true)
      pivot.updateMatrixWorld(true)
      for (const c of slice) {
        pivot.attach(c)
      }

      activeMove = raw
      activePivot = pivot
      activeSlice = slice
      phase = 'twist'
      phaseTimer = 0
    }

    const finishMove = () => {
      if (!activeMove || !activePivot) return
      activePivot.rotation[activeMove.axis] = activeMove.dir * (Math.PI / 2)
      activePivot.updateMatrixWorld(true)
      cubeRoot.updateMatrixWorld(true)

      for (const c of activeSlice) {
        cubeRoot.attach(c)
        c.position.set(
          Math.round(c.position.x / step) * step,
          Math.round(c.position.y / step) * step,
          Math.round(c.position.z / step) * step,
        )
        snapOrthogonalQuaternion(c)
      }

      cubeRoot.remove(activePivot)
      activeMove = null
      activePivot = null
      activeSlice = []
      phase = 'pause'
      phaseTimer = !reversing && moveIndex === 0 ? PAUSE_AT_SOLVED : PAUSE_BETWEEN_MOVES
    }

    let rafId = 0
    let lastNow = performance.now()
    let elapsed = 0

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000)
      lastNow = now
      elapsed += dt

      // Advance slice-turn animation
      if (phase === 'pause') {
        phaseTimer -= dt
        if (phaseTimer <= 0) startNextMove()
      } else if (phase === 'twist' && activeMove && activePivot) {
        phaseTimer += dt
        const t = Math.min(1, phaseTimer / MOVE_DURATION)
        activePivot.rotation[activeMove.axis] = easeMechanical(t) * activeMove.dir * (Math.PI / 2)
        if (t >= 1) finishMove()
      }

      // Apply drag inertia cleanly when user releases
      const d = dragRef.current
      if (!d.active) {
        d.offsetX += d.velX * dt
        d.offsetY += d.velY * dt
        const friction = Math.exp(-3.5 * dt)
        d.velX *= friction
        d.velY *= friction
      }

      // Smooth continuous tumbling + weightless floating matching the reference video
      const baseX = 0.44 + Math.sin(elapsed * 0.46) * 0.34 + elapsed * 0.08
      const baseY = -0.58 + elapsed * 0.36
      const baseZ = 0.1 + Math.sin(elapsed * 0.33) * 0.14
      floatRig.rotation.set(baseX + d.offsetY, baseY + d.offsetX, baseZ)
      floatRig.position.y = Math.sin(elapsed * 1.1) * 0.12

      renderer.render(scene, camera)
      rafId = requestAnimationFrame(animate)
    }

    // Only draw while the cube is on screen; it used to render behind every section
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver((entries) => {
            cancelAnimationFrame(rafId)
            if (entries[entries.length - 1].isIntersecting) {
              lastNow = performance.now()
              rafId = requestAnimationFrame(animate)
            }
          })
        : null
    // Prepare the cube two screens early so its first frame does not stall the scroll
    let disposed = false
    const nearby = io
      ? new IntersectionObserver(
          (entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return
            nearby?.disconnect()
            renderer
              .compileAsync(scene, camera)
              .then(() => {
                if (!disposed) renderer.render(scene, camera)
              })
              .catch(() => {})
          },
          { rootMargin: '200% 0px' },
        )
      : null
    nearby?.observe(host)
    if (io) io.observe(host)
    else rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      disposed = true
      nearby?.disconnect()
      io?.disconnect()
      ro?.disconnect()
      cubieGeo.dispose()
      stickerGeo.dispose()
      materials.forEach((m) => m.dispose())
      textures.forEach((t) => t.dispose())
      renderer.dispose()
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement)
    }
  }, [reduced])

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current.active = true
    dragRef.current.lastX = event.clientX
    dragRef.current.lastY = event.clientY
    dragRef.current.velX = 0
    dragRef.current.velY = 0
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d.active) return
    const dx = event.clientX - d.lastX
    const dy = event.clientY - d.lastY
    d.lastX = event.clientX
    d.lastY = event.clientY
    d.offsetX += dx * 0.008
    d.offsetY += dy * 0.008
    d.velX = dx * 0.25
    d.velY = dy * 0.25
  }

  const handlePointerUp = () => {
    dragRef.current.active = false
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-square max-w-[340px] sm:max-w-[460px] lg:max-w-[540px] flex items-center justify-center select-none"
    >
      {/* Subtle luminous radial lift behind the dark glossy cube on cobalt */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[10%] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(220,232,145,0.18) 0%, rgba(255,176,46,0.08) 42%, rgba(47,75,216,0) 74%)',
        }}
      />

      {/* Minimal Viewfinder Corner Brackets & Dot Clusters echoing the reference video */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-4 w-7 h-7 border-t-2 border-l-2 border-white/45"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-4 w-7 h-7 border-t-2 border-r-2 border-white/45"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-4 w-7 h-7 border-b-2 border-l-2 border-white/45"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-4 w-7 h-7 border-b-2 border-r-2 border-white/45"
      />

      {/* Micro dot clusters */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[18%] left-[7%] grid grid-cols-3 gap-2 opacity-60"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-white" />
        <span className="w-1.5 h-1.5 rounded-full bg-transparent" />
        <span className="w-1.5 h-1.5 rounded-full bg-iris" />
        <span className="w-1.5 h-1.5 rounded-full bg-white" />
        <span className="w-1.5 h-1.5 rounded-full bg-white" />
        <span className="w-1.5 h-1.5 rounded-full bg-transparent" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[16%] right-[7%] grid grid-cols-3 gap-2 opacity-65"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-iris" />
        <span className="w-1.5 h-1.5 rounded-full bg-white" />
        <span className="w-1.5 h-1.5 rounded-full bg-white" />
        <span className="w-1.5 h-1.5 rounded-full bg-transparent" />
        <span className="w-1.5 h-1.5 rounded-full bg-iris" />
        <span className="w-1.5 h-1.5 rounded-full bg-white" />
      </div>

      {/* Subtle center crosshair behind/over canvas */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center opacity-55">
        <span className="w-6 h-px bg-white/80" />
        <span className="absolute h-6 w-px bg-white/80" />
      </div>

      {/* Interactive WebGL Cube Host */}
      {webglFailed ? (
        <CubeFallbackSvg />
      ) : (
        <div
          ref={canvasHostRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="img"
          aria-label="Interactive auto-turning 3D Rubik's cube"
          className="relative z-10 w-full h-full cursor-grab active:cursor-grabbing touch-none"
        />
      )}

      {/* Quiet minimal caption */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/55 whitespace-nowrap"
      >
        {reduced ? '3×3 Cube' : 'Drag to rotate'}
      </span>
    </div>
  )
}
