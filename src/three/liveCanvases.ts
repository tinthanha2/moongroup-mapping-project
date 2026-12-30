import * as THREE from 'three'
import {
  AMENITY_ZONES,
  type AmenityZoneId,
  type MaquetteContentMode,
  type SensorTriggerType,
  type WallContentMode,
} from '../store/useExhibitionStore'

/**
 * 1. LIVE ARCHITECTURAL PROMOTIONAL VIDEO (Scene 01 — Giant Exhibition Screen)
 * Renders an animated 1600x400 cinema-grade architectural real-estate showcase film
 * with parallax skyscrapers, golden-hour light sweeps, blueprint wireframe transitions,
 * and refined luxury architectural typography.
 */
export class ArchitecturalPromoCanvas {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  texture: THREE.CanvasTexture

  constructor() {
    this.canvas = document.createElement('canvas')
    this.canvas.width = 1600
    this.canvas.height = 400
    this.ctx = this.canvas.getContext('2d')!
    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.texture.flipY = false
    this.texture.anisotropy = 4
    this.update(0)
  }

  update(t: number) {
    const { ctx, canvas } = this
    const W = canvas.width
    const H = canvas.height

    // Deep midnight sapphire-to-twilight luxury skyline sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, H)
    skyGrad.addColorStop(0, '#040915')
    skyGrad.addColorStop(0.55, '#0b1933')
    skyGrad.addColorStop(0.84, '#13315c')
    skyGrad.addColorStop(1, '#061124')
    ctx.fillStyle = skyGrad
    ctx.fillRect(0, 0, W, H)

    // Luminous sapphire central architectural aura behind the skyline
    const aura = ctx.createRadialGradient(W * 0.5, H * 0.72, 20, W * 0.5, H * 0.72, 540)
    aura.addColorStop(0, 'rgba(72, 162, 255, 0.36)')
    aura.addColorStop(0.52, 'rgba(30, 96, 195, 0.16)')
    aura.addColorStop(1, 'rgba(4, 9, 21, 0)')
    ctx.fillStyle = aura
    ctx.fillRect(0, 0, W, H)

    // Delicate sweeping optical light arcs & micro-starlight dust across the sky (concept art look!)
    ctx.save()
    for (let a = 0; a < 2; a++) {
      ctx.beginPath()
      const shift = Math.sin(t * 0.35 + a * 2.1) * 26
      ctx.moveTo(0, H * (0.68 - a * 0.16) + shift)
      ctx.bezierCurveTo(W * 0.32, H * (0.14 + a * 0.25), W * 0.68, H * (0.82 - a * 0.22), W, H * (0.28 + a * 0.18) - shift)
      ctx.strokeStyle = a === 0 ? 'rgba(96, 185, 255, 0.22)' : 'rgba(224, 190, 133, 0.18)'
      ctx.lineWidth = 1.6
      ctx.stroke()
    }
    for (let s = 0; s < 55; s++) {
      const sx = ((s * 173 + t * 8) % W)
      const sy = (s * 89) % (H * 0.66)
      const alpha = 0.22 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.6 + s))
      ctx.fillStyle = s % 3 === 0 ? `rgba(255, 224, 166, ${alpha.toFixed(2)})` : `rgba(147, 215, 255, ${alpha.toFixed(2)})`
      ctx.fillRect(sx, sy, 2, 2)
    }
    ctx.restore()

    // Dense realistic twilight skyline with crisp glass mullions & warm interior window lights
    const baseY = H * 0.87
    const buildings = [
      { x: 0.11, w: 34, h: 115 }, { x: 0.145, w: 42, h: 165 }, { x: 0.185, w: 30, h: 132 },
      { x: 0.22, w: 48, h: 196 }, { x: 0.265, w: 36, h: 148 }, { x: 0.305, w: 54, h: 224 },
      { x: 0.355, w: 44, h: 178 }, { x: 0.398, w: 48, h: 210 }, { x: 0.445, w: 58, h: 256 },
      { x: 0.50, w: 66, h: 282 }, { x: 0.555, w: 52, h: 238 }, { x: 0.605, w: 46, h: 196 },
      { x: 0.65, w: 56, h: 228 }, { x: 0.70, w: 38, h: 160 }, { x: 0.74, w: 48, h: 192 },
      { x: 0.785, w: 36, h: 140 }, { x: 0.825, w: 42, h: 164 }, { x: 0.865, w: 32, h: 118 },
    ]
    const drift = Math.sin(t * 0.18) * 14
    buildings.forEach((b, idx) => {
      const bx = b.x * W - b.w * 0.5 + drift * (0.4 + (idx % 3) * 0.25)
      const by = baseY - b.h
      const g = ctx.createLinearGradient(bx, by, bx + b.w, baseY)
      g.addColorStop(0, idx % 3 === 0 ? '#163560' : '#0d203d')
      g.addColorStop(0.55, '#1d4478')
      g.addColorStop(1, '#081326')
      ctx.fillStyle = g
      ctx.fillRect(bx, by, b.w, b.h)

      // Fine vertical glass reflections + sparkling warm/cyan windows
      for (let wy = by + 7; wy < baseY - 6; wy += 7) {
        for (let wx = bx + 4; wx < bx + b.w - 5; wx += 7) {
          const seed = Math.sin(wx * 12.98 + wy * 78.23 + idx * 3.7)
          if (seed > 0.12) {
            ctx.fillStyle = seed > 0.62 ? 'rgba(255, 224, 166, 0.72)' : 'rgba(135, 206, 255, 0.48)'
            ctx.fillRect(wx, wy, 4, 2.5)
          }
        }
      }
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.34)'
      ctx.lineWidth = 1
      ctx.strokeRect(bx + 0.5, by + 0.5, b.w - 1, b.h)
    })

    // Luminous cyan waterfront horizon band reflecting across the curved screen bottom
    const waterGrad = ctx.createLinearGradient(0, baseY - 4, 0, H)
    waterGrad.addColorStop(0, 'rgba(125, 211, 252, 0.82)')
    waterGrad.addColorStop(0.24, 'rgba(56, 152, 236, 0.35)')
    waterGrad.addColorStop(1, '#040914')
    ctx.fillStyle = waterGrad
    ctx.fillRect(0, baseY - 3, W, H - baseY + 3)

    // Luxury Cinema Architectural Presentation Titles (MoonGroup — Mapping Project)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffffff'
    ctx.font = '700 48px "Space Grotesk", sans-serif'
    ctx.fillText('MoonGroup', W * 0.5, 98)

    ctx.fillStyle = 'rgba(224, 190, 133, 0.96)'
    ctx.font = '600 15px "JetBrains Mono", monospace'
    ctx.fillText('M A P P I N G   P R O J E C T', W * 0.5, 128)

    ctx.fillStyle = 'rgba(219, 234, 254, 0.90)'
    ctx.font = '400 14px "Be Vietnam Pro", sans-serif'
    ctx.fillText('Vách Chiếu Toàn Cảnh 180°  •  Sa Bàn 4 Hướng P5–P8  •  Phòng Immersive 5× UST', W * 0.5, 158)

    // Side Wing Real Room A Specs (Left = Wall P1-P4, Right = Maquette P5-P8)
    ctx.textAlign = 'left'
    ctx.fillStyle = 'rgba(125, 211, 252, 0.90)'
    ctx.font = '600 12px "JetBrains Mono", monospace'
    ctx.fillText('PANORAMA 180° // VÁCH CHIẾU', 82, 118)
    ctx.fillStyle = '#f8fafc'
    ctx.font = '600 22px "Space Grotesk", sans-serif'
    ctx.fillText('4× LASER P1–P4', 82, 148)
    ctx.fillStyle = 'rgba(148, 163, 184, 0.88)'
    ctx.font = '400 12px "JetBrains Mono", monospace'
    ctx.fillText('CUNG 14.1M  •  CHỒNG MÍ 15%', 82, 172)

    ctx.textAlign = 'right'
    ctx.fillStyle = 'rgba(224, 190, 133, 0.95)'
    ctx.font = '600 12px "JetBrains Mono", monospace'
    ctx.fillText('SA BÀN 3D MAPPING // 4 MẶT', W - 82, 118)
    ctx.fillStyle = '#f8fafc'
    ctx.font = '600 22px "Space Grotesk", sans-serif'
    ctx.fillText('4× LASER P5–P8', W - 82, 148)
    ctx.fillStyle = 'rgba(148, 163, 184, 0.88)'
    ctx.font = '400 12px "JetBrains Mono", monospace'
    ctx.fillText('SA BÀN 3.76×2.21M  •  4 MẶT ĐỨNG', W - 82, 172)

    this.texture.needsUpdate = true
  }

  dispose() {
    this.texture.dispose()
  }
}

/**
 * 2. AUTHENTIC RESOLUME ARENA 7 LIVE MONITOR CANVAS (Scene 04 — Left Studio Monitor)
 * Recognizable Resolume Arena layout: Clip Deck Grid, Layer Blending & Opacity Faders,
 * Live Composition Output Preview, BPM/Transport, and Active Clip Highlighting.
 */
export class ResolumeMonitorCanvas {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  texture: THREE.CanvasTexture

  constructor() {
    this.canvas = document.createElement('canvas')
    this.canvas.width = 1024
    this.canvas.height = 600
    this.ctx = this.canvas.getContext('2d')!
    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.texture.flipY = false
    this.texture.anisotropy = 8
    this.update(0, 'panorama', 'lit_city', true)
  }

  update(
    t: number,
    wallMode: WallContentMode,
    maqMode: MaquetteContentMode,
    p5Active: boolean,
  ) {
    const { ctx, canvas } = this
    const W = canvas.width
    const H = canvas.height

    // Authentic Resolume dark charcoal workspace
    ctx.fillStyle = '#181a1f'
    ctx.fillRect(0, 0, W, H)

    // Top Menu & Transport Bar
    ctx.fillStyle = '#111317'
    ctx.fillRect(0, 0, W, 38)
    ctx.fillStyle = '#22c55e'
    ctx.fillRect(14, 11, 16, 16)
    ctx.fillStyle = '#090b0f'
    ctx.font = 'bold 12px "Space Grotesk", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('R', 22, 23)

    ctx.textAlign = 'left'
    ctx.fillStyle = '#f8fafc'
    ctx.font = '700 14px "Space Grotesk", sans-serif'
    ctx.fillText('RESOLUME ARENA 7', 40, 24)

    ctx.fillStyle = '#94a3b8'
    ctx.font = '500 11px "JetBrains Mono", monospace'
    ctx.fillText('Composition  |  Deck  |  Output (7680×1200)  |  Advanced Output', 210, 23)

    // Live BPM & FPS telemetry (right side)
    ctx.fillStyle = '#22262e'
    ctx.fillRect(W - 228, 7, 94, 24)
    ctx.fillStyle = '#38bdf8'
    ctx.font = 'bold 11px "JetBrains Mono", monospace'
    ctx.fillText('BPM 120.0', W - 216, 23)

    ctx.fillStyle = '#14532d'
    ctx.fillRect(W - 124, 7, 110, 24)
    ctx.fillStyle = '#4ade80'
    ctx.fillText('OUT: 60.0 FPS', W - 115, 23)

    // Clip Grid Matrix (4 Layers × 5 Columns)
    const layers = [
      {
        name: 'L4 SENSOR FX',
        blend: 'Add',
        activeCol: wallMode === 'sensor_fx' ? 0 : -1,
        clips: [
          { title: 'LiDAR Wave', col: '#10b981' },
          { title: 'Gesture Halo', col: '#14b8a6' },
          { title: 'Proximity Pulse', col: '#06b6d4' },
          { title: 'Touch Ripple', col: '#22c55e' },
          { title: 'Audio Spectrum', col: '#34d399' },
        ],
      },
      {
        name: 'L3 SA BÀN P5–P8',
        blend: 'Alpha',
        activeCol: !p5Active ? -1 : maqMode === 'lit_city' ? 0 : maqMode === 'laser_scan' ? 1 : 2,
        clips: [
          { title: 'Tower Night', col: '#8b5cf6' },
          { title: 'Laser Grid', col: '#a855f7' },
          { title: 'Smart Data', col: '#d946ef' },
          { title: 'Roof Beacon', col: '#6366f1' },
          { title: 'White Model', col: '#475569' },
        ],
      },
      {
        name: 'L2 PANO 4-PRJ',
        blend: 'Alpha',
        activeCol:
          wallMode === 'panorama'
            ? 0
            : wallMode === 'calibration'
              ? 1
              : wallMode === 'edgeblend'
                ? 2
                : -1,
        clips: [
          { title: 'Sakura Horizon', col: '#ec4899' },
          { title: 'UV Warp Grid', col: '#0ea5e9' },
          { title: 'Edge-Blend 15%', col: '#f59e0b' },
          { title: 'Skyline Dusk', col: '#3b82f6' },
          { title: 'Master Comp', col: '#6366f1' },
        ],
      },
      {
        name: 'L1 ARCH INTRO',
        blend: 'Alpha',
        activeCol: wallMode === 'arch_promo' ? 0 : -1,
        clips: [
          { title: 'MoonGroup Film', col: '#0284c7' },
          { title: 'Tower Fly-In', col: '#2563eb' },
          { title: 'Golden Dusk', col: '#d97706' },
          { title: 'Blueprint Cut', col: '#0891b2' },
          { title: 'Logo Reveal', col: '#4f46e5' },
        ],
      },
    ]

    const gridTop = 48
    const rowH = 74
    const ctrlW = 196
    const colW = (W - ctrlW - 24) / 5

    layers.forEach((layer, r) => {
      const y = gridTop + r * (rowH + 4)

      // Left Layer Strip (Opacity slider + M/S/B buttons)
      ctx.fillStyle = '#22262e'
      ctx.fillRect(10, y, ctrlW - 8, rowH)
      ctx.fillStyle = '#e2e8f0'
      ctx.font = 'bold 11px "JetBrains Mono", monospace'
      ctx.fillText(layer.name, 18, y + 18)

      // M / S / B layer status pills
      ctx.fillStyle = '#334155'
      ctx.fillRect(18, y + 26, 20, 16)
      ctx.fillRect(42, y + 26, 20, 16)
      ctx.fillStyle = layer.activeCol >= 0 ? '#22c55e' : '#334155'
      ctx.fillRect(66, y + 26, 20, 16)
      ctx.fillStyle = '#f8fafc'
      ctx.font = 'bold 9px "JetBrains Mono", monospace'
      ctx.fillText('B', 24, y + 37)
      ctx.fillText('S', 48, y + 37)
      ctx.fillText('V', 72, y + 37)

      // Blend mode badge
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(94, y + 26, 86, 16)
      ctx.fillStyle = '#94a3b8'
      ctx.fillText(`50 ${layer.blend}`, 100, y + 37)

      // Live Layer Video Opacity Bar
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(18, y + 50, 162, 12)
      ctx.fillStyle = layer.activeCol >= 0 ? '#38bdf8' : '#334155'
      ctx.fillRect(18, y + 50, layer.activeCol >= 0 ? 150 : 28, 12)

      // 5 Clip Slots
      layer.clips.forEach((clip, c) => {
        const cx = ctrlW + 8 + c * colW
        const cw = colW - 6
        const isActive = layer.activeCol === c

        ctx.fillStyle = '#1f232b'
        ctx.fillRect(cx, y, cw, rowH)

        // Thumbnail preview rectangle
        const thumbGrad = ctx.createLinearGradient(cx + 4, y + 4, cx + cw - 4, y + 46)
        thumbGrad.addColorStop(0, clip.col)
        thumbGrad.addColorStop(1, '#0f172a')
        ctx.fillStyle = thumbGrad
        ctx.globalAlpha = isActive ? 0.95 : 0.45
        ctx.fillRect(cx + 4, y + 4, cw - 8, 42)
        ctx.globalAlpha = 1.0

        // Active playback neon green border + animated playhead bar!
        if (isActive) {
          ctx.strokeStyle = '#4ade80'
          ctx.lineWidth = 2.5
          ctx.strokeRect(cx + 1.5, y + 1.5, cw - 3, rowH - 3)
          const ph = ((t * 0.25 + r * 0.2) % 1) * (cw - 8)
          ctx.fillStyle = '#4ade80'
          ctx.fillRect(cx + 4, y + 44, ph, 3)
        } else {
          ctx.strokeStyle = '#2d3340'
          ctx.lineWidth = 1
          ctx.strokeRect(cx + 0.5, y + 0.5, cw - 1, rowH - 1)
        }

        // Clip title bar
        ctx.fillStyle = isActive ? '#ffffff' : '#94a3b8'
        ctx.font = '600 10px "JetBrains Mono", monospace'
        ctx.fillText(clip.title, cx + 6, y + 63)
      })
    })

    // Bottom Inspector Row: Output Monitor Preview + Composition Controls + Audio FFT
    const botY = 368
    const botH = H - botY - 12

    // Bottom-Left: Live Output Preview Monitor
    ctx.fillStyle = '#12151b'
    ctx.fillRect(10, botY, 340, botH)
    ctx.strokeStyle = '#334155'
    ctx.lineWidth = 1
    ctx.strokeRect(10, botY, 340, botH)

    ctx.fillStyle = '#38bdf8'
    ctx.font = 'bold 11px "JetBrains Mono", monospace'
    ctx.fillText('OUTPUT MONITOR • LIVE COMPOSITION', 22, botY + 20)

    // Miniature live panoramic output strip
    const pvGrad = ctx.createLinearGradient(22, botY + 34, 338, botY + 130)
    if (wallMode === 'arch_promo') {
      pvGrad.addColorStop(0, '#0f172a')
      pvGrad.addColorStop(0.5, '#1d4ed8')
      pvGrad.addColorStop(1, '#b45309')
    } else if (wallMode === 'sensor_fx') {
      pvGrad.addColorStop(0, '#042f2e')
      pvGrad.addColorStop(0.5, '#0ea5e9')
      pvGrad.addColorStop(1, '#db2777')
    } else {
      pvGrad.addColorStop(0, '#ec4899')
      pvGrad.addColorStop(0.5, '#38bdf8')
      pvGrad.addColorStop(1, '#ec4899')
    }
    ctx.fillStyle = pvGrad
    ctx.fillRect(22, botY + 34, 316, 114)
    // Live moving scanline on output monitor
    const sx = 22 + ((t * 90) % 316)
    ctx.fillStyle = 'rgba(255,255,255,0.45)'
    ctx.fillRect(sx, botY + 34, 3, 114)

    ctx.fillStyle = '#e2e8f0'
    ctx.font = '600 10px "JetBrains Mono", monospace'
    ctx.fillText(`ACTIVE WALL: ${wallMode.toUpperCase()}  |  SA BÀN: ${maqMode.toUpperCase()}`, 22, botY + 168)
    ctx.fillStyle = '#4ade80'
    ctx.fillText('SPOUT / SYPHON → MADMAPPER 5  [SYNCED]', 22, botY + 190)

    // Bottom-Center: Layer & Clip Parameter Sliders
    ctx.fillStyle = '#12151b'
    ctx.fillRect(362, botY, 370, botH)
    ctx.strokeStyle = '#334155'
    ctx.strokeRect(362, botY, 370, botH)
    ctx.fillStyle = '#f8fafc'
    ctx.font = 'bold 11px "JetBrains Mono", monospace'
    ctx.fillText('CLIP / LAYER COMPOSITION PARAMETERS', 376, botY + 20)

    const params = [
      { label: 'Master Opacity', val: 1.0, col: '#4ade80' },
      { label: 'Playback Speed', val: 0.58, col: '#38bdf8' },
      { label: 'Panorama Scale', val: 0.82, col: '#60a5fa' },
      { label: 'Sa Bàn Gamma', val: 0.74, col: '#a78bfa' },
      { label: 'OSC Sensor Gain', val: 0.65 + 0.2 * Math.sin(t * 2.2), col: '#34d399' },
    ]
    params.forEach((p, idx) => {
      const py = botY + 42 + idx * 32
      ctx.fillStyle = '#94a3b8'
      ctx.font = '500 10px "JetBrains Mono", monospace'
      ctx.fillText(p.label, 376, py + 11)
      ctx.fillStyle = '#1e293b'
      ctx.fillRect(496, py, 220, 14)
      ctx.fillStyle = p.col
      ctx.fillRect(496, py, Math.max(8, 220 * p.val), 14)
    })

    // Bottom-Right: Live Spatial Audio FFT & Output Routing
    ctx.fillStyle = '#12151b'
    ctx.fillRect(744, botY, W - 754, botH)
    ctx.strokeStyle = '#334155'
    ctx.strokeRect(744, botY, W - 754, botH)
    ctx.fillStyle = '#fbbf24'
    ctx.font = 'bold 11px "JetBrains Mono", monospace'
    ctx.fillText('AUDIO DSP & OUTPUTS', 758, botY + 20)

    for (let b = 0; b < 14; b++) {
      const bh = 24 + Math.abs(Math.sin(t * 4.5 + b * 0.75)) * 96
      ctx.fillStyle = bh > 92 ? '#f43f5e' : bh > 62 ? '#facc15' : '#22c55e'
      ctx.fillRect(758 + b * 17, botY + 148 - bh, 11, bh)
    }
    ctx.fillStyle = '#94a3b8'
    ctx.font = '500 10px "JetBrains Mono", monospace'
    ctx.fillText('OUT 1–4: CURVED PANO', 758, botY + 174)
    ctx.fillText('OUT 5: 3D MAQUETTE P5', 758, botY + 194)

    this.texture.needsUpdate = true
  }

  dispose() {
    this.texture.dispose()
  }
}

/**
 * 3. AUTHENTIC MADMAPPER 5 LIVE MONITOR CANVAS (Scene 04 — Right Studio Monitor)
 * Recognizable MadMapper projection mapping workspace: Surface Hierarchy List,
 * Input UV Slices, Output Bezier Mesh Warping + Soft-Edge Blending Masks + 3D Maquette Calibration.
 */
export class MadMapperMonitorCanvas {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  texture: THREE.CanvasTexture

  constructor() {
    this.canvas = document.createElement('canvas')
    this.canvas.width = 1024
    this.canvas.height = 600
    this.ctx = this.canvas.getContext('2d')!
    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.texture.flipY = false
    this.texture.anisotropy = 8
    this.update(0, 'panorama', 'lit_city', [true, true, true, true, true])
  }

  update(
    t: number,
    wallMode: WallContentMode,
    maqMode: MaquetteContentMode,
    activeProjectors: [boolean, boolean, boolean, boolean, boolean],
  ) {
    const { ctx, canvas } = this
    const W = canvas.width
    const H = canvas.height

    ctx.fillStyle = '#151820'
    ctx.fillRect(0, 0, W, H)

    // Top MadMapper Toolbar
    ctx.fillStyle = '#0f1218'
    ctx.fillRect(0, 0, W, 38)
    ctx.fillStyle = '#0ea5e9'
    ctx.fillRect(14, 11, 16, 16)
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 11px "Space Grotesk", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('M', 22, 23)

    ctx.textAlign = 'left'
    ctx.fillStyle = '#f8fafc'
    ctx.font = '700 14px "Space Grotesk", sans-serif'
    ctx.fillText('MADMAPPER 5.6', 40, 24)

    ctx.fillStyle = '#94a3b8'
    ctx.font = '500 11px "JetBrains Mono", monospace'
    ctx.fillText('Surfaces  |  Mesh Warp  |  Soft-Edge  |  Masks  |  3D Calibration', 188, 23)

    const onCount = activeProjectors.filter(Boolean).length
    ctx.fillStyle = '#0c4a6e'
    ctx.fillRect(W - 144, 7, 132, 24)
    ctx.fillStyle = '#38bdf8'
    ctx.font = 'bold 11px "JetBrains Mono", monospace'
    ctx.fillText(`PROJ: ${onCount}/5 LIVE`, W - 134, 23)

    // Left Column: Surfaces & Projectors Hierarchy
    const leftW = 236
    ctx.fillStyle = '#1b1f29'
    ctx.fillRect(10, 48, leftW, 388)
    ctx.strokeStyle = '#2d3444'
    ctx.strokeRect(10, 48, leftW, 388)

    ctx.fillStyle = '#38bdf8'
    ctx.font = 'bold 11px "JetBrains Mono", monospace'
    ctx.fillText('SURFACES & PROJECTORS', 20, 68)

    const surfaces = [
      { id: 0, name: 'Mesh_Wing_Left (P1)', type: 'Bezier 8×6', col: '#f472b6' },
      { id: 1, name: 'Quad_Center_L (P2)', type: 'Flat + Blend', col: '#38bdf8' },
      { id: 2, name: 'Quad_Center_R (P3)', type: 'Flat + Blend', col: '#818cf8' },
      { id: 3, name: 'Mesh_Wing_Right (P4)', type: 'Bezier 8×6', col: '#f472b6' },
      { id: 4, name: '3D_Maquette_Obj (P5)', type: '3D Calib', col: '#a78bfa' },
      { id: 5, name: 'Mask_EdgeBlend_1..3', type: 'Gamma 2.2', col: '#facc15' },
    ]
    surfaces.forEach((s, idx) => {
      const sy = 84 + idx * 52
      const isProjOn = idx < 5 ? activeProjectors[idx] : true
      const isHighlight = idx === Math.floor(t * 0.4) % 5
      ctx.fillStyle = isHighlight ? '#23324d' : '#151922'
      ctx.fillRect(18, sy, leftW - 16, 44)
      ctx.strokeStyle = isHighlight ? '#38bdf8' : '#262c3a'
      ctx.strokeRect(18, sy, leftW - 16, 44)

      ctx.fillStyle = isProjOn ? s.col : '#475569'
      ctx.fillRect(26, sy + 14, 8, 16)

      ctx.fillStyle = isProjOn ? '#f8fafc' : '#64748b'
      ctx.font = '600 11px "JetBrains Mono", monospace'
      ctx.fillText(s.name, 42, sy + 19)
      ctx.fillStyle = '#94a3b8'
      ctx.font = '500 10px "JetBrains Mono", monospace'
      ctx.fillText(`${s.type}  •  ${isProjOn ? 'ON' : 'MUTED'}`, 42, sy + 35)
    })

    // Center-Top: Input UV Media Slicer (Spout from Resolume Arena)
    const stageX = 258
    const stageW = W - stageX - 12
    ctx.fillStyle = '#0d1017'
    ctx.fillRect(stageX, 48, stageW, 160)
    ctx.strokeStyle = '#2d3444'
    ctx.strokeRect(stageX, 48, stageW, 160)
    ctx.fillStyle = '#94a3b8'
    ctx.font = 'bold 10px "JetBrains Mono", monospace'
    ctx.fillText('INPUT MEDIA UV SLICES (SPOUT FROM RESOLUME ARENA)', stageX + 12, 66)

    const sliceY = 78
    const sliceH = 114
    const sliceW = (stageW - 36) / 4
    for (let i = 0; i < 4; i++) {
      const sx = stageX + 12 + i * (sliceW + 4)
      ctx.fillStyle = activeProjectors[i]
        ? i === 0 || i === 3
          ? 'rgba(244, 114, 182, 0.20)'
          : 'rgba(56, 189, 248, 0.20)'
        : 'rgba(30, 41, 59, 0.4)'
      ctx.fillRect(sx, sliceY, sliceW, sliceH)
      ctx.strokeStyle = i === 0 || i === 3 ? '#f472b6' : '#38bdf8'
      ctx.lineWidth = 1.8
      ctx.strokeRect(sx, sliceY, sliceW, sliceH)
      // Yellow blend overlap zone indicators
      if (i > 0) {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.25)'
        ctx.fillRect(sx, sliceY, 16, sliceH)
      }
      if (i < 3) {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.25)'
        ctx.fillRect(sx + sliceW - 16, sliceY, 16, sliceH)
      }
      ctx.fillStyle = '#f8fafc'
      ctx.font = 'bold 11px "JetBrains Mono", monospace'
      ctx.fillText(`SLICE P${i + 1}`, sx + 10, sliceY + 22)
      ctx.fillStyle = '#cbd5e1'
      ctx.font = '500 10px "JetBrains Mono", monospace'
      ctx.fillText(`U: ${(i * 0.25).toFixed(2)}-${((i + 1) * 0.25).toFixed(2)}`, sx + 10, sliceY + 98)
    }

    // Center-Middle: Output Stage — Curved Warp Mesh + 3D Maquette Calibration View
    ctx.fillStyle = '#090c12'
    ctx.fillRect(stageX, 218, stageW, 218)
    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 1.2
    ctx.strokeRect(stageX, 218, stageW, 218)
    ctx.fillStyle = '#38bdf8'
    ctx.font = 'bold 10px "JetBrains Mono", monospace'
    ctx.fillText('OUTPUT STAGE PREVIEW — BEZIER WARP MESH + 3D MAQUETTE CALIBRATION', stageX + 12, 236)

    // Draw Left Warped Mesh + 2 Flat Central Quads + Right Warped Mesh
    const mx0 = stageX + 26
    const my0 = 254
    const mh = 158
    const mw = 468
    const segW = mw / 4

    // Subtle animated vertex warp highlight
    for (let s = 0; s < 4; s++) {
      const x0 = mx0 + s * segW
      const isWing = s === 0 || s === 3
      ctx.strokeStyle = isWing ? '#f472b6' : '#38bdf8'
      ctx.lineWidth = 1.6
      ctx.beginPath()
      // Draw subdivided mesh grid (curved arch on wings, strictly flat on center 2!)
      for (let gx = 0; gx <= 4; gx++) {
        const fx = gx / 4
        const curveDip = isWing ? Math.sin(fx * Math.PI) * 14 : 0
        const px = x0 + fx * segW
        ctx.moveTo(px, my0 + curveDip)
        ctx.lineTo(px, my0 + mh - curveDip)
      }
      for (let gy = 0; gy <= 3; gy++) {
        const fy = gy / 3
        ctx.moveTo(x0, my0 + fy * mh)
        const midDip = isWing ? (0.5 - fy) * 28 : 0
        ctx.quadraticCurveTo(x0 + segW * 0.5, my0 + fy * mh + midDip, x0 + segW, my0 + fy * mh)
      }
      ctx.stroke()

      // Interactive yellow Bezier control handles on curved transition wings!
      if (isWing) {
        ctx.fillStyle = '#facc15'
        for (let gx = 0; gx <= 2; gx++) {
          for (let gy = 0; gy <= 2; gy++) {
            ctx.beginPath()
            ctx.arc(x0 + (gx * segW) / 2, my0 + (gy * mh) / 2, 3.2, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }
    }

    // Right side of Output Stage: Live 3D Maquette Calibration Wireframe (Projector 5)
    const tx0 = stageX + 522
    ctx.strokeStyle = '#a78bfa'
    ctx.lineWidth = 1.5
    ctx.strokeRect(tx0, my0, 212, mh)
    ctx.fillStyle = '#c4b5fd'
    ctx.font = 'bold 10px "JetBrains Mono", monospace'
    ctx.fillText('P5–P8 • 3D OBJECT CALIB', tx0 + 12, my0 + 18)

    // 3 isometric wireframe towers pulsing with calibration points
    const towers = [
      { x: tx0 + 38, y: my0 + 140, w: 34, h: 72 },
      { x: tx0 + 88, y: my0 + 140, w: 42, h: 104 },
      { x: tx0 + 146, y: my0 + 140, w: 36, h: 84 },
    ]
    towers.forEach((tw, idx) => {
      ctx.fillStyle = 'rgba(167, 139, 250, 0.18)'
      ctx.fillRect(tw.x, tw.y - tw.h, tw.w, tw.h)
      ctx.strokeStyle = '#c084fc'
      ctx.strokeRect(tw.x, tw.y - tw.h, tw.w, tw.h)
      // Calibration corner dots
      ctx.fillStyle = '#4ade80'
      ctx.fillRect(tw.x - 2, tw.y - tw.h - 2, 5, 5)
      ctx.fillRect(tw.x + tw.w - 3, tw.y - tw.h - 2, 5, 5)
      // Animated calibration scanline
      const ly = tw.y - ((t * 40 + idx * 24) % tw.h)
      ctx.strokeStyle = '#38bdf8'
      ctx.beginPath()
      ctx.moveTo(tw.x, ly)
      ctx.lineTo(tw.x + tw.w, ly)
      ctx.stroke()
    })

    // Bottom Mapping Inspector Bar
    ctx.fillStyle = '#1b1f29'
    ctx.fillRect(10, 446, W - 20, H - 456)
    ctx.strokeStyle = '#2d3444'
    ctx.strokeRect(10, 446, W - 20, H - 456)

    const badges = [
      { k: 'GEOMETRIC WARP', v: 'BEZIER MESH 8×6 + FLAT QUADS', c: '#38bdf8' },
      { k: 'SOFT-EDGE BLEND', v: '15% OVERLAP • GAMMA 2.20', c: '#facc15' },
      { k: 'MASKING & BLACK LIFT', v: '3 FEATHER MASKS • +12% LIFT', c: '#f472b6' },
      { k: 'OSC / SENSOR BRIDGE', v: `WALL: ${wallMode.toUpperCase()} • P5–P8: ${maqMode.toUpperCase()}`, c: '#34d399' },
    ]
    const bw = (W - 60) / 4
    badges.forEach((b, i) => {
      const bx = 22 + i * (bw + 8)
      ctx.fillStyle = '#11151e'
      ctx.fillRect(bx, 462, bw, 112)
      ctx.strokeStyle = '#2b3346'
      ctx.strokeRect(bx, 462, bw, 112)
      ctx.fillStyle = b.c
      ctx.font = 'bold 10px "JetBrains Mono", monospace'
      ctx.fillText(b.k, bx + 12, 486)
      ctx.fillStyle = '#f1f5f9'
      ctx.font = '600 11px "JetBrains Mono", monospace'
      ctx.fillText(b.v, bx + 12, 514)

      // Mini gamma / signal visualization bar
      ctx.fillStyle = '#1e293b'
      ctx.fillRect(bx + 12, 536, bw - 24, 18)
      ctx.fillStyle = b.c
      const fill = 0.65 + 0.25 * Math.sin(t * 1.8 + i)
      ctx.fillRect(bx + 12, 536, (bw - 24) * fill, 18)
    })

    this.texture.needsUpdate = true
  }

  dispose() {
    this.texture.dispose()
  }
}

/**
 * 4. INTERACTIVE VISITOR TOUCH KIOSK SCREEN (Scene 05 — 32" Capacitive Gallery Control Desk)
 * Crisp Vietnamese control layout with 4 clickable UV quadrants:
 *   Top-Left  : Video Thực Tế 30s (Flow)
 *   Top-Right : Ảnh 2D Nghệ Thuật
 *   Bot-Left  : Tiện Ích Xung Quanh (glows zone on maquette + opens gallery on 180° screen)
 *   Bot-Right : Chế Độ Sa Bàn 3D (cycles Texture / Calib / Dữ liệu)
 */
export class TouchKioskCanvas {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  texture: THREE.CanvasTexture

  constructor() {
    this.canvas = document.createElement('canvas')
    this.canvas.width = 1024
    this.canvas.height = 620
    this.ctx = this.canvas.getContext('2d')!
    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.texture.flipY = false
    this.texture.anisotropy = 8
    this.update(0, 'sensor_fx', 'smart_data', null, null)
  }

  update(
    t: number,
    wallMode: WallContentMode,
    maqMode: MaquetteContentMode,
    lastType: SensorTriggerType | null,
    activeAmenityId: AmenityZoneId | null = null,
  ) {
    const { ctx, canvas } = this
    const W = canvas.width
    const H = canvas.height

    ctx.fillStyle = '#07101c'
    ctx.fillRect(0, 0, W, H)

    // Header
    ctx.fillStyle = '#0c1b2e'
    ctx.fillRect(0, 0, W, 86)
    ctx.fillStyle = '#e0be85'
    ctx.font = '600 15px "JetBrains Mono", monospace'
    ctx.textAlign = 'left'
    ctx.fillText('BÀN ĐIỀU KHIỂN TRẠM GALLERY (GL)  •  ĐỒNG BỘ VÁCH 180° & SA BÀN', 34, 34)
    ctx.fillStyle = '#f8fafc'
    ctx.font = '700 25px "Space Grotesk", sans-serif'
    ctx.fillText('CHẠM TRỰC TIẾP ĐỂ CHỌN NỘI DUNG TRÌNH CHIẾU', 34, 68)

    const maqLabels: Record<MaquetteContentMode, string> = {
      lit_city: 'Texture Kiến trúc 3D',
      laser_scan: 'Lưới Calib 4 Mặt',
      smart_data: 'Dữ liệu Phân khu',
    }
    const activeAmenity = AMENITY_ZONES.find((z) => z.id === activeAmenityId) ?? null

    // 4 Clear Interactive Touch Quadrants (exact UV hit zones mapped in ExhibitionRoomScene.tsx!)
    const cards = [
      {
        idx: '01',
        title: 'VIDEO THỰC TẾ 30s',
        sub: 'Phim giới thiệu tòa nhà & phân khu (tắt âm)',
        active: wallMode === 'real_video',
        col: '#7dd3fc',
      },
      {
        idx: '02',
        title: 'ẢNH 2D NGHỆ THUẬT',
        sub: 'Tranh kiến trúc toàn cảnh 180° sắc nét',
        active: wallMode === 'art_2d',
        col: '#e0be85',
      },
      {
        idx: '03',
        title: 'TIỆN ÍCH XUNG QUANH',
        sub: activeAmenity
          ? `Đang khoanh sáng: ${activeAmenity.name}`
          : 'Khoanh sáng vùng dưới tòa nhà & mở thư viện ảnh',
        active: wallMode === 'amenities' || Boolean(activeAmenityId),
        col: '#34d399',
      },
      {
        idx: '04',
        title: 'CHẾ ĐỘ SA BÀN 3D',
        sub: `Đang chọn: ${maqLabels[maqMode]}`,
        active: maqMode !== 'lit_city' && !activeAmenityId,
        col: '#c084fc',
      },
    ]

    cards.forEach((c, idx) => {
      const col = idx % 2
      const row = Math.floor(idx / 2)
      const cx = 34 + col * 488
      const cy = 110 + row * 194
      const cw = 468
      const ch = 172

      ctx.fillStyle = c.active ? 'rgba(224, 190, 133, 0.14)' : '#0d192b'
      ctx.fillRect(cx, cy, cw, ch)
      ctx.strokeStyle = c.active ? c.col : '#1f3554'
      ctx.lineWidth = c.active ? 3.5 : 1.6
      ctx.strokeRect(cx, cy, cw, ch)

      // Accent pill & badge
      ctx.fillStyle = c.col
      ctx.fillRect(cx + 20, cy + 24, 8, 124)

      ctx.fillStyle = c.col
      ctx.font = '700 15px "JetBrains Mono", monospace'
      ctx.fillText(c.idx + (c.active ? '  ● ĐANG HIỂN THỊ' : '  ○ CHẠM ĐỂ CHỌN'), cx + 44, cy + 46)

      ctx.fillStyle = '#ffffff'
      ctx.font = '700 24px "Space Grotesk", sans-serif'
      ctx.fillText(c.title, cx + 44, cy + 84)

      ctx.fillStyle = '#cbd5e1'
      ctx.font = '400 16px "Be Vietnam Pro", sans-serif'
      ctx.fillText(c.sub, cx + 44, cy + 116)

      // On Card 03 ("TIỆN ÍCH XUNG QUANH"), draw 4 clear zone indicator dots/chips!
      if (idx === 2) {
        AMENITY_ZONES.forEach((z, zi) => {
          const zx = cx + 44 + zi * 102
          const zy = cy + 132
          const isZ = z.id === activeAmenityId
          ctx.fillStyle = isZ ? z.accent : '#16253d'
          ctx.fillRect(zx, zy, 94, 24)
          ctx.fillStyle = isZ ? '#07101c' : '#94a3b8'
          ctx.font = '600 11px "Be Vietnam Pro", sans-serif'
          ctx.fillText(z.shortLabel, zx + 8, zy + 16)
        })
      }
    })

    // Live Telemetry Footer
    ctx.fillStyle = '#091524'
    ctx.fillRect(34, 512, W - 68, 82)
    ctx.strokeStyle = activeAmenity ? activeAmenity.accent : '#34d399'
    ctx.lineWidth = 2
    ctx.strokeRect(34, 512, W - 68, 82)

    const pulse = 0.55 + 0.45 * Math.sin(t * 4.0)
    ctx.fillStyle = `rgba(52, 211, 153, ${pulse.toFixed(2)})`
    ctx.beginPath()
    ctx.arc(66, 553, 10, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#f8fafc'
    ctx.font = '600 17px "Be Vietnam Pro", sans-serif'
    const footerText = activeAmenity
      ? `Đang khoanh sáng "${activeAmenity.name}" dưới chân sa bàn & mở thư viện ảnh trên vách 180°`
      : wallMode === 'real_video'
        ? 'Đang phát Video Thực tế 30s (không âm thanh) đồng bộ trên 4 máy chiếu vách 180°'
        : wallMode === 'art_2d'
          ? 'Đang trình chiếu Ảnh 2D Nghệ thuật toàn cảnh trên vách 180°'
          : lastType
            ? 'Đã nhận tín hiệu cảm ứng GL → Đồng bộ trực tiếp Vách 180° & Cụm Sa bàn P5–P8'
            : 'Chạm trực tiếp vào 4 ô chức năng trên bàn GL hoặc điểm tiện ích quanh sa bàn'
    ctx.fillText(footerText, 92, 559)

    this.texture.needsUpdate = true
  }

  dispose() {
    this.texture.dispose()
  }
}

/**
 * 5. SURROUNDING AMENITIES GALLERY CANVAS (Giant 180° Curved Screen when GL Kiosk "Tiện ích xung quanh" is active)
 * Displays all 4 artistic amenity photographs cleanly across the 180° projection wall,
 * highlighting the active amenity zone synchronized with the glowing spotlight ring on the 3D maquette!
 */
export class AmenitiesGalleryCanvas {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  texture: THREE.CanvasTexture
  private images: (HTMLImageElement | null)[] = [null, null, null, null]
  private dirty = true

  constructor() {
    this.canvas = document.createElement('canvas')
    this.canvas.width = 1600
    this.canvas.height = 420
    this.ctx = this.canvas.getContext('2d')!
    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.texture.flipY = false
    this.texture.anisotropy = 4

    // Preload the 4 real amenity images (graceful fallback if still generating)
    AMENITY_ZONES.forEach((zone, idx) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        this.images[idx] = img
        this.dirty = true
      }
      img.src = zone.imageUrl
    })

    this.update(0, 'plaza')
  }

  update(t: number, activeAmenityId: AmenityZoneId | null) {
    const { ctx, canvas } = this
    const W = canvas.width
    const H = canvas.height
    const activeId = activeAmenityId ?? 'plaza'
    const activeZone = AMENITY_ZONES.find((z) => z.id === activeId) ?? AMENITY_ZONES[0]

    // Deep dark architectural exhibition backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#070c17')
    bg.addColorStop(1, '#0c1526')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    // Subtle header bar spanning top of 180° wall (clean non-overlapping left title + right location)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#e0be85'
    ctx.font = '600 13px "JetBrains Mono", monospace'
    ctx.fillText('HỆ TIỆN ÍCH XUNG QUANH DỰ ÁN  •  ĐỒNG BỘ KHOANH SÁNG TRÊN SA BÀN VẬT LÝ', 56, 36)

    ctx.fillStyle = '#f8fafc'
    ctx.font = '700 26px "Space Grotesk", sans-serif'
    ctx.fillText(`TIỆN ÍCH ĐANG CHỌN: ${activeZone.name.toUpperCase()}`, 56, 68)

    ctx.textAlign = 'right'
    ctx.fillStyle = activeZone.accent
    ctx.font = '600 13px "JetBrains Mono", monospace'
    ctx.fillText(activeZone.locationLabel.toUpperCase(), W - 56, 36)

    ctx.fillStyle = '#cbd5e1'
    ctx.font = '400 14px "Be Vietnam Pro", sans-serif'
    ctx.fillText(activeZone.description, W - 56, 66, 680)

    // 4 High-Impact Amenity Photo Cards across the 180° curved wall!
    const padX = 56
    const gap = 22
    const cardW = (W - padX * 2 - gap * 3) / 4
    const cardY = 92
    const cardH = 296

    AMENITY_ZONES.forEach((zone, idx) => {
      const cx = padX + idx * (cardW + gap)
      const isSelected = zone.id === activeId

      // Card container
      ctx.save()
      ctx.fillStyle = '#111a2b'
      ctx.fillRect(cx, cardY, cardW, cardH)

      const img = this.images[idx]
      const photoH = 212
      if (img && img.complete && img.naturalWidth > 0) {
        // Cover-crop photo cleanly inside card top
        const srcRatio = img.naturalWidth / img.naturalHeight
        const dstRatio = cardW / photoH
        let sx = 0
        let sy = 0
        let sw = img.naturalWidth
        let sh = img.naturalHeight
        if (srcRatio > dstRatio) {
          sw = img.naturalHeight * dstRatio
          sx = (img.naturalWidth - sw) / 2
        } else {
          sh = img.naturalWidth / dstRatio
          sy = (img.naturalHeight - sh) / 2
        }
        ctx.globalAlpha = isSelected ? 1.0 : 0.62
        ctx.drawImage(img, sx, sy, sw, sh, cx, cardY, cardW, photoH)
        ctx.globalAlpha = 1.0
      } else {
        // Refined architectural gradient placeholder while image loads
        const grad = ctx.createLinearGradient(cx, cardY, cx + cardW, cardY + photoH)
        grad.addColorStop(0, '#132238')
        grad.addColorStop(1, '#0b1322')
        ctx.fillStyle = grad
        ctx.fillRect(cx, cardY, cardW, photoH)
        ctx.fillStyle = zone.accent
        ctx.globalAlpha = 0.28
        ctx.beginPath()
        ctx.arc(cx + cardW * 0.5, cardY + photoH * 0.5, 58, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1.0
      }

      // Dark legibility gradient at bottom of photo
      const fade = ctx.createLinearGradient(0, cardY + photoH - 60, 0, cardY + photoH)
      fade.addColorStop(0, 'rgba(11,16,27,0)')
      fade.addColorStop(1, 'rgba(11,16,27,0.92)')
      ctx.fillStyle = fade
      ctx.fillRect(cx, cardY + photoH - 60, cardW, 60)

      // Zone code pill
      ctx.fillStyle = isSelected ? zone.accent : 'rgba(15,23,42,0.85)'
      ctx.fillRect(cx + 14, cardY + 14, 62, 24)
      ctx.textAlign = 'center'
      ctx.fillStyle = isSelected ? '#07101c' : '#e2e8f0'
      ctx.font = '700 12px "JetBrains Mono", monospace'
      ctx.fillText(zone.code, cx + 45, cardY + 30)

      // Card caption area
      ctx.textAlign = 'left'
      ctx.fillStyle = isSelected ? '#ffffff' : '#cbd5e1'
      ctx.font = '700 18px "Space Grotesk", sans-serif'
      ctx.fillText(zone.name, cx + 16, cardY + photoH + 30)

      ctx.fillStyle = isSelected ? zone.accent : '#94a3b8'
      ctx.font = '500 13px "Be Vietnam Pro", sans-serif'
      ctx.fillText(zone.locationLabel, cx + 16, cardY + photoH + 54)

      // Illuminated border on active amenity card
      ctx.strokeStyle = isSelected ? zone.accent : 'rgba(226,232,240,0.16)'
      ctx.lineWidth = isSelected ? 3.5 : 1.2
      ctx.strokeRect(cx + 1, cardY + 1, cardW - 2, cardH - 2)

      // Animated subtle light sweep across selected card
      if (isSelected) {
        const sweepX = cx + ((t * 120) % (cardW + 80)) - 40
        const sg = ctx.createLinearGradient(sweepX - 30, 0, sweepX + 30, 0)
        sg.addColorStop(0, 'rgba(255,255,255,0)')
        sg.addColorStop(0.5, 'rgba(255,255,255,0.12)')
        sg.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = sg
        ctx.fillRect(cx, cardY, cardW, photoH)
      }
      ctx.restore()
    })

    if (this.dirty || true) {
      this.dirty = false
      this.texture.needsUpdate = true
    }
  }

  dispose() {
    this.texture.dispose()
  }
}
