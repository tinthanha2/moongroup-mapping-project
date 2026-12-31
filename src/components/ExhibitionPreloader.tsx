import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'
import { useExhibitionStore } from '../store/useExhibitionStore'

export function ExhibitionPreloader() {
  const { progress: dreiProgress } = useProgress()
  const boot = useExhibitionStore((s) => s.bootCheckpoints)
  const sceneReady = useExhibitionStore((s) => s.sceneReady)

  const [displayPct, setDisplayPct] = useState(4)
  const [dismissed, setDismissed] = useState(false)
  const maxPctRef = useRef(4)

  // Weighted real boot progress across 3D GLBs, media textures/video, and GPU shader warm-up
  const modelsDone = boot.roomAModel && boot.roomBModel
  const mediaDone = boot.videoReady && boot.art2DReady && boot.pano360Ready
  const gpuDone = boot.shadersCompiled || sceneReady

  let targetPct = Math.round(Math.min(100, dreiProgress) * 0.34)
  if (boot.roomAModel) targetPct += 20
  if (boot.roomBModel) targetPct += 14
  if (boot.art2DReady) targetPct += 6
  if (boot.pano360Ready) targetPct += 8
  if (boot.videoReady) targetPct += 10
  if (gpuDone) targetPct = 100
  targetPct = Math.max(4, Math.min(sceneReady ? 100 : 96, targetPct))

  // Smooth, strictly monotonic counter so progress never jumps backwards
  useEffect(() => {
    if (targetPct > maxPctRef.current) {
      maxPctRef.current = targetPct
    }
    const goal = maxPctRef.current
    if (displayPct >= goal) return

    const id = window.setInterval(() => {
      setDisplayPct((prev) => {
        if (prev >= goal) {
          window.clearInterval(id)
          return prev
        }
        const step = Math.max(1, Math.ceil((goal - prev) * 0.22))
        return Math.min(goal, prev + step)
      })
    }, 28)

    return () => window.clearInterval(id)
  }, [targetPct, displayPct])

  // Brief 240ms breath at 100% so user sees "Sẵn sàng" before curtain lifts smoothly
  useEffect(() => {
    if (!sceneReady || dismissed) return
    const timer = window.setTimeout(() => setDismissed(true), 240)
    return () => window.clearTimeout(timer)
  }, [sceneReady, dismissed])

  const stageLabel = gpuDone
    ? 'Hệ thống trình chiếu đã sẵn sàng'
    : !boot.roomAModel
      ? 'Đang tải mô hình Phòng Panorama 180° & Sa Bàn 3D...'
      : !boot.roomBModel
        ? 'Đang nạp không gian Phòng Immersive 360° (5× UST)...'
        : !mediaDone
          ? 'Đang nạp Video 30s & Ảnh Panorama Nhà mẫu 360°...'
          : 'Đang biên dịch ánh sáng & Shader GPU...'

  const milestones = [
    { id: 'models', label: 'Mô hình 3D', done: modelsDone },
    { id: 'media', label: 'Media & 360°', done: mediaDone },
    { id: 'gpu', label: 'Shader GPU', done: gpuDone },
  ]

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          key="moongroup-preloader"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
          }}
          role="status"
          aria-live="polite"
          aria-label="Đang khởi tạo không gian triển lãm 3D MoonGroup"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090d16] px-6 text-ink-primary select-none"
        >
          {/* Subtle architectural horizon & center axis hairlines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-accent-primary/15 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-gradient-to-b from-transparent via-white/[0.04] to-transparent"
          />

          <div className="relative flex w-full max-w-[440px] flex-col items-center text-center">
            {/* Architectural curved 180° mark */}
            <svg
              width="52"
              height="32"
              viewBox="0 0 52 32"
              fill="none"
              aria-hidden="true"
              className="mb-5 text-accent-primary"
            >
              <path
                d="M4 26 Q26 6 48 26"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.92"
              />
              <circle cx="26" cy="9" r="3" fill="#f8fafc" />
            </svg>

            <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary sm:text-[28px]">
              MoonGroup
            </h2>
            <p className="mt-1 font-mono-tech text-[11px] font-medium tracking-[0.26em] text-accent-primary uppercase">
              Mapping Project
            </p>

            {/* Live Percentage Readout */}
            <div className="mt-8 flex w-full items-baseline justify-between">
              <span className="text-left text-xs text-ink-secondary">{stageLabel}</span>
              <span className="ml-4 shrink-0 font-mono-tech text-sm font-semibold text-accent-primary tabular-nums">
                {displayPct}%
              </span>
            </div>

            {/* Progress Track */}
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={displayPct}
              aria-label="Tiến độ nạp không gian 3D và biên dịch shader"
              className="mt-2.5 h-[3px] w-full overflow-hidden rounded-full bg-white/10"
            >
              <div
                className="h-full rounded-full bg-accent-primary transition-[width] duration-150 ease-out"
                style={{ width: `${displayPct}%` }}
              />
            </div>

            {/* Hardware Boot Milestones */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              {milestones.map((m) => (
                <span
                  key={m.id}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono-tech text-[11px] transition-colors duration-200 ${
                    m.done
                      ? 'border-accent-sensor/40 bg-accent-sensor/10 text-accent-sensor'
                      : 'border-white/10 bg-white/[0.03] text-ink-muted'
                  }`}
                >
                  {m.done ? (
                    <Check className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" aria-hidden="true" />
                  )}
                  <span>{m.label}</span>
                </span>
              ))}
            </div>

            <p className="mt-8 text-[11px] text-ink-muted">
              Phòng Panorama 180° · Sa Bàn 3D Mapping · Phòng Immersive 360°
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
