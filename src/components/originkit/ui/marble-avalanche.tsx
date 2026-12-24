// @ts-nocheck
/* eslint-disable */
// Delivered by Originkit · stack: nextjs · styling: tailwind
"use client"
import { useEffect, useRef } from "react"
import type { CSSProperties } from "react"

/**
 * MarbleAvalanche: a window full of glass marbles that pour in, pile against the frame's
 * edges, roll under the pointer and turn over when you press. Each press spreads the next
 * set of marbles through the pile as a wave from where you pressed.
 *
 * Every marble is raytraced in a fragment shader: Fresnel reflection of a studio,
 * refraction with absorption, interiors marched in the marble's own frame (cat's eyes,
 * swirls, onionskins, oxbloods, aventurine flakes), air bubbles, and shadows and coloured
 * caustics splatted onto the paper behind. A bloom chain and an AgX grade finish it.
 * The physics is GPU spheres: a hash grid and an impulse solver at 240 steps/s, with sleep.
 *
 * It is the sibling of DiceAvalanche and shares its host: the same pacing, settling, input,
 * placement and fallbacks. Where the browser has no WebGPU, or only a software adapter,
 * the Background stays showing and nothing throws.
 *
 * How it fits a component:
 * - Sizes come from a ResizeObserver on the frame. Pointer events listen on the root and
 *   are read as a share of the root's rect, through the camera, so Placement and any CSS
 *   scale stay under the cursor.
 * - A pile that has stopped moving (see SETTLE_*) gets a few more frames for the last
 *   marbles to gather their samples, then draws nothing until something stirs it; the
 *   loop also rests off screen and in a hidden tab.
 * - A frame narrower than the reference frame's 3:2 shows more rows of smaller marbles
 *   (see measureBox).
 *
 * How it stays smooth:
 * - Every frame is drawn at the screen's own pixels, with no blending over time. Only the
 *   marbles that moved, and the neighbours they reflect, are shaded again, once per 2x2
 *   block while they move; a still marble is shaded at every pixel and gathers a few
 *   samples until it is clean, then costs nothing (see fsResolve). Outlines are
 *   anti-aliased exactly from each sphere, moving or not (fsEdge).
 * - Bind groups, uniforms and recipes are built once and uploaded only when they change.
 * - Catching up on late frames stops at what 30 fps needs (see Physics.update), and the
 *   pointer's peg stays on real time, so a slow frame never puts the cursor in slow motion.
 * - Marbles are drawn at the true moment of the frame, not the last whole step (publish).
 * - Frames lock to whole vsyncs at about 60 fps and widen under load (see stepLoad).
 */

// ---- WebGPU surface used here. lib.dom has no types for it and one file cannot add
// @webgpu/types, so this is the whole API this component touches, and nothing wider.

type GpuDescriptor = Record<string, unknown>

interface GpuBuffer {
    size: number
    destroy(): void
    mapAsync(mode: number): Promise<void>
    getMappedRange(): ArrayBuffer
    unmap(): void
}
type GpuView = object
interface GpuTexture {
    createView(): GpuView
    destroy(): void
}
type GpuBindGroup = object
type GpuLayout = object
type GpuSampler = object
type GpuShaderModule = object
interface GpuPipeline {
    getBindGroupLayout(index: number): GpuLayout
}
interface GpuQuerySet {
    destroy(): void
}
interface GpuPass {
    setPipeline(pipeline: GpuPipeline): void
    setBindGroup(index: number, group: GpuBindGroup, offsets?: Uint32Array, start?: number, length?: number): void
    dispatchWorkgroups(count: number): void
    draw(vertices: number, instances?: number): void
    end(): void
}
interface GpuEncoder {
    beginComputePass(descriptor?: GpuDescriptor): GpuPass
    beginRenderPass(descriptor: GpuDescriptor): GpuPass
    copyBufferToBuffer(source: GpuBuffer, sourceOffset: number, target: GpuBuffer, targetOffset: number, size: number): void
    resolveQuerySet(set: GpuQuerySet, first: number, count: number, target: GpuBuffer, offset: number): void
    finish(): object
}
interface GpuQueue {
    writeBuffer(buffer: GpuBuffer, offset: number, data: ArrayBuffer | ArrayBufferView, dataOffset?: number, size?: number): void
    submit(commands: object[]): void
    onSubmittedWorkDone(): Promise<void>
}
interface GpuDevice {
    queue: GpuQueue
    lost: Promise<unknown>
    createBuffer(descriptor: GpuDescriptor): GpuBuffer
    createQuerySet(descriptor: GpuDescriptor): GpuQuerySet
    createTexture(descriptor: GpuDescriptor): GpuTexture
    createSampler(descriptor: GpuDescriptor): GpuSampler
    createBindGroupLayout(descriptor: GpuDescriptor): GpuLayout
    createBindGroup(descriptor: GpuDescriptor): GpuBindGroup
    createPipelineLayout(descriptor: GpuDescriptor): GpuLayout
    createShaderModule(descriptor: GpuDescriptor): GpuShaderModule
    createComputePipelineAsync(descriptor: GpuDescriptor): Promise<GpuPipeline>
    createRenderPipelineAsync(descriptor: GpuDescriptor): Promise<GpuPipeline>
    createCommandEncoder(descriptor?: GpuDescriptor): GpuEncoder
    destroy(): void
}
interface GpuAdapter {
    features: { has(name: string): boolean }
    info?: { isFallbackAdapter?: boolean }
    requestDevice(descriptor?: GpuDescriptor): Promise<GpuDevice>
}
interface GpuEntry {
    requestAdapter(options?: GpuDescriptor): Promise<GpuAdapter | null>
    getPreferredCanvasFormat(): string
}
interface GpuCanvasContext {
    configure(configuration: GpuDescriptor): void
    getCurrentTexture(): GpuTexture
}

// The spec's flag values, which are fixed: the globals (GPUBufferUsage…) are absent
// wherever WebGPU is, and reading them would throw during SSR.
const BUFFER_MAP_READ = 0x1
const BUFFER_COPY_SRC = 0x4
const BUFFER_COPY_DST = 0x8
const BUFFER_UNIFORM = 0x40
const BUFFER_STORAGE = 0x80
const BUFFER_QUERY_RESOLVE = 0x200
const TEXTURE_BINDING = 0x4
const TEXTURE_RENDER_ATTACHMENT = 0x10
const STAGE_VERTEX = 0x1
const STAGE_FRAGMENT = 0x2
const STAGE_COMPUTE = 0x4
const MAP_READ = 0x1

// ---- kinds, recipes and sets

// The order is the shader's KIND_* constants.
const KINDS = ["clearie", "catseye", "swirl", "onionskin", "onyx", "aventurine", "oxblood"] as const
type Kind = (typeof KINDS)[number]

interface Recipe {
    kind: Kind
    accent: string
    count: number
    density: number
    glass: string
    primary: string
    secondary: string
    twist: number
    weight: number
    width: number
}

const recipe = (kind: Kind, over: Partial<Omit<Recipe, "kind">>): Recipe => ({
    accent: "#ffffff",
    count: 4,
    density: 0.35,
    glass: "#f4f6f2",
    primary: "#ffffff",
    secondary: "#ffffff",
    twist: 0,
    weight: 1,
    width: 0.05,
    ...over,
    kind,
})

const SETS = {
    vintage: [
        recipe("catseye", { accent: "#2a63b0", count: 4, glass: "#eef4ec", primary: "#c23a2c", secondary: "#e8b437", weight: 1.8 }),
        recipe("catseye", { accent: "#d8452f", count: 3, glass: "#e6f0f0", primary: "#1f6f98", secondary: "#2e9a6e", weight: 1.5 }),
        recipe("catseye", { accent: "#f0c23b", count: 4, glass: "#f1f2ea", primary: "#2f8a4c", secondary: "#d4502e", weight: 1.4 }),
        recipe("swirl", { accent: "#2d5ba6", count: 4, primary: "#f2ece0", secondary: "#c23a2c", twist: 2.2, weight: 0.9, width: 0.035 }),
        recipe("onionskin", { accent: "#2f6d48", count: 9, primary: "#c9442b", secondary: "#e8b93b", weight: 0.55 }),
        recipe("oxblood", { accent: "#c89b48", primary: "#5e1411", secondary: "#ece2cf", twist: 1.6, weight: 0.45 }),
        recipe("clearie", { density: 1.2, glass: "#d79a3e", weight: 0.7 }),
        recipe("clearie", { density: 1, glass: "#7fb38a", weight: 0.7 }),
    ],
    clearies: [
        recipe("clearie", { density: 1.2, glass: "#5fbfcc", weight: 1.2 }),
        recipe("clearie", { density: 1.3, glass: "#3a5fd0" }),
        recipe("clearie", { density: 1.2, glass: "#35a06a" }),
        recipe("clearie", { density: 1.1, glass: "#e4a43c" }),
        recipe("clearie", { density: 1, glass: "#e590ad" }),
        recipe("clearie", { density: 1, glass: "#e6d85c" }),
        recipe("clearie", { density: 1.6, glass: "#8e8b86", weight: 0.8 }),
        recipe("clearie", { density: 0.6, glass: "#d8ede6", weight: 1.2 }),
    ],
    onyx: [
        recipe("onyx", { accent: "#55524e", primary: "#0f0f11", secondary: "#3a3836", twist: 1, weight: 1.1 }),
        recipe("swirl", { accent: "#f4f1ec", count: 4, glass: "#eef0ef", primary: "#141416", secondary: "#f1efea", twist: 3.6, weight: 1.4, width: 0.03 }),
        recipe("aventurine", { accent: "#e6a456", density: 3.6, glass: "#1f5a3c", weight: 1.1 }),
        recipe("aventurine", { accent: "#e2c47e", density: 4, glass: "#22346e", weight: 0.8 }),
        recipe("clearie", { density: 3.2, glass: "#3b3a3e", weight: 0.9 }),
        recipe("swirl", { accent: "#f4f1ec", count: 3, density: 2.6, glass: "#4a4850", primary: "#f4f1ec", secondary: "#c9c4bc", twist: 2.6, weight: 0.9, width: 0.03 }),
        recipe("catseye", { accent: "#8c8781", count: 4, glass: "#e6e8e8", primary: "#141416", secondary: "#f1efea", weight: 1.1 }),
        recipe("clearie", { density: 0.5, glass: "#e2e6e4", weight: 0.6 }),
    ],
    candy: [
        recipe("swirl", { accent: "#ffffff", count: 5, primary: "#ff5e9c", secondary: "#ffffff", twist: 2.8, weight: 1.3, width: 0.06 }),
        recipe("swirl", { accent: "#ffe066", count: 4, primary: "#7ad9b8", secondary: "#ffe066", twist: 2.2, weight: 1.1, width: 0.07 }),
        recipe("onionskin", { accent: "#3f6cff", count: 6, primary: "#ff4f8b", secondary: "#ffd93b", weight: 1.1 }),
        recipe("catseye", { accent: "#ffd23f", count: 4, glass: "#f6f1f4", primary: "#ff7a1a", secondary: "#ff4f8b", weight: 1 }),
        recipe("catseye", { accent: "#ffffff", count: 3, glass: "#eef6f8", primary: "#8b4dff", secondary: "#3fb6ff", weight: 0.9 }),
        recipe("clearie", { density: 1.1, glass: "#ff8fbe", weight: 0.8 }),
        recipe("clearie", { density: 1, glass: "#8fe3c8", weight: 0.8 }),
        recipe("onionskin", { accent: "#ffffff", count: 8, primary: "#ff9a3d", secondary: "#8b4dff", weight: 0.7 }),
    ],
}
type SetName = keyof typeof SETS
// The order a press walks through.
const SET_CYCLE: SetName[] = ["vintage", "clearies", "onyx", "candy"]

// Four sizes, from small ones to big shooters. The weights are a control.
const RADII = [0.42, 0.5, 0.6, 0.86]

// The default paper.
const PAPER = "#d9d0c1"

// The reference frame: the intrinsic size. The physics box always is the frame, and Rows
// says how many marbles' worth of height it has at this shape or wider.
const REF_ASPECT = 1200 / 800
const PIXEL_CAP = 6e6 // 2448×2448 of buffer, as DiceAvalanche
// Share of the box a random pile of spheres fills.
const PACKING = 0.6

// ---- Controls' defaults

export interface MarbleAvalancheSizes {
    small?: number
    medium?: number
    large?: number
    shooter?: number
}

export interface MarbleAvalanchePlacement {
    x?: number
    y?: number
    angle?: number
    tilt?: number
}

export interface MarbleAvalanchePointer {
    reach?: number
    push?: number
    sweep?: number
}

export interface MarbleAvalanchePress {
    flip?: boolean
    recolor?: boolean
    lift?: number
    tumble?: number
}

export interface MarbleAvalancheGlass {
    ior?: number
    interior?: number
    bubbles?: number
    rim?: number
}

export interface MarbleAvalancheLighting {
    key?: number
    keyColor?: string
    ambient?: number
    fillColor?: string
    softbox?: number
    strips?: number
    azimuth?: number
    elevation?: number
    caustic?: number
    shadow?: number
    penumbra?: number
    aoStrength?: number
}

export interface MarbleAvalancheGrade {
    exposure?: number
    contrast?: number
    saturation?: number
    vignette?: number
    bloom?: number
    grain?: number
}

export interface MarbleAvalancheAdvanced {
    depth?: number
    maximum?: number
    fov?: number
    spot?: number
    steps?: number
    refine?: number
    bloomThreshold?: number
    aberration?: number
    sharpen?: number
    physicsSteps?: number
    iterations?: number
    friction?: number
    restitution?: number
    rolling?: number
    linearDamping?: number
    angularDamping?: number
    maximumSpeed?: number
    sleepSpeed?: number
    sleepTime?: number
    walls?: number
    pusher?: number
    follow?: number
    fieldDrag?: number
    idle?: number
    flipRate?: number
    flipMinimum?: number
    flipTilt?: number
    shake?: number
    recolorSpeed?: number
    recolorWidth?: number
    introSpread?: number
    prewarm?: number
    introFade?: number
}

export interface MarbleAvalancheProps {
    /** The set the marbles start in. Pressing walks on through the others. */
    set?: SetName
    /** The paper the marbles pile against. Shadows and caustics fall on it. */
    background?: string
    /** How many marbles' worth of height the frame has: this is what sets their size. */
    rows?: number
    /** How much of the box the marbles would fill if packed, in %. */
    fill?: number
    /** How often each size turns up, relative to the others. */
    sizes?: MarbleAvalancheSizes
    placement?: MarbleAvalanchePlacement
    /** Seconds after coming into view before the marbles start to pour. */
    delay?: number
    pointer?: MarbleAvalanchePointer
    gravity?: number
    press?: MarbleAvalanchePress
    glass?: MarbleAvalancheGlass
    lighting?: MarbleAvalancheLighting
    grade?: MarbleAvalancheGrade
    advanced?: MarbleAvalancheAdvanced
    style?: CSSProperties
}

const DEFAULT_SIZES: Required<MarbleAvalancheSizes> = { small: 2.2, medium: 5, large: 1.6, shooter: 0.45 }
const DEFAULT_PLACEMENT: Required<MarbleAvalanchePlacement> = { x: 0, y: 0, angle: 0, tilt: 0 }
const DEFAULT_POINTER: Required<MarbleAvalanchePointer> = { reach: 5, push: 5, sweep: 5 }
const DEFAULT_PRESS: Required<MarbleAvalanchePress> = { flip: true, recolor: true, lift: 5, tumble: 5 }
const DEFAULT_GLASS: Required<MarbleAvalancheGlass> = { ior: 1.52, interior: 0.9, bubbles: 0.8, rim: 0.7 }
const DEFAULT_LIGHTING: Required<MarbleAvalancheLighting> = {
    key: 2.4,
    keyColor: "#fff6ea",
    ambient: 0.55,
    fillColor: "#dfe8f2",
    softbox: 12,
    strips: 3.2,
    azimuth: -0.8,
    elevation: 0.45,
    caustic: 2.6,
    shadow: 0.9,
    penumbra: 0.09,
    aoStrength: 0.85,
}
const DEFAULT_GRADE: Required<MarbleAvalancheGrade> = { exposure: 1, contrast: 1.08, saturation: 1.1, vignette: 0.18, bloom: 0.035, grain: 0.01 }

// Every number here is the one the component otherwise uses, so Advanced changes nothing
// out of the box.
const DEFAULT_ADVANCED: Required<MarbleAvalancheAdvanced> = {
    depth: 1.85, // bounds.depth
    maximum: 900, // bounds.maximum
    fov: 18, // camera.fov
    spot: 1.4, // look.fill
    steps: 48, // render.steps
    refine: 16, // samples a still pixel gathers before it stops being shaded
    bloomThreshold: 1.6, // grade.bloomThreshold
    aberration: 0.0008, // grade.aberration
    sharpen: 0.18, // grade.sharpen
    physicsSteps: 240, // physics.steps
    iterations: 6, // physics.iterations
    friction: 0.35, // physics.friction
    restitution: 0.42, // physics.restitution
    rolling: 1.4, // physics.rolling
    linearDamping: 0.08, // physics.linearDamping
    angularDamping: 0.25, // physics.angularDamping
    maximumSpeed: 40, // physics.maximumSpeed
    sleepSpeed: 0.3, // physics.sleepSpeed
    sleepTime: 0.4, // physics.sleepTime
    walls: 8, // physics.walls
    pusher: 0.8, // pointer.radius
    follow: 10, // pointer.follow
    fieldDrag: 5, // pointer.drag
    idle: 2.5, // pointer.idle
    flipRate: 9, // flip.rate
    flipMinimum: 0.45, // flip.minimum
    flipTilt: 0.12, // flip.tilt
    shake: 1, // shake.strength
    recolorSpeed: 18, // recolor.speed
    recolorWidth: 4, // recolor.width
    introSpread: 0.92, // intro.spread
    prewarm: 0.9, // intro.prewarm
    introFade: 1.6, // the canvas's fade-in
}

// The props resolved into one settings object, so the code below reads settings.physics.
// gravity and the like. Numbers without a control are constants.
function resolveSettings(props: MarbleAvalancheProps) {
    const a = { ...DEFAULT_ADVANCED, ...props.advanced }
    const pointer = { ...DEFAULT_POINTER, ...props.pointer }
    const press = { ...DEFAULT_PRESS, ...props.press }
    const glass = { ...DEFAULT_GLASS, ...props.glass }
    const lighting = { ...DEFAULT_LIGHTING, ...props.lighting }
    const grade = { ...DEFAULT_GRADE, ...props.grade }
    const weights = { ...DEFAULT_SIZES, ...props.sizes }
    return {
        bounds: { columns: 11, depth: a.depth, fill: (props.fill ?? 48) / 100, maximum: a.maximum, rows: props.rows ?? 15 },
        camera: { fov: a.fov },
        flip: { enabled: press.flip, minimum: a.flipMinimum, rate: a.flipRate, spin: (press.tumble / 5) * 3, strength: press.lift / 5, tilt: a.flipTilt },
        grade: {
            aberration: a.aberration,
            bloom: grade.bloom,
            bloomRadius: 1,
            bloomThreshold: a.bloomThreshold,
            contrast: grade.contrast,
            exposure: grade.exposure,
            grain: grade.grain,
            saturation: grade.saturation,
            sharpen: a.sharpen,
            vignette: grade.vignette,
        },
        intro: { fade: a.introFade, height: 16, prewarm: a.prewarm, spread: a.introSpread },
        light: { azimuth: lighting.azimuth, elevation: lighting.elevation },
        // That is the order of WGSL's struct Look.
        look: {
            ambient: lighting.ambient,
            aoStrength: lighting.aoStrength,
            bubbles: glass.bubbles,
            caustic: lighting.caustic,
            ceiling: "#2a2a2c",
            fill: a.spot,
            fillColor: lighting.fillColor,
            floor: "#d9d2c6",
            glow: 0.1,
            horizon: "#8e8a84",
            interior: glass.interior,
            ior: glass.ior,
            key: lighting.key,
            keyColor: lighting.keyColor,
            penumbra: lighting.penumbra,
            rim: glass.rim,
            shadow: lighting.shadow,
            softbox: lighting.softbox,
            strips: lighting.strips,
            wall: "#6f6c68", // look.wall: in the struct, read by no shader
        } as Record<string, number | string>,
        physics: {
            angularDamping: a.angularDamping,
            bias: 0.3,
            bounce: 1.2,
            friction: a.friction,
            gravity: ((props.gravity ?? 5) / 5) * 30,
            iterations: a.iterations,
            linearDamping: a.linearDamping,
            margin: 0.03,
            maximumSpeed: a.maximumSpeed,
            recover: 2.5,
            relaxation: 1,
            restitution: a.restitution,
            rolling: a.rolling,
            settle: 6,
            sleepSpeed: a.sleepSpeed,
            sleepTime: a.sleepTime,
            steps: a.physicsSteps,
            wakeSpeed: 0.6,
            walls: a.walls,
        },
        placement: { ...DEFAULT_PLACEMENT, ...props.placement },
        pointer: { drag: a.fieldDrag, field: (pointer.reach / 5) * 2.4, follow: a.follow, idle: a.idle, presence: 5, push: (pointer.push / 5) * 22, radius: a.pusher, sweep: (pointer.sweep / 5) * 0.9 },
        recolor: { cycle: press.recolor, speed: a.recolorSpeed, width: a.recolorWidth },
        render: { refine: Math.max(1, Math.round(a.refine)), steps: a.steps },
        shake: { after: 4, lid: 6, maximum: 160, smoothing: 24, strength: a.shake },
        sizes: RADII.map((radius, i) => ({ radius, weight: [weights.small, weights.medium, weights.large, weights.shooter][i] })),
        tilt: { smoothing: 10 },
    }
}
type Settings = ReturnType<typeof resolveSettings>
type Size = { radius: number; weight: number }

// ---- small helpers

// A framerate-independent ease.
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt)

function linearColor(hex: string) {
    const n = Number.parseInt(hex.replace("#", ""), 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
        const v = c / 255
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    })
}

function mulberry(seed: number) {
    let t = seed >>> 0
    return () => {
        t = (t + 1831565813) >>> 0
        let e = t
        e = Math.imul(e ^ (e >>> 15), e | 1)
        e ^= e + Math.imul(e ^ (e >>> 7), e | 61)
        return ((e ^ (e >>> 14)) >>> 0) / 4294967296
    }
}

function pick(weights: number[], value: number) {
    let left = value * weights.reduce((sum, w) => sum + Math.max(0, w), 0)
    for (let i = 0; i < weights.length; i++) {
        left -= Math.max(0, weights[i])
        if (left < 0) return i
    }
    return Math.max(0, weights.length - 1)
}

// The mean volume of a marble, by weight.
function meanVolume(sizes: Size[]) {
    const total = sizes.reduce((sum, { weight }) => sum + Math.max(0, weight), 0) || 1
    return sizes.reduce((sum, { radius, weight }) => sum + ((4 / 3) * Math.PI * radius ** 3 * Math.max(0, weight)) / total, 0)
}

function largestRadius(sizes: Size[]) {
    const used = sizes.filter(({ weight }) => weight > 0)
    return Math.max(...(used.length ? used : sizes).map(({ radius }) => radius))
}

interface Bounds {
    count: number
    depth: number
    height: number
    width: number
}

// The box: Rows marbles' worth of height, at least `columns` across. A frame narrower than
// the reference frame grows the rows by 1/fit, so the pile is contained as the reference
// frame shows it, until the count would pass MARBLE_CAP; past that the marbles stay bigger
// (DiceAvalanche's rule).
const MARBLE_CAP = 600
function measureBox(aspect: number, settings: Settings): Bounds {
    const { columns, depth, fill, maximum, rows } = settings.bounds
    const volume = meanVolume(settings.sizes)
    const fit = Math.min(1, aspect / REF_ASPECT)
    const sized = (r: number) => {
        const height = Math.max(r, columns / Math.max(aspect, 0.001))
        const width = Math.max(4, height * aspect)
        return { height, width, wanted: (width * height * fill * depth * PACKING) / volume }
    }
    const allowed = Math.max(MARBLE_CAP, sized(rows).wanted)
    let box = sized(rows / fit)
    if (box.wanted > allowed) box = sized((rows / fit) * Math.sqrt(allowed / box.wanted))
    return { count: Math.max(1, Math.min(maximum, Math.round(box.wanted))), depth, height: box.height, width: box.width }
}

// Where along the top the marbles pour, two soft humps over an even base.
function pourProfile(columns: number, random: () => number) {
    const centres = [0.2 + random() * 0.15, 0.62 + random() * 0.18]
    return Array.from({ length: columns }, (_, column) => {
        const at = (column + 0.5) / columns
        return centres.reduce((sum, centre, i) => sum + (i === 0 ? 1 : 0.8) * Math.exp(-(((at - centre) / 0.13) ** 2)), 0.42)
    })
}

// x, y, z, radius and seed for every marble, stacked in columns above the box.
function spawnMarbles(bounds: Bounds, sizes: Size[], { height, seed, spread }: { height: number; seed: number; spread: number }) {
    const random = mulberry(seed)
    const largest = largestRadius(sizes)
    const pitch = largest * 2.05
    const columns = Math.max(1, Math.floor((bounds.width * spread) / pitch))
    const weights = sizes.map(({ weight }) => weight)
    const profile = pourProfile(columns, random)
    const filled: number[] = Array(columns).fill(0)
    const data = new Float32Array(bounds.count * 5)
    const left = -((columns - 1) * pitch) / 2
    const top = bounds.height / 2 + largest * 1.5
    const layers = Math.max(1, Math.ceil(bounds.count / columns))
    const rise = Math.max(pitch * 1.4, height / layers)
    for (let i = 0; i < bounds.count; i++) {
        const column = pick(profile, random())
        const row = filled[column] ?? 0
        const radius = sizes[pick(weights, random())].radius
        const sway = Math.max(0, pitch / 2 - radius)
        const deep = Math.max(0, bounds.depth / 2 - radius)
        filled[column] = row + 1
        data.set([left + column * pitch + (random() * 2 - 1) * sway, top + row * rise + random() * pitch * 0.4, (random() * 2 - 1) * deep, radius, random()], i * 5)
    }
    return data
}

// ---- WGSL

const RENDER_WGSL = /* wgsl */ `struct Look {
  ambient: vec4f,
  aoStrength: vec4f,
  bubbles: vec4f,
  caustic: vec4f,
  ceiling: vec4f,
  fill: vec4f,
  fillColor: vec4f,
  floor: vec4f,
  glow: vec4f,
  horizon: vec4f,
  interior: vec4f,
  ior: vec4f,
  key: vec4f,
  keyColor: vec4f,
  penumbra: vec4f,
  rim: vec4f,
  shadow: vec4f,
  softbox: vec4f,
  strips: vec4f,
  wall: vec4f,
}

struct Instance {
  position: vec4f,
  orientation: vec4f,
  previous: vec4f,
  previousOrientation: vec4f,
  look: vec4f,
  neighbors: array<u32, 8>,
}

const NEIGHBOR_COUNT = 8u;
const NO_NEIGHBOR = 0xffffffffu;

fn rotate(rotation: vec4f, value: vec3f) -> vec3f {
  let twice = 2.0 * cross(rotation.xyz, value);

  return value + rotation.w * twice + cross(rotation.xyz, twice);
}

fn unrotate(rotation: vec4f, value: vec3f) -> vec3f {
  return rotate(vec4f(-rotation.xyz, rotation.w), value);
}


const PI: f32 = 3.14159265359;
const TAU: f32 = 6.28318530718;

const KIND_CLEARIE: u32 = 0u;
const KIND_CATSEYE: u32 = 1u;
const KIND_SWIRL: u32 = 2u;
const KIND_ONIONSKIN: u32 = 3u;
const KIND_ONYX: u32 = 4u;
const KIND_AVENTURINE: u32 = 5u;
const KIND_OXBLOOD: u32 = 6u;

struct Frame {
  viewProjection: mat4x4f,
  inverseViewProjection: mat4x4f,
  stableViewProjection: mat4x4f,
  previousViewProjection: mat4x4f,
  camera: vec4f,
  resolution: vec4f,
  box: vec4f,
  light: vec4f,
  backdrop: vec4f,
  render: vec4f,
}

struct Recipe {
  shape: vec4f,
  glass: vec4f,
  primary: vec4f,
  secondary: vec4f,
  accent: vec4f,
  average: vec4f,
}

@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(1) var<uniform> look: Look;
@group(0) @binding(2) var<uniform> recipes: array<Recipe, 16>;
@group(0) @binding(3) var<storage, read> instances: array<Instance>;
@group(0) @binding(4) var bilinear: sampler;

fn luminance(color: vec3f) -> f32 {
  return dot(color, vec3f(0.2126, 0.7152, 0.0722));
}

fn hash12(point: vec2f) -> f32 {
  var value = fract(vec3f(point.xyx) * 0.1031);

  value += dot(value, value.yzx + 33.33);

  return fract((value.x + value.y) * value.z);
}

fn hash13(point: vec3f) -> f32 {
  var value = fract(point * 0.1031);

  value += dot(value, value.zyx + 31.32);

  return fract((value.x + value.y) * value.z);
}

fn hash33(point: vec3f) -> vec3f {
  var value = fract(point * vec3f(0.1031, 0.1030, 0.0973));

  value += dot(value, value.yxz + 33.33);

  return fract((value.xxy + value.yxx) * value.zyx);
}

fn screenUv(world: vec3f) -> vec2f {
  let clip = frame.stableViewProjection * vec4f(world, 1.0);
  let ndc = clip.xy / clip.w;

  return vec2f(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
}

fn recipeOf(instance: Instance, layer: u32) -> Recipe {
  return recipes[u32(select(instance.look.x, instance.look.y, layer == 1u))];
}

fn blendedRecipe(instance: Instance) -> Recipe {
  let previous = recipeOf(instance, 0u);
  let current = recipeOf(instance, 1u);
  let blend = instance.look.z;

  return Recipe(
    select(previous.shape, current.shape, blend > 0.5),
    mix(previous.glass, current.glass, blend),
    mix(previous.primary, current.primary, blend),
    mix(previous.secondary, current.secondary, blend),
    mix(previous.accent, current.accent, blend),
    mix(previous.average, current.average, blend),
  );
}

@group(1) @binding(0) var shadowTexture: texture_2d<f32>;
@group(1) @binding(1) var causticTexture: texture_2d<f32>;

fn panel(direction: vec3f, center: vec3f, size: vec2f, softness: f32) -> f32 {
  let forward = normalize(center);
  let facing = dot(direction, forward);

  if (facing < 0.1) {
    return 0.0;
  }

  let right = normalize(cross(vec3f(0.0, 1.0, 0.0), forward) + vec3f(1e-4, 0.0, 0.0));
  let up = cross(forward, right);
  let projected = vec2f(dot(direction, right), dot(direction, up)) / facing;
  let corner = min(size.x, size.y) * 0.45;
  let edge = abs(projected) - size + corner;
  let distance = length(max(edge, vec2f(0.0))) + min(max(edge.x, edge.y), 0.0) - corner;
  let falloff = 1.0 - 0.35 * dot(projected / size, projected / size);

  return (1.0 - smoothstep(-softness, softness, distance)) * max(falloff, 0.0);
}

fn studio(direction: vec3f) -> vec3f {
  let height = direction.y;
  let upper = mix(look.horizon.rgb, look.ceiling.rgb, smoothstep(0.05, 0.85, height));
  let base = mix(look.floor.rgb * 0.55, upper, smoothstep(-0.35, 0.05, height)) * look.glow.x;
  let key = panel(direction, frame.light.xyz, vec2f(0.5, 0.36), 0.1);
  let side = panel(direction, vec3f(0.95, 0.22, 0.32), vec2f(0.05, 0.6), 0.025);
  let top = panel(direction, vec3f(0.2, 1.0, 0.35), vec2f(0.55, 0.03), 0.012);
  let flag = panel(direction, vec3f(-0.15, 0.1, 1.0), vec2f(0.22, 0.7), 0.04);

  return base * (1.0 - flag * 0.8) + look.keyColor.rgb * key * look.softbox.x +
    look.fillColor.rgb * (side + top * 0.7) * look.strips.x;
}

fn wallLight(uv: vec2f) -> vec3f {
  let shadow = textureSampleLevel(shadowTexture, bilinear, uv, 0.0);
  let caustic = textureSampleLevel(causticTexture, bilinear, uv, 0.0).rgb;
  let facing = max(frame.light.z, 0.0);
  let key = look.keyColor.rgb * look.key.x * facing * exp(-shadow.rgb * look.shadow.x);
  let occlusion = 1.0 - min(shadow.a * look.aoStrength.x, 0.85);
  let ambient = look.fillColor.rgb * look.ambient.x * occlusion;

  return key + ambient + caustic * look.caustic.x * look.keyColor.rgb * facing;
}

fn backdropAt(point: vec3f) -> vec3f {
  let uv = screenUv(point);
  let center = vec2f(-0.3 * frame.box.x, 0.55 * frame.box.w);
  let falloff = length((point.xy - center) / vec2f(frame.box.x * 1.6, frame.box.w * 1.8));
  let spot = 1.0 + look.fill.x * 0.12 * (1.0 - smoothstep(0.0, 1.0, falloff)) - 0.1 * smoothstep(0.4, 1.3, falloff);

  return frame.backdrop.rgb * wallLight(uv) * spot;
}

fn sphereHit(origin: vec3f, direction: vec3f, center: vec3f, radius: f32) -> f32 {
  let offset = origin - center;
  let along = dot(offset, direction);
  let reach = dot(offset, offset) - radius * radius;
  let discriminant = along * along - reach;

  if (discriminant < 0.0 || (reach > 0.0 && along > 0.0)) {
    return -1.0;
  }

  return -along - sqrt(discriminant);
}

fn neighborColor(index: u32, point: vec3f, direction: vec3f) -> vec3f {
  let instance = instances[index];
  let normal = normalize(point - instance.position.xyz);
  let recipe = blendedRecipe(instance);
  let average = recipe.average;
  let diffuse = max(dot(normal, frame.light.xyz), 0.0) * look.key.x * 0.8 + look.ambient.x;
  let facing = clamp(dot(-direction, normal), 0.0, 1.0);
  let fresnel = 0.04 + 0.96 * pow(1.0 - facing, 5.0);
  let behind = backdropAt(vec3f(point.xy - normal.xy * instance.position.w * 0.6, -frame.box.z));
  let body = mix(behind * recipe.glass.rgb, average.rgb * diffuse, average.a) * mix(0.45, 1.0, smoothstep(0.0, 0.7, facing));

  return mix(body, studio(reflect(direction, normal)), fresnel * 0.7);
}

fn traceOut(origin: vec3f, direction: vec3f, owner: u32) -> vec3f {
  let instance = instances[owner];
  var nearest = 1e9;
  var hit = NO_NEIGHBOR;

  for (var slot = 0u; slot < NEIGHBOR_COUNT; slot++) {
    let other = instance.neighbors[slot];

    if (other == NO_NEIGHBOR) {
      break;
    }

    let neighbor = instances[other].position;
    let distance = sphereHit(origin, direction, neighbor.xyz, neighbor.w);

    if (distance > 1e-4 && distance < nearest) {
      nearest = distance;
      hit = other;
    }
  }

  if (hit != NO_NEIGHBOR) {
    return neighborColor(hit, origin + direction * nearest, direction);
  }

  if (direction.z < -0.01) {
    let distance = (-frame.box.z - origin.z) / direction.z;
    let point = origin + direction * distance;
    let outside = max(abs(point.x) - frame.box.x * 1.15, max(frame.box.y - point.y, point.y - frame.box.w * 1.3));

    return mix(backdropAt(point), studio(direction), smoothstep(0.0, 3.0, outside));
  }

  return studio(direction);
}

fn neighborShade(owner: u32, point: vec3f, normal: vec3f) -> vec2f {
  let instance = instances[owner];
  let light = frame.light.xyz;
  var occlusion = 0.0;
  var shadow = 1.0;

  for (var slot = 0u; slot < NEIGHBOR_COUNT; slot++) {
    let other = instance.neighbors[slot];

    if (other == NO_NEIGHBOR) {
      break;
    }

    let neighbor = instances[other];
    let offset = neighbor.position.xyz - point;
    let distance = length(offset);
    let radius = neighbor.position.w;

    occlusion += radius * radius / max(distance * distance, 1e-4) * max(dot(normal, offset / distance), 0.0);

    let along = dot(offset, light);

    if (along > 0.0) {
      let across = length(offset - light * along);
      let width = along * look.penumbra.x + 0.03;
      let opacity = blendedRecipe(neighbor).average.a;

      shadow *= 1.0 - (1.0 - smoothstep(radius - width, radius + width, across)) * mix(0.55, 1.0, opacity);
    }
  }

  return vec2f(clamp(1.0 - occlusion * 0.5, 0.0, 1.0), shadow);
}

struct Medium {
  color: vec3f,
  transmittance: vec3f,
  clarity: f32,
}

fn glassAbsorption(recipe: Recipe) -> vec3f {
  return -log(clamp(recipe.glass.rgb, vec3f(0.005), vec3f(1.0))) * recipe.glass.a * 0.5;
}

fn insideLight(normal: vec3f, light: vec3f) -> f32 {
  let facing = abs(dot(normal, light));

  return look.interior.x * (look.ambient.x * 0.8 + look.key.x * (0.18 + 0.32 * facing));
}

fn paletteOf(recipe: Recipe, index: u32) -> vec3f {
  let slot = index % 3u;

  if (slot == 0u) {
    return recipe.primary.rgb;
  }

  if (slot == 1u) {
    return recipe.secondary.rgb;
  }

  return recipe.accent.rgb;
}

fn addBubbles(medium: ptr<function, Medium>, start: vec3f, direction: vec3f, chord: f32, seed: f32) {
  let count = u32(2.0 + floor(hash12(vec2f(seed * 91.7, 3.1)) * 6.0 * look.bubbles.x));
  let glow = look.ambient.x + look.key.x * 0.35;

  for (var bubble = 0u; bubble < count; bubble++) {
    let random = hash33(vec3f(seed * 113.1, f32(bubble) * 7.31, 1.7));
    let angle = random.x * TAU;
    let height = random.y * 2.0 - 1.0;
    let ring = sqrt(1.0 - height * height);
    let reach = pow(random.z, 0.6) * 0.8;
    let center = vec3f(cos(angle) * ring, height, sin(angle) * ring) * reach;
    let size = 0.012 + 0.032 * pow(fract(random.x * 17.3 + random.z * 5.1), 2.0);
    let distance = sphereHit(start, direction, center, size);

    if (distance <= 0.0 || distance > chord) {
      continue;
    }

    let normal = normalize(start + direction * distance - center);
    let rim = 1.0 - abs(dot(direction, normal));
    let edge = smoothstep(0.55, 0.95, rim);
    let shine = smoothstep(0.2, 0.7, rim) * (1.0 - smoothstep(0.8, 0.98, rim));

    (*medium).color += (*medium).transmittance * shine * glow * 0.3;
    (*medium).transmittance *= mix(1.0, 0.3, edge);
  }
}

fn catsEye(recipe: Recipe, start: vec3f, direction: vec3f, chord: f32, light: vec3f, seed: f32, absorption: vec3f) -> Medium {
  let count = u32(clamp(recipe.shape.y, 2.0, 6.0));
  let offset = seed * TAU;
  var distances = array<f32, 6>(1e9, 1e9, 1e9, 1e9, 1e9, 1e9);
  var blades = array<u32, 6>(0u, 0u, 0u, 0u, 0u, 0u);
  var hits = 0u;

  for (var blade = 0u; blade < count; blade++) {
    let angle = offset + f32(blade) * TAU / f32(count);
    let normal = vec3f(-sin(angle), 0.0, cos(angle));
    let denominator = dot(direction, normal);

    if (abs(denominator) < 1e-5) {
      continue;
    }

    let distance = -dot(start, normal) / denominator;

    if (distance > 0.0 && distance < chord) {
      distances[hits] = distance;
      blades[hits] = blade;
      hits++;
    }
  }

  for (var outer = 1u; outer < hits; outer++) {
    for (var inner = outer; inner > 0u; inner--) {
      if (distances[inner] < distances[inner - 1u]) {
        let swappedDistance = distances[inner];
        let swappedBlade = blades[inner];

        distances[inner] = distances[inner - 1u];
        blades[inner] = blades[inner - 1u];
        distances[inner - 1u] = swappedDistance;
        blades[inner - 1u] = swappedBlade;
      }
    }
  }

  var medium = Medium(vec3f(0.0), vec3f(1.0), 1.0);

  for (var slot = 0u; slot < hits; slot++) {
    let blade = blades[slot];
    let distance = distances[slot];
    let angle = offset + f32(blade) * TAU / f32(count);
    let outward = vec3f(cos(angle), 0.0, sin(angle));
    let normal = vec3f(-sin(angle), 0.0, cos(angle));
    let point = start + direction * distance;
    let along = dot(point, outward);
    let height = point.y / 0.86;
    let wobble = 1.0 + 0.12 * sin(point.y * 7.0 + f32(blade) * 2.3 + seed * 11.0);
    let petal = 0.4 * wobble * pow(max(1.0 - height * height, 0.0), 1.3);
    let softness = 0.025 + 0.02 * abs(height);
    let coverage = smoothstep(0.0, softness, along) * (1.0 - smoothstep(petal - softness, petal, along));

    if (coverage <= 0.0) {
      continue;
    }

    let fraction = along / max(petal, 1e-3);
    let base = paletteOf(recipe, blade % min(count, 3u));
    let facing = select(normal, -normal, dot(direction, normal) > 0.0);
    let cosine = abs(dot(direction, normal));
    let front = max(dot(facing, light), 0.0);
    let behind = max(-dot(facing, light), 0.0);
    let tone = base * mix(0.42, 1.0, smoothstep(0.0, 0.5, fraction)) * mix(1.0, 0.72, abs(height));
    let grain = 0.9 + 0.1 * sin(along * 70.0 + point.y * 4.0 + f32(blade) * 1.3);
    let shade = look.interior.x * (look.ambient.x * 0.7 + look.key.x * (0.14 + front * 0.36 + behind * 0.3));
    let cut = 1.0 - smoothstep(0.02, 0.2, cosine);
    let rim = smoothstep(0.8, 0.97, fraction) * (1.0 - smoothstep(0.97, 1.0, fraction));
    let sheen = pow(max(dot(reflect(direction, facing), light), 0.0), 28.0) * 0.5 * look.key.x;
    var color = mix(tone * grain * shade, tone * 0.3 * shade, cut * 0.7);

    color += base * rim * 0.3 * look.key.x * look.interior.x + vec3f(sheen * (1.0 - cut));

    let opacity = coverage * mix(0.84, 1.0, 1.0 - cosine);
    let attenuation = exp(-absorption * distance);

    medium.color += medium.transmittance * attenuation * color * opacity;
    medium.transmittance *= 1.0 - opacity;
  }

  medium.transmittance *= exp(-absorption * chord);

  return medium;
}

fn swirlSample(recipe: Recipe, point: vec3f) -> vec4f {
  let count = u32(clamp(recipe.shape.y, 1.0, 6.0));
  let twist = recipe.shape.z;
  let width = recipe.shape.w;
  let radial = length(point);
  let fade = 1.0 - smoothstep(0.78, 0.9, radial);
  var color = vec3f(0.0);
  var density = 0.0;

  for (var ribbon = 0u; ribbon < count; ribbon++) {
    let angle = f32(ribbon) * TAU / f32(count) + twist * point.y + 0.3 * sin(point.y * 3.0 + f32(ribbon) * 1.7);
    let outward = vec2f(cos(angle), sin(angle));
    let along = dot(point.xz, outward);
    let lateral = dot(point.xz, vec2f(-outward.y, outward.x));
    let spread = width * (0.6 + 0.5 * max(along, 0.0));
    let band = (1.0 - smoothstep(spread * 0.55, spread, abs(lateral))) * smoothstep(0.3, 0.42, along);
    let amount = band * fade;

    color += paletteOf(recipe, ribbon) * amount;
    density += amount;
  }

  let core = exp(-dot(point.xz, point.xz) / 0.004) * (1.0 - smoothstep(0.6, 0.8, abs(point.y))) * 0.6;

  color += recipe.accent.rgb * core;
  density += core;

  return vec4f(color / max(density, 1e-4), density * 30.0);
}

fn onionSample(recipe: Recipe, point: vec3f) -> vec4f {
  let radial = length(point);
  let count = max(recipe.shape.y, 2.0) * 3.0;
  let shell = smoothstep(0.56, 0.64, radial) * (1.0 - smoothstep(0.88, 0.94, radial));
  let warp = 0.22 * sin(point.y * 5.0 + point.x * 3.0) + 0.55 * point.y + 0.05 * sin(point.y * 17.0 + point.z * 9.0);
  let segment = (atan2(point.z, point.x) + warp) * count / TAU;
  let cell = floor(segment);
  let index = u32(cell + count * 4.0);
  let random = hash33(vec3f(cell, recipe.shape.y, 3.7));
  let fraction = fract(segment);
  let width = 0.35 + 0.55 * random.x;
  let stripe = smoothstep(0.0, 0.08, fraction) * (1.0 - smoothstep(width - 0.08, width, fraction));
  let streak = 0.6 + 0.4 * sin(point.y * (14.0 + random.y * 20.0) + random.z * 6.0);
  let choice = u32(random.z * 3.99);
  let skin = select(paletteOf(recipe, choice), vec3f(0.93, 0.91, 0.87), choice == 3u);
  let core = 1.0 - smoothstep(0.5, 0.58, radial);
  let coreColor = mix(vec3f(0.92, 0.9, 0.86), recipe.secondary.rgb, 0.2);
  let skinDensity = shell * stripe * streak * mix(0.55, 1.0, random.y);
  let total = skinDensity + core;
  let color = (skin * skinDensity + coreColor * core) / max(total, 1e-4);

  return vec4f(color, skinDensity * 46.0 + core * 60.0);
}

fn oxbloodSample(recipe: Recipe, point: vec3f, seed: f32) -> vec4f {
  let radial = length(point);
  let outward = point / max(radial, 1e-3);
  let shifted = outward + vec3f(seed * 3.1, seed * 1.7, seed * 2.3);
  let warp = sin(shifted.x * 3.1 + shifted.z * 2.3) * 0.6 + sin(shifted.z * 5.7 - shifted.y * 4.1) * 0.3 +
    sin(shifted.y * 9.3 + shifted.x * 7.7) * 0.12;
  let angle = atan2(outward.z, outward.x) + recipe.shape.z * outward.y + warp * 0.8;
  let flame = smoothstep(0.2, 0.6, sin(angle * 2.0) * 0.5 + 0.5 + sin(outward.y * 6.0 + warp * 3.0) * 0.25);
  let streak = 1.0 - smoothstep(0.0, 0.1, abs(sin(angle * 5.0 + warp * 4.0)));
  let layer = smoothstep(0.55, 0.7, radial) * (1.0 - smoothstep(0.86, 0.92, radial));
  let milk = 1.0 - smoothstep(0.84, 0.9, radial);
  let blood = flame * layer;
  let gold = streak * (1.0 - flame) * layer * 0.6;
  let color = (recipe.primary.rgb * blood * 50.0 + recipe.accent.rgb * gold * 30.0 + recipe.secondary.rgb * milk * 5.0) /
    max(blood * 50.0 + gold * 30.0 + milk * 5.0, 1e-4);

  return vec4f(color, blood * 50.0 + gold * 30.0 + milk * 5.0);
}

fn march(recipe: Recipe, start: vec3f, direction: vec3f, chord: f32, light: vec3f, view: vec3f, noise: f32, seed: f32, absorption: vec3f) -> Medium {
  let kind = u32(recipe.shape.x);
  // As many steps as this chord needs at render.x's spacing through
  // the centre: a short chord near the rim takes fewer, about a third less work on average.
  let steps = max(ceil(frame.render.x * chord * 0.5), 2.0);
  let stepLength = chord / steps;
  let halfway = normalize(light + view);
  var medium = Medium(vec3f(0.0), vec3f(1.0), 1.0);
  var distance = stepLength * noise;

  for (var index = 0.0; index < steps; index += 1.0) {
    let point = start + direction * distance;
    var sample = vec4f(0.0);
    var emission = vec3f(0.0);

    if (kind == KIND_SWIRL) {
      sample = swirlSample(recipe, point);
    } else if (kind == KIND_ONIONSKIN) {
      sample = onionSample(recipe, point);
    } else if (kind == KIND_OXBLOOD) {
      sample = oxbloodSample(recipe, point, seed);
    } else {
      let cell = floor(point * 15.0);
      let random = hash33(cell + 0.5);
      let center = (cell + 0.2 + random * 0.6) / 15.0;
      let exists = step(random.z, 0.6);
      let size = 0.007 + 0.009 * random.y;
      let flake = (1.0 - smoothstep(size * 0.6, size, length(point - center))) * exists;
      let tilt = normalize(random * 2.0 - 1.0 + vec3f(0.0, 0.0, 1e-3));
      let sparkle = pow(abs(dot(tilt, halfway)), 140.0) * 70.0 + 0.12;
      let fade = 1.0 - smoothstep(0.8, 0.9, length(point));

      sample = vec4f(recipe.accent.rgb * 0.25, flake * 60.0 * fade);
      emission = recipe.accent.rgb * sparkle * look.key.x;
    }

    let opacity = 1.0 - exp(-sample.a * stepLength);
    let lit = sample.rgb * insideLight(normalize(point + vec3f(1e-4)), light) + emission;

    medium.color += medium.transmittance * lit * opacity;
    medium.transmittance *= exp(-absorption * stepLength) * (1.0 - opacity);
    distance += stepLength;

    if (max(medium.transmittance.r, max(medium.transmittance.g, medium.transmittance.b)) < 0.01) {
      break;
    }
  }

  medium.clarity = 1.0 - smoothstep(0.0, 1.0, luminance(medium.color));

  return medium;
}

fn interior(recipe: Recipe, start: vec3f, direction: vec3f, chord: f32, light: vec3f, view: vec3f, seed: f32, noise: f32) -> Medium {
  let kind = u32(recipe.shape.x);
  let absorption = glassAbsorption(recipe);
  var medium = Medium(vec3f(0.0), exp(-absorption * chord), 1.0);

  if (kind == KIND_CATSEYE) {
    medium = catsEye(recipe, start, direction, chord, light, seed, absorption);
  } else if (kind == KIND_SWIRL || kind == KIND_ONIONSKIN || kind == KIND_AVENTURINE || kind == KIND_OXBLOOD) {
    medium = march(recipe, start, direction, chord, light, view, noise, seed, absorption);
  }

  addBubbles(&medium, start, direction, chord, seed);

  return medium;
}

fn opaqueSurface(recipe: Recipe, point: vec3f, seed: f32) -> vec4f {
  let shifted = point + vec3f(seed * 3.1, seed * 1.7, seed * 2.3);
  let warp = sin(shifted.x * 3.1 + shifted.z * 2.3) * 0.6 + sin(shifted.z * 5.7 - shifted.y * 4.1) * 0.3 +
    sin(shifted.y * 9.3 + shifted.x * 7.7) * 0.12;
  let value = shifted.y * (1.6 + recipe.shape.z) + warp;
  let broad = smoothstep(0.1, 0.95, 0.5 + 0.5 * sin(value * PI * 1.1));
  let fine = 0.5 + 0.5 * sin(value * PI * 4.7 + 1.3 + warp);
  let vein = 1.0 - smoothstep(0.0, 0.035, abs(sin(value * PI * 2.3 + warp * 1.5)));
  let tone = clamp(broad * 0.82 + fine * 0.18, 0.0, 1.0);
  let albedo = mix(mix(recipe.primary.rgb, recipe.secondary.rgb, tone), recipe.accent.rgb, vein * 0.45);

  return vec4f(albedo, 0.15);
}


struct SplatOutput {
  @builtin(position) position: vec4f,
  @location(0) world: vec3f,
  @location(1) @interpolate(flat) index: u32,
}

struct SplatTargets {
  @location(0) shadow: vec4f,
  @location(1) caustic: vec4f,
}

fn wallOffset(center: vec3f) -> vec2f {
  let light = frame.light.xyz;
  let distance = (center.z + frame.box.z) / max(light.z, 0.05);

  return -light.xy * distance;
}

@vertex
fn vsSplat(@builtin(vertex_index) vertex: u32, @builtin(instance_index) index: u32) -> SplatOutput {
  let instance = instances[index];
  let center = instance.position.xyz;
  let radius = instance.position.w;
  let offset = wallOffset(center);
  let corner = vec2f(f32(vertex & 1u), f32((vertex >> 1u) & 1u)) * 2.0 - 1.0;
  let middle = center.xy + offset * 0.5;
  let half = vec2f(radius * 2.6) + abs(offset) * 0.5;
  let world = vec3f(middle + corner * half, -frame.box.z);
  var out: SplatOutput;

  out.position = frame.viewProjection * vec4f(world, 1.0);
  out.world = world;
  out.index = index;

  return out;
}

@fragment
fn fsSplat(in: SplatOutput) -> SplatTargets {
  let instance = instances[in.index];
  let recipe = blendedRecipe(instance);
  let center = instance.position.xyz;
  let radius = instance.position.w;
  let light = frame.light.xyz;
  let toCenter = center - in.world;
  let distance = length(toCenter);
  let along = dot(toCenter, light);
  let across = length(toCenter - light * along);
  let width = max(along, 0.0) * look.penumbra.x + 0.04 * radius;
  let disc = (1.0 - smoothstep(radius - width, radius + width, across)) * step(0.0, along);
  let opacity = recipe.average.a;
  let tint = clamp(pow(recipe.glass.rgb, vec3f(recipe.glass.a * 0.8)), vec3f(0.02), vec3f(1.0));
  let glassDepth = -log(tint) + vec3f(0.9);
  let depth = mix(glassDepth, vec3f(3.0), opacity) * disc;
  let reach = 1.0 - smoothstep(radius * 1.6, radius * 2.6, length(in.world.xy - center.xy));
  let occlusion = radius * radius / max(distance * distance, 1e-4) * max(toCenter.z / distance, 0.0) * reach;
  let focal = radius * look.ior.x / (2.0 * (look.ior.x - 1.0));
  let blur = abs(along - focal) / focal;
  let spot = radius * clamp(0.16 + blur * 0.7, 0.16, 1.0);
  let concentration = min(1.0 / (spot * spot / (radius * radius)), 18.0);
  let causticShape = exp(-across * across / (spot * spot)) * step(0.0, along);
  let ring = exp(-pow((across - radius * 0.82) / (radius * 0.08), 2.0)) * 0.12 * step(0.0, along);
  let causticColor = tint * mix(vec3f(1.0), recipe.average.rgb * 1.6, clamp(recipe.shape.w, 0.0, 1.0)) * (1.0 - opacity);
  let caustic = causticColor * (causticShape * concentration * 0.09 + ring);

  return SplatTargets(vec4f(depth, occlusion), vec4f(caustic, 1.0));
}

struct BackdropOutput {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
}

struct SceneTargets {
  @location(0) color: vec4f,
  @location(1) depth: vec4f,
  @location(2) motion: vec4f,
}

@vertex
fn vsBackdrop(@builtin(vertex_index) index: u32) -> BackdropOutput {
  let corner = vec2f(f32((index << 1u) & 2u), f32(index & 2u));
  var out: BackdropOutput;

  out.position = vec4f(corner * 2.0 - 1.0, 1.0, 1.0);
  out.uv = vec2f(corner.x, 1.0 - corner.y);

  return out;
}

fn eyeRay(uv: vec2f) -> vec3f {
  let ndc = vec2f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);
  let far = frame.inverseViewProjection * vec4f(ndc, 1.0, 1.0);

  return normalize(far.xyz / far.w - frame.camera.xyz);
}

@fragment
fn fsBackdrop(in: BackdropOutput) -> SceneTargets {
  let direction = eyeRay(in.uv);
  let distance = (-frame.box.z - frame.camera.z) / direction.z;
  let point = frame.camera.xyz + direction * distance;
  let color = backdropAt(point);

  return SceneTargets(vec4f(color, 1.0), vec4f(1.0), vec4f(0.0));
}

struct MarbleOutput {
  @builtin(position) position: vec4f,
  @location(0) world: vec3f,
  @location(1) @interpolate(flat) index: u32,
}

struct MarbleTargets {
  @location(0) color: vec4f,
  @location(1) depth: vec4f,
  @location(2) motion: vec4f,
  @builtin(frag_depth) fragmentDepth: f32,
}

@vertex
fn vsMarble(@builtin(vertex_index) vertex: u32, @builtin(instance_index) index: u32) -> MarbleOutput {
  let instance = instances[index];
  let center = instance.position.xyz;
  let radius = instance.position.w;
  let toEye = frame.camera.xyz - center;
  let distance = length(toEye);
  let forward = toEye / distance;
  let right = normalize(cross(vec3f(0.0, 1.0, 0.0), forward));
  let up = cross(forward, right);
  let half = radius * distance / sqrt(max(distance * distance - radius * radius, 1e-4)) * 1.04;
  let corner = vec2f(f32(vertex & 1u), f32((vertex >> 1u) & 1u)) * 2.0 - 1.0;
  let world = center + (right * corner.x + up * corner.y) * half;
  var out: MarbleOutput;

  out.position = frame.viewProjection * vec4f(world, 1.0);
  out.world = world;
  out.index = index;

  return out;
}

fn fresnel(cosine: f32, ior: f32) -> f32 {
  let base = pow((ior - 1.0) / (ior + 1.0), 2.0);

  return base + (1.0 - base) * pow(1.0 - clamp(cosine, 0.0, 1.0), 5.0);
}

fn exitChord(start: vec3f, direction: vec3f, center: vec3f) -> f32 {
  return max(-2.0 * dot(start - center, direction), 0.0);
}

fn shadeGlass(index: u32, recipe: Recipe, point: vec3f, normal: vec3f, direction: vec3f, noise: f32) -> vec3f {
  let instance = instances[index];
  let center = instance.position.xyz;
  let radius = instance.position.w;
  let rotation = instance.orientation;
  let ior = look.ior.x;
  let facing = dot(-direction, normal);
  let reflectance = fresnel(facing, ior);
  let reflection = traceOut(point, reflect(direction, normal), index);
  let inside = refract(direction, normal, 1.0 / ior);
  let chord = exitChord(point, inside, center);
  let exitPoint = point + inside * chord;
  let exitNormal = (exitPoint - center) / radius;
  let localStart = unrotate(rotation, point - center) / radius;
  let localDirection = unrotate(rotation, inside);
  let localLight = unrotate(rotation, frame.light.xyz);
  let localView = unrotate(rotation, -direction);
  let medium = interior(recipe, localStart, localDirection, chord / radius, localLight, localView, instance.previous.w, noise);
  let leaving = refract(inside, -exitNormal, ior);
  let exitCosine = dot(inside, exitNormal);
  let isTrapped = dot(leaving, leaving) < 1e-6;
  let exitReflectance = select(fresnel(exitCosine, ior), 1.0, isTrapped);
  var behind = vec3f(0.0);

  if (!isTrapped) {
    behind = traceOut(exitPoint, leaving, index);
  }

  let bounce = reflect(inside, exitNormal);
  let bounceChord = exitChord(exitPoint, bounce, center);
  let bouncePoint = exitPoint + bounce * bounceChord;
  let bounceNormal = (bouncePoint - center) / radius;
  let bounceLeaving = refract(bounce, -bounceNormal, ior);
  let bounceLight = select(studio(bounceLeaving), studio(reflect(bounce, bounceNormal)) * 0.4, dot(bounceLeaving, bounceLeaving) < 1e-6);
  let tint = medium.transmittance * medium.transmittance;
  let transmitted = medium.color + medium.transmittance * ((1.0 - exitReflectance) * behind + exitReflectance * bounceLight * tint * medium.clarity);
  let shade = neighborShade(index, point, normal);
  let halfway = normalize(frame.light.xyz - direction);
  let glint = pow(max(dot(normal, halfway), 0.0), 1800.0) * 40.0 * shade.y;

  let focus = pow(max(dot(exitNormal, -frame.light.xyz), 0.0), 8.0) * look.caustic.x * 0.18 * look.key.x * shade.y;
  let glow = look.keyColor.rgb * focus * medium.transmittance * medium.clarity;

  let rim = 1.0 - pow(1.0 - clamp(facing, 0.0, 1.0), 1.7) * look.rim.x;

  return reflection * reflectance + (transmitted * rim + glow) * (1.0 - reflectance) + look.keyColor.rgb * glint;
}

fn shadeOpaque(index: u32, recipe: Recipe, point: vec3f, normal: vec3f, direction: vec3f) -> vec3f {
  let instance = instances[index];
  let center = instance.position.xyz;
  let radius = instance.position.w;
  let local = unrotate(instance.orientation, point - center) / radius;
  let surface = opaqueSurface(recipe, local, instance.previous.w);
  let shade = neighborShade(index, point, normal);
  let light = frame.light.xyz;
  let wrap = clamp((dot(normal, light) + surface.a) / (1.0 + surface.a), 0.0, 1.0);
  let up = normal.y * 0.5 + 0.5;
  let ambient = mix(look.floor.rgb * 0.7, look.fillColor.rgb, up) * look.ambient.x * shade.x;
  let diffuse = surface.rgb * (look.keyColor.rgb * look.key.x * wrap * shade.y + ambient);
  let facing = dot(-direction, normal);
  let reflectance = fresnel(facing, 1.5);
  let reflection = traceOut(point, reflect(direction, normal), index) * mix(0.35, 1.0, shade.x);
  let halfway = normalize(light - direction);
  let glint = pow(max(dot(normal, halfway), 0.0), 1400.0) * 30.0 * shade.y;

  return diffuse * (1.0 - reflectance) + reflection * reflectance + look.keyColor.rgb * glint;
}

@fragment
fn fsMarble(in: MarbleOutput) -> MarbleTargets {
  let instance = instances[in.index];
  let center = instance.position.xyz;
  let radius = instance.position.w;
  let eye = frame.camera.xyz;
  let direction = normalize(in.world - eye);
  let distance = sphereHit(eye, direction, center, radius);

  if (distance <= 0.0) {
    discard;
  }

  let point = eye + direction * distance;
  let normal = (point - center) / radius;
  let pixel = in.position.xy;
  let noise = fract(hash12(pixel) + frame.render.y * 0.6180339);
  let blend = instance.look.z;
  let isBlending = blend > 0.0 && blend < 1.0;
  let firstLayer = select(0u, 1u, blend >= 1.0);
  let layers = select(1u, 2u, isBlending);
  var color = vec3f(0.0);

  for (var layer = 0u; layer < layers; layer++) {
    let recipe = recipeOf(instance, firstLayer + layer);
    let weight = select(1.0, select(1.0 - blend, blend, layer == 1u), isBlending);
    var shaded = vec3f(0.0);

    if (u32(recipe.shape.x) == KIND_ONYX) {
      shaded = shadeOpaque(in.index, recipe, point, normal, direction);
    } else {
      shaded = shadeGlass(in.index, recipe, point, normal, direction, noise);
    }

    color += shaded * weight;
  }

  if (frame.render.z > 0.5) {
    color = select(color * vec3f(0.2, 0.3, 1.0), color * vec3f(1.0, 0.15, 0.1), instance.look.w > 0.5);
  }

  let clip = frame.viewProjection * vec4f(point, 1.0);
  let local = unrotate(instance.orientation, point - center);
  let previousPoint = instance.previous.xyz + rotate(instance.previousOrientation, local);
  let motion = screenUv(point) - previousUv(previousPoint);

  return MarbleTargets(vec4f(color, 1.0), vec4f(clip.z / clip.w), vec4f(motion, 0.0, 0.0), clip.z / clip.w);
}

fn previousUv(world: vec3f) -> vec2f {
  let clip = frame.previousViewProjection * vec4f(world, 1.0);
  let ndc = clip.xy / clip.w;

  return vec2f(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
}

// ---- Shading what changed, at the canvas's own pixels
//
// fsVisible records which marble each pixel sees (0 the paper, i + 1 marble i). A marble is
// stale when it, or one of the neighbours it reflects and takes shadow from, has moved or
// turned a quarter of a pixel since it was last shaded, or has changed colour (markMoved,
// markStale). A stale marble is shaded afresh at every pixel, and nothing is carried over
// from earlier frames, so nothing trails. Where the GPU cannot keep up with that
// (frame.backdrop.w, set from GPU time), it is shaded once per 2x2 block instead (fsCoarse)
// and rebuilt at every pixel from its own samples only: while it moves, its interior is
// drawn at half resolution, which motion hides. Once it holds still it is shaded at every pixel again, a
// quarter of the pixels each frame so stopping never costs a long frame, and gathers
// frame.render.y samples in all, each from another point of the pixel and another offset
// into the interior march, so its grain averages away and its interior lines come out
// anti-aliased; then it costs nothing. The paper is cheap and always shaded. Silhouettes
// are anti-aliased exactly, from each sphere's own outline (fsEdge), at full resolution
// whether a marble moves or not.

const STALE_PIXELS = 0.25;

@group(1) @binding(2) var visible: texture_2d<u32>;
@group(1) @binding(3) var previousVisible: texture_2d<u32>;
@group(1) @binding(4) var previousShaded: texture_2d<f32>;
@group(1) @binding(5) var<storage, read> stale: array<u32>;
@group(1) @binding(6) var shaded: texture_2d<f32>;
@group(1) @binding(7) var<storage, read_write> shadedPose: array<vec4f>;
@group(1) @binding(8) var<storage, read_write> moved: array<u32>;
@group(1) @binding(9) var<storage, read_write> staleOut: array<u32>;
@group(1) @binding(10) var coarse: texture_2d<f32>;

// Pixels per world unit at a distance of 1 from the eye, over that distance.
fn pixelsPerUnit(distance: f32) -> f32 {
  return frame.render.w / max(distance, 1e-3);
}

@compute @workgroup_size(64)
fn markMoved(@builtin(global_invocation_id) id: vec3u) {
  let index = id.x;

  if (index >= arrayLength(&moved)) {
    return;
  }

  let instance = instances[index];
  let position = shadedPose[index * 3u];
  let orientation = shadedPose[index * 3u + 1u];
  let colour = shadedPose[index * 3u + 2u];
  let scale = pixelsPerUnit(distance(frame.camera.xyz, instance.position.xyz));
  let shift = distance(position.xyz, instance.position.xyz) * scale;
  let turn = 2.0 * acos(clamp(abs(dot(orientation, instance.orientation)), 0.0, 1.0)) * instance.position.w * scale;
  let recoloured = any(abs(colour.xyz - instance.look.xyz) > vec3f(1e-4));

  moved[index] = select(0u, 1u, shift > STALE_PIXELS || turn > STALE_PIXELS || recoloured || frame.light.w > 0.5);
}

@compute @workgroup_size(64)
fn markStale(@builtin(global_invocation_id) id: vec3u) {
  let index = id.x;

  if (index >= arrayLength(&moved)) {
    return;
  }

  let instance = instances[index];
  var isStale = moved[index] == 1u;

  for (var slot = 0u; slot < NEIGHBOR_COUNT; slot++) {
    let other = instance.neighbors[slot];

    if (other == NO_NEIGHBOR) {
      break;
    }

    if (moved[other] == 1u) {
      isStale = true;
    }
  }

  staleOut[index] = select(0u, 1u, isStale);

  if (isStale) {
    shadedPose[index * 3u] = instance.position;
    shadedPose[index * 3u + 1u] = instance.orientation;
    shadedPose[index * 3u + 2u] = instance.look;
  }
}

struct VisibleTargets {
  @location(0) index: u32,
  @builtin(frag_depth) depth: f32,
}

@fragment
fn fsVisible(in: MarbleOutput) -> VisibleTargets {
  let instance = instances[in.index];
  let eye = frame.camera.xyz;
  let direction = normalize(in.world - eye);
  let distance = sphereHit(eye, direction, instance.position.xyz, instance.position.w);

  if (distance <= 0.0) {
    discard;
  }

  let clip = frame.viewProjection * vec4f(eye + direction * distance, 1.0);

  return VisibleTargets(in.index + 1u, clip.z / clip.w);
}

fn rayThrough(pixel: vec2f) -> vec3f {
  return eyeRay(pixel * frame.resolution.zw);
}

// Interleaved gradient noise: an even spread of march offsets from pixel to pixel.
fn interleaved(pixel: vec2f) -> f32 {
  return fract(52.9829189 * fract(dot(pixel, vec2f(0.06711056, 0.00583715))));
}

// fsMarble's shading for one ray, without its depth and motion outputs. A ray through a
// part of the pixel just past the rim shades the rim itself; fsEdge decides how much of
// the pixel that is.
fn shadeMarbleAt(index: u32, direction: vec3f, noise: f32) -> vec3f {
  let instance = instances[index];
  let center = instance.position.xyz;
  let radius = instance.position.w;
  let eye = frame.camera.xyz;
  var distance = sphereHit(eye, direction, center, radius);

  if (distance <= 0.0) {
    distance = max(dot(center - eye, direction), 0.0);
  }

  let normal = normalize(eye + direction * distance - center);
  let point = center + normal * radius;
  let blend = instance.look.z;
  let isBlending = blend > 0.0 && blend < 1.0;
  let firstLayer = select(0u, 1u, blend >= 1.0);
  let layers = select(1u, 2u, isBlending);
  var color = vec3f(0.0);

  for (var layer = 0u; layer < layers; layer++) {
    let recipe = recipeOf(instance, firstLayer + layer);
    let weight = select(1.0, select(1.0 - blend, blend, layer == 1u), isBlending);
    var surface = vec3f(0.0);

    if (u32(recipe.shape.x) == KIND_ONYX) {
      surface = shadeOpaque(index, recipe, point, normal, direction);
    } else {
      surface = shadeGlass(index, recipe, point, normal, direction, noise);
    }

    color += surface * weight;
  }

  if (frame.render.z > 0.5) {
    color = select(color * vec3f(0.2, 0.3, 1.0), color * vec3f(1.0, 0.15, 0.1), instance.look.w > 0.5);
  }

  return color;
}

// One sample per 2x2 block, at the block's middle, of the marble in front there, if that
// marble is stale. .a holds the marble (index + 1), so fsResolve only ever rebuilds a
// marble from its own samples.
@fragment
fn fsCoarse(in: BackdropOutput) -> @location(0) vec4f {
  if (frame.backdrop.w < 0.5) {
    return vec4f(0.0);
  }

  let size = vec2i(textureDimensions(visible));
  let corner = vec2i(in.position.xy) * 2;
  let middle = vec2f(corner) + 1.0;
  let direction = rayThrough(middle);
  let eye = frame.camera.xyz;
  var corners = array<vec2i, 4>(vec2i(0, 0), vec2i(1, 0), vec2i(0, 1), vec2i(1, 1));
  var best = 0u;
  var nearest = 1e9;

  for (var k = 0; k < 4; k++) {
    let seen = textureLoad(visible, min(corner + corners[k], size - vec2i(1)), 0).r;

    if (seen == 0u || seen == best) {
      continue;
    }

    let instance = instances[seen - 1u];
    let distance = sphereHit(eye, direction, instance.position.xyz, instance.position.w);

    if (distance > 0.0 && distance < nearest) {
      nearest = distance;
      best = seen;
    }
  }

  if (best == 0u || stale[best - 1u] == 0u) {
    return vec4f(0.0);
  }

  return vec4f(shadeMarbleAt(best - 1u, direction, interleaved(in.position.xy)), f32(best));
}

@fragment
fn fsResolve(in: BackdropOutput) -> @location(0) vec4f {
  let pixel = vec2i(in.position.xy);
  let seen = textureLoad(visible, pixel, 0).r;

  if (seen == 0u) {
    let direction = rayThrough(in.position.xy);
    let distance = (-frame.box.z - frame.camera.z) / direction.z;

    return vec4f(backdropAt(frame.camera.xyz + direction * distance), 0.0);
  }

  let index = seen - 1u;
  let before = textureLoad(previousShaded, pixel, 0);
  let isKept = frame.light.w < 0.5 && stale[index] == 0u && textureLoad(previousVisible, pixel, 0).r == seen;
  let count = select(0.0, before.a, isKept);

  if (!isKept && frame.backdrop.w < 0.5) {
    // Moving, with the GPU to spare: shaded afresh at the pixel's centre.
    return vec4f(shadeMarbleAt(index, rayThrough(in.position.xy), interleaved(in.position.xy)), 1.0);
  }

  if (!isKept) {
    // Moving, on a GPU that cannot keep up: rebuilt from this marble's own block samples around the pixel (bilinear),
    // or shaded here where none fell on it (a sliver at its edge).
    let position = in.position.xy * 0.5 - 0.5;
    let base = vec2i(floor(position));
    let fraction = position - vec2f(base);
    let limit = vec2i(textureDimensions(coarse)) - vec2i(1);
    var sum = vec3f(0.0);
    var total = 0.0;

    for (var k = 0; k < 4; k++) {
      let cell = vec2i(k & 1, k >> 1u);
      let sample = textureLoad(coarse, clamp(base + cell, vec2i(0), limit), 0);

      if (u32(sample.a + 0.5) == seen) {
        let weight = select(1.0 - fraction.x, fraction.x, cell.x == 1) * select(1.0 - fraction.y, fraction.y, cell.y == 1) + 1e-4;

        sum += sample.rgb * weight;
        total += weight;
      }
    }

    if (total > 0.0) {
      return vec4f(sum / total, 0.0);
    }

    return vec4f(shadeMarbleAt(index, rayThrough(in.position.xy), interleaved(in.position.xy)), 0.0);
  }

  // Still: a quarter of the pixels gather a sample each frame, in turn.
  let phase = (u32(pixel.x) & 1u) + 2u * (u32(pixel.y) & 1u);

  if (count >= frame.render.y || phase != u32(frame.camera.w) % 4u) {
    return before;
  }

  // The first sample is the pixel's centre; the rest spread over the pixel (an R2
  // sequence) and step the interior march through other offsets.
  let offset = select(vec2f(0.0), fract(count * vec2f(0.7548776662, 0.5698402910)) - 0.5, count > 0.0);
  let noise = fract(interleaved(in.position.xy) + count * 0.6180339);
  let color = shadeMarbleAt(index, rayThrough(in.position.xy + offset), noise);

  return vec4f(mix(before.rgb, color, 1.0 / (count + 1.0)), count + 1.0);
}

// Signed distance, in pixels, from a pixel's centre to marble index's outline: negative
// inside it.
fn outline(index: u32, pixel: vec2f) -> f32 {
  let instance = instances[index];
  let direction = rayThrough(pixel);
  let toCenter = instance.position.xyz - frame.camera.xyz;
  let along = dot(toCenter, direction);
  let across = length(toCenter - direction * along);

  return (across - instance.position.w) * pixelsPerUnit(along);
}

// Each pixel on an outline takes the colour across it in proportion to how much of the
// pixel lies beyond the outline: what a box-filtered render of the spheres would give.
@fragment
fn fsEdge(in: BackdropOutput) -> @location(0) vec4f {
  let pixel = vec2i(in.position.xy);
  let size = vec2i(textureDimensions(visible));
  let mine = textureLoad(visible, pixel, 0).r;
  let color = textureLoad(shaded, pixel, 0).rgb;
  var steps = array<vec2i, 4>(vec2i(1, 0), vec2i(-1, 0), vec2i(0, 1), vec2i(0, -1));
  var best = 0.0;
  var across = color;

  for (var step = 0; step < 4; step++) {
    let near = clamp(pixel + steps[step], vec2i(0), size - vec2i(1));
    let theirs = textureLoad(visible, near, 0).r;

    if (theirs == mine) {
      continue;
    }

    var fraction = 0.0;

    if (theirs != 0u && (mine == 0u || outline(theirs - 1u, in.position.xy) >= 0.0)) {
      // Theirs is in front: the part of this pixel inside its outline.
      fraction = clamp(0.5 - outline(theirs - 1u, in.position.xy), 0.0, 1.0);
    } else if (mine != 0u) {
      // Mine is in front: the part of this pixel outside its outline.
      fraction = clamp(0.5 + outline(mine - 1u, in.position.xy), 0.0, 1.0);
    }

    if (fraction > best) {
      best = fraction;
      across = textureLoad(shaded, near, 0).rgb;
    }
  }

  return vec4f(mix(color, across, best), 1.0);
}
`

const PHYSICS_WGSL = /* wgsl */ `struct Params {
  world: vec4f,
  contact: vec4f,
  motion: vec4f,
  bounds: vec4f,
  pointer: vec4f,
  pointerVelocity: vec4f,
  field: vec4f,
  gravity: vec4f,
  wave: vec4f,
  sleep: vec4f,
  extra: vec4f,
  counts: vec4u,
}

struct Body {
  position: vec4f,
  velocity: vec4f,
  spin: vec4f,
  orientation: vec4f,
  state: vec4f,
}

struct Contact {
  normal: vec3f,
  separation: f32,
  other: u32,
  approach: f32,
  pad0: f32,
  pad1: f32,
}

struct Instance {
  position: vec4f,
  orientation: vec4f,
  previous: vec4f,
  previousOrientation: vec4f,
  look: vec4f,
  neighbors: array<u32, 8>,
}

const NEIGHBOR_COUNT = 8u;
const NO_NEIGHBOR = 0xffffffffu;

fn rotate(rotation: vec4f, value: vec3f) -> vec3f {
  let twice = 2.0 * cross(rotation.xyz, value);

  return value + rotation.w * twice + cross(rotation.xyz, twice);
}

fn unrotate(rotation: vec4f, value: vec3f) -> vec3f {
  return rotate(vec4f(-rotation.xyz, rotation.w), value);
}


@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read_write> bodies: array<Body>;
@group(0) @binding(2) var<storage, read_write> contacts: array<Contact>;
@group(0) @binding(3) var<storage, read_write> deltas: array<vec4f>;
@group(0) @binding(4) var<storage, read_write> cellCounts: array<atomic<u32>>;
@group(0) @binding(5) var<storage, read_write> cellItems: array<u32>;
@group(0) @binding(6) var<storage, read_write> instances: array<Instance>;
@group(0) @binding(7) var<uniform> choices: array<vec4f, 4>;

const CELL_CAPACITY = 12u;
const CONTACT_CAPACITY = 16u;
const NONE = 0xffffffffu;
const STATIC = 0xfffffffeu;
const POINTER = 0xfffffffdu;

fn cellOf(position: vec3f) -> vec3i {
  return vec3i(floor(position / params.world.z));
}

fn hashCell(cell: vec3i) -> u32 {
  let x = bitcast<u32>(cell.x) * 73856093u;
  let y = bitcast<u32>(cell.y) * 19349663u;
  let z = bitcast<u32>(cell.z) * 83492791u;

  return (x ^ y ^ z) & params.counts.y;
}

fn hash11(value: u32) -> f32 {
  var state = value * 747796405u + 2891336453u;

  state = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;

  return f32((state >> 22u) ^ state) / 4294967295.0;
}

fn isAsleep(body: Body) -> bool {
  return body.state.x >= params.sleep.y;
}

fn gravityDirection() -> vec3f {
  let gravity = params.gravity.xyz;
  let strength = length(gravity);

  return select(vec3f(0.0, -1.0, 0.0), gravity / strength, strength > 1e-3);
}

fn pointerReach(position: vec3f) -> f32 {
  return length(position.xy - params.pointer.xy);
}

@compute @workgroup_size(64)
fn integrate(@builtin(global_invocation_id) id: vec3u) {
  let index = id.x;

  if (index >= params.counts.x) {
    return;
  }

  var body = bodies[index];
  let step = params.world.x;
  let radius = body.position.w;
  let seed = u32(body.state.y * 65535.0) * 7u + index * 13u + params.counts.z * 7919u;
  var velocity = body.velocity.xyz;
  var spin = body.spin.xyz;
  let energy = dot(velocity, velocity) + dot(spin, spin) * radius * radius;
  let isTouching = body.state.w % 100.0 > 0.5;
  let isPropped = body.state.w % 1000.0 >= 100.0;
  let isSupported = body.state.w >= 1000.0;
  let isNearPointer = params.pointer.w > 0.05 && pointerReach(body.position.xyz) < params.field.x + radius;
  let isWoken = (params.counts.w & 1u) != 0u || isNearPointer;

  if (isWoken) {
    body.state.x = 0.0;
  } else if (energy < params.sleep.x * params.sleep.x && isTouching && isSupported && !isPropped) {
    body.state.x += step;
  } else if (energy < params.sleep.x * params.sleep.x * 16.0 && isTouching) {
    body.state.x = max(body.state.x - step * 0.5, 0.0);
  } else {
    body.state.x = 0.0;
  }

  if (isAsleep(body)) {
    body.velocity = vec4f(0.0, 0.0, 0.0, body.velocity.w);
    body.spin = vec4f(0.0, 0.0, 0.0, body.spin.w);
    bodies[index] = body;
    return;
  }

  if (isTouching && isSupported && energy < params.sleep.x * params.sleep.x) {
    velocity = vec3f(0.0);
    spin = vec3f(0.0);
  }

  let orientation = body.orientation;
  let turn = vec4f(spin * orientation.w + cross(spin, orientation.xyz), -dot(spin, orientation.xyz)) * 0.5 * step;

  body.position = vec4f(body.position.xyz + velocity * step, radius);
  body.orientation = normalize(orientation + turn);

  velocity += params.gravity.xyz * step;

  let pointer = params.pointer;
  let field = params.field;
  let away = body.position.xy - pointer.xy;
  let distance = length(away);
  let falloff = (1.0 - smoothstep(0.0, field.x, distance)) * pointer.w * params.pointerVelocity.z;

  if (falloff > 0.0) {
    let pointerVelocity = params.pointerVelocity.xy;
    let moving = smoothstep(0.3, 4.0, length(pointerVelocity));
    let direction = away / max(distance, 1e-4);
    let sweep = (pointerVelocity * field.z - velocity.xy) * min(1.0, field.w * step) * moving;

    velocity += vec3f((sweep + direction * field.y * falloff * step) * falloff, 0.0);
  }

  if (params.gravity.w > 0.0) {
    spin += (vec3f(hash11(seed + 3u), hash11(seed + 4u), hash11(seed + 6u)) - 0.5) * params.gravity.w / radius;
    velocity.z += (hash11(seed + 7u) - 0.5) * params.gravity.w * 0.3;
  }

  let threshold = params.sleep.x * params.sleep.x;
  let calm = select(0.0, 1.0 - smoothstep(threshold, threshold * 25.0, energy), isTouching) * params.sleep.w;

  velocity /= 1.0 + (params.motion.x + calm) * step;
  spin /= 1.0 + (params.motion.y + select(0.0, params.bounds.w, isTouching) + calm * 2.0) * step;

  let speed = length(velocity);

  velocity *= min(1.0, params.motion.z / max(speed, 1e-6));
  body.velocity = vec4f(velocity, body.velocity.w);
  body.spin = vec4f(spin, body.spin.w);
  bodies[index] = body;
}

@compute @workgroup_size(64)
fn clear(@builtin(global_invocation_id) id: vec3u) {
  if (id.x <= params.counts.y) {
    atomicStore(&cellCounts[id.x], 0u);
  }
}

@compute @workgroup_size(64)
fn insert(@builtin(global_invocation_id) id: vec3u) {
  let index = id.x;

  if (index >= params.counts.x) {
    return;
  }

  let bucket = hashCell(cellOf(bodies[index].position.xyz));
  let slot = atomicAdd(&cellCounts[bucket], 1u);

  if (slot < CELL_CAPACITY) {
    cellItems[bucket * CELL_CAPACITY + slot] = index;
  }
}

@compute @workgroup_size(64)
fn detect(@builtin(global_invocation_id) id: vec3u) {
  let index = id.x;

  if (index >= params.counts.x) {
    return;
  }

  var body = bodies[index];
  let position = body.position.xyz;
  let radius = body.position.w;
  let margin = params.world.w;
  let home = cellOf(position);
  let base = index * CONTACT_CAPACITY;
  let down = gravityDirection();
  let isSleeping = isAsleep(body);
  var count = 0u;
  var isSupported = length(params.gravity.xyz) < 1e-3;
  var shouldWake = false;
  var touching = 0.0;
  var isPropped = false;

  for (var z = -1; z <= 1; z++) {
    for (var y = -1; y <= 1; y++) {
      for (var x = -1; x <= 1; x++) {
        let cell = home + vec3i(x, y, z);
        let bucket = hashCell(cell);
        let items = min(atomicLoad(&cellCounts[bucket]), CELL_CAPACITY);

        for (var slot = 0u; slot < items && count < CONTACT_CAPACITY - 10u; slot++) {
          let other = cellItems[bucket * CELL_CAPACITY + slot];

          if (other == index) {
            continue;
          }

          let neighbor = bodies[other];
          let delta = neighbor.position.xyz - position;
          let reach = radius + neighbor.position.w;
          let distance2 = dot(delta, delta);

          if (distance2 >= (reach + margin) * (reach + margin) || distance2 < 1e-12 || any(cellOf(neighbor.position.xyz) != cell)) {
            continue;
          }

          let distance = sqrt(distance2);
          let normal = delta / distance;
          let approach = dot(body.velocity.xyz - neighbor.velocity.xyz, normal);

          contacts[base + count] = Contact(normal, distance - reach, other, approach, 0.0, 0.0);
          count++;

          if (distance - reach < margin) {
            touching += 1.0;
          }

          if (dot(normal, down) > 0.25) {
            isSupported = true;

            if (!isAsleep(neighbor)) {
              isPropped = true;
            }
          }

          if (isSleeping && !isAsleep(neighbor)) {
            let relative = length(neighbor.velocity.xyz) + abs(approach);

            if (relative > params.sleep.z) {
              shouldWake = true;
            }
          }
        }
      }
    }
  }

  let bounds = params.bounds;
  let walls = array<vec4f, 6>(
    vec4f(0.0, -1.0, 0.0, position.y - bounds.y),
    vec4f(0.0, 1.0, 0.0, params.world.y - position.y),
    vec4f(1.0, 0.0, 0.0, bounds.x - position.x),
    vec4f(-1.0, 0.0, 0.0, position.x + bounds.x),
    vec4f(0.0, 0.0, 1.0, bounds.z - position.z),
    vec4f(0.0, 0.0, -1.0, position.z + bounds.z),
  );

  for (var wall = 0u; wall < 6u; wall++) {
    let separation = walls[wall].w - radius;

    if (separation < margin) {
      let normal = walls[wall].xyz;

      contacts[base + count] = Contact(normal, separation, STATIC, dot(body.velocity.xyz, normal), 0.0, 0.0);
      count++;

      if (separation < margin) {
        touching += 1.0;
      }

      if (dot(normal, down) > 0.25) {
        isSupported = true;
      }
    }
  }

  let pointer = params.pointer;
  let toward = vec3f(pointer.xy - position.xy, 0.0);
  let gap = length(toward);
  let separation = gap - pointer.z - radius;

  if (pointer.w > 0.01 && separation < margin && gap > 1e-6) {
    let normal = toward / gap;

    contacts[base + count] = Contact(normal, separation, POINTER, dot(body.velocity.xyz - vec3f(params.pointerVelocity.xy, 0.0), normal), 0.0, 0.0);
    count++;
    shouldWake = true;
  }

  if (count < CONTACT_CAPACITY) {
    contacts[base + count].other = NONE;
  }

  if (isSleeping && (shouldWake || !isSupported)) {
    body.state.x = 0.0;
  }

  body.state.w = touching + select(0.0, 100.0, isPropped) + select(0.0, 1000.0, isSupported);
  bodies[index].state = body.state;
}

fn surfaceVelocity(body: Body, arm: vec3f) -> vec3f {
  return body.velocity.xyz + cross(body.spin.xyz, arm);
}

@compute @workgroup_size(64)
fn solve(@builtin(global_invocation_id) id: vec3u) {
  let index = id.x;

  if (index >= params.counts.x) {
    return;
  }

  let body = bodies[index];

  if (isAsleep(body)) {
    deltas[index * 2u] = vec4f(0.0);
    deltas[index * 2u + 1u] = vec4f(0.0);
    return;
  }

  let step = params.world.x;
  let radius = body.position.w;
  let inverseMass = body.velocity.w;
  let inverseInertia = body.spin.w;
  let base = index * CONTACT_CAPACITY;
  var linear = vec3f(0.0);
  var angular = vec3f(0.0);
  var touching = 0.0;

  for (var slot = 0u; slot < CONTACT_CAPACITY; slot++) {
    let contact = contacts[base + slot];

    if (contact.other == NONE) {
      break;
    }

    let normal = contact.normal;
    let arm = normal * radius;
    let mine = surfaceVelocity(body, arm);
    var theirs = vec3f(0.0);
    var normalWeight = inverseMass;
    var tangentWeight = inverseMass + radius * radius * inverseInertia;

    if (contact.other == POINTER) {
      theirs = vec3f(params.pointerVelocity.xy, 0.0);
    } else if (contact.other != STATIC) {
      let other = bodies[contact.other];

      if (!isAsleep(other)) {
        let otherRadius = other.position.w;

        theirs = surfaceVelocity(other, -normal * otherRadius);
        normalWeight += other.velocity.w;
        tangentWeight += other.velocity.w + otherRadius * otherRadius * other.spin.w;
      }
    }

    let relative = theirs - mine;
    let closing = -dot(relative, normal);
    let recover = min(-contact.separation * params.contact.x / step, params.contact.y);
    var limit = select(contact.separation / step, -recover, contact.separation < 0.0);

    if (contact.approach > params.extra.y) {
      limit = min(limit, -contact.approach * params.contact.w);
    }

    let push = max(closing - limit, 0.0) / normalWeight;

    if (push <= 0.0) {
      continue;
    }

    let sliding = relative + normal * closing;
    let speed = length(sliding);
    let grip = min(speed / tangentWeight, params.contact.z * push);
    let impulse = -normal * push + select(vec3f(0.0), sliding / max(speed, 1e-6) * grip, speed > 1e-6);

    linear += impulse * inverseMass;
    angular += cross(arm, impulse) * inverseInertia;
    touching += 1.0;
  }

  deltas[index * 2u] = vec4f(linear, touching);
  deltas[index * 2u + 1u] = vec4f(angular, 0.0);
}

@compute @workgroup_size(64)
fn apply(@builtin(global_invocation_id) id: vec3u) {
  let index = id.x;

  if (index >= params.counts.x) {
    return;
  }

  let linear = deltas[index * 2u];

  if (linear.w <= 0.0) {
    return;
  }

  let angular = deltas[index * 2u + 1u];
  let scale = params.motion.w / max(1.0, linear.w);
  var body = bodies[index];

  body.velocity = vec4f(body.velocity.xyz + linear.xyz * scale, body.velocity.w);
  body.spin = vec4f(body.spin.xyz + angular.xyz * scale, body.spin.w);
  bodies[index] = body;
}

fn pick(seed: f32, offset: u32) -> f32 {
  for (var slot = 0u; slot < 7u; slot++) {
    if (seed < choices[offset + slot / 4u][slot % 4u]) {
      return f32(slot);
    }
  }

  return 7.0;
}

@compute @workgroup_size(64)
fn publish(@builtin(global_invocation_id) id: vec3u) {
  let index = id.x;

  if (index >= params.counts.x) {
    return;
  }

  let body = bodies[index];
  // Drawn at the frame's true moment, not the last whole step: extra.z is
  // what the frame has left over of a step, in seconds.
  let position = body.position.xyz + body.velocity.xyz * params.extra.z;
  let radius = body.position.w;
  let previous = instances[index];
  let isFresh = previous.position.w <= 0.0;
  let wave = params.wave;
  let blend = smoothstep(0.0, params.extra.w, wave.z - length(position.xy - wave.xy));
  let choice = hash11(u32(body.state.y * 16777215.0));
  var neighbors = array<u32, 8>(NONE, NONE, NONE, NONE, NONE, NONE, NONE, NONE);
  var gaps = array<f32, 8>(1e9, 1e9, 1e9, 1e9, 1e9, 1e9, 1e9, 1e9);
  let home = cellOf(position);

  for (var z = -1; z <= 1; z++) {
    for (var y = -1; y <= 1; y++) {
      for (var x = -1; x <= 1; x++) {
        let cell = home + vec3i(x, y, z);
        let bucket = hashCell(cell);
        let items = min(atomicLoad(&cellCounts[bucket]), CELL_CAPACITY);

        for (var slot = 0u; slot < items; slot++) {
          let other = cellItems[bucket * CELL_CAPACITY + slot];

          if (other == index) {
            continue;
          }

          let neighbor = bodies[other].position;

          if (any(cellOf(neighbor.xyz) != cell)) {
            continue;
          }

          var gap = length(neighbor.xyz - position) - radius - neighbor.w;

          if (gap > radius * 1.2) {
            continue;
          }

          var candidate = other;

          for (var place = 0u; place < NEIGHBOR_COUNT; place++) {
            if (gap < gaps[place]) {
              let swappedGap = gaps[place];
              let swappedIndex = neighbors[place];

              gaps[place] = gap;
              neighbors[place] = candidate;
              gap = swappedGap;
              candidate = swappedIndex;
            }
          }
        }
      }
    }
  }

  instances[index] = Instance(
    vec4f(position, radius),
    body.orientation,
    vec4f(select(previous.position.xyz, position, isFresh), body.state.y),
    select(previous.orientation, body.orientation, isFresh),
    vec4f(pick(choice, 0u), 8.0 + pick(choice, 2u), blend, select(0.0, 1.0, isAsleep(body))),
    neighbors,
  );
}
`

const DOWNSAMPLE_WGSL = /* wgsl */ `struct Post {
  grade: vec4f,
  lens: vec4f,
  bloom: vec4f,
  resolution: vec4f,
}

@group(0) @binding(0) var<uniform> post: Post;
@group(0) @binding(1) var linearSampler: sampler;
@group(0) @binding(2) var source: texture_2d<f32>;

struct VertexOutput {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
}

@vertex
fn vs(@builtin(vertex_index) index: u32) -> VertexOutput {
  let corner = vec2f(f32((index << 1u) & 2u), f32(index & 2u));
  var out: VertexOutput;
  out.position = vec4f(corner * 2.0 - 1.0, 0.0, 1.0);
  out.uv = vec2f(corner.x, 1.0 - corner.y);
  return out;
}


fn luminance(color: vec3f) -> f32 {
  return dot(color, vec3f(0.2126, 0.7152, 0.0722));
}


fn tap(uv: vec2f, offset: vec2f, texel: vec2f) -> vec3f {
  return textureSampleLevel(source, linearSampler, uv + texel * offset, 0.0).rgb;
}

@fragment
fn fs(in: VertexOutput) -> @location(0) vec4f {
  let uv = in.uv;
  let texel = 1.0 / vec2f(textureDimensions(source));
  var color = tap(uv, vec2f(0.0), texel) * 0.125;

  color += (tap(uv, vec2f(-2.0, -2.0), texel) + tap(uv, vec2f(2.0, -2.0), texel) + tap(uv, vec2f(-2.0, 2.0), texel) +
    tap(uv, vec2f(2.0, 2.0), texel)) * 0.03125;
  color += (tap(uv, vec2f(0.0, -2.0), texel) + tap(uv, vec2f(-2.0, 0.0), texel) + tap(uv, vec2f(2.0, 0.0), texel) +
    tap(uv, vec2f(0.0, 2.0), texel)) * 0.0625;
  color += (tap(uv, vec2f(-1.0, -1.0), texel) + tap(uv, vec2f(1.0, -1.0), texel) + tap(uv, vec2f(-1.0, 1.0), texel) +
    tap(uv, vec2f(1.0, 1.0), texel)) * 0.125;

  return vec4f(color, 1.0);
}
`

const PREFILTER_WGSL = /* wgsl */ `struct Post {
  grade: vec4f,
  lens: vec4f,
  bloom: vec4f,
  resolution: vec4f,
}

@group(0) @binding(0) var<uniform> post: Post;
@group(0) @binding(1) var linearSampler: sampler;
@group(0) @binding(2) var source: texture_2d<f32>;

struct VertexOutput {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
}

@vertex
fn vs(@builtin(vertex_index) index: u32) -> VertexOutput {
  let corner = vec2f(f32((index << 1u) & 2u), f32(index & 2u));
  var out: VertexOutput;
  out.position = vec4f(corner * 2.0 - 1.0, 0.0, 1.0);
  out.uv = vec2f(corner.x, 1.0 - corner.y);
  return out;
}


fn luminance(color: vec3f) -> f32 {
  return dot(color, vec3f(0.2126, 0.7152, 0.0722));
}


fn tap(uv: vec2f, offset: vec2f, texel: vec2f) -> vec3f {
  let color = min(textureSampleLevel(source, linearSampler, uv + offset * texel, 0.0).rgb, vec3f(64.0));

  return color / (1.0 + luminance(color));
}

@fragment
fn fs(in: VertexOutput) -> @location(0) vec4f {
  let texel = 1.0 / vec2f(textureDimensions(source));
  var color = tap(in.uv, vec2f(-1.0, -1.0), texel) + tap(in.uv, vec2f(1.0, -1.0), texel) +
    tap(in.uv, vec2f(-1.0, 1.0), texel) + tap(in.uv, vec2f(1.0, 1.0), texel);

  color *= 0.25;
  color /= max(1.0 - luminance(color), 0.0001);

  let threshold = post.bloom.y;
  let knee = smoothstep(threshold, threshold + 0.8, luminance(color));

  return vec4f(color * knee, 1.0);
}
`

const UPSAMPLE_WGSL = /* wgsl */ `struct Post {
  grade: vec4f,
  lens: vec4f,
  bloom: vec4f,
  resolution: vec4f,
}

@group(0) @binding(0) var<uniform> post: Post;
@group(0) @binding(1) var linearSampler: sampler;
@group(0) @binding(2) var source: texture_2d<f32>;

struct VertexOutput {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
}

@vertex
fn vs(@builtin(vertex_index) index: u32) -> VertexOutput {
  let corner = vec2f(f32((index << 1u) & 2u), f32(index & 2u));
  var out: VertexOutput;
  out.position = vec4f(corner * 2.0 - 1.0, 0.0, 1.0);
  out.uv = vec2f(corner.x, 1.0 - corner.y);
  return out;
}


fn luminance(color: vec3f) -> f32 {
  return dot(color, vec3f(0.2126, 0.7152, 0.0722));
}


@group(0) @binding(3) var previous: texture_2d<f32>;

fn tap(uv: vec2f, offset: vec2f) -> vec3f {
  return textureSampleLevel(source, linearSampler, uv + offset, 0.0).rgb;
}

@fragment
fn fs(in: VertexOutput) -> @location(0) vec4f {
  let offset = post.bloom.z / vec2f(textureDimensions(source));
  let uv = in.uv;
  var color = tap(uv, vec2f(0.0)) * 4.0;

  color += (tap(uv, vec2f(-offset.x, 0.0)) + tap(uv, vec2f(offset.x, 0.0))) * 2.0;
  color += (tap(uv, vec2f(0.0, -offset.y)) + tap(uv, vec2f(0.0, offset.y))) * 2.0;
  color += tap(uv, -offset) + tap(uv, offset);
  color += tap(uv, vec2f(-offset.x, offset.y)) + tap(uv, vec2f(offset.x, -offset.y));

  return vec4f(textureSampleLevel(previous, linearSampler, uv, 0.0).rgb + color / 16.0, 1.0);
}
`

const FINAL_WGSL = /* wgsl */ `struct Post {
  grade: vec4f,
  lens: vec4f,
  bloom: vec4f,
  resolution: vec4f,
}

@group(0) @binding(0) var<uniform> post: Post;
@group(0) @binding(1) var linearSampler: sampler;
@group(0) @binding(2) var source: texture_2d<f32>;

struct VertexOutput {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
}

@vertex
fn vs(@builtin(vertex_index) index: u32) -> VertexOutput {
  let corner = vec2f(f32((index << 1u) & 2u), f32(index & 2u));
  var out: VertexOutput;
  out.position = vec4f(corner * 2.0 - 1.0, 0.0, 1.0);
  out.uv = vec2f(corner.x, 1.0 - corner.y);
  return out;
}


fn luminance(color: vec3f) -> f32 {
  return dot(color, vec3f(0.2126, 0.7152, 0.0722));
}


@group(0) @binding(3) var bloomTexture: texture_2d<f32>;

const AGX_INPUT = mat3x3f(
  0.842479062253094, 0.0423282422610123, 0.0423756549057051,
  0.0784335999999992, 0.878468636469772, 0.0784336,
  0.0792237451477643, 0.0791661274605434, 0.879142973793104,
);

const AGX_OUTPUT = mat3x3f(
  1.19687900512017, -0.0528968517574562, -0.0529716355144438,
  -0.0980208811401368, 1.15190312990417, -0.0980434501171241,
  -0.0990297440797205, -0.0989611768448433, 1.15107367264116,
);

fn agxContrast(value: vec3f) -> vec3f {
  let squared = value * value;
  let fourth = squared * squared;

  return 15.5 * fourth * squared - 40.14 * fourth * value + 31.96 * fourth - 6.868 * squared * value +
    0.4298 * squared + 0.1191 * value - 0.00232;
}

fn agx(color: vec3f) -> vec3f {
  let minimum = -12.47393;
  let maximum = 4.026069;
  var value = AGX_INPUT * max(color, vec3f(0.0));

  value = clamp(log2(max(value, vec3f(1e-10))), vec3f(minimum), vec3f(maximum));
  value = (value - minimum) / (maximum - minimum);
  value = agxContrast(value);
  value = AGX_OUTPUT * value;

  return pow(max(value, vec3f(0.0)), vec3f(2.2));
}

fn toSrgb(color: vec3f) -> vec3f {
  return select(color * 12.92, 1.055 * pow(color, vec3f(1.0 / 2.4)) - 0.055, color > vec3f(0.0031308));
}

fn hash(point: vec2f) -> f32 {
  var value = fract(vec3f(point.xyx) * 0.1031);

  value += dot(value, value.yzx + 33.33);

  return fract((value.x + value.y) * value.z);
}

fn scene(uv: vec2f) -> vec3f {
  return textureSampleLevel(source, linearSampler, uv, 0.0).rgb;
}

@fragment
fn fs(in: VertexOutput) -> @location(0) vec4f {
  let size = post.resolution.xy;
  let aspect = size.x / size.y;
  let uv = in.uv;
  let center = uv - 0.5;
  let distance = length(center * vec2f(aspect, 1.0));
  let split = center * distance * post.lens.x;
  let texel = 1.0 / vec2f(textureDimensions(source));
  let middle = scene(uv);
  let neighbours = (scene(uv + vec2f(texel.x, 0.0)) + scene(uv - vec2f(texel.x, 0.0)) + scene(uv + vec2f(0.0, texel.y)) +
    scene(uv - vec2f(0.0, texel.y))) * 0.25;
  let sharpened = max(middle + (middle - neighbours) * post.resolution.w, vec3f(0.0));
  var color = vec3f(scene(uv + split).r, middle.g, scene(uv - split).b) + sharpened - middle;

  color += textureSampleLevel(bloomTexture, linearSampler, uv, 0.0).rgb * post.bloom.x;
  color *= post.grade.x;
  color *= 1.0 - smoothstep(0.35, 1.2, distance) * post.grade.w;

  color = agx(color);

  color = mix(vec3f(luminance(color)), color, post.grade.z);
  color = saturate(color);
  color = toSrgb(color);
  color = (color - 0.5) * post.grade.y + 0.5;

  let seed = floor(in.uv * size) + fract(post.lens.z) * vec2f(1931.0, 2713.0);
  let grain = hash(seed) + hash(seed + 71.3) - 1.0;

  color += grain * post.lens.y + (hash(seed + 13.1) - 0.5) / 255.0;

  return vec4f(saturate(color), 1.0);
}
`

// ---- Physics

const PARAM_STRIDE = 256
const MAX_SUBSTEPS = 12
const MAX_CATCH_UP = 1 / 30 // a frame's dt is capped at this too
const OPEN = 1e6 // no lid, and "the recolor wave has passed everything"
const GROUP = 64
// Struct Params, one vec4 each.
const PARAMS = ["world", "contact", "motion", "bounds", "pointer", "pointerVelocity", "field", "gravity", "wave", "sleep", "extra", "counts"]
const PARAM_FLOATS = PARAMS.length * 4
const at = (name: string) => PARAMS.indexOf(name) * 4
const ENTRIES = ["apply", "clear", "detect", "insert", "integrate", "publish", "solve"] as const
type Entry = (typeof ENTRIES)[number]

// The solver puts marbles to sleep, but in a resting pile about three in four never get
// there (one held up by an awake marble cannot
// sleep), while none of them visibly moves. So the bodies are read back (as DiceAvalanche
// does) and the pile counts as calm once at most SETTLE_SHARE of it still moves, or once
// SETTLE_AFTER has passed without input. Then damping rises until it has really stopped, so
// the last roll dies away instead of being cut, and simulating and drawing end until
// something stirs it. Measured at 1200×800: calm about a second after the pour lands.
const READ_INTERVAL = 0.2
const SETTLE_MOVE = 0.03 // per read: 0.15 marble widths a second, 8 px/s at 15 rows
const SETTLE_SHARE = 0.02
const SETTLE_AFTER = 8
const SETTLE_RATE = 5
const SETTLE_DAMPING = 80

const hashSize = (count: number) => 2 ** Math.max(11, Math.ceil(Math.log2(Math.max(1, count * 4))))

// The running share of each recipe's weight.
function cumulative(set: Recipe[]) {
    const weights = Array.from({ length: 8 }, (_, i) => set[i]?.weight ?? 0)
    const total = weights.reduce((sum, w) => sum + w, 0) || 1
    let running = 0
    return weights.map((w) => (running += w / total))
}

// How much of the marble's colour is opaque, by kind.
const OPACITY: Record<Kind, number> = { aventurine: 0.7, catseye: 0.3, clearie: 0, onionskin: 0.85, onyx: 1, oxblood: 1, swirl: 0.4 }

// The one colour a marble reads as from afar (neighbours' reflections, shadows).
function averageOf(r: Recipe) {
    const [gr, gg, gb] = linearColor(r.glass)
    const colors = [r.primary, r.secondary, r.accent].map(linearColor)
    const mix = r.kind === "aventurine" ? [0, 0, 1] : [0.5, 0.35, 0.15]
    const blended = [0, 1, 2].map((c) => colors.reduce((sum, color, i) => sum + color[c] * mix[i], 0))
    const opacity = OPACITY[r.kind]
    if (r.kind === "clearie") return [gr * 0.8, gg * 0.8, gb * 0.8, opacity]
    if (r.kind === "aventurine") return [gr * 0.25 + blended[0] * 0.15, gg * 0.25 + blended[1] * 0.15, gb * 0.25 + blended[2] * 0.15, opacity]
    return [blended[0], blended[1], blended[2], opacity]
}

// Struct Recipe for the previous set (0–7) and the one spreading in (8–15).
function writeRecipes(previous: SetName, current: SetName, out: Float32Array) {
    ;[previous, current].forEach((name, layer) => {
        const recipes = SETS[name]
        for (let i = 0; i < 8; i++) {
            const r = recipes[i] ?? recipes[0]
            out.set([KINDS.indexOf(r.kind), r.count, r.twist, r.width, ...linearColor(r.glass), r.density, ...linearColor(r.primary), 1, ...linearColor(r.secondary), 1, ...linearColor(r.accent), 1, ...averageOf(r)], (layer * 8 + i) * 24)
        }
    })
    return out
}

class Physics {
    accumulator = 0
    bounds: Bounds
    count: number
    device: GpuDevice
    instanceBuffer: GpuBuffer
    presence = 0
    pusherPosition = [0, 0]
    pusherVelocity = [0, 0]
    flip = { amount: 0, isHeld: false, tilt: 0, time: 0, until: 0 }
    down = [0, -1, 0]
    hasLid = false
    shake = [0, 0]
    wave = { id: 0, radius: OPEN, x: 0, y: 0 }
    wallWidth: number
    isSettled = false
    awake = 0
    restless = 0
    settings: Settings

    private bodyBuffer: GpuBuffer
    private buffers: GpuBuffer[] = []
    private choiceBuffer: GpuBuffer
    private choices = new Float32Array(16)
    private gravity = [0, 0, 0]
    private group: GpuBindGroup
    private hash: number
    private kick = 0
    private offsets = new Uint32Array(1)
    private paramBuffer: GpuBuffer
    private paramFloats = new Float32Array((PARAM_STRIDE * MAX_SUBSTEPS) / 4)
    private paramUints = new Uint32Array(this.paramFloats.buffer)
    private pipelines: Record<Entry, GpuPipeline>
    private pusherTime = 0
    private calm = 0
    private isCalming = false
    private since = 0
    private read = { elapsed: 0, hasSnapshot: false, isCopied: false, isPending: false }
    private snapshot: Float32Array
    private readBuffer: GpuBuffer
    private substep = 0
    private wakeAll = 0
    private width: number

    constructor(device: GpuDevice, layout: GpuLayout, pipelines: Record<Entry, GpuPipeline>, bounds: Bounds, spawn: Float32Array, settings: Settings) {
        this.device = device
        this.pipelines = pipelines
        this.bounds = bounds
        this.count = bounds.count
        this.settings = settings
        this.width = this.wallWidth = bounds.width
        this.snapshot = new Float32Array(bounds.count * 7)
        this.hash = hashSize(this.count)
        const usage = BUFFER_STORAGE | BUFFER_COPY_DST | BUFFER_COPY_SRC
        const buffer = (label: string, size: number, use = usage) => {
            const created = device.createBuffer({ label, size: Math.max(16, size), usage: use })
            this.buffers.push(created)
            return created
        }
        this.paramBuffer = buffer("physics params", this.paramFloats.byteLength, BUFFER_UNIFORM | BUFFER_COPY_DST)
        this.choiceBuffer = buffer("physics choices", this.choices.byteLength, BUFFER_UNIFORM | BUFFER_COPY_DST)
        this.bodyBuffer = buffer("bodies", this.count * 20 * 4)
        this.instanceBuffer = buffer("instances", this.count * 28 * 4)
        this.readBuffer = buffer("bodies read", this.count * 20 * 4, BUFFER_MAP_READ | BUFFER_COPY_DST)
        const contacts = buffer("contacts", this.count * 16 * 8 * 4)
        const deltas = buffer("deltas", this.count * 32)
        const cellCounts = buffer("cell counts", (this.hash + 1) * 4)
        const cellItems = buffer("cell items", this.hash * 12 * 4)
        device.queue.writeBuffer(this.bodyBuffer, 0, this.createBodies(spawn))
        this.group = device.createBindGroup({
            entries: [
                { binding: 0, resource: { buffer: this.paramBuffer, size: PARAM_FLOATS * 4 } },
                { binding: 1, resource: { buffer: this.bodyBuffer } },
                { binding: 2, resource: { buffer: contacts } },
                { binding: 3, resource: { buffer: deltas } },
                { binding: 4, resource: { buffer: cellCounts } },
                { binding: 5, resource: { buffer: cellItems } },
                { binding: 6, resource: { buffer: this.instanceBuffer } },
                { binding: 7, resource: { buffer: this.choiceBuffer } },
            ],
            label: "physics",
            layout,
        })
    }

    // Body: position (.w radius), velocity (.w inverse mass), spin (.w inverse inertia),
    // orientation, state (sleep timer, seed, –, contacts).
    private createBodies(spawn: Float32Array) {
        const data = new Float32Array(this.count * 20)
        for (let i = 0; i < this.count; i++) {
            const [x, y, z, radius, seed] = spawn.subarray(i * 5, i * 5 + 5)
            const mass = radius ** 3
            const inertia = 0.4 * mass * radius * radius
            const turn = seed * 97.13
            const axis = [Math.sin(turn * 1.3), Math.cos(turn * 0.7), Math.sin(turn * 2.1)]
            const norm = Math.hypot(axis[0], axis[1], axis[2]) || 1
            const half = seed * 41.7
            data.set(
                [
                    x,
                    y,
                    z,
                    radius,
                    Math.sin(seed * 31) * 1.5,
                    -2 - (seed * 7.1 - Math.floor(seed * 7.1)) * 3,
                    0,
                    1 / mass,
                    Math.sin(seed * 13) * 6,
                    Math.cos(seed * 17) * 6,
                    Math.sin(seed * 19) * 6,
                    1 / inertia,
                    (axis[0] / norm) * Math.sin(half),
                    (axis[1] / norm) * Math.sin(half),
                    (axis[2] / norm) * Math.sin(half),
                    Math.cos(half),
                    0,
                    seed,
                    0,
                    0,
                ],
                i * 20,
            )
        }
        return data
    }

    // A storage buffer that lives and dies with this pile.
    ownBuffer(label: string, bytes: number) {
        const created = this.device.createBuffer({ label, size: Math.max(16, bytes), usage: BUFFER_STORAGE | BUFFER_COPY_DST })
        this.buffers.push(created)
        return created
    }

    stir() {
        this.isSettled = false
        this.isCalming = false
        this.calm = 0
        this.since = 0
    }

    resize(width: number) {
        if (width === this.width) return
        this.width = width
        this.stir()
    }

    press(x: number, isHeld: boolean) {
        const { flip } = this
        this.hasLid = true
        flip.isHeld = isHeld
        flip.tilt = Math.max(-1, Math.min(1, x / Math.max(this.wallWidth / 2, 0.001)))
        flip.until = flip.time + this.settings.flip.minimum
        this.stir()
    }

    release() {
        this.flip.isHeld = false
        this.stir()
    }

    lean(down: number[]) {
        const moved = Math.hypot(down[0] - this.down[0], down[1] - this.down[1], down[2] - this.down[2])
        this.down = down
        if (moved > 0.001) this.wakeAll = 2
        if (this.flip.time > this.settings.shake.after) this.hasLid = true
    }

    move(x: number, y: number) {
        const { after, lid, strength } = this.settings.shake
        this.shake[0] = -x * strength
        this.shake[1] = -y * strength
        const amount = Math.hypot(this.shake[0], this.shake[1])
        if (amount > 0.5) this.wakeAll = 2
        if (this.flip.time > after && amount > lid) this.hasLid = true
    }

    recolorFrom(x: number, y: number) {
        this.wave.id++
        this.wave.radius = 0
        this.wave.x = x
        this.wave.y = y
        this.stir()
    }

    useSets(previous: SetName, current: SetName) {
        this.choices.set(cumulative(SETS[previous]), 0)
        this.choices.set(cumulative(SETS[current]), 8)
        this.device.queue.writeBuffer(this.choiceBuffer, 0, this.choices)
    }

    private turn(dt: number, motion: number) {
        const { flip } = this
        const { enabled, rate, spin, strength, tilt } = this.settings.flip
        const gravity = this.settings.physics.gravity
        const previous = flip.amount
        const held = enabled && (flip.isHeld || flip.time < flip.until) ? 1 : 0
        flip.time += dt
        flip.amount += (held - flip.amount) * ease(rate, dt)
        const amount = flip.amount
        const pull = gravity * (1 - amount * (1 + strength * motion))
        if (Math.abs(amount - previous) > 1e-4) this.wakeAll = 2
        this.gravity[0] = this.down[0] * pull + flip.tilt * amount * gravity * tilt + this.shake[0] * motion
        this.gravity[1] = this.down[1] * pull + this.shake[1] * motion
        this.gravity[2] = this.down[2] * pull
        this.kick = Math.abs(amount - previous) * spin * motion
    }

    private movePusher(dt: number, target: number[], isActive: boolean) {
        const { follow, presence } = this.settings.pointer
        const x = this.pusherPosition[0]
        const y = this.pusherPosition[1]
        this.presence += ((isActive ? 1 : 0) - this.presence) * ease(presence, dt)
        if (this.presence < 0.01) {
            this.pusherPosition[0] = target[0]
            this.pusherPosition[1] = target[1]
            this.pusherVelocity[0] = 0
            this.pusherVelocity[1] = 0
            return
        }
        const toward = ease(follow, dt)
        const smooth = ease(follow * 2, dt)
        const nextX = x + (target[0] - x) * toward
        const nextY = y + (target[1] - y) * toward
        this.pusherVelocity[0] += ((nextX - x) / dt - this.pusherVelocity[0]) * smooth
        this.pusherVelocity[1] += ((nextY - y) / dt - this.pusherVelocity[1]) * smooth
        this.pusherPosition[0] = nextX
        this.pusherPosition[1] = nextY
    }

    private writeParams(index: number, dt: number, motion: number) {
        const { physics, pointer, recolor } = this.settings
        const base = (index * PARAM_STRIDE) / 4
        const f = this.paramFloats
        const put = (name: string, a: number, b: number, c: number, d: number) => {
            const o = base + at(name)
            f[o] = a
            f[o + 1] = b
            f[o + 2] = c
            f[o + 3] = d
        }
        this.turn(dt, motion)
        this.wallWidth += (this.width - this.wallWidth) * ease(physics.walls, dt)
        this.calm += ((this.isCalming ? 1 : 0) - this.calm) * ease(SETTLE_RATE, dt)
        const damping = 1 + this.calm * this.calm * SETTLE_DAMPING
        put("world", dt, this.hasLid ? this.bounds.height / 2 : OPEN, 1.72 + physics.margin, physics.margin)
        put("contact", physics.bias, physics.recover, physics.friction, physics.restitution)
        put("motion", physics.linearDamping * damping, physics.angularDamping * damping, physics.maximumSpeed, physics.relaxation)
        put("bounds", this.wallWidth / 2, -this.bounds.height / 2, this.bounds.depth / 2, physics.rolling)
        put("pointer", this.pusherPosition[0], this.pusherPosition[1], pointer.radius * this.presence, this.presence)
        put("pointerVelocity", this.pusherVelocity[0], this.pusherVelocity[1], motion, 0)
        put("field", pointer.field, pointer.push, pointer.sweep, pointer.drag)
        put("gravity", this.gravity[0], this.gravity[1], this.gravity[2], this.kick)
        put("wave", this.wave.x, this.wave.y, this.wave.radius, this.wave.id)
        put("sleep", physics.sleepSpeed, physics.sleepTime, physics.wakeSpeed, physics.settle)
        // extra.z is the publish lead (see update).
        put("extra", this.substep + index, physics.bounce, 0, recolor.width)
        const u = this.paramUints
        const counts = base + at("counts")
        u[counts] = this.count
        u[counts + 1] = this.hash - 1
        u[counts + 2] = this.substep + index
        u[counts + 3] = this.wakeAll > 0 ? 1 : 0
        if (Math.abs(this.wallWidth - this.width) > 0.001) this.wakeAll = 2
        this.wakeAll = Math.max(0, this.wakeAll - 1)
    }

    // Real time first: a late frame runs the steps it is owed, or the marbles fall in slow
    // motion. Past what 30 fps needs that becomes a spiral on a throttling laptop, so
    // MAX_CATCH_UP stops there. What is left of the frame is the
    // publish lead: marbles are drawn where they are at the frame's moment.
    update(encoder: GpuEncoder, dt: number, target: number[], isActive: boolean, motion: number, timestampWrites?: GpuDescriptor) {
        const { physics, recolor } = this.settings
        const step = 1 / physics.steps
        this.accumulator = Math.min(this.accumulator + dt, Math.min(MAX_CATCH_UP, step * MAX_SUBSTEPS))
        this.wave.radius = Math.min(this.wave.radius + recolor.speed * dt, OPEN)
        const steps = Math.min(MAX_SUBSTEPS, Math.floor(this.accumulator / step))
        this.accumulator -= steps * step
        // The pusher stays on real time, shared over the steps, so in slow motion the
        // marbles lag behind but the cursor does not.
        this.pusherTime += dt
        const pusherStep = steps > 0 ? this.pusherTime / steps : 0
        if (steps > 0) this.pusherTime = 0
        for (let i = 0; i < Math.max(1, steps); i++) {
            if (steps > 0) this.movePusher(pusherStep, target, isActive)
            this.writeParams(i, steps > 0 ? step : 0, motion)
        }
        this.paramFloats[(Math.max(0, steps - 1) * PARAM_STRIDE) / 4 + at("extra") + 2] = this.accumulator
        this.device.queue.writeBuffer(this.paramBuffer, 0, this.paramFloats.buffer, 0, Math.max(1, steps) * PARAM_STRIDE)
        this.encode(encoder, steps, timestampWrites)
        this.since += steps * step
        this.requestRead(encoder, dt)
    }

    private encode(encoder: GpuEncoder, steps: number, timestampWrites?: GpuDescriptor) {
        const pass = encoder.beginComputePass({ label: "physics", timestampWrites })
        const run = (entry: Entry, items: number, substep: number) => {
            pass.setPipeline(this.pipelines[entry])
            this.offsets[0] = substep * PARAM_STRIDE
            pass.setBindGroup(0, this.group, this.offsets, 0, 1)
            pass.dispatchWorkgroups(Math.ceil(items / GROUP))
        }
        for (let i = 0; i < steps; i++) {
            run("integrate", this.count, i)
            run("clear", this.hash + 1, i)
            run("insert", this.count, i)
            run("detect", this.count, i)
            for (let j = 0; j < this.settings.physics.iterations; j++) {
                run("solve", this.count, i)
                run("apply", this.count, i)
            }
        }
        run("publish", this.count, Math.max(0, steps - 1))
        pass.end()
        this.substep += steps
    }

    // The pour has been falling for this long before anyone sees it.
    prewarm(seconds: number) {
        const step = 1 / this.settings.physics.steps
        const total = Math.round(seconds * this.settings.physics.steps)
        for (let done = 0; done < total; done += MAX_SUBSTEPS) {
            const steps = Math.min(MAX_SUBSTEPS, total - done)
            for (let i = 0; i < steps; i++) {
                this.movePusher(step, [0, 0], false)
                this.writeParams(i, step, 1)
            }
            this.paramFloats[((steps - 1) * PARAM_STRIDE) / 4 + at("extra") + 2] = 0
            this.device.queue.writeBuffer(this.paramBuffer, 0, this.paramFloats.buffer, 0, steps * PARAM_STRIDE)
            const encoder = this.device.createCommandEncoder({ label: "prewarm" })
            this.encode(encoder, steps)
            this.device.queue.submit([encoder.finish()])
        }
    }

    private requestRead(encoder: GpuEncoder, dt: number) {
        const { read } = this
        read.elapsed += dt
        if (read.isPending || read.elapsed < READ_INTERVAL) return
        read.elapsed = 0
        read.isCopied = true
        encoder.copyBufferToBuffer(this.bodyBuffer, 0, this.readBuffer, 0, this.readBuffer.size)
    }

    afterSubmit() {
        const { read } = this
        if (!read.isCopied) return
        read.isCopied = false
        read.isPending = true
        this.readBuffer
            .mapAsync(MAP_READ)
            .then(() => {
                this.measure(new Float32Array(this.readBuffer.getMappedRange()))
                this.readBuffer.unmap()
                read.isPending = false
            })
            .catch(() => {})
    }

    // Body.state.x is the sleep timer: past sleepTime the solver has let the marble go. Most
    // of a resting pile never gets there (a marble held up by an awake one cannot sleep), so
    // what counts is how far each marble has moved, or
    // turned at its surface, since the last read.
    private measure(bodies: Float32Array) {
        const { read, snapshot } = this
        const { sleepTime } = this.settings.physics
        let awake = 0
        let restless = 0
        for (let i = 0; i < this.count; i++) {
            const b = i * 20
            const o = i * 7
            if (bodies[b + 16] < sleepTime) awake++
            const dx = bodies[b] - snapshot[o]
            const dy = bodies[b + 1] - snapshot[o + 1]
            const dz = bodies[b + 2] - snapshot[o + 2]
            // θ² ≈ 8(1 − |q·q′|) for a small turn, and the surface moves θr.
            const turn = 8 * (1 - Math.abs(bodies[b + 12] * snapshot[o + 3] + bodies[b + 13] * snapshot[o + 4] + bodies[b + 14] * snapshot[o + 5] + bodies[b + 15] * snapshot[o + 6])) * bodies[b + 3] ** 2
            if (dx * dx + dy * dy + dz * dz + turn > SETTLE_MOVE * SETTLE_MOVE) restless++
            snapshot.set(bodies.subarray(b, b + 3), o)
            snapshot.set(bodies.subarray(b + 12, b + 16), o + 3)
        }
        this.awake = awake
        this.restless = restless
        if (!read.hasSnapshot) {
            read.hasSnapshot = true
            return
        }
        if (awake === 0 || this.calm > 0.97) this.isSettled = true
        else if (restless <= this.count * SETTLE_SHARE || this.since > SETTLE_AFTER) this.isCalming = true
    }

    get isBusy() {
        const { flip, wave } = this
        const isTurned = this.settings.flip.enabled && (flip.isHeld || flip.time < flip.until)
        return (
            !this.isSettled ||
            this.wakeAll > 0 ||
            (isTurned ? flip.amount < 0.995 : flip.amount > 0.005) ||
            wave.radius < Math.hypot(this.width, this.bounds.height) + this.settings.recolor.width ||
            Math.abs(this.wallWidth - this.width) > 0.01
        )
    }

    destroy() {
        for (const buffer of this.buffers) buffer.destroy()
    }
}

// ---- the camera's matrices (C, w, T, E)

function perspective(fov: number, aspect: number, near: number, far: number, out: Float32Array) {
    const f = 1 / Math.tan(fov / 2)
    const range = 1 / (near - far)
    out.fill(0)
    out[0] = f / aspect
    out[5] = f
    out[10] = far * range
    out[11] = -1
    out[14] = far * near * range
}

function lookAtOrigin(x: number, y: number, z: number, out: Float32Array) {
    const f = Math.hypot(x, y, z) || 1
    const [fx, fy, fz] = [x / f, y / f, z / f]
    // right = normalize(cross(up, forward)), up' = cross(forward, right), up = +y
    const r = Math.hypot(fz, fx) || 1
    const [rx, rz] = [fz / r, -fx / r]
    const [ux, uy, uz] = [fy * rz, fz * rx - fx * rz, -fy * rx]
    out[0] = rx
    out[1] = ux
    out[2] = fx
    out[3] = 0
    out[4] = 0
    out[5] = uy
    out[6] = fy
    out[7] = 0
    out[8] = rz
    out[9] = uz
    out[10] = fz
    out[11] = 0
    out[12] = -(rx * x + rz * z)
    out[13] = -(ux * x + uy * y + uz * z)
    out[14] = -(fx * x + fy * y + fz * z)
    out[15] = 1
}

function multiply(a: Float32Array, b: Float32Array, out: Float32Array) {
    for (let column = 0; column < 4; column++) {
        const x = b[column * 4]
        const y = b[column * 4 + 1]
        const z = b[column * 4 + 2]
        const w = b[column * 4 + 3]
        out[column * 4] = a[0] * x + a[4] * y + a[8] * z + a[12] * w
        out[column * 4 + 1] = a[1] * x + a[5] * y + a[9] * z + a[13] * w
        out[column * 4 + 2] = a[2] * x + a[6] * y + a[10] * z + a[14] * w
        out[column * 4 + 3] = a[3] * x + a[7] * y + a[11] * z + a[15] * w
    }
}

function invert(m: Float32Array, out: Float32Array) {
    const [a, b, c, d, e, f, g, h, i, j, k, l, mm, n, o, p] = m
    const s0 = a * f - b * e
    const s1 = a * g - c * e
    const s2 = a * h - d * e
    const s3 = b * g - c * f
    const s4 = b * h - d * f
    const s5 = c * h - d * g
    const c5 = k * p - l * o
    const c4 = j * p - l * n
    const c3 = j * o - k * n
    const c2 = i * p - l * mm
    const c1 = i * o - k * mm
    const c0 = i * n - j * mm
    const det = s0 * c5 - s1 * c4 + s2 * c3 + s3 * c2 - s4 * c1 + s5 * c0
    const r = det === 0 ? 0 : 1 / det
    out[0] = (f * c5 - g * c4 + h * c3) * r
    out[1] = (c * c4 - b * c5 - d * c3) * r
    out[2] = (n * s5 - o * s4 + p * s3) * r
    out[3] = (k * s4 - j * s5 - l * s3) * r
    out[4] = (g * c2 - e * c5 - h * c1) * r
    out[5] = (a * c5 - c * c2 + d * c1) * r
    out[6] = (o * s2 - mm * s5 - p * s1) * r
    out[7] = (i * s5 - k * s2 + l * s1) * r
    out[8] = (e * c4 - f * c2 + h * c0) * r
    out[9] = (b * c2 - a * c4 - d * c0) * r
    out[10] = (mm * s4 - n * s2 + p * s0) * r
    out[11] = (j * s2 - i * s4 - l * s0) * r
    out[12] = (f * c1 - e * c3 - g * c0) * r
    out[13] = (a * c3 - b * c1 + c * c0) * r
    out[14] = (n * s1 - mm * s3 - o * s0) * r
    out[15] = (i * s3 - j * s1 + k * s0) * r
}

function rotationX(angle: number, out: Float32Array) {
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    out.fill(0)
    out[0] = out[15] = 1
    out[5] = c
    out[6] = s
    out[9] = -s
    out[10] = c
}

function rotationZ(angle: number, out: Float32Array) {
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    out.fill(0)
    out[10] = out[15] = 1
    out[0] = c
    out[1] = s
    out[4] = -s
    out[5] = c
}

// ---- frame uniforms, in the order of WGSL's struct Frame

const FRAME_FLOATS = 88
const LOOK_FLOATS = 80
const HDR = "rgba16float"
const BLOOM_LEVELS = 6
const NEAR = 1
const REDUCED_MOTION = 0.35
const LIGHT_SCALE = 0.5 // shadow and caustic splats at half resolution
// Frames drawn before anyone sees them: the first frames on a new device are the slow
// ones, and these also measure the display, so the pour starts on its true cadence.
const WARM_FRAMES = 14
// Frames drawn after everything has stopped, beyond the four per sample a still pixel
// gathers (Still Samples, a quarter of the pixels each frame), before drawing stops.
const SETTLE_FRAMES = 6

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 800
 */
export default function MarbleAvalanche({
    set = "clearies",
    background = "#d9d0c1",
    rows = 10,
    fill = 48,
    sizes,
    placement,
    delay = 0,
    pointer,
    gravity = 5,
    press,
    glass,
    lighting,
    grade,
    advanced,
    style,
}: MarbleAvalancheProps) {
    const rootRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const props: MarbleAvalancheProps = { set, background, rows, fill, sizes, placement, delay, pointer, gravity, press, glass, lighting, grade, advanced }
    const latest = useRef({ props, settings: resolveSettings(props) })
    const onChange = useRef<() => void>(() => {})
    const seen = useRef("")
    const key = JSON.stringify(props)
    if (key !== seen.current) {
        seen.current = key
        latest.current = { props, settings: resolveSettings(props) }
        onChange.current()
    }

    useEffect(() => {
        const root = rootRef.current
        const canvas = canvasRef.current
        const gpu = (navigator as Navigator & { gpu?: GpuEntry }).gpu
        if (!root || !canvas || !gpu) return

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
        const context = canvas.getContext("webgpu") as unknown as GpuCanvasContext | null
        if (!context) return

        let alive = true
        let raf = 0
        let visible = true
        let booted = false
        let revealed = false
        let revealTimer = 0
        let rebuildTimer = 0

        // ---- GPU objects: everything here is rebuilt from nothing after a lost device
        let device: GpuDevice | null = null
        let physics: Physics | null = null
        let physicsLayout: GpuLayout
        let physicsPipelines: Record<Entry, GpuPipeline> | null = null
        let splatPipeline: GpuPipeline
        let visiblePipeline: GpuPipeline
        let coarsePipeline: GpuPipeline
        let resolvePipeline: GpuPipeline
        let edgePipeline: GpuPipeline
        let markMovedPipeline: GpuPipeline
        let markStalePipeline: GpuPipeline
        let prefilterPipeline: GpuPipeline
        let downsamplePipeline: GpuPipeline
        let upsamplePipeline: GpuPipeline
        let finalPipeline: GpuPipeline
        let frameLayout: GpuLayout
        let coarseLayout: GpuLayout
        let resolveLayout: GpuLayout
        let edgeLayout: GpuLayout
        let markLayout: GpuLayout
        let frameBuffer: GpuBuffer
        let lookBuffer: GpuBuffer
        let recipeBuffer: GpuBuffer
        let postBuffer: GpuBuffer
        let sampler: GpuSampler
        let frameGroup: GpuBindGroup
        let markGroup: GpuBindGroup | null = null
        let staleBuffer: GpuBuffer | null = null
        let coarseGroups: GpuBindGroup[] = []
        let resolveGroups: GpuBindGroup[] = []
        let edgeGroups: GpuBindGroup[] = []
        let prefilterGroup: GpuBindGroup
        let finalGroup: GpuBindGroup
        let downGroups: GpuBindGroup[] = []
        let upGroups: GpuBindGroup[] = []
        let targets: GpuTexture[] = []
        let views: Record<string, GpuView> = {}
        let visibleViews: GpuView[] = []
        let shadedViews: GpuView[] = []
        let bloomDown: GpuView[] = []
        let bloomUp: GpuView[] = []
        let current = 0 // which of the two visible / shaded targets this frame writes
        let invalidate = true // every marble is shaded afresh on the next frame
        let frameCount = 0 // turns the quarter of still pixels that gather a sample
        let isCoarse = false // moving marbles shaded once per 2x2 block (see stepLoad)
        const coarseClimb = { time: -Infinity, bannedUntil: -Infinity }

        // ---- size
        let W = 0
        let H = 0
        let shown = 1
        let wantResize = true
        const size = { height: 0, width: 0 } // the canvas's, and the scene's: one and the same
        let box: Bounds | null = null

        // ---- pointer: a 0–1 share of the frame, turned into the world at draw time
        const input = { clientX: 0, clientY: 0, isDirty: false, isDown: false, isInside: false, isTouch: false, lastMove: -Infinity, x: 0, y: 0 }
        const pusherTarget = [0, 0]

        // ---- camera
        const camera = { distance: 10, tanX: 1, tanY: 1, cosTilt: 1, sinTilt: 0, cosRoll: 1, sinRoll: 0, shiftX: 0, shiftY: 0 }
        const eye = [0, 0, 10]
        const light = [0, 1, 0]
        const projection = new Float32Array(16)
        const view = new Float32Array(16)
        const viewBase = new Float32Array(16)
        const viewTilted = new Float32Array(16)
        const rollMatrix = new Float32Array(16)
        const tiltMatrix = new Float32Array(16)
        const viewProjection = new Float32Array(16)
        const inverseViewProjection = new Float32Array(16)
        const frameData = new Float32Array(FRAME_FLOATS)
        const frameShown = new Float32Array(FRAME_FLOATS) // what the cached pixels were shaded with
        const lookData = new Float32Array(LOOK_FLOATS)
        const lookNext = new Float32Array(LOOK_FLOATS)
        const recipeData = new Float32Array(384)
        const postData = new Float32Array(16)
        let recipesDirty = true

        // ---- motion that does not come from the pointer
        const screenTrack = { isTracked: false, velocityX: 0, velocityY: 0, x: 0, y: 0, ax: 0, ay: 0 }
        const tilt = { down: [0, -1, 0], isActive: false, isAsked: false, target: [0, -1, 0] }

        // ---- loop
        let time = 0
        let pending = 0
        let gpuTime = 0
        let timing: { read: GpuBuffer; resolve: GpuBuffer; set: GpuQuerySet; isBusy: boolean } | null = null
        let lastTick = -1
        let lastDraw = -1
        let tick = 0
        let period = 16.7 // ms between display ticks
        let vsyncs = 1 // ticks per frame for 60 fps, or the nearest above it
        let held = 0 // extra ticks per frame while the GPU cannot make that
        let frameGap = 16.7
        let slowFor = 0
        let fastFor = 0
        const climbed = { held: -1, time: -Infinity } // the last narrowing, in case it fails
        let bannedHeld = -1
        let bannedUntil = -Infinity
        let warm = 0 // frames drawn unseen before the pour
        let tail = 0 // frames drawn since everything stopped
        const gaps = new Float64Array(15)
        const sortedGaps = new Float64Array(15)
        let gapCount = 0
        let gapAt = 0

        const sets = { current: latest.current.props.set ?? "vintage", previous: latest.current.props.set ?? "vintage" }
        let pileKey = ""
        const keyOfPile = ({ bounds, intro, sizes: s }: Settings) => JSON.stringify([bounds, s, intro.height, intro.spread])

        const goTo = (next: SetName, origin?: number[]) => {
            if (!physics || next === sets.current) return
            sets.previous = sets.current
            sets.current = next
            recipesDirty = true
            // With no press to start from, the wave starts at the bottom left.
            physics.recolorFrom(origin ? origin[0] : -physics.wallWidth / 2, origin ? origin[1] : -physics.bounds.height / 2)
            physics.useSets(sets.previous, sets.current)
        }

        const group = (layout: GpuLayout, entries: [number, GpuView | GpuSampler | { buffer: GpuBuffer }][]) =>
            (device as GpuDevice).createBindGroup({ entries: entries.map(([binding, resource]) => ({ binding, resource })), layout })

        // The groups that join the targets to this pile's buffers.
        const bindScene = () => {
            if (!staleBuffer || !visibleViews.length) return
            const stale = { buffer: staleBuffer }
            coarseGroups = [0, 1].map((i) =>
                group(coarseLayout, [
                    [0, views.shadow],
                    [1, views.caustic],
                    [2, visibleViews[i]],
                    [5, stale],
                ]),
            )
            resolveGroups = [0, 1].map((i) =>
                group(resolveLayout, [
                    [0, views.shadow],
                    [1, views.caustic],
                    [2, visibleViews[i]],
                    [3, visibleViews[1 - i]],
                    [4, shadedViews[1 - i]],
                    [5, stale],
                    [10, views.coarse],
                ]),
            )
            edgeGroups = [0, 1].map((i) =>
                group(edgeLayout, [
                    [2, visibleViews[i]],
                    [6, shadedViews[i]],
                ]),
            )
        }

        const createPhysics = (prewarm: number) => {
            const gpuDevice = device as GpuDevice
            const { settings } = latest.current
            box = measureBox(W / Math.max(1, H), settings)
            const spawn = spawnMarbles(box, settings.sizes, { height: settings.intro.height, seed: Math.floor(Math.random() * 2 ** 31), spread: settings.intro.spread })
            const next = new Physics(gpuDevice, physicsLayout, physicsPipelines as Record<Entry, GpuPipeline>, box, spawn, settings)
            next.useSets(sets.previous, sets.current)
            if (physics) {
                next.flip = physics.flip
                next.down = physics.down
                next.hasLid = physics.hasLid
            }
            physics?.destroy()
            physics = next
            frameGroup = gpuDevice.createBindGroup({
                entries: [
                    { binding: 0, resource: { buffer: frameBuffer } },
                    { binding: 1, resource: { buffer: lookBuffer } },
                    { binding: 2, resource: { buffer: recipeBuffer } },
                    { binding: 3, resource: { buffer: next.instanceBuffer } },
                    { binding: 4, resource: sampler },
                ],
                label: "frame",
                layout: frameLayout,
            })
            // Per marble: the pose it was last shaded in, whether it moved, whether it is stale.
            const storage = (label: string, bytes: number) => next.ownBuffer(label, bytes)
            staleBuffer = storage("stale", next.count * 4)
            markGroup = group(markLayout, [
                [7, { buffer: storage("shaded pose", next.count * 48) }],
                [8, { buffer: storage("moved", next.count * 4) }],
                [9, { buffer: staleBuffer }],
            ])
            bindScene()
            invalidate = true
            if (prewarm > 0) next.prewarm(prewarm)
        }

        const resizeTargets = (width: number, height: number) => {
            const gpuDevice = device as GpuDevice
            for (const texture of targets) texture.destroy()
            targets = []
            const target = (label: string, format: string, w: number, h: number) => {
                const texture = gpuDevice.createTexture({ format, label, size: [Math.max(1, w), Math.max(1, h)], usage: TEXTURE_RENDER_ATTACHMENT | TEXTURE_BINDING })
                targets.push(texture)
                return texture.createView()
            }
            const lightWidth = Math.max(1, Math.round(width * LIGHT_SCALE))
            const lightHeight = Math.max(1, Math.round(height * LIGHT_SCALE))
            views = {
                caustic: target("caustic", HDR, lightWidth, lightHeight),
                coarse: target("coarse", "rgba32float", Math.ceil(width / 2), Math.ceil(height / 2)),
                depthBuffer: target("depth buffer", "depth32float", width, height),
                scene: target("scene", HDR, width, height),
                shadow: target("shadow", HDR, lightWidth, lightHeight),
            }
            visibleViews = [0, 1].map((i) => target(`visible ${i}`, "r32uint", width, height))
            shadedViews = [0, 1].map((i) => target(`shaded ${i}`, HDR, width, height))
            bloomDown = []
            bloomUp = []
            let w = width
            let h = height
            for (let i = 0; i < BLOOM_LEVELS; i++) {
                w = Math.max(Math.floor(w / 2), 1)
                h = Math.max(Math.floor(h / 2), 1)
                bloomDown.push(target(`bloom down ${i}`, HDR, w, h))
                bloomUp.push(target(`bloom up ${i}`, HDR, w, h))
            }
            const post = { buffer: postBuffer }
            prefilterGroup = group(prefilterPipeline.getBindGroupLayout(0), [
                [0, post],
                [1, sampler],
                [2, views.scene],
            ])
            finalGroup = group(finalPipeline.getBindGroupLayout(0), [
                [0, post],
                [1, sampler],
                [2, views.scene],
                [3, bloomUp[0]],
            ])
            // The downsample reads no uniforms, so its layout starts at the sampler.
            downGroups = bloomDown.map((_, i) =>
                i === 0
                    ? null
                    : group(downsamplePipeline.getBindGroupLayout(0), [
                          [1, sampler],
                          [2, bloomDown[i - 1]],
                      ]),
            ) as GpuBindGroup[]
            upGroups = bloomUp.slice(0, BLOOM_LEVELS - 1).map((_, i) =>
                group(upsamplePipeline.getBindGroupLayout(0), [
                    [0, post],
                    [1, sampler],
                    [2, i === BLOOM_LEVELS - 2 ? bloomDown[BLOOM_LEVELS - 1] : bloomUp[i + 1]],
                    [3, bloomDown[i]],
                ]),
            )
            bindScene()
            invalidate = true
        }

        // Only ever called right before a draw, so a wiped buffer is never presented. The
        // scene is always drawn at the screen's own pixels.
        const applySize = () => {
            wantResize = false
            if (!physics) return
            const sharp = Math.min(2, (window.devicePixelRatio || 1) * Math.min(2, Math.max(1, shown)))
            const scale = Math.min(sharp, Math.sqrt(PIXEL_CAP / Math.max(1, W * H)))
            const width = Math.max(1, Math.round(W * scale))
            const height = Math.max(1, Math.round(H * scale))
            if (width !== size.width || height !== size.height) {
                size.width = canvas.width = width
                size.height = canvas.height = height
                resizeTargets(width, height)
            }
            const next = measureBox(W / Math.max(1, H), latest.current.settings)
            // The walls follow a small change (a phone's URL bar). Another shape needs another
            // height of box and another number of marbles, so it pours again, once the drag stops.
            physics.resize(next.width)
            const ratioOfCount = next.count / physics.count
            if (Math.abs(next.height - physics.bounds.height) > 0.5 || ratioOfCount > 1.4 || ratioOfCount < 0.7) scheduleRebuild()
        }

        const scheduleRebuild = () => {
            window.clearTimeout(rebuildTimer)
            rebuildTimer = window.setTimeout(() => {
                if (!alive || !device) return
                createPhysics(0)
                wake()
            }, 160)
        }

        // The camera, with Placement: the offsets are a lens shift, so nothing swings; Angle
        // rolls the camera; Tilt turns the box under it, about its centre.
        const updateCamera = () => {
            const { camera: lens, light: lamp, placement: place } = latest.current.settings
            const sim = physics as Physics
            const { depth, height } = sim.bounds
            const fov = (lens.fov * Math.PI) / 180
            const aspect = size.width / Math.max(1, size.height)
            const tanY = Math.tan(fov / 2)
            const distance = depth / 2 + height / (2 * tanY)
            const roll = (-place.angle * Math.PI) / 180
            const lean = (-place.tilt * Math.PI) / 180
            camera.distance = distance
            camera.tanX = tanY * aspect
            camera.tanY = tanY
            camera.cosRoll = Math.cos(roll)
            camera.sinRoll = Math.sin(roll)
            camera.cosTilt = Math.cos(lean)
            camera.sinTilt = Math.sin(lean)
            camera.shiftX = (place.x / 100) * 2
            camera.shiftY = (-place.y / 100) * 2
            eye[0] = 0
            eye[1] = distance * camera.sinTilt
            eye[2] = distance * camera.cosTilt
            lookAtOrigin(0, 0, distance, viewBase)
            rotationX(lean, tiltMatrix)
            rotationZ(roll, rollMatrix)
            multiply(viewBase, tiltMatrix, viewTilted)
            multiply(rollMatrix, viewTilted, view)
            perspective(fov, aspect, NEAR, distance + 40, projection)
            projection[8] = -camera.shiftX
            projection[9] = -camera.shiftY
            multiply(projection, view, viewProjection)
            invert(viewProjection, inverseViewProjection)
            light[0] = Math.cos(lamp.elevation) * Math.sin(lamp.azimuth)
            light[1] = Math.sin(lamp.elevation)
            light[2] = Math.cos(lamp.elevation) * Math.cos(lamp.azimuth)
        }

        const put = (data: Float32Array, offset: number, a: number, b: number, c: number, d: number) => {
            data[offset] = a
            data[offset + 1] = b
            data[offset + 2] = c
            data[offset + 3] = d
        }

        const changed = (next: Float32Array, current: Float32Array) => {
            for (let i = 0; i < next.length; i++) if (next[i] !== current[i]) return true
            return false
        }

        const updateFrame = (motion: number) => {
            const { grade: g, look, render } = latest.current.settings
            const gpuDevice = device as GpuDevice
            const sim = physics as Physics
            const { width, height } = size
            const paper = linearColor(latest.current.props.background ?? PAPER)
            frameData.set(viewProjection, 0)
            frameData.set(inverseViewProjection, 16)
            frameData.set(viewProjection, 32)
            frameData.set(viewProjection, 48)
            frameCount = (frameCount + 1) % 4096
            put(frameData, 64, eye[0], eye[1], eye[2], frameCount)
            put(frameData, 68, width, height, 1 / width, 1 / height)
            put(frameData, 72, sim.wallWidth / 2, -sim.bounds.height / 2, sim.bounds.depth / 2, sim.bounds.height / 2)
            put(frameData, 76, light[0], light[1], light[2], 0)
            put(frameData, 80, paper[0], paper[1], paper[2], isCoarse ? 1 : 0) // backdrop.w: block shading
            // render: interior steps, samples a still pixel gathers, –, pixels per world unit at
            // a distance of 1 (how far a marble may move before it is shaded again).
            put(frameData, 84, render.steps, render.refine, 0, height / (2 * camera.tanY))
            // Colours as linear rgb, numbers in .x
            Object.keys(look).forEach((name, i) => {
                const value = look[name]
                if (typeof value === "string") {
                    const [r, gr, b] = linearColor(value)
                    put(lookNext, i * 4, r, gr, b, 1)
                } else put(lookNext, i * 4, value, 0, 0, 0)
            })
            if (changed(lookNext, lookData)) {
                lookData.set(lookNext)
                gpuDevice.queue.writeBuffer(lookBuffer, 0, lookData)
                invalidate = true
            }
            if (recipesDirty) {
                recipesDirty = false
                gpuDevice.queue.writeBuffer(recipeBuffer, 0, writeRecipes(sets.previous, sets.current, recipeData))
                invalidate = true
            }
            // Anything that changes how every pixel is shaded (camera, light, paper, box, the
            // look, the recipes) shades every marble afresh. The box's width eases while the
            // frame is resized, the frame count only turns the refinement, and block shading only
            // decides how moving marbles are drawn; the paper
            // behind is shaded every frame anyway.
            frameData[67] = frameShown[67]
            frameData[72] = frameShown[72]
            frameData[83] = frameShown[83]
            if (changed(frameData, frameShown)) invalidate = true
            frameData[67] = frameCount
            frameData[72] = sim.wallWidth / 2
            frameData[83] = isCoarse ? 1 : 0
            frameShown.set(frameData)
            frameData[79] = invalidate ? 1 : 0 // light.w
            invalidate = false
            gpuDevice.queue.writeBuffer(frameBuffer, 0, frameData)
            put(postData, 0, g.exposure, g.contrast, g.saturation, g.vignette)
            put(postData, 4, g.aberration, g.grain, time, 0)
            put(postData, 8, g.bloom, g.bloomThreshold, g.bloomRadius, 0)
            put(postData, 12, width, height, 1 / height, g.sharpen)
            gpuDevice.queue.writeBuffer(postBuffer, 0, postData)
        }

        // The ray through the pointer, met with the plane of the pile, inverting
        // updateCamera's Placement.
        const pointerWorld = () => {
            const { cosRoll, cosTilt, distance, shiftX, shiftY, sinRoll, sinTilt, tanX, tanY } = camera
            const cx = (input.x * 2 - 1 - shiftX) * tanX
            const cy = (1 - input.y * 2 - shiftY) * tanY
            const dx = cx * cosRoll + cy * sinRoll
            const rolledY = -cx * sinRoll + cy * cosRoll
            const dy = rolledY * cosTilt - sinTilt
            const dz = rolledY * sinTilt * -1 - cosTilt
            const t = Math.abs(dz) > 1e-4 ? -eye[2] / dz : distance
            pusherTarget[0] = dx * t
            pusherTarget[1] = eye[1] + dy * t
        }

        const trackScreen = (dt: number) => {
            const { maximum, smoothing } = latest.current.settings.shake
            const { screenX, screenY } = window
            const track = screenTrack
            track.ax = track.ay = 0
            if (!track.isTracked || dt <= 0) {
                track.isTracked = true
                track.velocityX = track.velocityY = 0
                track.x = screenX
                track.y = screenY
                return
            }
            const worldPerPixel = (2 * camera.tanY * camera.distance) / Math.max(1, H)
            const smooth = ease(smoothing, dt)
            const velocityX = track.velocityX + (((screenX - track.x) / dt) * worldPerPixel - track.velocityX) * smooth
            const velocityY = track.velocityY + ((-(screenY - track.y) / dt) * worldPerPixel - track.velocityY) * smooth
            const ax = (velocityX - track.velocityX) / dt
            const ay = (velocityY - track.velocityY) / dt
            const amount = Math.hypot(ax, ay)
            const limit = amount > maximum ? maximum / amount : 1
            track.velocityX = velocityX
            track.velocityY = velocityY
            track.x = screenX
            track.y = screenY
            track.ax = ax * limit
            track.ay = ay * limit
        }

        const leanTilt = (dt: number) => {
            if (!tilt.isActive) return
            const smooth = ease(latest.current.settings.tilt.smoothing, dt)
            const next = tilt.down.map((v, i) => v + (tilt.target[i] - v) * smooth)
            const norm = Math.hypot(next[0], next[1], next[2]) || 1
            tilt.down = next.map((v) => v / norm)
            physics?.lean(tilt.down)
        }

        // A mouse that has rested for pointer.idle lets go of the pile.
        const isPointerActive = () => revealed && input.isInside && (input.isDown || (!input.isTouch && performance.now() / 1000 - input.lastMove < latest.current.settings.pointer.idle))

        const fullscreen = (encoder: GpuEncoder, pipeline: GpuPipeline, groups: GpuBindGroup[], target: GpuView, timestampWrites?: GpuDescriptor) => {
            const pass = encoder.beginRenderPass({ colorAttachments: [{ clearValue: [0, 0, 0, 1], loadOp: "clear", storeOp: "store", view: target }], timestampWrites })
            pass.setPipeline(pipeline)
            groups.forEach((g, i) => pass.setBindGroup(i, g))
            pass.draw(3)
            pass.end()
        }

        const renderFrame = (dt: number) => {
            const gpuDevice = device as GpuDevice
            const sim = physics as Physics
            const { settings } = latest.current
            const motion = reducedMotion.matches ? REDUCED_MOTION : 1
            sim.settings = settings
            time += dt
            current = 1 - current
            updateCamera()
            if (input.isDirty) {
                input.isDirty = false
                const rect = root.getBoundingClientRect()
                input.x = (input.clientX - rect.left) / Math.max(1, rect.width)
                input.y = (input.clientY - rect.top) / Math.max(1, rect.height)
            }
            pointerWorld()
            updateFrame(motion)
            const encoder = gpuDevice.createCommandEncoder({ label: "frame" })
            trackScreen(dt)
            sim.move(screenTrack.ax, screenTrack.ay)
            leanTilt(dt)
            const timed = timing && !timing.isBusy ? timing : null
            sim.update(encoder, dt, pusherTarget, isPointerActive(), motion, timed ? { beginningOfPassWriteIndex: 0, querySet: timed.set } : undefined)

            const mark = encoder.beginComputePass({ label: "mark" })
            mark.setBindGroup(0, frameGroup)
            mark.setBindGroup(1, markGroup as GpuBindGroup)
            mark.setPipeline(markMovedPipeline)
            mark.dispatchWorkgroups(Math.ceil(sim.count / GROUP))
            mark.setPipeline(markStalePipeline)
            mark.dispatchWorkgroups(Math.ceil(sim.count / GROUP))
            mark.end()

            const splat = encoder.beginRenderPass({
                colorAttachments: [
                    { clearValue: [0, 0, 0, 0], loadOp: "clear", storeOp: "store", view: views.shadow },
                    { clearValue: [0, 0, 0, 0], loadOp: "clear", storeOp: "store", view: views.caustic },
                ],
                label: "splat",
            })
            splat.setPipeline(splatPipeline)
            splat.setBindGroup(0, frameGroup)
            splat.draw(4, sim.count)
            splat.end()

            const seen = encoder.beginRenderPass({
                colorAttachments: [{ clearValue: [0, 0, 0, 0], loadOp: "clear", storeOp: "store", view: visibleViews[current] }],
                depthStencilAttachment: { depthClearValue: 1, depthLoadOp: "clear", depthStoreOp: "discard", view: views.depthBuffer },
                label: "visible",
            })
            seen.setPipeline(visiblePipeline)
            seen.setBindGroup(0, frameGroup)
            seen.draw(4, sim.count)
            seen.end()

            fullscreen(encoder, coarsePipeline, [frameGroup, coarseGroups[current]], views.coarse)
            fullscreen(encoder, resolvePipeline, [frameGroup, resolveGroups[current]], shadedViews[current])
            fullscreen(encoder, edgePipeline, [frameGroup, edgeGroups[current]], views.scene)
            fullscreen(encoder, prefilterPipeline, [prefilterGroup], bloomDown[0])
            for (let i = 1; i < BLOOM_LEVELS; i++) fullscreen(encoder, downsamplePipeline, [downGroups[i]], bloomDown[i])
            for (let i = BLOOM_LEVELS - 2; i >= 0; i--) fullscreen(encoder, upsamplePipeline, [upGroups[i]], bloomUp[i])
            fullscreen(encoder, finalPipeline, [finalGroup], context.getCurrentTexture().createView(), timed ? { endOfPassWriteIndex: 1, querySet: timed.set } : undefined)

            if (timed) {
                encoder.resolveQuerySet(timed.set, 0, 2, timed.resolve, 0)
                encoder.copyBufferToBuffer(timed.resolve, 0, timed.read, 0, 16)
            }
            gpuDevice.queue.submit([encoder.finish()])
            sim.afterSubmit()
            pending++
            gpuDevice.queue.onSubmittedWorkDone().then(() => {
                pending--
            })
            if (timed) {
                timed.isBusy = true
                timed.read
                    .mapAsync(MAP_READ)
                    .then(() => {
                        const [begin, end] = new BigInt64Array(timed.read.getMappedRange())
                        const ms = Number(end - begin) / 1e6
                        timed.read.unmap()
                        timed.isBusy = false
                        if (ms > 0 && ms < 1000) gpuTime = gpuTime === 0 ? ms : gpuTime + (ms - gpuTime) * 0.15
                    })
                    .catch(() => {})
            }
        }

        // Frames stay locked to whole vsyncs, so a slow GPU gets a steady cadence rather than a
        // jittery one. If frames run over, moving marbles are first shaded once per 2x2 block
        // (a quarter of the work, and only theirs: still marbles and every outline stay at the
        // screen's pixels), and only then does the frame widen, toward 30 fps. On the way back
        // the frame narrows first, then full shading returns once the GPU would fit it; a step
        // that fails at once is left alone for a while. GPU time decides, since rAF itself slows
        // with the GPU and Framer's canvas ticks at 30 Hz.
        const stepLoad = (dt: number, now: number) => {
            const ticks = vsyncs + held
            const slot = ticks * period
            const load = timing ? Math.max(gpuTime, frameGap * 0.9) : frameGap / 1.25
            slowFor = load > slot * 0.97 ? slowFor + dt : 0
            if (slowFor > 0.4) {
                slowFor = fastFor = 0
                // Block shading only helps when the GPU is what runs late, not the main thread.
                if (!isCoarse && (!timing || gpuTime > slot * 0.8)) {
                    if (now - coarseClimb.time < 3000) coarseClimb.bannedUntil = now + 10000
                    isCoarse = true
                } else if (slot < 30) {
                    if (now - climbed.time < 3000) {
                        bannedHeld = climbed.held
                        bannedUntil = now + 10000
                    }
                    held++
                }
                return
            }
            if (held > 0) {
                const fits = !timing || gpuTime < (ticks - 1) * period * 0.82
                fastFor = fits ? fastFor + dt : 0
                if (fastFor > (timing ? 1.5 : 5) && (held - 1 !== bannedHeld || now > bannedUntil)) {
                    fastFor = 0
                    held--
                    climbed.held = held
                    climbed.time = now
                }
                return
            }
            if (!isCoarse || !timing) return
            // Full shading of what moves costs up to about four times the block shading's share.
            fastFor = gpuTime * 2 < slot * 0.8 ? fastFor + dt : 0
            if (fastFor > 1.5 && now > coarseClimb.bannedUntil) {
                fastFor = 0
                isCoarse = false
                coarseClimb.time = now
            }
        }

        const park = () => {
            lastTick = -1
            lastDraw = -1
            screenTrack.isTracked = false
        }

        const frame = (now: number) => {
            raf = 0
            const sim = physics
            if (!alive || !visible || !sim || !device) return
            if (lastTick >= 0) {
                gaps[gapAt] = now - lastTick
                gapAt = (gapAt + 1) % gaps.length
                gapCount = Math.min(gapCount + 1, gaps.length)
                if (gapCount === gaps.length) {
                    sortedGaps.set(gaps)
                    sortedGaps.sort()
                    // The fast end of the gaps: a busy GPU delays ticks, and the median would read
                    // that as a slower display and change gear in the middle of the pour.
                    period = Math.max(1, sortedGaps[3])
                    // At most about 60 fps. On a 165 Hz panel 82 fps looks no smoother and keeps
                    // the chip 40% busier, and that is what makes a laptop throttle a few seconds in.
                    const x = 16.7 / period
                    if (x < vsyncs - 0.3 || x >= vsyncs + 0.85) vsyncs = Math.max(1, Math.floor(x + 0.3))
                }
            }
            lastTick = now
            if (++tick < vsyncs + held || pending >= 2) {
                raf = requestAnimationFrame(frame)
                return
            }
            tick = 0
            const dt = lastDraw < 0 ? 1 / 60 : Math.min(MAX_CATCH_UP, (now - lastDraw) / 1000)
            if (lastDraw >= 0) {
                frameGap += (now - lastDraw - frameGap) * 0.15
                stepLoad(dt, now)
            }
            lastDraw = now
            const isMoving = revealed && (sim.isBusy || Math.abs((isPointerActive() ? 1 : 0) - sim.presence) > 0.01)
            const isWarming = warm < WARM_FRAMES
            if (isMoving) tail = 0
            if (wantResize) applySize()
            renderFrame(isMoving ? dt : 0)
            if (isWarming && ++warm === WARM_FRAMES) reveal()
            if (isMoving || isWarming || ++tail < SETTLE_FRAMES + 4 * latest.current.settings.render.refine) raf = requestAnimationFrame(frame)
            else park()
        }

        function wake() {
            if (raf === 0 && alive && visible && physics) {
                tail = 0
                raf = requestAnimationFrame(frame)
            }
        }

        const stir = () => {
            physics?.stir()
            wake()
        }

        const reveal = () => {
            if (revealed || revealTimer) return
            revealTimer = window.setTimeout(
                () => {
                    revealed = true
                    canvas.style.transition = `opacity ${reducedMotion.matches ? 0.4 : latest.current.settings.intro.fade}s`
                    canvas.style.opacity = "1"
                    stir()
                },
                (latest.current.props.delay ?? 0) * 1000,
            )
        }

        onChange.current = () => {
            if (!physics) return
            const { props: next, settings } = latest.current
            goTo(next.set ?? "vintage")
            const nextPile = keyOfPile(settings)
            if (nextPile !== pileKey) {
                pileKey = nextPile
                scheduleRebuild()
            }
            stir()
        }

        const boot = async () => {
            booted = true
            // High performance: this needs compute, and it only runs while
            // marbles are moving. Chrome on Windows ignores the request and uses the system's choice.
            const adapter = await gpu.requestAdapter({ powerPreference: "high-performance" })
            // A software adapter runs this at 2 fps with a core pinned. The Background is better.
            if (!adapter || adapter.info?.isFallbackAdapter || !alive) return
            const hasTimestamps = adapter.features.has("timestamp-query")
            const gpuDevice = await adapter.requestDevice({ label: "marbles", requiredFeatures: hasTimestamps ? ["timestamp-query"] : [] })
            if (!alive) {
                gpuDevice.destroy()
                return
            }
            device = gpuDevice
            warm = 0
            timing = hasTimestamps
                ? {
                      isBusy: false,
                      read: gpuDevice.createBuffer({ label: "timing read", size: 16, usage: BUFFER_MAP_READ | BUFFER_COPY_DST }),
                      resolve: gpuDevice.createBuffer({ label: "timing", size: 16, usage: BUFFER_QUERY_RESOLVE | BUFFER_COPY_SRC }),
                      set: gpuDevice.createQuerySet({ count: 2, type: "timestamp" }),
                  }
                : null
            const format = gpu.getPreferredCanvasFormat()
            context.configure({ alphaMode: "opaque", device: gpuDevice, format })

            // Pause, then rebuild from nothing: the marbles pour in again.
            gpuDevice.lost.then(() => {
                if (!alive) return
                cancelAnimationFrame(raf)
                raf = 0
                device = null
                physics = null
                physicsPipelines = null
                staleBuffer = null
                markGroup = null
                pending = 0
                targets = []
                visibleViews = []
                size.width = size.height = 0
                window.setTimeout(() => {
                    if (alive) boot().catch(() => {})
                }, 500)
            })

            const everywhere = STAGE_VERTEX | STAGE_FRAGMENT | STAGE_COMPUTE
            const uniform = (bytes: number) => gpuDevice.createBuffer({ size: bytes, usage: BUFFER_UNIFORM | BUFFER_COPY_DST })
            frameBuffer = uniform(FRAME_FLOATS * 4)
            lookBuffer = uniform(LOOK_FLOATS * 4)
            recipeBuffer = uniform(1536)
            postBuffer = uniform(64)
            lookData.fill(Number.NaN)
            frameShown.fill(Number.NaN)
            recipesDirty = true
            invalidate = true
            sampler = gpuDevice.createSampler({ addressModeU: "clamp-to-edge", addressModeV: "clamp-to-edge", magFilter: "linear", minFilter: "linear" })
            frameLayout = gpuDevice.createBindGroupLayout({
                entries: [
                    { binding: 0, buffer: {}, visibility: everywhere },
                    { binding: 1, buffer: {}, visibility: everywhere },
                    { binding: 2, buffer: {}, visibility: everywhere },
                    { binding: 3, buffer: { type: "read-only-storage" }, visibility: everywhere },
                    { binding: 4, sampler: {}, visibility: everywhere },
                ],
                label: "frame",
            })
            const whole = { sampleType: "uint" }
            const exact = { sampleType: "unfilterable-float" }
            coarseLayout = gpuDevice.createBindGroupLayout({
                entries: [
                    { binding: 0, texture: {}, visibility: STAGE_FRAGMENT },
                    { binding: 1, texture: {}, visibility: STAGE_FRAGMENT },
                    { binding: 2, texture: whole, visibility: STAGE_FRAGMENT },
                    { binding: 5, buffer: { type: "read-only-storage" }, visibility: STAGE_FRAGMENT },
                ],
                label: "coarse",
            })
            resolveLayout = gpuDevice.createBindGroupLayout({
                entries: [
                    { binding: 0, texture: {}, visibility: STAGE_FRAGMENT },
                    { binding: 1, texture: {}, visibility: STAGE_FRAGMENT },
                    { binding: 2, texture: whole, visibility: STAGE_FRAGMENT },
                    { binding: 3, texture: whole, visibility: STAGE_FRAGMENT },
                    { binding: 4, texture: exact, visibility: STAGE_FRAGMENT },
                    { binding: 5, buffer: { type: "read-only-storage" }, visibility: STAGE_FRAGMENT },
                    { binding: 10, texture: exact, visibility: STAGE_FRAGMENT },
                ],
                label: "resolve",
            })
            edgeLayout = gpuDevice.createBindGroupLayout({
                entries: [
                    { binding: 2, texture: whole, visibility: STAGE_FRAGMENT },
                    { binding: 6, texture: exact, visibility: STAGE_FRAGMENT },
                ],
                label: "edge",
            })
            const storage = { buffer: { type: "storage" }, visibility: STAGE_COMPUTE }
            markLayout = gpuDevice.createBindGroupLayout({
                entries: [
                    { binding: 7, ...storage },
                    { binding: 8, ...storage },
                    { binding: 9, ...storage },
                ],
                label: "mark",
            })
            physicsLayout = gpuDevice.createBindGroupLayout({
                entries: [
                    { binding: 0, buffer: { hasDynamicOffset: true, minBindingSize: PARAM_FLOATS * 4, type: "uniform" }, visibility: STAGE_COMPUTE },
                    { binding: 1, ...storage },
                    { binding: 2, ...storage },
                    { binding: 3, ...storage },
                    { binding: 4, ...storage },
                    { binding: 5, ...storage },
                    { binding: 6, ...storage },
                    { binding: 7, buffer: { type: "uniform" }, visibility: STAGE_COMPUTE },
                ],
                label: "physics",
            })

            const module = gpuDevice.createShaderModule({ code: RENDER_WGSL, label: "marbles" })
            const physicsModule = gpuDevice.createShaderModule({ code: PHYSICS_WGSL, label: "physics" })
            const layoutOf = (...groups: GpuLayout[]) => gpuDevice.createPipelineLayout({ bindGroupLayouts: groups })
            const additive = { alpha: { dstFactor: "one", operation: "add", srcFactor: "one" }, color: { dstFactor: "one", operation: "add", srcFactor: "one" } }
            const fullscreenPipeline = (code: string, label: string, target: string) => {
                const shader = gpuDevice.createShaderModule({ code, label })
                return gpuDevice.createRenderPipelineAsync({
                    fragment: { entryPoint: "fs", module: shader, targets: [{ format: target }] },
                    label,
                    layout: "auto",
                    primitive: { topology: "triangle-list" },
                    vertex: { entryPoint: "vs", module: shader },
                })
            }
            const scenePipeline = (entryPoint: string, label: string, layout: GpuLayout, target = HDR) =>
                gpuDevice.createRenderPipelineAsync({
                    fragment: { entryPoint, module, targets: [{ format: target }] },
                    label,
                    layout,
                    primitive: { topology: "triangle-list" },
                    vertex: { entryPoint: "vsBackdrop", module },
                })
            const markPipeline = (entryPoint: string) => gpuDevice.createComputePipelineAsync({ compute: { entryPoint, module }, label: entryPoint, layout: layoutOf(frameLayout, markLayout) })
            const physicsPipelineLayout = layoutOf(physicsLayout)
            const [render, computed] = await Promise.all([
                Promise.all([
                    gpuDevice.createRenderPipelineAsync({
                        fragment: { entryPoint: "fsSplat", module, targets: [{ blend: additive, format: HDR }, { blend: additive, format: HDR }] },
                        label: "splat",
                        layout: layoutOf(frameLayout),
                        primitive: { topology: "triangle-strip" },
                        vertex: { entryPoint: "vsSplat", module },
                    }),
                    gpuDevice.createRenderPipelineAsync({
                        depthStencil: { depthCompare: "less", depthWriteEnabled: true, format: "depth32float" },
                        fragment: { entryPoint: "fsVisible", module, targets: [{ format: "r32uint" }] },
                        label: "visible",
                        layout: layoutOf(frameLayout),
                        primitive: { topology: "triangle-strip" },
                        vertex: { entryPoint: "vsMarble", module },
                    }),
                    scenePipeline("fsCoarse", "coarse", layoutOf(frameLayout, coarseLayout), "rgba32float"),
                    scenePipeline("fsResolve", "resolve", layoutOf(frameLayout, resolveLayout)),
                    scenePipeline("fsEdge", "edge", layoutOf(frameLayout, edgeLayout)),
                    markPipeline("markMoved"),
                    markPipeline("markStale"),
                    fullscreenPipeline(PREFILTER_WGSL, "bloom prefilter", HDR),
                    fullscreenPipeline(DOWNSAMPLE_WGSL, "bloom downsample", HDR),
                    fullscreenPipeline(UPSAMPLE_WGSL, "bloom upsample", HDR),
                    fullscreenPipeline(FINAL_WGSL, "final", format),
                ]),
                Promise.all(ENTRIES.map((entryPoint) => gpuDevice.createComputePipelineAsync({ compute: { entryPoint, module: physicsModule }, label: `physics ${entryPoint}`, layout: physicsPipelineLayout }))),
            ])
            ;[splatPipeline, visiblePipeline, coarsePipeline, resolvePipeline, edgePipeline, markMovedPipeline, markStalePipeline, prefilterPipeline, downsamplePipeline, upsamplePipeline, finalPipeline] = render
            physicsPipelines = Object.fromEntries(ENTRIES.map((entry, i) => [entry, computed[i]])) as Record<Entry, GpuPipeline>
            if (!alive || device !== gpuDevice) return
            const { props: startProps, settings } = latest.current
            sets.current = sets.previous = startProps.set ?? "vintage"
            pileKey = keyOfPile(settings)
            createPhysics(settings.intro.prewarm)
            wantResize = true
            wake()
        }

        // ---- input

        const onPointerMove = (e: PointerEvent) => {
            // Chrome re-sends moves at the same spot after layout; a still cursor stays still.
            if (e.clientX === input.clientX && e.clientY === input.clientY && input.isInside) return
            input.clientX = e.clientX
            input.clientY = e.clientY
            input.isDirty = true
            input.isInside = true
            input.isTouch = e.pointerType !== "mouse"
            input.lastMove = performance.now() / 1000
            stir()
        }

        const onPointerDown = (e: PointerEvent) => {
            if (e.button !== 0) return
            input.clientX = e.clientX
            input.clientY = e.clientY
            input.isDirty = true
            input.isDown = true
            input.isInside = true
            input.isTouch = e.pointerType !== "mouse"
            input.lastMove = performance.now() / 1000
            if (input.isTouch) askTilt()
            if (e.pointerType === "mouse") root.setPointerCapture?.(e.pointerId)
            if (!revealed || !physics) return
            const { flip, recolor } = latest.current.settings
            const rect = root.getBoundingClientRect()
            input.x = (e.clientX - rect.left) / Math.max(1, rect.width)
            input.y = (e.clientY - rect.top) / Math.max(1, rect.height)
            input.isDirty = false
            pointerWorld()
            if (flip.enabled) physics.press(pusherTarget[0], !input.isTouch)
            if (recolor.cycle) goTo(SET_CYCLE[(SET_CYCLE.indexOf(sets.current) + 1) % SET_CYCLE.length], pusherTarget)
            stir()
        }

        const onPointerUp = () => {
            input.isDown = false
            physics?.release()
            stir()
        }

        const onPointerLeave = () => {
            input.isInside = false
            stir()
        }

        const onScroll = () => {
            if (input.isInside) input.isDirty = true
        }

        const onOrientation = (e: DeviceOrientationEvent) => {
            if (e.beta === null || e.gamma === null) return
            const beta = (e.beta * Math.PI) / 180
            const gamma = (e.gamma * Math.PI) / 180
            const x = Math.sin(gamma) * Math.cos(beta)
            const y = -Math.sin(beta)
            const z = -Math.cos(gamma) * Math.cos(beta)
            const turn = ((screen.orientation?.angle ?? 0) * Math.PI) / 180
            tilt.target = [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn), z]
            const moved = Math.hypot(tilt.target[0] - tilt.down[0], tilt.target[1] - tilt.down[1], tilt.target[2] - tilt.down[2])
            tilt.isActive = true
            if (moved > 0.01) stir()
        }

        const hasTilt = "DeviceOrientationEvent" in window && window.matchMedia("(pointer: coarse)").matches
        const orientationEvent = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined
        const needsPermission = typeof orientationEvent?.requestPermission === "function"
        const askTilt = () => {
            if (tilt.isAsked || !hasTilt || !needsPermission) return
            tilt.isAsked = true
            orientationEvent
                ?.requestPermission?.()
                .then((answer) => {
                    if (answer === "granted") window.addEventListener("deviceorientation", onOrientation)
                })
                .catch(() => {})
        }

        const onVisibility = () => {
            visible = !document.hidden && isOnScreen
            if (visible) wake()
        }

        // Moving the window shakes the box, and a window move fires no event, so a parked
        // loop looks every quarter second.
        const windowWatch = window.setInterval(() => {
            if (raf !== 0 || !visible || !revealed) return
            if (window.screenX !== screenTrack.x || window.screenY !== screenTrack.y) stir()
        }, 250)

        let isOnScreen = true
        const io = new IntersectionObserver((entries) => {
            isOnScreen = entries[entries.length - 1].isIntersecting
            visible = !document.hidden && isOnScreen
            if (!visible) return
            if (physics && warm >= WARM_FRAMES) reveal()
            wake()
        })
        io.observe(root)

        const ro = new ResizeObserver((entries) => {
            const { width, height } = entries[entries.length - 1].contentRect
            if (width <= 0 || height <= 0) return
            W = width
            H = height
            const measured = root.getBoundingClientRect().width / W
            if (Math.abs(measured - shown) > shown * 0.05) shown = measured
            input.isDirty = input.isInside
            if (!booted) boot().catch(() => {})
            wantResize = true
            wake()
        })
        ro.observe(root)

        root.addEventListener("pointermove", onPointerMove)
        root.addEventListener("pointerdown", onPointerDown)
        root.addEventListener("pointerup", onPointerUp)
        root.addEventListener("pointercancel", onPointerUp)
        root.addEventListener("pointerleave", onPointerLeave)
        window.addEventListener("scroll", onScroll, { capture: true, passive: true })
        document.addEventListener("visibilitychange", onVisibility)
        if (hasTilt && !needsPermission) window.addEventListener("deviceorientation", onOrientation)

        return () => {
            alive = false
            onChange.current = () => {}
            cancelAnimationFrame(raf)
            window.clearTimeout(revealTimer)
            window.clearTimeout(rebuildTimer)
            window.clearInterval(windowWatch)
            ro.disconnect()
            io.disconnect()
            root.removeEventListener("pointermove", onPointerMove)
            root.removeEventListener("pointerdown", onPointerDown)
            root.removeEventListener("pointerup", onPointerUp)
            root.removeEventListener("pointercancel", onPointerUp)
            root.removeEventListener("pointerleave", onPointerLeave)
            window.removeEventListener("scroll", onScroll, { capture: true })
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("deviceorientation", onOrientation)
            physics?.destroy()
            device?.destroy()
        }
    }, [])

    return (
        <div
            ref={rootRef}
            style={{
                ...style,
                aspectRatio: "1200 / 800",
                background,
                height: "100%",
                overflow: "hidden",
                position: "relative",
                touchAction: "pan-y",
                userSelect: "none",
                width: "100%",
            }}
        >
            <canvas ref={canvasRef} aria-label="A pile of glass marbles against a paper backdrop that the pointer pushes through" role="img" style={{ display: "block", height: "100%", inset: 0, opacity: 0, position: "absolute", width: "100%" }} />
        </div>
    )
}

// Control order arranged in the builder.
