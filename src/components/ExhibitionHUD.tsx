import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Crosshair,
  Footprints,
  Grid2x2,
  Layers,
  Moon,
  Radar,
  Radio,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Wrench,
  X,
} from 'lucide-react'
import { walkInputState } from '../three/walkInput'
import {
  AMENITY_ZONES,
  EQUIPMENT_HOTSPOTS,
  IMMERSIVE_HOTSPOTS,
  IMMERSIVE_PANO_SCENES,
  PROJECTOR_EDITORIAL_CALLOUTS,
  PROJECTOR_FOCUS_PROGRESS,
  SCENE_CHAPTERS,
  useExhibitionStore,
  type AmenityZoneId,
  type GuideTab,
  type ImmersivePanoIndex,
  type ImmersiveSubView,
  type ImmersiveTheme,
  type InteractiveCamAngle,
  type MaquetteCamAngle,
  type MaquetteContentMode,
  type ProjectorFocusTarget,
  type ProjectorLensType,
  type Scene2Target,
  type SensorTriggerType,
  type WallContentMode,
  type WorkstationZoom,
} from '../store/useExhibitionStore'
import { SCENE_TECHNICAL_GUIDES, type TechnicalTable } from '../data/technicalGuides'
import { SceneTechnicalDiagram } from './SceneDiagrams'
import { ContactConsultationPanel } from './ContactConsultationPanel'

interface ExhibitionHUDProps {
  onJumpToScene: (sceneIdx: number) => void
  onJumpToProgress: (progress: number) => void
}

function TechnicalDataTable({ table }: { table: TechnicalTable }) {
  return (
    <section className="space-y-2 border-t border-border-subtle pt-5">
      <h2 className="text-sm font-semibold text-accent-primary">{table.title}</h2>
      {table.subtitle && (
        <p className="text-xs leading-relaxed text-ink-muted">{table.subtitle}</p>
      )}
      <div className="overflow-x-auto rounded-xl border border-border-subtle bg-canvas">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border-subtle bg-surface-subtle text-ink-secondary">
              {table.columns.map((col) => (
                <th key={col} scope="col" className="px-3 py-2.5 font-semibold">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {table.rows.map((row, rIdx) => (
              <tr key={rIdx} className="align-top">
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-3 py-2.5 leading-relaxed ${
                      cIdx === 0
                        ? 'font-semibold text-ink-primary'
                        : cIdx === 1
                          ? 'text-accent-optical'
                          : 'text-ink-secondary'
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function SegmentedTrack<T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
}: {
  ariaLabel: string
  value: T
  options: { id: T; label: string }[]
  onChange: (id: T) => void
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="studio-segment inline-flex items-center gap-1 rounded-xl p-1"
    >
      {options.map((opt) => {
        const active = value === opt.id
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={`inline-flex min-h-9 items-center justify-center rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              active
                ? 'bg-ink-primary text-ink-inverse font-semibold'
                : 'text-ink-secondary hover:bg-surface-hover hover:text-ink-primary'
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export function ExhibitionHUD({ onJumpToScene, onJumpToProgress }: ExhibitionHUDProps) {
  const currentWalkZone = useExhibitionStore((s) => s.currentWalkZone)
  const activeScene = useExhibitionStore((s) => s.activeScene)
  const immersiveSubView = useExhibitionStore((s) => s.immersiveSubView)
  const immersiveTheme = useExhibitionStore((s) => s.immersiveTheme)
  const immersivePanoIndex = useExhibitionStore((s) => s.immersivePanoIndex)
  const immersiveProjectors = useExhibitionStore((s) => s.immersiveProjectors)
  const immersiveBeams = useExhibitionStore((s) => s.immersiveBeams)
  const immersiveSensors = useExhibitionStore((s) => s.immersiveSensors)
  const activeProjectorFocus = useExhibitionStore((s) => s.activeProjectorFocus)
  const scrollProgress = useExhibitionStore((s) => s.scrollProgress)
  const maquetteCamAngle = useExhibitionStore((s) => s.maquetteCamAngle)
  const interactiveCamAngle = useExhibitionStore((s) => s.interactiveCamAngle)
  const freeOrbit = useExhibitionStore((s) => s.freeOrbit)
  const pointerLocked = useExhibitionStore((s) => s.pointerLocked)
  const studioLight = useExhibitionStore((s) => s.studioLight)
  const guideOpen = useExhibitionStore((s) => s.guideOpen)
  const activeGuideTab = useExhibitionStore((s) => s.activeGuideTab)
  const workstationZoom = useExhibitionStore((s) => s.workstationZoom)
  const wallMode = useExhibitionStore((s) => s.wallMode)
  const maquetteMode = useExhibitionStore((s) => s.maquetteMode)
  const scene2Target = useExhibitionStore((s) => s.scene2Target)
  const activeAmenityId = useExhibitionStore((s) => s.activeAmenityId)
  const projectorLensType = useExhibitionStore((s) => s.projectorLensType)
  const activeProjectors = useExhibitionStore((s) => s.activeProjectors)
  const maquetteFaceProjectors = useExhibitionStore((s) => s.maquetteFaceProjectors)
  const showBeams = useExhibitionStore((s) => s.showBeams)
  const showFootprints = useExhibitionStore((s) => s.showFootprints)
  const edgeBlendActive = useExhibitionStore((s) => s.edgeBlendActive)
  const showSensors = useExhibitionStore((s) => s.showSensors)
  const showHotspots = useExhibitionStore((s) => s.showHotspots)
  const selectedHotspotId = useExhibitionStore((s) => s.selectedHotspotId)
  const hoveredHotspotId = useExhibitionStore((s) => s.hoveredHotspotId)
  const lastSensorEvent = useExhibitionStore((s) => s.lastSensorEvent)

  const setImmersiveSubView = useExhibitionStore((s) => s.setImmersiveSubView)
  const setImmersiveTheme = useExhibitionStore((s) => s.setImmersiveTheme)
  const setImmersivePanoIndex = useExhibitionStore((s) => s.setImmersivePanoIndex)
  const toggleImmersiveProjector = useExhibitionStore((s) => s.toggleImmersiveProjector)
  const toggleImmersiveBeams = useExhibitionStore((s) => s.toggleImmersiveBeams)
  const toggleImmersiveSensors = useExhibitionStore((s) => s.toggleImmersiveSensors)
  const triggerImmersiveFloorRipple = useExhibitionStore((s) => s.triggerImmersiveFloorRipple)
  const triggerImmersiveWallTouch = useExhibitionStore((s) => s.triggerImmersiveWallTouch)
  const setFreeOrbit = useExhibitionStore((s) => s.setFreeOrbit)
  const setMaquetteCamAngle = useExhibitionStore((s) => s.setMaquetteCamAngle)
  const setInteractiveCamAngle = useExhibitionStore((s) => s.setInteractiveCamAngle)
  const toggleStudioLight = useExhibitionStore((s) => s.toggleStudioLight)
  const toggleGuideOpen = useExhibitionStore((s) => s.toggleGuideOpen)
  const setActiveGuideTab = useExhibitionStore((s) => s.setActiveGuideTab)
  const setWorkstationZoom = useExhibitionStore((s) => s.setWorkstationZoom)
  const setWallMode = useExhibitionStore((s) => s.setWallMode)
  const setMaquetteMode = useExhibitionStore((s) => s.setMaquetteMode)
  const setScene2Target = useExhibitionStore((s) => s.setScene2Target)
  const setActiveAmenity = useExhibitionStore((s) => s.setActiveAmenity)
  const selectKioskAction = useExhibitionStore((s) => s.selectKioskAction)
  const setProjectorLensType = useExhibitionStore((s) => s.setProjectorLensType)
  const toggleProjector = useExhibitionStore((s) => s.toggleProjector)
  const toggleMaquetteFace = useExhibitionStore((s) => s.toggleMaquetteFace)
  const toggleBeams = useExhibitionStore((s) => s.toggleBeams)
  const toggleFootprints = useExhibitionStore((s) => s.toggleFootprints)
  const toggleEdgeBlend = useExhibitionStore((s) => s.toggleEdgeBlend)
  const toggleSensors = useExhibitionStore((s) => s.toggleSensors)
  const toggleHotspots = useExhibitionStore((s) => s.toggleHotspots)
  const selectHotspot = useExhibitionStore((s) => s.selectHotspot)
  const triggerSensorReaction = useExhibitionStore((s) => s.triggerSensorReaction)

  const isInRoomB = freeOrbit ? currentWalkZone === 'B' : activeScene === 5
  const chapter = SCENE_CHAPTERS[activeScene] ?? SCENE_CHAPTERS[0]
  const guide =
    activeScene === 6
      ? SCENE_TECHNICAL_GUIDES[0]
      : SCENE_TECHNICAL_GUIDES[Math.min(activeScene, SCENE_TECHNICAL_GUIDES.length - 1)]
  const allHotspots = [...EQUIPMENT_HOTSPOTS, ...IMMERSIVE_HOTSPOTS]
  const activeHotspot =
    allHotspots.find((h) => h.id === (selectedHotspotId ?? hoveredHotspotId)) ?? null
  const panelBodyRef = useRef<HTMLDivElement>(null)

  const requestCanvasPointerLock = () => {
    try {
      const canvas = document.querySelector('canvas')
      const res = canvas?.requestPointerLock?.() as unknown as Promise<void> | undefined
      if (res && typeof res.catch === 'function') res.catch(() => {})
    } catch {
      // Fallback drag-look stays active if pointer lock is blocked
    }
  }

  // Dynamic editorial content positioned opposite the active 3D focal point (zero kicker/eyebrow above headings!)
  const projEditorial = activeScene === 1 ? PROJECTOR_EDITORIAL_CALLOUTS[activeProjectorFocus] : null
  const editorialSide: 'left' | 'right' =
    activeScene === 5 && immersiveSubView === 'rig'
      ? 'right'
      : activeScene === 3 && interactiveCamAngle === 'wall_sensors'
        ? 'left'
        : projEditorial
          ? projEditorial.side
          : chapter.editorialSide
  const editorialKey =
    activeScene === 1 ? `scene-1-${activeProjectorFocus}` : `scene-${activeScene}`
  const editorialTitle = projEditorial ? projEditorial.title : chapter.editorialTitle
  const editorialSummary = projEditorial ? projEditorial.summary : chapter.editorialSummary
  const editorialMetrics = projEditorial ? projEditorial.metrics : chapter.editorialMetrics
  const isRightSide = editorialSide === 'right'
  const currentProjectors = isInRoomB ? immersiveProjectors : activeProjectors
  const currentSensorsOn = isInRoomB ? immersiveSensors : showSensors

  // Mid-flight cinema breathing: hide editorial copy while gliding through doorways & corridors so 3D motion takes 100% stage!
  const inFlightTransition =
    !freeOrbit &&
    ((scrollProgress >= 0.538 && scrollProgress <= 0.602) ||
      (scrollProgress >= 0.696 && scrollProgress <= 0.816) ||
      (scrollProgress >= 0.908 && scrollProgress <= 0.960))

  // Contextually show the hardware projector dock ONLY on scenes inspecting individual projectors (02, 03, 06)
  const showHardwareDock =
    !freeOrbit && !inFlightTransition && (activeScene === 1 || activeScene === 2 || activeScene === 5)

  useEffect(() => {
    if (panelBodyRef.current) {
      panelBodyRef.current.scrollTop = 0
    }
  }, [activeScene, activeGuideTab])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'Escape') {
        if (document.pointerLockElement) return
        if (selectedHotspotId) {
          selectHotspot(null)
        } else if (guideOpen) {
          toggleGuideOpen()
        } else if (freeOrbit) {
          setFreeOrbit(false)
        }
      } else if (!freeOrbit && e.key === 'ArrowRight' && activeScene < SCENE_CHAPTERS.length - 1) {
        e.preventDefault()
        onJumpToScene(activeScene + 1)
      } else if (!freeOrbit && e.key === 'ArrowLeft' && activeScene > 0) {
        e.preventDefault()
        onJumpToScene(activeScene - 1)
      } else if (!freeOrbit && e.key >= '1' && e.key <= '7') {
        const idx = Number(e.key) - 1
        if (idx < SCENE_CHAPTERS.length) onJumpToScene(idx)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeScene, freeOrbit, guideOpen, onJumpToScene, selectHotspot, selectedHotspotId, setFreeOrbit, toggleGuideOpen])

  const setupTables = guide.tables?.filter((t) => t.placement === 'setup') ?? []
  const specsTables = guide.tables?.filter((t) => t.placement === 'specs') ?? []

  // Secondary action button (unified 8px radius, >= 36px touch target, semantic tokens only)
  const ghostBtn = (active: boolean) =>
    `inline-flex min-h-9 items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-colors duration-150 cursor-pointer whitespace-nowrap ${
      active
        ? 'bg-ink-primary text-ink-inverse font-semibold'
        : 'studio-segment text-ink-primary hover:bg-surface-elevated'
    }`

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between">
      <a
        href="#editorial-scene-controls"
        className="sr-only focus:not-sr-only focus:pointer-events-auto focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-accent-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink-inverse"
      >
        Đi tới điều khiển hạng mục hiện tại
      </a>

      {/* 1. FRAMELESS EXPERIENCE TOP BAR (MASTER.md — h-14 Obsidian/Graphite Strip) */}
      <header className="studio-topbar pointer-events-auto relative flex min-h-14 items-center justify-between gap-4 border-b border-border-subtle px-4 sm:px-6">
        <div className="flex shrink-0 items-center gap-3">
          <div className="flex flex-col leading-none">
            <span className="font-display text-sm font-bold tracking-[0.14em] text-ink-primary">
              MoonGroup
            </span>
            <span className="mt-1 font-mono-tech text-[10px] font-medium tracking-[0.14em] text-accent-primary uppercase">
              mapping project
            </span>
          </div>
          <span className="hidden h-4 w-px bg-border-subtle 2xl:block" aria-hidden="true" />
          <span className="hidden text-xs font-medium text-ink-secondary 2xl:block">
            {isInRoomB ? 'Phòng Immersive 360°' : 'Phòng Panorama 180° & Sa bàn'}
          </span>
        </div>

        {/* Desktop Unified Monochrome 7-Step Walkthrough (MASTER.md Section 4) */}
        <nav aria-label="Điều hướng 7 hạng mục giải pháp trình chiếu và liên hệ" className="hidden items-center gap-1 lg:flex">
          {SCENE_CHAPTERS.map((sc) => {
            const active = sc.id === activeScene
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onJumpToScene(sc.id)}
                aria-current={active ? 'step' : undefined}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-ink-primary text-ink-inverse font-semibold'
                    : 'bg-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary'
                }`}
              >
                <span
                  className={`font-mono-tech text-[11px] font-semibold ${
                    active ? 'text-ink-inverse' : 'text-accent-primary'
                  }`}
                >
                  {sc.indexLabel}
                </span>
                <span>{sc.shortLabel}</span>
              </button>
            )
          })}
        </nav>

        {/* Right Studio Utilities */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleStudioLight}
            aria-pressed={studioLight}
            aria-label={studioLight ? 'Chuyển sang chế độ phòng tối' : 'Chuyển sang chế độ đèn sáng'}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-surface-subtle px-3 py-2 text-xs font-medium text-ink-primary transition-colors hover:bg-surface-hover cursor-pointer whitespace-nowrap"
          >
            {studioLight ? (
              <>
                <Sun className="h-4 w-4 shrink-0 text-accent-primary" aria-hidden="true" />
                <span className="hidden 2xl:inline">Đèn sáng</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 shrink-0 text-accent-optical" aria-hidden="true" />
                <span className="hidden 2xl:inline">Phòng tối</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleHotspots}
            aria-pressed={showHotspots}
            aria-label="Bật hoặc tắt các điểm đánh dấu thiết bị 3D"
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              showHotspots
                ? 'bg-surface-hover text-ink-primary'
                : 'bg-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary'
            }`}
          >
            <Crosshair className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden 2xl:inline">Hotspots</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur()
              const next = !freeOrbit
              setFreeOrbit(next)
              if (next) requestCanvasPointerLock()
            }}
            aria-pressed={freeOrbit}
            aria-label={
              freeOrbit
                ? 'Thoát chế độ đi bộ tự do trong phòng'
                : 'Bật chế độ đi bộ tự do bằng tâm chuột và phím WASD'
            }
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              freeOrbit
                ? 'bg-accent-primary text-ink-inverse font-semibold'
                : 'bg-surface-subtle text-ink-primary hover:bg-surface-hover'
            }`}
          >
            <Footprints className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">{freeOrbit ? 'Thoát đi bộ' : 'Đi bộ 3D'}</span>
          </button>

          <button
            type="button"
            onClick={toggleGuideOpen}
            aria-expanded={guideOpen}
            aria-controls="technical-studio-drawer"
            aria-label={guideOpen ? 'Đóng hồ sơ kỹ thuật' : 'Mở sơ đồ và hồ sơ kỹ thuật chi tiết'}
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              guideOpen
                ? 'bg-accent-primary/20 text-accent-primary font-semibold'
                : 'bg-surface-subtle text-ink-primary hover:bg-surface-hover'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Hồ sơ</span>
          </button>
        </div>

        {/* Continuous Scroll Progress Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] bg-surface-subtle"
        >
          <div
            className="h-full bg-accent-primary transition-[width] duration-100 ease-out"
            style={{ width: `${Math.max(4, Math.min(100, scrollProgress * 100))}%` }}
          />
        </div>
      </header>

      {/* 2. DISTILLED BORDERLESS EDITORIAL OVERLAY (Fades cleanly mid-flight so doorways & corridors breathe!) */}
      {!freeOrbit && !guideOpen && !inFlightTransition && (
        <motion.section
          key={editorialKey}
          aria-label={editorialTitle.replace('\n', ' ')}
          initial={{ opacity: 0, x: isRightSide ? 14 : -14 }}
          animate={{ opacity: 1, x: 0, transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] } }}
          className={`pointer-events-none fixed z-30 hidden max-w-[468px] lg:flex lg:flex-col ${
            showHardwareDock ? 'bottom-20' : 'bottom-8'
          } ${
            isRightSide
              ? 'editorial-scrim-right right-0 items-end py-8 pr-8 pl-16 text-right'
              : 'editorial-scrim-left left-0 items-start py-8 pr-16 pl-8 text-left'
          }`}
        >
            {/* Sculptural Display Headline — leads directly with zero eyebrow clutter */}
            <h1 className="font-display text-[28px] leading-[1.14] font-semibold tracking-[-0.025em] whitespace-pre-line text-ink-primary editorial-text-shadow xl:text-[32px]">
              {editorialTitle}
            </h1>

            {/* Focused Function Narrative */}
            <p className="mt-3 max-w-[356px] text-sm leading-relaxed text-ink-secondary editorial-text-shadow">
              {editorialSummary}
            </p>

            {/* Restrained Inline Specification Strip (replaces heavy 3-column KPI stat boxes) */}
            <dl
              className={`mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border-subtle pt-3.5 ${
                isRightSide ? 'justify-end' : 'justify-start'
              }`}
            >
              {editorialMetrics.map((m) => (
                <div key={m.label} className="inline-flex items-baseline gap-1.5 editorial-text-shadow">
                  <dd className="font-mono-tech text-xs font-semibold text-accent-primary">
                    {m.value}
                  </dd>
                  <dt className="text-xs text-ink-secondary">{m.label}</dt>
                </div>
              ))}
            </dl>

            {/* Distilled Contextual Controls (Max 2 sleek rows, grouped in segmented tracks) */}
            <div
              id="editorial-scene-controls"
              className={`pointer-events-auto mt-5 flex flex-col gap-2.5 ${
                isRightSide ? 'items-end' : 'items-start'
              }`}
            >
              {activeScene === 0 && (
                <>
                  <SegmentedTrack
                    ariaLabel="Chọn chế độ hiển thị trên màn chiếu 180 độ"
                    value={
                      wallMode === 'art_2d'
                        ? 'art_2d'
                        : wallMode === 'amenities'
                          ? 'amenities'
                          : 'real_video'
                    }
                    options={[
                      { id: 'real_video', label: 'Video 30s' },
                      { id: 'art_2d', label: 'Ảnh 2D Art' },
                      { id: 'amenities', label: 'Tiện ích' },
                    ]}
                    onChange={(m: WallContentMode) => setWallMode(m)}
                  />
                  {activeAmenityId && (
                    <SegmentedTrack
                      ariaLabel="Chọn vùng tiện ích khoanh sáng trên sa bàn"
                      value={activeAmenityId}
                      options={AMENITY_ZONES.map((z) => ({ id: z.id, label: z.shortLabel }))}
                      onChange={(id: AmenityZoneId) => setActiveAmenity(id)}
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onJumpToScene(1)}
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-accent-primary px-4 py-2 text-xs font-semibold text-ink-inverse transition-opacity hover:opacity-90 cursor-pointer"
                    >
                      <span>Khám phá Hệ 13 Máy chiếu</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="inline-flex items-center gap-1.5 text-xs text-ink-secondary editorial-text-shadow">
                      <ArrowDown className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                      <span>Cuộn để khám phá cấu trúc hệ thống</span>
                    </span>
                  </div>
                </>
              )}

              {activeScene === 1 && (
                <>
                  <div className={`flex flex-wrap items-center gap-2 ${isRightSide ? 'justify-end' : 'justify-start'}`}>
                    <SegmentedTrack
                      ariaLabel="Chọn đối tượng điều khiển: Vách 180 độ hoặc Sa bàn 3D"
                      value={scene2Target}
                      options={[
                        { id: 'wall', label: 'Vách 180°' },
                        { id: 'maquette', label: 'Sa bàn 3D' },
                      ]}
                      onChange={(target: Scene2Target) => setScene2Target(target)}
                    />
                    {scene2Target === 'wall' && (
                      <>
                        <SegmentedTrack
                          ariaLabel="So sánh ống kính chiếu gần và chiếu xa"
                          value={projectorLensType}
                          options={[
                            { id: 'short_throw', label: 'Chiếu gần' },
                            { id: 'standard_throw', label: 'Chiếu xa' },
                          ]}
                          onChange={(l: ProjectorLensType) => setProjectorLensType(l)}
                        />
                        <button
                          type="button"
                          aria-pressed={edgeBlendActive}
                          onClick={toggleEdgeBlend}
                          className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap ${
                            edgeBlendActive
                              ? 'bg-accent-sensor/20 text-accent-sensor'
                              : 'bg-accent-danger/20 text-accent-danger'
                          }`}
                        >
                          {edgeBlendActive ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{edgeBlendActive ? 'Blend Bật' : 'Chưa Blend'}</span>
                        </button>
                      </>
                    )}
                  </div>

                  {scene2Target === 'wall' ? (
                    <div className={`flex flex-wrap items-center gap-2 ${isRightSide ? 'justify-end' : 'justify-start'}`}>
                      <SegmentedTrack
                        ariaLabel="Cuộn cận cảnh từng máy chiếu P1 đến P4"
                        value={activeProjectorFocus}
                        options={[
                          { id: 'all', label: 'Cả 4' },
                          { id: 'p1', label: 'P1' },
                          { id: 'p2', label: 'P2' },
                          { id: 'p3', label: 'P3' },
                          { id: 'p4', label: 'P4' },
                        ]}
                        onChange={(f: ProjectorFocusTarget) => onJumpToProgress(PROJECTOR_FOCUS_PROGRESS[f])}
                      />
                      <button
                        type="button"
                        aria-pressed={showFootprints}
                        onClick={toggleFootprints}
                        className={ghostBtn(showFootprints)}
                      >
                        <Grid2x2 className="h-4 w-4" aria-hidden="true" />
                        <span>Khung</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={wallMode === 'calibration'}
                        onClick={() => setWallMode(wallMode === 'calibration' ? 'panorama' : 'calibration')}
                        className={ghostBtn(wallMode === 'calibration')}
                      >
                        <span>Test Card</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className={`flex flex-wrap items-center gap-2 ${isRightSide ? 'justify-end' : 'justify-start'}`}>
                        <SegmentedTrack
                          ariaLabel="Chế độ trình chiếu trên Sa bàn 3D"
                          value={activeAmenityId ? 'amenities' : maquetteMode}
                          options={[
                            { id: 'lit_city', label: 'Texture 3D' },
                            { id: 'laser_scan', label: 'Lưới Calib' },
                            { id: 'smart_data', label: 'Dữ liệu' },
                            { id: 'amenities', label: 'Tiện ích' },
                          ]}
                          onChange={(val) => {
                            if (val === 'amenities') {
                              setActiveAmenity('plaza')
                            } else {
                              setActiveAmenity(null)
                              setMaquetteMode(val as MaquetteContentMode)
                            }
                          }}
                        />
                      </div>
                      {activeAmenityId && (
                        <SegmentedTrack
                          ariaLabel="Chọn vùng tiện ích khoanh sáng trên sa bàn"
                          value={activeAmenityId}
                          options={AMENITY_ZONES.map((z) => ({ id: z.id, label: z.shortLabel }))}
                          onChange={(id: AmenityZoneId) => setActiveAmenity(id)}
                        />
                      )}
                    </>
                  )}
                </>
              )}

              {activeScene === 2 && (
                <>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <SegmentedTrack
                      ariaLabel="Chọn góc nhìn cụm 4 máy chiếu sa bàn"
                      value={maquetteCamAngle}
                      options={[
                        { id: 'overhead_p5', label: 'Toàn cụm 4 máy' },
                        { id: 'side_3d', label: 'Góc nghiêng 3D' },
                      ]}
                      onChange={(a: MaquetteCamAngle) => setMaquetteCamAngle(a)}
                    />
                    <button
                      type="button"
                      aria-pressed={showBeams}
                      onClick={toggleBeams}
                      className={ghostBtn(showBeams)}
                    >
                      <span>Tia quang</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <SegmentedTrack
                      ariaLabel="Chế độ nội dung chiếu lên sa bàn"
                      value={maquetteMode}
                      options={[
                        { id: 'lit_city', label: 'Texture 3D' },
                        { id: 'laser_scan', label: 'Lưới Calib' },
                        { id: 'smart_data', label: 'Dữ liệu' },
                      ]}
                      onChange={(m: MaquetteContentMode) => setMaquetteMode(m)}
                    />
                  </div>
                  <p className="text-xs text-ink-secondary editorial-text-shadow">
                    Giữ và kéo chuột để xoay <span className="font-mono-tech font-semibold text-accent-primary">360°</span> quanh sa bàn · Bấm <span className="font-mono-tech font-semibold text-accent-primary">P5–P8</span> để bật tắt từng mặt.
                  </p>
                </>
              )}

              {activeScene === 3 && (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <SegmentedTrack
                      ariaLabel="Chọn góc nhìn Trạm GL hoặc bục ghế 3 bậc"
                      value={interactiveCamAngle}
                      options={[
                        { id: 'gallery_seating', label: 'Bàn GL → Sa bàn' },
                        { id: 'wall_sensors', label: 'Bục ghế 3 bậc' },
                      ]}
                      onChange={(a: InteractiveCamAngle) => setInteractiveCamAngle(a)}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setInteractiveCamAngle('gallery_seating')
                        setActiveAmenity(activeAmenityId ?? 'plaza')
                      }}
                      className={ghostBtn(wallMode === 'amenities' || Boolean(activeAmenityId))}
                    >
                      <span>Tiện ích xung quanh</span>
                    </button>
                  </div>

                  {activeAmenityId ? (
                    <SegmentedTrack
                      ariaLabel="Chọn tiện ích khoanh sáng trên sa bàn và hiện ảnh trên vách 180 độ"
                      value={activeAmenityId}
                      options={AMENITY_ZONES.map((z) => ({ id: z.id, label: z.shortLabel }))}
                      onChange={(id: AmenityZoneId) => {
                        setInteractiveCamAngle('gallery_seating')
                        setActiveAmenity(id)
                      }}
                    />
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setInteractiveCamAngle('gallery_seating')
                          selectKioskAction('real_video')
                        }}
                        className={ghostBtn(wallMode === 'real_video')}
                      >
                        <span>Video 30s</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setInteractiveCamAngle('gallery_seating')
                          selectKioskAction('art_2d')
                        }}
                        className={ghostBtn(wallMode === 'art_2d')}
                      >
                        <span>Ảnh 2D Art</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onJumpToScene(4)}
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-accent-primary px-4 py-2 text-xs font-semibold text-ink-inverse transition-opacity hover:opacity-90 cursor-pointer"
                      >
                        <span>Vào Phòng Điều Khiển</span>
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {lastSensorEvent && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="inline-flex items-center gap-2 rounded-lg bg-surface px-3 py-2 text-xs text-ink-primary backdrop-blur-md"
                    >
                      <span className="h-2 w-2 shrink-0 rounded-full bg-accent-sensor" aria-hidden="true" />
                      <span>{lastSensorEvent.label}</span>
                    </div>
                  )}
                </>
              )}

              {activeScene === 4 && (
                <>
                  <SegmentedTrack
                    ariaLabel="Chọn góc phóng màn hình điều khiển"
                    value={workstationZoom}
                    options={[
                      { id: 'dual', label: '2 Màn hình' },
                      { id: 'resolume', label: 'Resolume Arena' },
                      { id: 'madmapper', label: 'MadMapper' },
                    ]}
                    onChange={(z: WorkstationZoom) => setWorkstationZoom(z)}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <SegmentedTrack
                      ariaLabel="Chuyển nguồn phát thử nghiệm"
                      value={
                        wallMode === 'real_video'
                          ? 'real_video'
                          : wallMode === 'calibration'
                            ? 'calibration'
                            : 'art_2d'
                      }
                      options={[
                        { id: 'real_video', label: 'Video 30s' },
                        { id: 'art_2d', label: 'Ảnh 2D Art' },
                        { id: 'calibration', label: 'Warp 3D' },
                      ]}
                      onChange={(m: WallContentMode) => {
                        setWallMode(m)
                        setMaquetteMode(m === 'calibration' ? 'laser_scan' : 'lit_city')
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => onJumpToProgress(0.848)}
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-accent-primary px-4 py-2 text-xs font-semibold text-ink-inverse transition-opacity hover:opacity-90 cursor-pointer"
                    >
                      <span>Sang Phòng Immersive 360°</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {activeScene === 5 && (
                <>
                  <SegmentedTrack
                    ariaLabel="Chọn kịch bản nội dung phòng Immersive"
                    value={immersiveTheme}
                    options={[
                      { id: 'horizon360', label: 'Chân trời 360°' },
                      { id: 'panorama360', label: 'Nhà mẫu 360°' },
                      { id: 'botanical', label: 'Vườn Sáng' },
                      { id: 'calibration', label: 'Calib' },
                    ]}
                    onChange={(th: ImmersiveTheme) => setImmersiveTheme(th)}
                  />
                  <div className={`flex flex-wrap items-center gap-2 ${isRightSide ? 'justify-end' : 'justify-start'}`}>
                    <SegmentedTrack
                      ariaLabel="Chọn góc quan sát bên trong Phòng Immersive 360 độ"
                      value={immersiveSubView === 'scroll' ? 'cube' : immersiveSubView}
                      options={[
                        { id: 'cube', label: 'Khối 360°' },
                        { id: 'rig', label: '5 Máy UST' },
                        { id: 'floor', label: 'Sàn ToF' },
                      ]}
                      onChange={(v: Exclude<ImmersiveSubView, 'scroll'>) => setImmersiveSubView(v)}
                    />
                    {immersiveTheme === 'panorama360' ? (
                      <SegmentedTrack
                        ariaLabel="Chọn góc nhìn căn hộ mẫu 360 độ"
                        value={String(immersivePanoIndex)}
                        options={IMMERSIVE_PANO_SCENES.map((p) => ({
                          id: String(p.index),
                          label: p.code,
                        }))}
                        onChange={(v) => setImmersivePanoIndex(Number(v) as ImmersivePanoIndex)}
                      />
                    ) : (
                      <>
                        <button
                          type="button"
                          aria-pressed={immersiveBeams}
                          onClick={toggleImmersiveBeams}
                          className={ghostBtn(immersiveBeams)}
                        >
                          <span>Tia quang</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            triggerImmersiveFloorRipple(
                              (Math.random() - 0.5) * 1.1,
                              (Math.random() - 0.5) * 1.1,
                              'ToF Sàn Immersive 360° — Bung sóng bước chân tương tác (OSC/TUIO)',
                            )
                            triggerImmersiveWallTouch(Math.random(), 0.48, 'Tường 360°')
                          }}
                          className={ghostBtn(false)}
                        >
                          <span>Thử sóng 360°</span>
                        </button>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-ink-secondary editorial-text-shadow">
                    {immersiveTheme === 'panorama360' ? (
                      <>
                        Giữ kéo chuột để xoay <span className="font-mono-tech font-semibold text-accent-primary">360°</span> · Nhấp trực tiếp tường/sàn để đổi <span className="font-mono-tech font-semibold text-accent-primary">Góc 1 → Góc 3</span>.
                      </>
                    ) : (
                      <>
                        Giữ và kéo chuột để xoay nhìn <span className="font-mono-tech font-semibold text-accent-primary">360°</span> quanh phòng · Nhấp tường hoặc sàn để tạo sóng.
                      </>
                    )}
                  </p>
                  {lastSensorEvent && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="inline-flex items-center gap-2 rounded-lg bg-surface px-3 py-2 text-xs text-ink-primary backdrop-blur-md"
                    >
                      <span className="h-2 w-2 shrink-0 rounded-full bg-accent-sensor" aria-hidden="true" />
                      <span>{lastSensorEvent.label}</span>
                    </div>
                  )}
                </>
              )}

              {activeScene === 6 && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onJumpToScene(0)}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-ink-primary px-4 py-2 text-xs font-semibold text-ink-inverse transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Quay lại Tổng quan 01</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur()
                      setFreeOrbit(true)
                      requestCanvasPointerLock()
                    }}
                    className={ghostBtn(false)}
                  >
                    <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Đi bộ tham quan 3D</span>
                  </button>
                </div>
              )}
            </div>
          </motion.section>
      )}

      {/* CLOSING FINALE CONTACT FORM (Scene 07 — Reveals once camera emerges cleanly into the closing wide view of Room A) */}
      <AnimatePresence>
        {activeScene === 6 && scrollProgress >= 0.962 && !freeOrbit && !guideOpen && (
          <motion.div
            key="closing-contact-form"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.34, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ opacity: 0, x: 16, transition: { duration: 0.16, ease: 'easeIn' } }}
            className="pointer-events-none fixed right-4 bottom-8 left-4 z-30 flex justify-center lg:left-auto lg:right-8 lg:justify-end"
          >
            <ContactConsultationPanel />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Compact Borderless Title (< 1024px) */}
      {!freeOrbit && !guideOpen && (
        <div className="pointer-events-none fixed top-20 right-4 left-4 z-30 lg:hidden">
          <h1 className="font-display text-lg font-semibold leading-tight text-ink-primary editorial-text-shadow">
            {editorialTitle.replace('\n', ' ')}
          </h1>
        </div>
      )}

      {/* 3. FLOATING HOTSPOT INSPECTOR — Automatically Placed Opposite Editorial Side */}
      <div
        className={`pointer-events-none fixed top-20 z-40 transition-all duration-300 ${
          guideOpen
            ? 'left-4 sm:left-6'
            : isRightSide
              ? 'left-4 sm:left-6'
              : 'right-4 sm:right-6'
        }`}
      >
        <AnimatePresence mode="wait">
          {activeHotspot && (
            <motion.aside
              key={activeHotspot.id}
              aria-label={`Thông tin thiết bị ${activeHotspot.name}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.18, ease: 'easeOut' } }}
              exit={{ opacity: 0, transition: { duration: 0.12, ease: 'easeIn' } }}
              className="pointer-events-auto studio-panel w-[calc(100vw-2rem)] max-w-sm rounded-xl p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="shrink-0 rounded-md px-2 py-0.5 font-mono-tech text-xs font-bold text-ink-inverse"
                      style={{ backgroundColor: activeHotspot.accent }}
                    >
                      {activeHotspot.code}
                    </span>
                    <span className="truncate text-xs text-ink-muted">{activeHotspot.category}</span>
                  </div>
                  <h2 className="mt-2 font-display text-base font-semibold leading-snug text-ink-primary">
                    {activeHotspot.name}
                  </h2>
                </div>
                {selectedHotspotId && (
                  <button
                    type="button"
                    onClick={() => selectHotspot(null)}
                    className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-hover hover:text-ink-primary cursor-pointer"
                    aria-label="Đóng thẻ thông tin thiết bị"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                {activeHotspot.shortDesc}
              </p>

              <div className="mt-4 border-t border-border-subtle pt-3">
                <div className="text-xs font-semibold text-accent-primary">
                  Chức năng trong hệ thống
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                  {activeHotspot.systemRole}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3 font-mono-tech text-xs text-ink-secondary">
                <span>{activeHotspot.deviceSpec}</span>
                <span className="inline-flex items-center gap-1.5 text-accent-sensor">
                  <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                  Active
                </span>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* 4. OPTIONAL ON-DEMAND TECHNICAL REFERENCE SHEET */}
      <AnimatePresence>
        {guideOpen && (
          <motion.aside
            id="technical-studio-drawer"
            aria-label="Hồ sơ kỹ thuật và sơ đồ minh họa chi tiết"
            initial={{ opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ opacity: 0, x: 24, transition: { duration: 0.16, ease: 'easeIn' } }}
            onWheel={(e) => e.stopPropagation()}
            className="pointer-events-auto fixed top-14 right-0 bottom-0 z-40 flex w-full max-w-[420px] flex-col overflow-hidden border-l border-border-subtle bg-surface-elevated shadow-2xl backdrop-blur-2xl"
          >
            <div className="border-b border-border-subtle px-6 pt-5 pb-4">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-lg font-semibold leading-snug text-ink-primary">
                  {chapter.title}
                </h2>
                <button
                  type="button"
                  onClick={toggleGuideOpen}
                  className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink-primary cursor-pointer"
                  aria-label="Đóng hồ sơ kỹ thuật"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div
                role="tablist"
                aria-label="Mục nội dung kỹ thuật"
                className="mt-4 flex items-center gap-6 border-b border-border-subtle"
              >
                {(
                  [
                    { id: 'overview', label: 'Sơ đồ', icon: BookOpen },
                    { id: 'setup', label: 'Set Up', icon: Wrench },
                    { id: 'specs', label: 'Thiết bị', icon: Cpu },
                  ] as { id: GuideTab; label: string; icon: typeof BookOpen }[]
                ).map(({ id, label, icon: Icon }) => {
                  const selected = activeGuideTab === id
                  return (
                    <button
                      key={id}
                      id={`tab-${id}`}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      aria-controls={`panel-${id}`}
                      onClick={() => setActiveGuideTab(id)}
                      className={`relative inline-flex min-h-10 items-center gap-2 pb-2.5 text-xs font-medium transition-colors cursor-pointer ${
                        selected ? 'text-ink-primary font-semibold' : 'text-ink-muted hover:text-ink-primary'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                      {selected && (
                        <span
                          aria-hidden="true"
                          className="absolute right-0 bottom-0 left-0 h-[2px] bg-accent-primary"
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            <div
              ref={panelBodyRef}
              id={`panel-${activeGuideTab}`}
              role="tabpanel"
              aria-labelledby={`tab-${activeGuideTab}`}
              className="flex-1 overflow-y-auto px-6 py-5"
            >
              {activeGuideTab === 'overview' && (
                <div className="space-y-6">
                  <section className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-ink-primary">
                        Sơ đồ minh họa kỹ thuật
                      </h3>
                      <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-accent-sensor">
                        <span className="h-2 w-2 rounded-full bg-accent-sensor" aria-hidden="true" />
                        Live
                      </span>
                    </div>
                    <div className="overflow-hidden rounded-xl border border-border-subtle bg-canvas p-2">
                      <SceneTechnicalDiagram sceneId={activeScene} />
                    </div>
                    <p className="text-sm leading-relaxed text-ink-secondary">
                      {guide.diagramCaption}
                    </p>
                  </section>

                  <section className="space-y-3 border-t border-border-subtle pt-5">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
                      <Layers className="h-4 w-4 text-accent-optical" aria-hidden="true" />
                      <span>Chức năng từng cụm</span>
                    </h3>
                    <div className="divide-y divide-border-subtle">
                      {guide.functions.map((fn) => (
                        <article key={fn.role} className="py-3.5 first:pt-1 last:pb-0">
                          <h4 className="text-sm font-semibold text-ink-primary">{fn.role}</h4>
                          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                            {fn.summary}
                          </p>
                        </article>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {activeGuideTab === 'setup' && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-sm font-semibold text-accent-primary">
                      Quy trình lắp đặt và cân chỉnh
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                      {guide.diagramTitle}
                    </p>
                  </div>

                  <ol className="divide-y divide-border-subtle">
                    {guide.setupSteps.map((st) => (
                      <li key={st.step} className="py-4 first:pt-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono-tech text-xs font-bold text-accent-optical">
                            Bước {st.step}
                          </span>
                          <span className="rounded-md bg-surface-subtle px-2.5 py-1 font-mono-tech text-xs text-accent-primary">
                            {st.param}
                          </span>
                        </div>
                        <h4 className="mt-2 text-sm font-semibold leading-snug text-ink-primary">
                          {st.title}
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                          {st.detail}
                        </p>
                      </li>
                    ))}
                  </ol>

                  {setupTables.map((tbl) => (
                    <TechnicalDataTable key={tbl.title} table={tbl} />
                  ))}

                  {guide.errorCallouts && guide.errorCallouts.length > 0 && (
                    <section className="space-y-3 border-t border-border-subtle pt-5">
                      <h3 className="flex items-center gap-2 text-sm font-semibold text-accent-warning">
                        <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>3 lỗi hay gặp và cách khắc phục</span>
                      </h3>
                      <div className="divide-y divide-border-subtle rounded-xl border border-accent-warning/25 bg-canvas px-4">
                        {guide.errorCallouts.map((err) => (
                          <article key={err.code} className="py-3.5">
                            <div className="flex items-start gap-2.5">
                              <span className="shrink-0 whitespace-nowrap rounded-md bg-accent-warning/20 px-2 py-0.5 font-mono-tech text-xs font-bold text-accent-warning">
                                {err.code}
                              </span>
                              <h4 className="text-sm font-semibold leading-snug text-ink-primary">
                                {err.title}
                              </h4>
                            </div>
                            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                              <span className="font-semibold text-accent-warning">Nguyên nhân:</span>{' '}
                              {err.cause}
                            </p>
                            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                              <span className="font-semibold text-accent-sensor">Khắc phục:</span>{' '}
                              {err.fix}
                            </p>
                          </article>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              )}

              {activeGuideTab === 'specs' && (
                <div className="space-y-5">
                  <section className="space-y-2">
                    <h3 className="text-sm font-semibold text-ink-primary">
                      Cấu hình thiết bị đề xuất
                    </h3>
                    <dl className="divide-y divide-border-subtle">
                      {guide.hardwareSpecs.map((row) => (
                        <div key={row.device} className="py-3.5 first:pt-1">
                          <dt className="flex items-center justify-between gap-2 text-xs font-medium text-ink-muted">
                            <span>{row.device}</span>
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-accent-sensor"
                              aria-hidden="true"
                            />
                          </dt>
                          <dd className="mt-1 text-sm font-semibold text-ink-primary">{row.model}</dd>
                          <dd className="mt-1 font-mono-tech text-xs text-accent-optical">
                            {row.keySpec}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>

                  {specsTables.map((tbl) => (
                    <TechnicalDataTable key={tbl.title} table={tbl} />
                  ))}
                </div>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* CENTER ARCHITECTURAL RETICLE (Pointer Lock FPS Look) */}
      {freeOrbit && (
        <div
          aria-hidden={!pointerLocked ? undefined : true}
          className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center"
        >
          {pointerLocked ? (
            <div className="relative flex h-6 w-6 items-center justify-center" aria-hidden="true">
              <span className="absolute inset-0 rounded-full border border-border-strong" />
              <span className="h-1 w-1 rounded-full bg-accent-primary" />
            </div>
          ) : (
            <button
              type="button"
              onClick={requestCanvasPointerLock}
              className="pointer-events-auto studio-panel inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-ink-primary transition-colors hover:bg-surface-elevated cursor-pointer"
            >
              <Crosshair className="h-4 w-4 text-accent-primary" aria-hidden="true" />
              <span>Nhấp vào phòng 3D để khóa tâm chuột xoay góc nhìn</span>
            </button>
          )}
        </div>
      )}

      {/* 5. SINGLE UNIFIED BOTTOM BAR (Zero Stacked Chrome, Pure Opacity Crossfade) */}
      <div className="pointer-events-none px-4 pb-4 sm:px-6 sm:pb-5">
        <AnimatePresence mode="wait">
          {freeOrbit ? (
            <motion.div
              key="walkthrough-bar"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.18, ease: 'easeOut' } }}
              exit={{ opacity: 0, transition: { duration: 0.12, ease: 'easeIn' } }}
              role="region"
              aria-label="Điều khiển đi bộ trên sàn 3D"
              className={`pointer-events-auto studio-panel mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-4 rounded-xl px-4 py-2.5 transition-all duration-200 ${
                guideOpen ? 'lg:mr-[436px]' : ''
              }`}
            >
              <div className="flex items-center gap-2" role="group" aria-label="Phím di chuyển bốn hướng">
                {(
                  [
                    { key: 'left', label: 'Sang trái (A hoặc Mũi tên trái)', icon: ArrowLeft, kbd: 'A' },
                    { key: 'forward', label: 'Đi tới (W hoặc Mũi tên lên)', icon: ArrowUp, kbd: 'W' },
                    { key: 'backward', label: 'Lùi lại (S hoặc Mũi tên xuống)', icon: ArrowDown, kbd: 'S' },
                    { key: 'right', label: 'Sang phải (D hoặc Mũi tên phải)', icon: ArrowRight, kbd: 'D' },
                  ] as const
                ).map(({ key, label, icon: Icon, kbd }) => (
                  <button
                    key={key}
                    type="button"
                    aria-label={label}
                    onMouseDown={(e) => {
                      e.preventDefault()
                      walkInputState[key] = true
                    }}
                    onMouseUp={() => {
                      walkInputState[key] = false
                    }}
                    onMouseLeave={() => {
                      walkInputState[key] = false
                    }}
                    onTouchStart={() => {
                      walkInputState[key] = true
                    }}
                    onTouchEnd={() => {
                      walkInputState[key] = false
                    }}
                    className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg bg-surface-subtle px-2.5 font-mono-tech text-xs font-semibold text-ink-primary transition-colors hover:bg-surface-hover active:bg-accent-primary active:text-ink-inverse cursor-pointer select-none"
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">{kbd}</span>
                  </button>
                ))}
              </div>

              <span className="hidden h-5 w-px bg-border-subtle md:block" aria-hidden="true" />

              <div className="hidden items-center gap-4 text-xs text-ink-secondary md:flex">
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="rounded-md bg-surface-subtle px-2 py-1 font-mono-tech text-xs font-semibold text-ink-primary">
                    Shift
                  </kbd>
                  <span>Chạy</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="rounded-md bg-surface-subtle px-2 py-1 font-mono-tech text-xs font-semibold text-ink-primary">
                    Space
                  </kbd>
                  <span>Nhảy</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="rounded-md bg-surface-subtle px-2 py-1 font-mono-tech text-xs font-semibold text-accent-primary">
                    Esc
                  </kbd>
                  <span>{pointerLocked ? 'Thả chuột' : 'Thoát'}</span>
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="stage-dock"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.18, ease: 'easeOut' } }}
              exit={{ opacity: 0, transition: { duration: 0.12, ease: 'easeIn' } }}
              className="flex flex-col gap-2"
            >
              <div className="flex items-end justify-between gap-4">
                {showHardwareDock ? (
                  <div
                    role="toolbar"
                    aria-label="Điều khiển bật tắt nguồn từng máy chiếu và cảm biến"
                    className="pointer-events-auto studio-panel hidden items-center gap-1.5 rounded-xl p-1.5 lg:flex"
                  >
                    <span className="px-2 font-mono-tech text-xs font-medium text-ink-secondary">
                      {isInRoomB
                        ? `Immersive (${immersiveProjectors.filter(Boolean).length}/5)`
                        : activeScene === 2
                          ? `Sa bàn (${maquetteFaceProjectors.filter(Boolean).length}/4)`
                          : `Vách 180° (${activeProjectors.slice(0, 4).filter(Boolean).length}/4)`}
                    </span>
                    {isInRoomB ? (
                      ([1, 2, 3, 4, 5] as const).map((id) => {
                        const isOn = currentProjectors[id - 1]
                        const immLabels = ['P1 Bắc', 'P2 Đông', 'P3 Nam', 'P4 Tây', 'P5 Sàn']
                        return (
                          <button
                            key={id}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => toggleImmersiveProjector(id)}
                            aria-pressed={isOn}
                            aria-label={`Phòng Immersive 360° ${immLabels[id - 1]}: đang ${isOn ? 'bật' : 'tắt'}`}
                            className={`inline-flex min-h-9 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2.5 font-mono-tech text-[11px] font-semibold transition-colors duration-150 cursor-pointer ${
                              isOn
                                ? 'bg-surface-hover text-ink-primary ring-1 ring-inset ring-border-strong'
                                : 'bg-transparent text-ink-muted hover:bg-surface-subtle hover:text-ink-primary'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${
                                isOn ? 'bg-accent-sensor' : 'bg-ink-muted/50'
                              }`}
                            />
                            <span>{immLabels[id - 1]}</span>
                          </button>
                        )
                      })
                    ) : activeScene === 2 ? (
                      ([0, 1, 2, 3] as const).map((fIdx) => {
                        const isOn = maquetteFaceProjectors[fIdx]
                        const faceNames = ['Trước', 'Trái', 'Phải', 'Sau']
                        return (
                          <button
                            key={`maq-${fIdx}`}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => toggleMaquetteFace(fIdx)}
                            aria-pressed={isOn}
                            aria-label={`Sa bàn 3D Mapping — Máy chiếu P${fIdx + 5} (${faceNames[fIdx]}): đang ${isOn ? 'bật' : 'tắt'}`}
                            className={`inline-flex min-h-9 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2.5 font-mono-tech text-[11px] font-semibold transition-colors duration-150 cursor-pointer ${
                              isOn
                                ? 'bg-surface-hover text-ink-primary ring-1 ring-inset ring-accent-primary/45'
                                : 'bg-transparent text-ink-muted hover:bg-surface-subtle hover:text-ink-primary'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${
                                isOn ? 'bg-accent-primary' : 'bg-ink-muted/50'
                              }`}
                            />
                            <span>P{fIdx + 5} · {faceNames[fIdx]}</span>
                          </button>
                        )
                      })
                    ) : (
                      ([1, 2, 3, 4] as const).map((id) => {
                        const isOn = activeProjectors[id - 1]
                        return (
                          <button
                            key={id}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => toggleProjector(id)}
                            aria-pressed={isOn}
                            aria-label={`Phòng Panorama 180° — Máy chiếu vách P${id}: đang ${isOn ? 'bật' : 'tắt'}`}
                            className={`inline-flex min-h-9 min-w-10 items-center justify-center gap-1.5 rounded-lg px-2.5 font-mono-tech text-[11px] font-semibold transition-colors duration-150 cursor-pointer ${
                              isOn
                                ? 'bg-surface-hover text-ink-primary ring-1 ring-inset ring-accent-optical/45'
                                : 'bg-transparent text-ink-muted hover:bg-surface-subtle hover:text-ink-primary'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${
                                isOn ? 'bg-accent-optical' : 'bg-ink-muted/50'
                              }`}
                            />
                            <span>P{id}</span>
                          </button>
                        )
                      })
                    )}

                    <span className="h-5 w-px bg-border-subtle" aria-hidden="true" />

                    <button
                      type="button"
                      onClick={isInRoomB ? toggleImmersiveSensors : toggleSensors}
                      aria-pressed={currentSensorsOn}
                      aria-label={
                        isInRoomB
                          ? `Vùng quét ToF và 4 LiDAR Phòng Immersive 360°: đang ${currentSensorsOn ? 'bật' : 'tắt'}`
                          : `Vùng quét 2 cảm biến vách Phòng Panorama 180°: đang ${currentSensorsOn ? 'bật' : 'tắt'}`
                      }
                      className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        currentSensorsOn
                          ? 'bg-accent-sensor/15 text-accent-sensor font-semibold'
                          : 'bg-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary'
                      }`}
                    >
                      <Radar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isInRoomB ? 'ToF & LiDAR' : 'Cảm biến'}</span>
                    </button>
                  </div>
                ) : (
                  <div aria-hidden="true" />
                )}

                {!guideOpen && !inFlightTransition && activeScene !== 6 && (
                  <button
                    type="button"
                    onClick={toggleGuideOpen}
                    aria-expanded={false}
                    aria-controls="technical-studio-drawer"
                    className="pointer-events-auto studio-panel hidden min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium text-ink-primary transition-colors hover:bg-surface-elevated cursor-pointer lg:inline-flex"
                  >
                    <BookOpen className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                    <span>Sơ đồ &amp; Set Up</span>
                  </button>
                )}
              </div>

              {/* Mobile / Tablet Adaptive Bottom 7-Step Bar */}
              <nav
                aria-label="Điều hướng 7 hạng mục giải pháp trên di động"
                className="pointer-events-auto studio-panel grid grid-cols-7 gap-1.5 rounded-xl p-2 lg:hidden"
              >
                {SCENE_CHAPTERS.map((sc) => {
                  const active = sc.id === activeScene
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => onJumpToScene(sc.id)}
                      aria-current={active ? 'step' : undefined}
                      aria-label={`Chuyển sang mục ${sc.indexLabel}: ${sc.shortLabel}`}
                      className={`inline-flex min-h-11 items-center justify-center rounded-lg font-mono-tech text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-ink-primary text-ink-inverse'
                          : 'bg-surface-subtle text-ink-secondary hover:text-ink-primary'
                      }`}
                    >
                      {sc.indexLabel}
                    </button>
                  )
                })}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
