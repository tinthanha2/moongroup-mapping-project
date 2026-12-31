import { Component, Suspense, useCallback, useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { ExhibitionRoomScene } from './three/ExhibitionRoomScene'
import { gsapCameraRig } from './three/cameraRig'
import { ExhibitionHUD } from './components/ExhibitionHUD'
import { ExhibitionPreloader } from './components/ExhibitionPreloader'
import {
  CAMERA_SCROLL_WAYPOINTS,
  SCENE_CHAPTERS,
  useExhibitionStore,
} from './store/useExhibitionStore'

gsap.registerPlugin(ScrollTrigger)

class SceneErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-canvas p-6 text-center">
          <p className="font-display text-base font-semibold text-ink-primary">
            Không gian 3D cần tải lại sau khi cập nhật nóng (HMR)
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg bg-accent-primary px-4 py-2 text-xs font-semibold text-ink-inverse cursor-pointer"
          >
            Tải lại trang
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

export function App() {
  const stageRef = useRef<HTMLDivElement>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const setScrollScene = useExhibitionStore((s) => s.setScrollScene)
  const setFreeOrbit = useExhibitionStore((s) => s.setFreeOrbit)
  const freeOrbit = useExhibitionStore((s) => s.freeOrbit)
  const sceneReady = useExhibitionStore((s) => s.sceneReady)

  // Pause Lenis & lock body scroll while preloading/compiling shaders OR while walking freely in 3D!
  useEffect(() => {
    const lockScroll = !sceneReady || freeOrbit
    if (lenisRef.current) {
      if (lockScroll) {
        lenisRef.current.stop()
      } else {
        lenisRef.current.start()
      }
    }
    document.body.style.overflowY = !sceneReady ? 'hidden' : ''
    return () => {
      document.body.style.overflowY = ''
    }
  }, [freeOrbit, sceneReady])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let rafTick: ((time: number) => void) | null = null

    if (!prefersReduced) {
      const lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
      })
      lenisRef.current = lenis
      if (!useExhibitionStore.getState().sceneReady || useExhibitionStore.getState().freeOrbit) {
        lenis.stop()
      }
      lenis.on('scroll', ScrollTrigger.update)
      rafTick = (time: number) => lenis.raf(time * 1000)
      gsap.ticker.add(rafTick)
      gsap.ticker.lagSmoothing(0)
    }

    const ctx = gsap.context(() => {
      const w0 = CAMERA_SCROLL_WAYPOINTS[0]
      gsapCameraRig.posX = w0.camPos[0]
      gsapCameraRig.posY = w0.camPos[1]
      gsapCameraRig.posZ = w0.camPos[2]
      gsapCameraRig.tgtX = w0.camTarget[0]
      gsapCameraRig.tgtY = w0.camTarget[1]
      gsapCameraRig.tgtZ = w0.camTarget[2]
      gsapCameraRig.fov = w0.fov

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.0,
          onUpdate: (self) => {
            const p = self.progress
            // Find the nearest waypoint to determine activeScene + activeProjectorFocus cleanly
            let nearest = CAMERA_SCROLL_WAYPOINTS[0]
            let bestDist = Math.abs(p - nearest.progress)
            for (let i = 1; i < CAMERA_SCROLL_WAYPOINTS.length; i++) {
              const d = Math.abs(p - CAMERA_SCROLL_WAYPOINTS[i].progress)
              if (d < bestDist) {
                bestDist = d
                nearest = CAMERA_SCROLL_WAYPOINTS[i]
              }
            }
            setScrollScene(p, nearest.sceneId, nearest.projFocus)
          },
        },
      })

      // Add every camera waypoint at its exact normalized progress slot (0.0 → 1.0)
      for (let i = 1; i < CAMERA_SCROLL_WAYPOINTS.length; i++) {
        const prev = CAMERA_SCROLL_WAYPOINTS[i - 1]
        const cur = CAMERA_SCROLL_WAYPOINTS[i]
        const segDur = Math.max(0.01, cur.progress - prev.progress)
        tl.to(
          gsapCameraRig,
          {
            posX: cur.camPos[0],
            posY: cur.camPos[1],
            posZ: cur.camPos[2],
            tgtX: cur.camTarget[0],
            tgtY: cur.camTarget[1],
            tgtZ: cur.camTarget[2],
            fov: cur.fov,
            duration: segDur,
            ease: 'power1.inOut',
          },
          prev.progress,
        )
      }
    }, stageRef)

    return () => {
      ctx.revert()
      if (rafTick) gsap.ticker.remove(rafTick)
      lenisRef.current?.destroy()
      lenisRef.current = null
    }
  }, [setScrollScene])

  const handleJumpToProgress = useCallback(
    (progress: number) => {
      setFreeOrbit(false)
      const clamped = Math.min(1, Math.max(0, progress))
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const targetY = Math.round(clamped * maxScroll)
      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, { duration: 1.05, force: true })
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' })
      }
    },
    [setFreeOrbit],
  )

  const handleJumpToScene = useCallback(
    (sceneIdx: number) => {
      const ch = SCENE_CHAPTERS[sceneIdx]
      if (!ch) return
      handleJumpToProgress(ch.jumpProgress)
    },
    [handleJumpToProgress],
  )

  return (
    <div className="relative w-full bg-canvas">
      {/* FULL-SCREEN ARCHITECTURAL PRELOADER & GPU SHADER WARM-UP CURTAIN */}
      <ExhibitionPreloader />

      {/* FIXED FULL-SCREEN COHERENT 3D EXHIBITION ENVIRONMENT */}
      <div className="fixed inset-0 z-10 h-dvh w-screen">
        <SceneErrorBoundary>
          <Canvas
            dpr={[1, 1.5]}
            camera={{ position: [0.0, 2.58, 8.55], fov: 50, near: 0.08, far: 85 }}
            gl={{
              antialias: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.15,
            }}
          >
            <Suspense fallback={null}>
              <ExhibitionRoomScene />
            </Suspense>
          </Canvas>
        </SceneErrorBoundary>
      </div>

      {/* MUSEUM-GRADE ARCHITECTURAL FLOATING UI (reveals smoothly once GPU warm-up completes) */}
      <div
        className={`transition-opacity duration-500 ${
          sceneReady ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <ExhibitionHUD
          onJumpToScene={handleJumpToScene}
          onJumpToProgress={handleJumpToProgress}
        />
      </div>

      {/* CONTINUOUS GSAP SCROLLTRIGGER RUNWAY (1100vh for Room A 01→05 + Room B Immersive 06 + Full-Circle Closing Finale 07!) */}
      <div
        ref={stageRef}
        id="scroll-stage"
        className="pointer-events-none relative z-20"
        style={{ height: '1100vh' }}
        aria-hidden="true"
      />
    </div>
  )
}

export default App
