import * as THREE from 'three'

/**
 * Generates a studio-grade 2048x512 Test Card / UV Calibration Grid
 * matching the exact 4 OVERLAPPING RECTANGULAR Short-Throw frames on the seamless 180° wall:
 *   P1: [0.000 .. 0.285]
 *   P2: [0.238 .. 0.523]
 *   P3: [0.477 .. 0.762]
 *   P4: [0.715 .. 1.000]
 * ZERO hard black vertical seam dividers!
 */
export function createCalibrationGridTexture(): THREE.CanvasTexture {
  const W = 2048
  const H = 512
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  // Deep technical blueprint backdrop
  ctx.fillStyle = '#07111f'
  ctx.fillRect(0, 0, W, H)

  const frames = [
    { u0: 0.0, u1: 0.285, color: '#f59e0b', tag: 'P1 • SHORT-THROW 45° TRÁI', sub: 'KHUNG CHỮ NHẬT 16:10 • BO CONG R=1.45m' },
    { u0: 0.238, u1: 0.523, color: '#38bdf8', tag: 'P2 • SHORT-THROW GIỮA TRÁI', sub: 'KHUNG CHỮ NHẬT 16:10 • MÀN PHẲNG' },
    { u0: 0.477, u1: 0.762, color: '#818cf8', tag: 'P3 • SHORT-THROW GIỮA PHẢI', sub: 'KHUNG CHỮ NHẬT 16:10 • MÀN PHẲNG' },
    { u0: 0.715, u1: 1.0, color: '#f59e0b', tag: 'P4 • SHORT-THROW 45° PHẢI', sub: 'KHUNG CHỮ NHẬT 16:10 • BO CONG R=1.45m' },
  ]

  // Fine continuous sub-grid across the ENTIRE seamless 180° surface (32px)
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)'
  ctx.lineWidth = 1
  for (let x = 0; x <= W; x += 32) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, H)
    ctx.stroke()
  }
  for (let y = 0; y <= H; y += 32) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(W, y)
    ctx.stroke()
  }

  // Major continuous warp grid (64px)
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.40)'
  ctx.lineWidth = 1.5
  for (let x = 0; x <= W; x += 64) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, H)
    ctx.stroke()
  }
  for (let y = 0; y <= H; y += 64) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(W, y)
    ctx.stroke()
  }

  // Draw the 4 overlapping rectangular projector test frames
  for (let z = 0; z < 4; z++) {
    const f = frames[z]
    const x0 = f.u0 * W
    const fw = (f.u1 - f.u0) * W
    const cx = x0 + fw / 2
    const cy = H / 2

    // Subtle per-projector tint
    ctx.fillStyle = z === 0 || z === 3 ? 'rgba(245, 158, 11, 0.06)' : 'rgba(56, 189, 248, 0.06)'
    ctx.fillRect(x0, 0, fw, H)

    // Crisp rectangular frame border (showing actual overlap, NOT edge-to-edge cut!)
    ctx.strokeStyle = f.color
    ctx.lineWidth = 3.5
    ctx.strokeRect(x0 + 2, 4, fw - 4, H - 8)

    // Concentric aspect-ratio calibration circles centered in each projector's rectangular zone
    for (const r of [150, 102, 50]) {
      ctx.strokeStyle = r === 150 ? f.color : 'rgba(255,255,255,0.42)'
      ctx.lineWidth = r === 150 ? 2.6 : 1.4
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.stroke()
    }

    // Center crosshair
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx - 24, cy)
    ctx.lineTo(cx + 24, cy)
    ctx.moveTo(cx, cy - 24)
    ctx.lineTo(cx, cy + 24)
    ctx.stroke()

    // Bezier warp handle dots on curved transition zones (P1 & P4)
    if (z === 0 || z === 3) {
      ctx.fillStyle = '#fbbf24'
      for (let gx = 1; gx <= 3; gx++) {
        for (let gy = 1; gy <= 3; gy++) {
          ctx.beginPath()
          ctx.arc(x0 + (fw * gx) / 4, (H * gy) / 4, 5.5, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    // Label card
    ctx.fillStyle = 'rgba(6, 10, 22, 0.86)'
    ctx.fillRect(cx - 178, cy - 38, 356, 76)
    ctx.strokeStyle = f.color
    ctx.lineWidth = 2
    ctx.strokeRect(cx - 178, cy - 38, 356, 76)

    ctx.fillStyle = f.color
    ctx.font = 'bold 18px "JetBrains Mono", monospace'
    ctx.textAlign = 'center'
    ctx.fillText(f.tag, cx, cy - 8)

    ctx.fillStyle = '#f8fafc'
    ctx.font = '600 14px "Be Vietnam Pro", sans-serif'
    ctx.fillText(f.sub, cx, cy + 20)

    // Bottom spec readout
    ctx.fillStyle = 'rgba(248, 250, 252, 0.85)'
    ctx.font = 'bold 14px "JetBrains Mono", monospace'
    ctx.fillText(`WUXGA 1920×1200  |  TR 0.4–0.8  |  6500K`, cx, H - 20)
  }

  // Exact 15% Overlap Corridors: [0.238..0.285], [0.477..0.523], [0.715..0.762]
  const overlaps: [number, number, string][] = [
    [0.238, 0.285, 'OVERLAP 15% (P1↔P2)'],
    [0.477, 0.523, 'OVERLAP 15% (P2↔P3)'],
    [0.715, 0.762, 'OVERLAP 15% (P3↔P4)'],
  ]

  for (const [uL, uR, lbl] of overlaps) {
    const xL = uL * W
    const xR = uR * W
    const ow = xR - xL
    const mid = (xL + xR) / 2

    ctx.fillStyle = 'rgba(250, 204, 21, 0.20)'
    ctx.fillRect(xL, 0, ow, H)

    ctx.strokeStyle = '#facc15'
    ctx.lineWidth = 2.2
    ctx.setLineDash([7, 5])
    ctx.beginPath()
    ctx.moveTo(xL, 0)
    ctx.lineTo(xL, H)
    ctx.moveTo(xR, 0)
    ctx.lineTo(xR, H)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = 'rgba(6, 10, 22, 0.92)'
    ctx.fillRect(mid - 86, 14, 172, 28)
    ctx.strokeStyle = '#facc15'
    ctx.lineWidth = 1.6
    ctx.strokeRect(mid - 86, 14, 172, 28)

    ctx.fillStyle = '#fde047'
    ctx.font = 'bold 12px "JetBrains Mono", monospace'
    ctx.textAlign = 'center'
    ctx.fillText(lbl, mid, 32)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

/**
 * Generates an Edge-Blending diagnostic overlay showing exact 15% overlap corridors
 * and Gamma 2.2 cosine falloff curves across [0.238..0.285], [0.477..0.523], [0.715..0.762].
 */
export function createEdgeBlendOverlayTexture(): THREE.CanvasTexture {
  const W = 2048
  const H = 512
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  ctx.clearRect(0, 0, W, H)

  const overlaps: [number, number, string][] = [
    [0.238, 0.285, 'SOFT-EDGE P1 ↔ P2 (15%)'],
    [0.477, 0.523, 'SOFT-EDGE P2 ↔ P3 (15%)'],
    [0.715, 0.762, 'SOFT-EDGE P3 ↔ P4 (15%)'],
  ]

  for (const [uL, uR, lbl] of overlaps) {
    const xL = uL * W
    const xR = uR * W
    const ow = xR - xL
    const mid = (xL + xR) / 2

    const grad = ctx.createLinearGradient(xL, 0, xR, 0)
    grad.addColorStop(0.0, 'rgba(56, 189, 248, 0.0)')
    grad.addColorStop(0.32, 'rgba(56, 189, 248, 0.42)')
    grad.addColorStop(0.5, 'rgba(250, 204, 21, 0.68)')
    grad.addColorStop(0.68, 'rgba(245, 158, 11, 0.42)')
    grad.addColorStop(1.0, 'rgba(245, 158, 11, 0.0)')

    ctx.fillStyle = grad
    ctx.fillRect(xL, 0, ow, H)

    // Smooth cosine feather curves inside exact overlap width
    ctx.lineWidth = 3.5
    ctx.strokeStyle = '#38bdf8'
    ctx.beginPath()
    for (let i = 0; i <= 40; i++) {
      const t = i / 40
      const x = xL + t * ow
      const w = 0.5 + 0.5 * Math.cos(Math.PI * t)
      const y = H - 64 - w * 130
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()

    ctx.strokeStyle = '#f59e0b'
    ctx.beginPath()
    for (let i = 0; i <= 40; i++) {
      const t = i / 40
      const x = xL + t * ow
      const w = 0.5 - 0.5 * Math.cos(Math.PI * t)
      const y = H - 64 - w * 130
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()

    // Constant summed 100% brightness line
    ctx.strokeStyle = '#facc15'
    ctx.setLineDash([6, 4])
    ctx.beginPath()
    ctx.moveTo(xL, H - 194)
    ctx.lineTo(xR, H - 194)
    ctx.stroke()
    ctx.setLineDash([])

    // Badge
    ctx.fillStyle = 'rgba(6, 10, 22, 0.92)'
    ctx.fillRect(mid - 110, 20, 220, 36)
    ctx.strokeStyle = '#facc15'
    ctx.lineWidth = 2
    ctx.strokeRect(mid - 110, 20, 220, 36)
    ctx.fillStyle = '#fde047'
    ctx.font = 'bold 13.5px "JetBrains Mono", monospace'
    ctx.textAlign = 'center'
    ctx.fillText(lbl, mid, 43)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

/**
 * Generates large-format honed dark architectural basalt stone tile textures (albedo + roughness)
 * so the MeshReflectorMaterial floor displays authentic stone tile seams and micro-sheen variation.
 */
export function createBasaltTileTextures(): {
  map: THREE.CanvasTexture
  roughnessMap: THREE.CanvasTexture
} {
  const S = 1024
  const cMap = document.createElement('canvas')
  cMap.width = S
  cMap.height = S
  const ctx = cMap.getContext('2d')!

  const cRough = document.createElement('canvas')
  cRough.width = S
  cRough.height = S
  const rctx = cRough.getContext('2d')!

  // Base dark slate-basalt color & satin-honed roughness
  ctx.fillStyle = '#252b37'
  ctx.fillRect(0, 0, S, S)
  rctx.fillStyle = '#626262'
  rctx.fillRect(0, 0, S, S)

  // Deterministic pseudo-random helper
  let seed = 1337
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  // 2x2 large architectural stone slabs per tile repeat (subtle tone & sheen variance per slab)
  const cells = 2
  const step = S / cells
  for (let gx = 0; gx < cells; gx++) {
    for (let gy = 0; gy < cells; gy++) {
      const x0 = gx * step
      const y0 = gy * step
      const toneShift = Math.round((rand() - 0.5) * 10)
      const r = 36 + toneShift
      const g = 42 + toneShift
      const b = 54 + toneShift
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`
      ctx.fillRect(x0 + 3, y0 + 3, step - 6, step - 6)

      const roughVal = Math.round(82 + (rand() - 0.5) * 28)
      rctx.fillStyle = `rgb(${roughVal}, ${roughVal}, ${roughVal})`
      rctx.fillRect(x0 + 3, y0 + 3, step - 6, step - 6)

      // Subtle mineral stone clouds & diagonal honed veining inside each slab
      for (let k = 0; k < 24; k++) {
        const cx = x0 + rand() * step
        const cy = y0 + rand() * step
        const rad = 28 + rand() * 88
        const grd = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad)
        const lighter = rand() > 0.48
        grd.addColorStop(0, lighter ? 'rgba(92,106,132,0.065)' : 'rgba(10,14,22,0.08)')
        grd.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = grd
        ctx.fillRect(x0 + 3, y0 + 3, step - 6, step - 6)

        const rGrd = rctx.createRadialGradient(cx, cy, 4, cx, cy, rad)
        rGrd.addColorStop(0, lighter ? 'rgba(145,145,145,0.12)' : 'rgba(42,42,42,0.12)')
        rGrd.addColorStop(1, 'rgba(0,0,0,0)')
        rctx.fillStyle = rGrd
        rctx.fillRect(x0 + 3, y0 + 3, step - 6, step - 6)
      }
    }
  }

  // Fine recessed matte grout joints + crisp chamfer highlight
  ctx.strokeStyle = '#11151d'
  ctx.lineWidth = 5
  rctx.strokeStyle = '#d4d4d4'
  rctx.lineWidth = 6
  for (let i = 0; i <= cells; i++) {
    const p = i * step
    ctx.beginPath()
    ctx.moveTo(p, 0)
    ctx.lineTo(p, S)
    ctx.moveTo(0, p)
    ctx.lineTo(S, p)
    ctx.stroke()

    rctx.beginPath()
    rctx.moveTo(p, 0)
    rctx.lineTo(p, S)
    rctx.moveTo(0, p)
    rctx.lineTo(S, p)
    rctx.stroke()
  }

  // Subtle metallic micro-bevel glint along one side of grout lines
  ctx.strokeStyle = 'rgba(148, 168, 200, 0.14)'
  ctx.lineWidth = 1.2
  for (let i = 0; i < cells; i++) {
    const p = i * step + 3.5
    ctx.beginPath()
    ctx.moveTo(p, 0)
    ctx.lineTo(p, S)
    ctx.moveTo(0, p)
    ctx.lineTo(S, p)
    ctx.stroke()
  }

  const map = new THREE.CanvasTexture(cMap)
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.RepeatWrapping
  map.repeat.set(6.5, 6.0)
  map.anisotropy = 8
  map.colorSpace = THREE.SRGBColorSpace
  map.needsUpdate = true

  const roughnessMap = new THREE.CanvasTexture(cRough)
  roughnessMap.wrapS = THREE.RepeatWrapping
  roughnessMap.wrapT = THREE.RepeatWrapping
  roughnessMap.repeat.set(6.5, 6.0)
  roughnessMap.anisotropy = 8
  roughnessMap.colorSpace = THREE.NoColorSpace
  roughnessMap.needsUpdate = true

  return { map, roughnessMap }
}
