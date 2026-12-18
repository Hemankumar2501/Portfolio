import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { assetUrl } from '../content'
import { loadPointsData } from '../lib/points'
import type { PointCloudData } from '../lib/points'

interface CloudSceneProps {
  data: PointCloudData
  progressRef: React.MutableRefObject<number>
  blurRef: React.MutableRefObject<number>
  activeStageRef: React.MutableRefObject<number>
  isVisibleRef: React.MutableRefObject<boolean>
  subscribe: (fn: () => void) => () => void
  reduced: boolean
  isTouch: boolean
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aStage0;
  attribute vec3 aStage1;
  attribute vec3 aStage2;
  attribute vec3 aStage3;
  attribute vec3 aStage4;
  attribute vec3 aNoise;
  attribute vec3 aColor;
  attribute float aRand;

  uniform float uProgress;
  uniform float uStage4Blur;
  uniform float uPixelRatio;
  uniform float uBaseSize;

  varying vec3 vColor;

  float staggerEase(float rawT, float randVal) {
    float delay = randVal * 0.25;
    float shifted = clamp((rawT - delay) / 0.75, 0.0, 1.0);
    return shifted * shifted * (3.0 - 2.0 * shifted);
  }

  void main() {
    vec3 s3 = aStage3 + aNoise * uStage4Blur;
    vec3 pos = aStage0;

    if (uProgress <= 1.0) {
      float t = staggerEase(uProgress, aRand);
      pos = mix(aStage0, aStage1, t);
    } else if (uProgress <= 2.0) {
      float t = staggerEase(uProgress - 1.0, aRand);
      pos = mix(aStage1, aStage2, t);
    } else if (uProgress <= 3.0) {
      float t = staggerEase(uProgress - 2.0, aRand);
      pos = mix(aStage2, s3, t);
    } else {
      float t = staggerEase(clamp(uProgress - 3.0, 0.0, 1.0), aRand);
      pos = mix(s3, aStage4, t);
    }

    vColor = aColor;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    float dist = max(0.5, -mvPosition.z);
    gl_PointSize = clamp(uBaseSize * uPixelRatio * (4.2 / dist), 1.0, 14.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, 1.0);
  }
`

const MAX_YAW_DESKTOP = THREE.MathUtils.degToRad(28)
const MAX_PITCH_DESKTOP = THREE.MathUtils.degToRad(10)
const MAX_YAW_TOUCH = THREE.MathUtils.degToRad(14)
const HARD_MAX_RAD = THREE.MathUtils.degToRad(35)

function CloudMesh({
  data,
  progressRef,
  blurRef,
  activeStageRef,
  isVisibleRef,
  subscribe,
  reduced,
  isTouch,
}: CloudSceneProps) {
  const { invalidate, gl } = useThree()
  const groupRef = useRef<THREE.Group>(null)
  const targetRotRef = useRef({ x: 0, y: 0 })

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(data.positions[4], 3))
    geo.setAttribute('aStage0', new THREE.BufferAttribute(data.positions[0], 3))
    geo.setAttribute('aStage1', new THREE.BufferAttribute(data.positions[1], 3))
    geo.setAttribute('aStage2', new THREE.BufferAttribute(data.positions[2], 3))
    geo.setAttribute('aStage3', new THREE.BufferAttribute(data.positions[3], 3))
    geo.setAttribute('aStage4', new THREE.BufferAttribute(data.positions[4], 3))
    geo.setAttribute('aNoise', new THREE.BufferAttribute(data.noise, 3))
    geo.setAttribute('aColor', new THREE.BufferAttribute(data.colors, 3))
    geo.setAttribute('aRand', new THREE.BufferAttribute(data.random, 1))
    return geo
  }, [data])

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: false,
      depthTest: true,
      depthWrite: true,
      blending: THREE.NoBlending,
      uniforms: {
        uProgress: { value: reduced ? 4 : progressRef.current },
        uStage4Blur: { value: reduced ? 0 : blurRef.current },
        uPixelRatio: { value: gl.getPixelRatio() },
        uBaseSize: { value: 3.1 },
      },
    })
  }, [gl, reduced, progressRef, blurRef])

  useEffect(() => {
    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [geometry, material])

  // Sync shader uniforms on scroll progress updates (demand-driven rendering)
  useEffect(() => {
    const sync = () => {
      if (!isVisibleRef.current) return
      material.uniforms.uProgress.value = reduced ? 4 : progressRef.current
      material.uniforms.uStage4Blur.value = reduced ? 0 : blurRef.current
      material.uniforms.uPixelRatio.value = gl.getPixelRatio()
      if (activeStageRef.current < 4 && groupRef.current) {
        groupRef.current.rotation.y *= 0.75
        groupRef.current.rotation.x *= 0.75
        if (Math.abs(groupRef.current.rotation.y) < 0.002) {
          groupRef.current.rotation.y = 0
        }
        if (Math.abs(groupRef.current.rotation.x) < 0.002) {
          groupRef.current.rotation.x = 0
        }
      }
      invalidate()
    }
    sync()
    return subscribe(sync)
  }, [
    material,
    gl,
    reduced,
    progressRef,
    blurRef,
    activeStageRef,
    isVisibleRef,
    subscribe,
    invalidate,
  ])

  // Stage 5 head tracking (desktop pointer, only while section is on screen)
  useEffect(() => {
    if (reduced || isTouch) return
    let rafId = 0

    const step = () => {
      const grp = groupRef.current
      if (!grp || !isVisibleRef.current) {
        rafId = 0
        return
      }
      const active = activeStageRef.current === 4
      const destY = active ? targetRotRef.current.y : 0
      const destX = active ? targetRotRef.current.x : 0

      grp.rotation.y += (destY - grp.rotation.y) * 0.12
      grp.rotation.x += (destX - grp.rotation.x) * 0.12

      grp.rotation.y = THREE.MathUtils.clamp(grp.rotation.y, -HARD_MAX_RAD, HARD_MAX_RAD)
      grp.rotation.x = THREE.MathUtils.clamp(grp.rotation.x, -HARD_MAX_RAD, HARD_MAX_RAD)

      invalidate()
      if (
        Math.abs(destY - grp.rotation.y) > 0.001 ||
        Math.abs(destX - grp.rotation.x) > 0.001
      ) {
        rafId = requestAnimationFrame(step)
      } else {
        rafId = 0
      }
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      if (!isVisibleRef.current || activeStageRef.current !== 4) return
      const nx = THREE.MathUtils.clamp((event.clientX / window.innerWidth) * 2 - 1, -1, 1)
      const ny = THREE.MathUtils.clamp((event.clientY / window.innerHeight) * 2 - 1, -1, 1)
      targetRotRef.current = {
        y: nx * MAX_YAW_DESKTOP,
        x: ny * MAX_PITCH_DESKTOP,
      }
      if (!rafId) rafId = requestAnimationFrame(step)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onMove)
    }
  }, [reduced, isTouch, activeStageRef, isVisibleRef, invalidate])

  // Stage 5 slow sway on touch devices (-14 deg .. +14 deg, paused off-screen)
  useEffect(() => {
    if (reduced || !isTouch) return
    let rafId = 0
    const start = performance.now()

    const tick = (now: number) => {
      const grp = groupRef.current
      if (grp && isVisibleRef.current) {
        if (activeStageRef.current === 4) {
          const t = (now - start) / 1000
          grp.rotation.y = Math.sin(t * 0.7) * MAX_YAW_TOUCH
          grp.rotation.x = 0
          invalidate()
        } else if (grp.rotation.y !== 0) {
          grp.rotation.y *= 0.9
          if (Math.abs(grp.rotation.y) < 0.002) grp.rotation.y = 0
          invalidate()
        }
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [reduced, isTouch, activeStageRef, isVisibleRef, invalidate])

  return (
    <group ref={groupRef}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  )
}

export interface PointCloudProps {
  progressRef: React.MutableRefObject<number>
  blurRef: React.MutableRefObject<number>
  activeStageRef: React.MutableRefObject<number>
  subscribe: (fn: () => void) => () => void
  reduced: boolean
  onError: () => void
}

export default function PointCloud({
  progressRef,
  blurRef,
  activeStageRef,
  subscribe,
  reduced,
  onError,
}: PointCloudProps) {
  const [data, setData] = useState<PointCloudData | null>(null)
  const [isMobile, setIsMobile] = useState(false)
  const [isTouch, setIsTouch] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const isVisibleRef = useRef(true)

  useEffect(() => {
    const el = wrapRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.01 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [data])

  useEffect(() => {
    const mobile = window.innerWidth < 768
    const touch =
      window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0
    setIsMobile(mobile)
    setIsTouch(touch)

    let cancelled = false
    loadPointsData(assetUrl('avatar/points.bin'), mobile ? 8000 : undefined)
      .then((loaded) => {
        if (!cancelled) setData(loaded)
      })
      .catch(() => {
        if (!cancelled) onError()
      })

    return () => {
      cancelled = true
    }
  }, [onError])

  if (!data) {
    return (
      <div
        className="h-full w-full bg-pupil"
        aria-label="3D point cloud forming Hemankumar's face"
      />
    )
  }

  return (
    <div
      ref={wrapRef}
      className="h-full w-full"
      role="img"
      aria-label="Interactive 3D point cloud transforming from loose dots into a grid, four color groups, a blurred head, and Hemankumar's face"
    >
      <Canvas
        frameloop="demand"
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0, 4.2], fov: 42, near: 0.1, far: 100 }}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.setClearColor('#0E0807', 1)
          gl.domElement.addEventListener(
            'webglcontextlost',
            (event) => {
              event.preventDefault()
              onError()
            },
            { once: true },
          )
        }}
      >
        <CloudMesh
          data={data}
          progressRef={progressRef}
          blurRef={blurRef}
          activeStageRef={activeStageRef}
          isVisibleRef={isVisibleRef}
          subscribe={subscribe}
          reduced={reduced}
          isTouch={isTouch}
        />
      </Canvas>
    </div>
  )
}
