import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Html, Line, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import {
  IMMERSIVE_HOTSPOTS,
  IMMERSIVE_PANO_SCENES,
  ROOM_B_OFFSET,
  useExhibitionStore,
} from '../store/useExhibitionStore'

const IMM_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const IMM_WALL_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPower;
  uniform float uIsDoorLeaf;
  uniform int uTheme;
  uniform sampler2D uPanoPrev;
  uniform sampler2D uPanoCurr;
  uniform float uPanoReady;
  uniform float uPanoBlend;
  uniform float uYawPrev;
  uniform float uYawCurr;
  uniform vec2 uTouchUV;
  uniform float uTouchAge;
  uniform float uSensorsActive;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  vec3 sampleEquirectTex(sampler2D tex, vec3 worldPos, float yawOff) {
    vec3 dir = normalize(worldPos - cameraPosition);
    float phi = atan(dir.x, -dir.z) + yawOff;
    float u = fract(phi / 6.28318530718 + 0.5);
    float v = clamp(asin(clamp(dir.y, -1.0, 1.0)) / 3.14159265359 + 0.5, 0.002, 0.998);
    vec3 srgb = texture2D(tex, vec2(u, v)).rgb;
    return pow(clamp(srgb, 0.0, 1.0), vec3(1.08)) * 0.96;
  }

  // Dynamic Head-Tracked CAVE 360° projection with smooth GPU crossfade between PIN 1 / PIN 2 / PIN 3
  vec3 sampleEquirect360(vec3 worldPos) {
    vec3 cCurr = sampleEquirectTex(uPanoCurr, worldPos, uYawCurr);
    if (uPanoBlend >= 0.995) return cCurr;
    vec3 cPrev = sampleEquirectTex(uPanoPrev, worldPos, uYawPrev);
    return mix(cPrev, cCurr, smoothstep(0.0, 1.0, uPanoBlend));
  }

  void main() {
    // When the West flush door swings OPEN out of the projection plane, fade cleanly to dark architectural graphite!
    vec3 offWall = mix(
      vec3(0.76, 0.78, 0.81) * (0.86 + 0.14 * vUv.y),
      vec3(0.11, 0.115, 0.13) * (0.90 + 0.10 * vUv.y),
      uIsDoorLeaf
    );
    if (uPower < 0.01) {
      gl_FragColor = vec4(offWall, 1.0);
      return;
    }

    // Continuous 360° room-center azimuth so all 4 corner seams dissolve invisibly!
    vec3 rel = vWorldPos - vec3(15.40, 0.0, 5.40);
    float theta = atan(rel.x, -rel.z) + 3.14159265;
    float y = clamp(vWorldPos.y / 3.88, 0.0, 1.0);
    vec3 col = vec3(0.025, 0.045, 0.085);

    if (uTheme == 3) {
      vec3 fallback = mix(vec3(0.06, 0.09, 0.14), vec3(0.12, 0.14, 0.18), y);
      col = mix(fallback, sampleEquirect360(vWorldPos), uPanoReady);
    } else if (uTheme == 0) {
      // REAL-WORLD IMMERSIVE SHOWROOM HORIZON (Separated Wall-Horizon + Water-Floor Architecture!)
      // Lower wall (y < 0.14) smoothly becomes misty mirror water meeting the interactive water floor -> ZERO corner distortion!
      vec3 zenith = vec3(0.018, 0.036, 0.078);
      vec3 midSky = vec3(0.055, 0.105, 0.205);
      vec3 horizonCol = vec3(0.26, 0.24, 0.28);
      col = mix(midSky, zenith, smoothstep(0.28, 0.95, y));
      col = mix(col, horizonCol, exp(-pow((y - 0.20) / 0.14, 2.0)) * 0.72);

      // Soft warm champagne sunset glow band along the architectural horizon
      float horizonRibbon = exp(-pow((y - 0.18) / 0.048, 2.0));
      col += vec3(0.92, 0.72, 0.44) * horizonRibbon * 0.52;

      // Flowing architectural silk aurora ribbons sweeping seamlessly 360° across all 4 walls
      float w1 = 0.62 + 0.10 * sin(theta * 2.0 + uTime * 0.35) + 0.05 * cos(theta * 5.0 - uTime * 0.22);
      float w2 = 0.50 + 0.09 * cos(theta * 3.0 - uTime * 0.28) + 0.04 * sin(theta * 6.0 + uTime * 0.18);
      col += vec3(0.92, 0.74, 0.46) * exp(-pow((y - w1) / 0.055, 2.0)) * 0.58;
      col += vec3(0.32, 0.78, 1.00) * exp(-pow((y - w2) / 0.048, 2.0)) * 0.62;

      // Seamless 360° Architectural Skyline rising cleanly above the calm water horizon (y = 0.18..0.54)
      float bCoord = theta * 14.0;
      float bIdx = floor(bCoord);
      float bF = fract(bCoord);
      float bHeight = 0.22 + 0.26 * pow(hash11(bIdx * 1.37), 1.45);
      float bWidth = step(0.08, bF) * step(bF, 0.92);
      float inBuilding = step(0.16, y) * step(y, bHeight) * bWidth;
      if (inBuilding > 0.5) {
        vec3 bSilhouette = mix(vec3(0.025, 0.042, 0.082), vec3(0.06, 0.10, 0.18), (y - 0.16) / 0.35);
        vec2 winUv = vec2(bF * 6.0, (y - 0.16) * 65.0);
        vec2 wCell = floor(winUv);
        vec2 wF = fract(winUv);
        float wPane = step(0.22, wF.x) * step(wF.x, 0.78) * step(0.25, wF.y) * step(wF.y, 0.75);
        float wLit = step(0.52, hash21(wCell + vec2(bIdx * 3.1, 1.7)));
        float wTwinkle = 0.75 + 0.25 * sin(uTime * 1.5 + bIdx + wCell.y * 2.3);
        vec3 wCol = mix(vec3(0.98, 0.82, 0.52), vec3(0.62, 0.88, 1.0), hash21(wCell * 2.1));
        col = bSilhouette + wCol * wPane * wLit * wTwinkle * 0.78;
      }

      // Soft misty water reflection below y = 0.18 seamlessly merging into the 8×8m interactive water floor!
      if (y < 0.18) {
        float refl = smoothstep(0.0, 0.18, y);
        float shimmer = 0.5 + 0.5 * sin(theta * 36.0 + uTime * 1.4 + y * 40.0);
        vec3 waterEdge = mix(vec3(0.028, 0.056, 0.105), vec3(0.09, 0.15, 0.24), refl);
        waterEdge += vec3(0.88, 0.72, 0.46) * pow(shimmer, 4.0) * refl * 0.24;
        waterEdge += vec3(0.28, 0.76, 0.96) * (1.0 - refl) * 0.16;
        col = waterEdge;
      }

      // Gently rising golden light fireflies / atmospheric embers across all 4 walls
      vec2 pGrid = vec2(theta * 7.5, y * 5.0 - uTime * 0.16);
      vec2 pCell = floor(pGrid);
      vec2 pF = fract(pGrid) - 0.5;
      float pRnd = hash21(pCell);
      vec2 pOff = vec2(hash21(pCell + 7.1) - 0.5, hash21(pCell + 13.7) - 0.5) * 0.55;
      float pGlow = exp(-length(pF - pOff) * 14.0) * step(0.68, pRnd);
      col += vec3(1.0, 0.86, 0.58) * pGlow * (0.55 + 0.45 * sin(uTime * 2.4 + pRnd * 18.0));
    } else if (uTheme == 1) {
      col = vec3(0.04, 0.06, 0.10);
      float localU = fract(vUv.x * 4.0);
      float gx = smoothstep(0.95, 1.0, abs(cos(localU * 3.14159 * 10.0)));
      float gy = smoothstep(0.95, 1.0, abs(cos(y * 3.14159 * 6.0)));
      col += vec3(0.38, 0.78, 1.0) * max(gx, gy) * 0.48;
      float diag1 = smoothstep(0.012, 0.0, abs(localU - y));
      float diag2 = smoothstep(0.012, 0.0, abs((1.0 - localU) - y));
      col += vec3(0.90, 0.74, 0.45) * max(diag1, diag2) * 0.75;
      float edge = smoothstep(0.025, 0.0, min(min(localU, 1.0 - localU), min(y, 1.0 - y)));
      col += vec3(0.22, 0.88, 0.64) * edge * 0.9;
      float cd = length((vec2(localU, y) - 0.5) * vec2(2.0, 1.0));
      float ring = smoothstep(0.014, 0.0, abs(cd - 0.28)) + smoothstep(0.014, 0.0, abs(cd - 0.14));
      col += vec3(0.95, 0.84, 0.60) * ring * 0.85;
    } else {
      col = mix(vec3(0.02, 0.09, 0.08), vec3(0.02, 0.04, 0.07), y);
      float vine1 = sin(theta * 5.0 + y * 5.0 - uTime * 0.8) * 0.5 + 0.5;
      float vine2 = cos(theta * 9.0 - y * 6.0 + uTime * 0.6) * 0.5 + 0.5;
      float bloom = pow(vine1 * vine2, 3.0);
      col += vec3(0.18, 0.86, 0.66) * bloom * 1.15;
      col += vec3(0.92, 0.74, 0.42) * pow(vine1, 8.0) * smoothstep(0.0, 0.85, 1.0 - y) * 0.55;
      float floorRise = exp(-pow(y / 0.12, 2.0));
      col += vec3(0.22, 0.88, 0.66) * floorRise * 0.45;
    }

    float du = abs(vUv.x - uTouchUV.x);
    du = min(du, 1.0 - du) * 4.0;
    float dv = vUv.y - uTouchUV.y;
    float td = length(vec2(du, dv));
    float waveRad = uTouchAge * 0.65;
    float touchRing = exp(-pow((td - waveRad) / 0.045, 2.0)) * exp(-uTouchAge * 1.25);
    col += vec3(0.25, 0.96, 0.74) * touchRing * 1.35;

    if (uSensorsActive > 0.5) {
      float scanLine = exp(-pow((y - (1.0 - fract(uTime * 0.45))) / 0.025, 2.0));
      col += vec3(0.20, 0.92, 0.68) * (0.09 + scanLine * 0.45);
    }

    gl_FragColor = vec4(mix(offWall, col, clamp(uPower, 0.0, 1.0)), 1.0);
  }
`

const IMM_FLOOR_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPower;
  uniform int uTheme;
  uniform sampler2D uPanoPrev;
  uniform sampler2D uPanoCurr;
  uniform float uPanoReady;
  uniform float uPanoBlend;
  uniform float uYawPrev;
  uniform float uYawCurr;
  uniform vec2 uRipplePos;
  uniform float uRippleAge;
  uniform vec2 uWalkerPos;
  uniform float uWalkerActive;
  uniform float uSensorsActive;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  vec3 sampleEquirectTexFloor(sampler2D tex, vec3 worldPos, float yawOff) {
    vec3 dir = normalize(worldPos - cameraPosition);
    float phi = atan(dir.x, -dir.z) + yawOff;
    float u = fract(phi / 6.28318530718 + 0.5);
    float v = clamp(asin(clamp(dir.y, -1.0, 1.0)) / 3.14159265359 + 0.5, 0.002, 0.998);
    vec3 srgb = texture2D(tex, vec2(u, v)).rgb;
    return pow(clamp(srgb, 0.0, 1.0), vec3(1.08)) * 0.96;
  }

  vec3 sampleEquirect360Floor(vec3 worldPos) {
    vec3 cCurr = sampleEquirectTexFloor(uPanoCurr, worldPos, uYawCurr);
    if (uPanoBlend >= 0.995) return cCurr;
    vec3 cPrev = sampleEquirectTexFloor(uPanoPrev, worldPos, uYawPrev);
    return mix(cPrev, cCurr, smoothstep(0.0, 1.0, uPanoBlend));
  }

  void main() {
    vec3 offFloor = vec3(0.68, 0.70, 0.74);
    if (uPower < 0.01) {
      gl_FragColor = vec4(offFloor, 1.0);
      return;
    }

    vec2 p = vUv * 2.0 - 1.0;
    float edgeDist = 1.0 - max(abs(p.x), abs(p.y));
    float radC = length(p);
    vec3 col = vec3(0.025, 0.052, 0.102);

    if (uTheme == 3) {
      vec3 fallback = vec3(0.09, 0.11, 0.15);
      col = mix(fallback, sampleEquirect360Floor(vWorldPos), uPanoReady);
    } else if (uTheme == 0) {
      // Interactive Mirror Water & Bioluminescent Caustics Floor matching the 4 walls' misty water edge seamlessly!
      float caustic1 = sin(p.x * 9.0 + uTime * 0.75 + sin(p.y * 7.0 - uTime * 0.55));
      float caustic2 = cos(p.y * 10.0 - uTime * 0.65 + cos(p.x * 8.0 + uTime * 0.48));
      float caustics = pow(0.5 + 0.5 * caustic1 * caustic2, 3.0);
      col += vec3(0.18, 0.52, 0.76) * caustics * 0.34;

      // Soft misty water-edge glow blending seamlessly into the 4 wall bases
      float borderGlow = exp(-pow(edgeDist / 0.18, 2.0));
      col += vec3(0.26, 0.68, 0.92) * borderGlow * 0.34;

      // Subtle golden architectural compass rings + drifting luminous water particles (like Koi/lantern trails!)
      float comp1 = smoothstep(0.012, 0.0, abs(radC - 0.58));
      float comp2 = smoothstep(0.010, 0.0, abs(radC - 0.28));
      col += vec3(0.88, 0.74, 0.48) * (comp1 * 0.24 + comp2 * 0.16);

      // Two graceful orbiting golden light-koi trails gliding across the water floor
      vec2 koi1 = vec2(cos(uTime * 0.42) * 0.48, sin(uTime * 0.68) * 0.38);
      vec2 koi2 = vec2(sin(uTime * 0.36 + 2.1) * 0.44, cos(uTime * 0.54 + 1.2) * 0.46);
      float dK1 = length(p - koi1);
      float dK2 = length(p - koi2);
      col += vec3(1.0, 0.82, 0.48) * exp(-dK1 * 9.5) * 0.85;
      col += vec3(0.26, 0.92, 0.76) * exp(-dK2 * 9.5) * 0.75;
      col += vec3(0.95, 0.78, 0.46) * pow(0.5 + 0.5 * cos(dK1 * 28.0 - uTime * 3.2), 5.0) * exp(-dK1 * 3.5) * 0.42;
      col += vec3(0.24, 0.88, 0.74) * pow(0.5 + 0.5 * cos(dK2 * 26.0 - uTime * 2.9), 5.0) * exp(-dK2 * 3.5) * 0.38;
    } else if (uTheme == 1) {
      col = vec3(0.04, 0.06, 0.10);
      float gx = smoothstep(0.95, 1.0, abs(cos(p.x * 3.14159 * 8.0)));
      float gy = smoothstep(0.95, 1.0, abs(cos(p.y * 3.14159 * 8.0)));
      col += vec3(0.90, 0.74, 0.46) * max(gx, gy) * 0.52;
      float ring = smoothstep(0.014, 0.0, abs(radC - 0.65)) + smoothstep(0.014, 0.0, abs(radC - 0.32));
      col += vec3(0.38, 0.82, 1.0) * ring * 0.82;
      float edge = smoothstep(0.03, 0.0, edgeDist);
      col += vec3(0.22, 0.90, 0.65) * edge * 0.92;
    } else {
      col = vec3(0.02, 0.075, 0.07);
      float pond = sin(p.x * 7.0 + uTime * 0.7) * cos(p.y * 7.0 - uTime * 0.5) * 0.5 + 0.5;
      col += vec3(0.16, 0.78, 0.62) * pow(pond, 2.5) * 0.48;
      float borderGlow = exp(-pow(edgeDist / 0.15, 2.0));
      col += vec3(0.22, 0.88, 0.66) * borderGlow * 0.45;
    }

    float rd = length(p - uRipplePos);
    float rRad = uRippleAge * 0.55;
    float clickWave = exp(-pow((rd - rRad) / 0.055, 2.0)) * exp(-uRippleAge * 1.15);
    float clickWave2 = exp(-pow((rd - max(0.0, rRad - 0.14)) / 0.04, 2.0)) * exp(-uRippleAge * 1.3);
    col += vec3(0.26, 0.96, 0.76) * (clickWave * 1.35 + clickWave2 * 0.8);

    if (uWalkerActive > 0.5) {
      float wd = length(p - uWalkerPos);
      float footRing = pow(0.5 + 0.5 * cos(wd * 34.0 - uTime * 5.2), 4.0) * exp(-wd * 3.8);
      float footCore = exp(-pow(wd / 0.14, 2.0));
      col += vec3(0.95, 0.80, 0.50) * footCore * 0.65;
      col += vec3(0.24, 0.95, 0.74) * footRing * 0.95;
    }

    if (uSensorsActive > 0.5) {
      float sweep = exp(-pow((radC - fract(uTime * 0.35) * 1.25) / 0.035, 2.0));
      col += vec3(0.22, 0.94, 0.70) * (0.12 + sweep * 0.55);
    }

    gl_FragColor = vec4(mix(offFloor, col, clamp(uPower, 0.0, 1.0)), 1.0);
  }
`

const IMM_BEAM_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const IMM_BEAM_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float falloff = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 1.9);
    float edgeHighlight = pow(abs(vUv.x - 0.5) * 2.0, 3.0) * 0.55 + 0.45;
    float shimmer = 0.92 + 0.08 * sin(uTime * 2.2 - vUv.y * 8.0);
    gl_FragColor = vec4(uColor * (1.1 + falloff * 0.4), falloff * edgeHighlight * shimmer * uOpacity);
  }
`

const IMM_LED_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPulseAge;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    float lx = vWorldPos.x - 15.40;
    float lz = vWorldPos.z - 5.40;
    float angle = atan(lz, lx) / 6.2831853 + 0.5;
    float wave1 = pow(0.5 + 0.5 * sin((angle * 2.0 - uTime * 0.24) * 6.2831853), 4.0);
    float wave2 = pow(0.5 + 0.5 * sin((angle * 3.0 + uTime * 0.18) * 6.2831853), 5.0);
    vec3 col = vec3(0.88, 0.74, 0.50) * (0.65 + 0.65 * wave1) + vec3(0.45, 0.85, 1.0) * (wave2 * 0.55);
    col = mix(col, vec3(0.24, 0.95, 0.70) * 1.4, exp(-uPulseAge * 2.0) * 0.6);
    gl_FragColor = vec4(col, 1.0);
  }
`

function ImmersiveSignalLines() {
  const selectedId = useExhibitionStore((s) => s.selectedHotspotId)
  const hoveredId = useExhibitionStore((s) => s.hoveredHotspotId)
  const activeId = selectedId ?? hoveredId
  const hotspot = useMemo(
    () => IMMERSIVE_HOTSPOTS.find((h) => h.id === activeId) ?? null,
    [activeId],
  )
  const curves = useMemo(() => {
    if (!hotspot) return []
    const start = new THREE.Vector3(...hotspot.pos3D)
    return hotspot.connectTo.map((endArr) => {
      const end = new THREE.Vector3(...endArr)
      const mid = start.clone().lerp(end, 0.5)
      mid.y += 0.35
      return new THREE.QuadraticBezierCurve3(start, mid, end).getPoints(24)
    })
  }, [hotspot])

  if (!hotspot || curves.length === 0) return null
  return (
    <group>
      {curves.map((pts, i) => (
        <Line
          key={`${hotspot.id}-${i}`}
          points={pts}
          color={hotspot.accent}
          lineWidth={2}
          dashed
          dashSize={0.12}
          gapSize={0.08}
          transparent
          opacity={0.95}
        />
      ))}
    </group>
  )
}

export function ImmersiveRoomScene({
  walkerFloorRef,
}: {
  walkerFloorRef: MutableRefObject<{ x: number; z: number; active: boolean }>
}) {
  // v=5 removes the redundant Control Booth B so BOTH Room A & Room B run from the single Central Tech Room (05 Kỹ thuật)!
  const { scene } = useGLTF(`${import.meta.env.BASE_URL}models/immersive_room_5proj.glb?v=5`)

  const activeScene = useExhibitionStore((s) => s.activeScene)
  const currentWalkZone = useExhibitionStore((s) => s.currentWalkZone)
  const immersiveSubView = useExhibitionStore((s) => s.immersiveSubView)
  const scrollProgress = useExhibitionStore((s) => s.scrollProgress)
  const freeOrbit = useExhibitionStore((s) => s.freeOrbit)
  const studioLight = useExhibitionStore((s) => s.studioLight)
  const showHotspots = useExhibitionStore((s) => s.showHotspots)
  const selectedHotspotId = useExhibitionStore((s) => s.selectedHotspotId)
  const hoveredHotspotId = useExhibitionStore((s) => s.hoveredHotspotId)

  const selectHotspot = useExhibitionStore((s) => s.selectHotspot)
  const hoverHotspot = useExhibitionStore((s) => s.hoverHotspot)
  const triggerImmersiveFloorRipple = useExhibitionStore((s) => s.triggerImmersiveFloorRipple)
  const triggerImmersiveWallTouch = useExhibitionStore((s) => s.triggerImmersiveWallTouch)
  const cycleImmersivePano = useExhibitionStore((s) => s.cycleImmersivePano)
  const markBootCheckpoint = useExhibitionStore((s) => s.markBootCheckpoint)

  useEffect(() => {
    markBootCheckpoint('roomBModel')
  }, [markBootCheckpoint])

  const westDoorPivotRef = useRef<THREE.Object3D | null>(null)
  const beamMeshesRef = useRef<(THREE.Mesh | null)[]>([null, null, null, null, null])
  const panoTexturesRef = useRef<(THREE.Texture | null)[]>([null, null, null])
  const activePanoIdxRef = useRef<number>(0)
  const panoBlendRef = useRef<number>(1.0)
  const lastRippleIdRef = useRef(0)
  const rippleStartRef = useRef(-10)
  const lastWallTouchIdRef = useRef(0)
  const wallTouchStartRef = useRef(-10)

  const fallbackPanoTex = useMemo(() => {
    const data = new Uint8Array([18, 22, 32, 255])
    const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat)
    tex.needsUpdate = true
    return tex
  }, [])

  const createWallMat = (isDoorLeaf: boolean) =>
    new THREE.ShaderMaterial({
      vertexShader: IMM_VERT,
      fragmentShader: IMM_WALL_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uPower: { value: 1.0 },
        uIsDoorLeaf: { value: isDoorLeaf ? 1.0 : 0.0 },
        uTheme: { value: 3 },
        uPanoPrev: { value: fallbackPanoTex },
        uPanoCurr: { value: fallbackPanoTex },
        uPanoReady: { value: 0.0 },
        uPanoBlend: { value: 1.0 },
        uYawPrev: { value: IMMERSIVE_PANO_SCENES[0].yawOffset },
        uYawCurr: { value: IMMERSIVE_PANO_SCENES[0].yawOffset },
        uTouchUV: { value: new THREE.Vector2(0.5, 0.5) },
        uTouchAge: { value: 10.0 },
        uSensorsActive: { value: 0.0 },
      },
    })

  const wallMaterials = useMemo(() => [0, 1, 2, 3].map(() => createWallMat(false)), [fallbackPanoTex])
  // Dedicated material for Wall_4_West_DoorPanel so when the door swings open it blanks cleanly instead of dragging 360° image with it!
  const doorWallMat = useMemo(() => createWallMat(true), [fallbackPanoTex])

  const floorMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: IMM_VERT,
        fragmentShader: IMM_FLOOR_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uPower: { value: 1.0 },
          uTheme: { value: 3 },
          uPanoPrev: { value: fallbackPanoTex },
          uPanoCurr: { value: fallbackPanoTex },
          uPanoReady: { value: 0.0 },
          uPanoBlend: { value: 1.0 },
          uYawPrev: { value: IMMERSIVE_PANO_SCENES[0].yawOffset },
          uYawCurr: { value: IMMERSIVE_PANO_SCENES[0].yawOffset },
          uRipplePos: { value: new THREE.Vector2(0, 0) },
          uRippleAge: { value: 10.0 },
          uWalkerPos: { value: new THREE.Vector2(0, 0) },
          uWalkerActive: { value: 0.0 },
          uSensorsActive: { value: 0.0 },
        },
      }),
    [fallbackPanoTex],
  )

  const allPanoMats = useMemo(
    () => [...wallMaterials, doorWallMat, floorMat],
    [wallMaterials, doorWallMat, floorMat],
  )

  // StrictMode-safe loader for all 3 PIN 1..3 Equirectangular 360° panoramas (no mipmap seam at atan wrap!)
  useEffect(() => {
    let cancelled = false
    const loaded: (THREE.Texture | null)[] = [null, null, null]
    const loader = new THREE.TextureLoader()

    IMMERSIVE_PANO_SCENES.forEach((sc, idx) => {
      loader.load(
        sc.url,
        (tex) => {
          if (cancelled) {
            tex.dispose()
            return
          }
          tex.wrapS = THREE.RepeatWrapping
          tex.wrapT = THREE.ClampToEdgeWrapping
          tex.generateMipmaps = false
          tex.minFilter = THREE.LinearFilter
          tex.magFilter = THREE.LinearFilter
          tex.colorSpace = THREE.NoColorSpace
          tex.needsUpdate = true
          loaded[idx] = tex
          panoTexturesRef.current[idx] = tex

          const curIdx = useExhibitionStore.getState().immersivePanoIndex
          if (idx === curIdx) {
            allPanoMats.forEach((m) => {
              m.uniforms.uPanoPrev.value = tex
              m.uniforms.uPanoCurr.value = tex
              m.uniforms.uYawPrev.value = sc.yawOffset
              m.uniforms.uYawCurr.value = sc.yawOffset
              m.uniforms.uPanoBlend.value = 1.0
              m.uniforms.uPanoReady.value = 1.0
            })
            activePanoIdxRef.current = idx
            panoBlendRef.current = 1.0
          }
          if (idx === 0) markBootCheckpoint('pano360Ready')
        },
        undefined,
        () => {
          if (idx === 0) markBootCheckpoint('pano360Ready')
        },
      )
    })

    return () => {
      cancelled = true
      panoTexturesRef.current = [null, null, null]
      allPanoMats.forEach((m) => {
        m.uniforms.uPanoPrev.value = fallbackPanoTex
        m.uniforms.uPanoCurr.value = fallbackPanoTex
        m.uniforms.uPanoReady.value = 0.0
      })
      loaded.forEach((t) => t?.dispose())
    }
  }, [allPanoMats, fallbackPanoTex, markBootCheckpoint])

  useEffect(() => {
    return () => {
      fallbackPanoTex.dispose()
    }
  }, [fallbackPanoTex])

  const beamMats = useMemo(
    () =>
      [0, 1, 2, 3, 4].map(
        (idx) =>
          new THREE.ShaderMaterial({
            vertexShader: IMM_BEAM_VERT,
            fragmentShader: IMM_BEAM_FRAG,
            uniforms: {
              uTime: { value: 0 },
              uOpacity: { value: 0.0 },
              uColor: { value: new THREE.Color(idx === 4 ? '#d4b07a' : '#7dd3fc') },
            },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
          }),
      ),
    [],
  )

  const ledMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: IMM_VERT,
        fragmentShader: IMM_LED_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uPulseAge: { value: 10.0 },
        },
      }),
    [],
  )

  useEffect(() => {
    const wallNames = ['Wall_1_North', 'Wall_2_East', 'Wall_3_South', 'Wall_4_West']
    const beamNames = ['Beam_1_North', 'Beam_2_East', 'Beam_3_South', 'Beam_4_West', 'Beam_5_Floor']

    const bMeshes: (THREE.Mesh | null)[] = [null, null, null, null, null]
    scene.traverse((obj) => {
      if (obj.name === 'Immersive_West_Door_Pivot') westDoorPivotRef.current = obj
      if (!(obj instanceof THREE.Mesh)) return

      const wIdx = wallNames.indexOf(obj.name)
      if (wIdx >= 0) {
        obj.material = wallMaterials[wIdx]
        return
      }
      if (obj.name === 'Wall_4_West_DoorPanel') {
        obj.material = doorWallMat
        return
      }
      // Seamlessly project wall shaders across the 6cm wall-floor molding so walls merge invisibly into the floor (zero dark seam!)
      if (obj.name === 'Baseboard_North') {
        obj.material = wallMaterials[0]
        return
      }
      if (obj.name === 'Baseboard_East') {
        obj.material = wallMaterials[1]
        return
      }
      if (obj.name.startsWith('Baseboard_South')) {
        obj.material = wallMaterials[2]
        return
      }
      if (obj.name.startsWith('Baseboard_West')) {
        obj.material = wallMaterials[3]
        return
      }
      if (obj.name === 'Floor_Interactive_5') {
        obj.material = floorMat
        return
      }
      const bIdx = beamNames.indexOf(obj.name)
      if (bIdx >= 0) {
        obj.material = beamMats[bIdx]
        obj.renderOrder = 10
        // CRITICAL: Volumetric beams must NEVER steal pointer clicks from Room B's interactive walls & floor!
        obj.raycast = () => {}
        bMeshes[bIdx] = obj
        return
      }
      if (obj.name.startsWith('Ceiling_LED_')) {
        obj.material = ledMat
      }
    })
    beamMeshesRef.current = bMeshes

    return () => {
      wallMaterials.forEach((m) => m.dispose())
      doorWallMat.dispose()
      floorMat.dispose()
      beamMats.forEach((m) => m.dispose())
      ledMat.dispose()
    }
  }, [scene, wallMaterials, doorWallMat, floorMat, beamMats, ledMat])

  useFrame((state, delta) => {
    const st = useExhibitionStore.getState()
    // Performance guard: skip Room B shader/canvas work when visitor is clearly inside Room A!
    const roomBActive =
      st.freeOrbit || st.activeScene === 5 || st.scrollProgress >= 0.68
    if (!roomBActive) return

    const t = state.clock.getElapsedTime()
    const themeInt =
      st.immersiveTheme === 'panorama360'
        ? 3
        : st.immersiveTheme === 'horizon360'
          ? 0
          : st.immersiveTheme === 'calibration'
            ? 1
            : 2

    if (st.immersiveRippleId !== lastRippleIdRef.current) {
      lastRippleIdRef.current = st.immersiveRippleId
      rippleStartRef.current = t
    }
    if (st.immersiveWallTouchId !== lastWallTouchIdRef.current) {
      lastWallTouchIdRef.current = st.immersiveWallTouchId
      wallTouchStartRef.current = t
    }

    // Smooth 0.5s crossfade whenever visitor cycles PIN 1 -> PIN 2 -> PIN 3
    if (st.immersivePanoIndex !== activePanoIdxRef.current) {
      const prevIdx = activePanoIdxRef.current
      const nextIdx = st.immersivePanoIndex
      const prevTex = panoTexturesRef.current[prevIdx] ?? fallbackPanoTex
      const nextTex = panoTexturesRef.current[nextIdx] ?? prevTex
      const prevYaw = IMMERSIVE_PANO_SCENES[prevIdx]?.yawOffset ?? -0.82
      const nextYaw = IMMERSIVE_PANO_SCENES[nextIdx]?.yawOffset ?? -0.82
      allPanoMats.forEach((m) => {
        m.uniforms.uPanoPrev.value = prevTex
        m.uniforms.uPanoCurr.value = nextTex
        m.uniforms.uYawPrev.value = prevYaw
        m.uniforms.uYawCurr.value = nextYaw
        m.uniforms.uPanoReady.value = nextTex !== fallbackPanoTex ? 1.0 : 0.0
      })
      activePanoIdxRef.current = nextIdx
      panoBlendRef.current = 0.0
    }
    if (panoBlendRef.current < 1.0) {
      panoBlendRef.current = Math.min(1.0, panoBlendRef.current + Math.min(delta, 0.05) * 2.1)
      allPanoMats.forEach((m) => {
        m.uniforms.uPanoBlend.value = panoBlendRef.current
      })
    }

    const touchAge = t - wallTouchStartRef.current
    const rippleAge = t - rippleStartRef.current

    wallMaterials.forEach((m, idx) => {
      m.uniforms.uTime.value = t
      m.uniforms.uPower.value = THREE.MathUtils.lerp(
        m.uniforms.uPower.value,
        st.immersiveProjectors[idx] ? 1.0 : 0.0,
        Math.min(1, delta * 9),
      )
      m.uniforms.uTheme.value = themeInt
      m.uniforms.uTouchUV.value.set(st.immersiveWallTouchUV[0], st.immersiveWallTouchUV[1])
      m.uniforms.uTouchAge.value = touchAge
      m.uniforms.uSensorsActive.value = st.immersiveSensors ? 1.0 : 0.0
    })

    // Flush West door leaf: blanks out cleanly to matte dark graphite whenever the door swings open!
    const doorRotAbs = westDoorPivotRef.current ? Math.abs(westDoorPivotRef.current.rotation.y) : 0
    const doorClosedWeight = THREE.MathUtils.clamp(1.0 - doorRotAbs / 0.06, 0.0, 1.0)
    const doorTargetPower = (st.immersiveProjectors[3] ? 1.0 : 0.0) * doorClosedWeight
    doorWallMat.uniforms.uTime.value = t
    doorWallMat.uniforms.uPower.value = THREE.MathUtils.lerp(
      doorWallMat.uniforms.uPower.value,
      doorTargetPower,
      Math.min(1, delta * 18),
    )
    doorWallMat.uniforms.uTheme.value = themeInt
    doorWallMat.uniforms.uTouchUV.value.set(st.immersiveWallTouchUV[0], st.immersiveWallTouchUV[1])
    doorWallMat.uniforms.uTouchAge.value = touchAge
    doorWallMat.uniforms.uSensorsActive.value = st.immersiveSensors ? 1.0 : 0.0

    floorMat.uniforms.uTime.value = t
    floorMat.uniforms.uPower.value = THREE.MathUtils.lerp(
      floorMat.uniforms.uPower.value,
      st.immersiveProjectors[4] ? 1.0 : 0.0,
      Math.min(1, delta * 9),
    )
    floorMat.uniforms.uTheme.value = themeInt
    floorMat.uniforms.uRipplePos.value.set(st.immersiveRipplePos[0], st.immersiveRipplePos[1])
    floorMat.uniforms.uRippleAge.value = rippleAge
    floorMat.uniforms.uWalkerPos.value.set(walkerFloorRef.current.x, walkerFloorRef.current.z)
    floorMat.uniforms.uWalkerActive.value = walkerFloorRef.current.active ? 1.0 : 0.0
    floorMat.uniforms.uSensorsActive.value = st.immersiveSensors ? 1.0 : 0.0

    beamMats.forEach((bm, idx) => {
      bm.uniforms.uTime.value = t
      const wantOn = st.immersiveBeams && st.immersiveProjectors[idx]
      const isPano = st.immersiveTheme === 'panorama360'
      const targetOp = wantOn ? (isPano ? (idx === 4 ? 0.065 : 0.048) : idx === 4 ? 0.14 : 0.11) : 0.0
      bm.uniforms.uOpacity.value = THREE.MathUtils.lerp(bm.uniforms.uOpacity.value, targetOp, Math.min(1, delta * 7))
      const mesh = beamMeshesRef.current[idx]
      if (mesh) mesh.visible = bm.uniforms.uOpacity.value > 0.004
    })

    ledMat.uniforms.uTime.value = t
    ledMat.uniforms.uPulseAge.value = Math.min(touchAge, rippleAge)

    const doorDamp = 1 - Math.exp(-Math.min(delta, 0.05) * 6.0)

    // Flush West Door connecting Corridor -> Room B (opens seamlessly whenever camera approaches corridor, entering OR returning!)
    if (westDoorPivotRef.current) {
      let targetWest = 0.0
      const dWest = Math.hypot(state.camera.position.x - 11.36, state.camera.position.z - 5.40)
      if (st.freeOrbit) {
        if (dWest < 3.1) targetWest = -1.48
      } else if (st.immersiveSubView === 'scroll' && dWest < 3.6) {
        targetWest = -1.48
      }
      westDoorPivotRef.current.rotation.y = THREE.MathUtils.lerp(
        westDoorPivotRef.current.rotation.y,
        targetWest,
        doorDamp,
      )
    }
  })

  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null)

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY }
  }

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    // Allow slight hand jitter (< 14px) so clicking any wall/floor cycles 360° rooms reliably without firing during drags!
    if (pointerDownPosRef.current) {
      const moved = Math.hypot(
        e.clientX - pointerDownPosRef.current.x,
        e.clientY - pointerDownPosRef.current.y,
      )
      if (moved >= 14) return
    }
    const name = e.object.name
    const isPanoMode = useExhibitionStore.getState().immersiveTheme === 'panorama360'
    if (name === 'Floor_Interactive_5') {
      e.stopPropagation()
      const nx = e.uv ? e.uv.x * 2.0 - 1.0 : 0.0
      const ny = e.uv ? e.uv.y * 2.0 - 1.0 : 0.0
      if (isPanoMode) {
        triggerImmersiveFloorRipple(nx, ny)
        cycleImmersivePano()
      } else {
        triggerImmersiveFloorRipple(
          nx,
          ny,
          `ToF Sàn Immersive 360° → Tạo sóng tương tác tại (${(nx * 4).toFixed(1)}m, ${(ny * 4).toFixed(1)}m)`,
        )
      }
    } else if (name.startsWith('Wall_') || name.startsWith('Baseboard_')) {
      e.stopPropagation()
      const labels: Record<string, string> = {
        Wall_1_North: 'Tường Bắc B-P1',
        Wall_2_East: 'Tường Đông B-P2',
        Wall_3_South: 'Tường Nam B-P3',
        Wall_4_West: 'Tường Tây B-P4',
        Wall_4_West_DoorPanel: 'Cửa Âm Tường Tây B-P4',
      }
      if (isPanoMode) {
        triggerImmersiveWallTouch(e.uv?.x ?? 0.5, e.uv?.y ?? 0.5, labels[name] ?? 'Tường Immersive 360°')
        cycleImmersivePano()
      } else {
        triggerImmersiveWallTouch(e.uv?.x ?? 0.5, e.uv?.y ?? 0.5, labels[name] ?? 'Tường Immersive 360°')
      }
    }
  }

  return (
    <group>
      {/* Room B physically attached right beyond the Light-Trap Corridor at [15.40, 0, 5.40] */}
      <group position={ROOM_B_OFFSET}>
        <pointLight position={[0, 3.25, 0]} intensity={studioLight ? 18 : 9} distance={11} color="#e2e8f0" />
        {/* Soft uplight illuminating the 3D box-truss, 5 UST projectors & 4 corner surround speakers cleanly! */}
        <pointLight position={[0, 2.35, 0]} intensity={studioLight ? 14 : 8} distance={9} color="#fff1d6" />
        <primitive object={scene} onPointerDown={handlePointerDown} onClick={handleClick} />
      </group>

      {/* Warm guide lighting inside the 3m Smoked-Oak Corridor (X = 8.45..11.45, Z = 5.40) */}
      <pointLight position={[9.95, 2.55, 5.40]} intensity={9} distance={6} color="#ffe4bd" />

      <ImmersiveSignalLines />

      {/* Permanently mounted <Html> hotspots for Corridor Portal & Room B (progressive per sub-view!) */}
      {IMMERSIVE_HOTSPOTS.map((hs) => {
        const sub = immersiveSubView
        let inScene = false
        if (hs.id === 'imm-portal') {
          inScene = activeScene === 5 && sub === 'scroll' && scrollProgress >= 0.72 && scrollProgress <= 0.80
        } else if (activeScene === 5) {
          if (hs.id === 'imm-tof1') inScene = sub === 'floor'
          else if (hs.id === 'imm-p5') inScene = sub === 'rig' || sub === 'floor' || (sub === 'scroll' && scrollProgress >= 0.87 && scrollProgress <= 0.92)
          else inScene = sub === 'rig' || (sub === 'scroll' && scrollProgress >= 0.87 && scrollProgress <= 0.92)
        }
        const isVisible = showHotspots && ((freeOrbit && currentWalkZone === 'B') || (!freeOrbit && inScene))
        const isSelected = selectedHotspotId === hs.id
        const isHovered = hoveredHotspotId === hs.id
        const active = isSelected || isHovered
        const showRoleLabel = active || hs.id === 'imm-portal' || hs.id === 'imm-tof1'
        return (
          <Html key={hs.id} position={hs.pos3D} center zIndexRange={[20, 0]}>
            <button
              type="button"
              tabIndex={isVisible ? 0 : -1}
              aria-hidden={!isVisible}
              onClick={(e) => {
                if (!isVisible) return
                e.stopPropagation()
                selectHotspot(hs.id)
              }}
              onMouseEnter={() => isVisible && hoverHotspot(hs.id)}
              onMouseLeave={() => isVisible && hoverHotspot(null)}
              aria-label={`Xem chi tiết thiết bị: ${hs.name}`}
              aria-pressed={isSelected}
              className={`group relative flex min-h-8 min-w-8 items-center gap-2 rounded-full p-0.5 select-none transition-all duration-300 ease-out ${
                isVisible
                  ? 'opacity-100 pointer-events-auto cursor-pointer'
                  : 'opacity-0 pointer-events-none scale-75 translate-y-1.5'
              }`}
            >
              <span
                aria-hidden="true"
                className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 ${
                  active
                    ? 'scale-110 border-white/90 bg-canvas/90'
                    : 'border-white/50 bg-canvas/75 group-hover:border-white/85'
                }`}
              >
                {active && isVisible && (
                  <span
                    className="hotspot-pulse-ring absolute inset-0 rounded-full border"
                    style={{ borderColor: hs.accent }}
                  />
                )}
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: hs.accent }} />
              </span>
              <span
                className={`inline-flex items-center gap-2 rounded-lg px-2.5 py-1 backdrop-blur-md transition-colors duration-200 whitespace-nowrap ${
                  active
                    ? 'bg-surface-elevated text-ink-primary ring-1 ring-inset ring-border-strong'
                    : 'bg-surface text-ink-secondary ring-1 ring-inset ring-border-subtle group-hover:ring-border-strong group-hover:text-ink-primary'
                }`}
              >
                <span
                  className="font-mono-tech text-xs font-semibold tracking-tight tabular-nums"
                  style={{ color: active ? hs.accent : undefined }}
                >
                  {hs.code}
                </span>
                {showRoleLabel && (
                  <>
                    <span className="h-3 w-px bg-border-strong" aria-hidden="true" />
                    <span className="text-xs font-medium text-ink-primary">{hs.shortRole}</span>
                  </>
                )}
              </span>
            </button>
          </Html>
        )
      })}
    </group>
  )
}

useGLTF.preload(`${import.meta.env.BASE_URL}models/immersive_room_5proj.glb?v=5`)
