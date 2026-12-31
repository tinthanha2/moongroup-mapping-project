import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import {
  Environment,
  Html,
  Lightformer,
  MeshReflectorMaterial,
  useGLTF,
} from '@react-three/drei'
import gsap from 'gsap'
import {
  AMENITY_ZONES,
  EQUIPMENT_HOTSPOTS,
  IMMERSIVE_SUBVIEWS,
  ROOM_B_OFFSET,
  SCENE_CHAPTERS,
  useExhibitionStore,
  type MaquetteContentMode,
  type WallContentMode,
} from '../store/useExhibitionStore'
import { gsapCameraRig } from './cameraRig'
import { ImmersiveRoomScene } from './ImmersiveRoomScene'
import {
  createBasaltTileTextures,
  createCalibrationGridTexture,
  createEdgeBlendOverlayTexture,
} from './textures'
import {
  AmenitiesGalleryCanvas,
  ArchitecturalPromoCanvas,
  MadMapperMonitorCanvas,
  ResolumeMonitorCanvas,
  TouchKioskCanvas,
} from './liveCanvases'
import { resetWalkInput, walkInputState } from './walkInput'

const WORKSTATION_VIEWS = {
  dual: { pos: [10.48, 1.40, -0.45], tgt: [13.03, 1.08, -0.45], fov: 48 },
  resolume: { pos: [12.06, 1.14, -0.89], tgt: [13.03, 1.12, -0.89], fov: 34 },
  madmapper: { pos: [12.06, 1.14, -0.01], tgt: [13.03, 1.12, -0.01], fov: 34 },
} as const

const MAQUETTE_SIDE_VIEW = {
  pos: [-3.95, 2.55, 5.25],
  tgt: [0.0, 1.35, 1.45],
  fov: 50,
} as const

const WALL_SENSORS_VIEW = {
  // Wide overview of the ergonomic 3-tier VIP cinema seating & rear corner mini speakers
  pos: [1.55, 2.38, 1.65],
  tgt: [-2.15, 1.78, 8.65],
  fov: 54,
} as const

const WALL_MODE_IDX: Record<WallContentMode, number> = {
  arch_promo: 0,
  panorama: 1,
  calibration: 2,
  edgeblend: 3,
  sensor_fx: 4,
  real_video: 5,
  art_2d: 6,
  amenities: 7,
}

const MAQ_MODE_IDX: Record<MaquetteContentMode, number> = {
  lit_city: 0,
  laser_scan: 1,
  smart_data: 2,
}

const SCREEN_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/**
 * PHYSICALLY ACCURATE SEAMLESS 180° 4-PROJECTOR OVERLAP & EDGE-BLENDING SHADER:
 * - ZERO black divider lines! One continuous matte projection surface.
 * - Computes exact overlapping rectangular coverage of P1 [0..0.285], P2 [0.238..0.523],
 *   P3 [0.477..0.762], P4 [0.715..1.000] (~15% overlap at all 3 seams!).
 * - Toggle uEdgeBlend=1 (Smooth Cosine Soft-Edge Gamma 2.2 + Black-Level Compensation) vs
 *   uEdgeBlend=0 (Raw unblended overlap -> shows real double-brightness band & black-level elevation!).
 * - Toggle uShowFootprints=1 -> draws crisp 4-corner rectangular projector outlines & amber overlap zones!
 */
const SEAMLESS_WALL_FRAG = /* glsl */ `
  uniform sampler2D uArchPromo;
  uniform sampler2D uCalibration;
  uniform sampler2D uBlendOverlay;
  uniform sampler2D uRealVideo;
  uniform float uRealVideoReady;
  uniform sampler2D uArt2D;
  uniform float uArt2DReady;
  uniform sampler2D uAmenities;
  uniform float uTime;
  uniform float uMode;
  uniform vec4 uProjPower;       // P1, P2, P3, P4 independent power [0..1]
  uniform float uEdgeBlend;      // 1.0 = Soft-Edge Blended seamless, 0.0 = Raw Unblended Overlap error demo
  uniform float uShowFootprints; // 1.0 = Draw crisp rectangular projector preview frames + overlap bands
  uniform vec4 uFocusMask;       // Per-projector focus emphasis (all 1.0 when overview; 1.0 on focused P1..P4, 0.0 on others)
  uniform vec2 uTouchUV;
  uniform float uTouchAge;
  uniform float uSensorsActive;
  varying vec2 vUv;

  // Smooth cosine feathering weight for a projector covering [uMin, uMax] with left/right overlap widths
  float projWeight(float u, float uMin, float uMax, float ovL, float ovR, float blendOn) {
    if (u < uMin || u > uMax) return 0.0;
    if (blendOn < 0.5) return 1.0; // Raw unblended rectangle!
    float w = 1.0;
    if (ovL > 0.0001 && u < uMin + ovL) {
      float t = clamp((u - uMin) / ovL, 0.0, 1.0);
      w *= 0.5 - 0.5 * cos(3.14159265 * t);
    }
    if (ovR > 0.0001 && u > uMax - ovR) {
      float t = clamp((uMax - u) / ovR, 0.0, 1.0);
      w *= 0.5 - 0.5 * cos(3.14159265 * t);
    }
    return w;
  }

  // Crisp rectangular projector boundary outline (shows exact square/rectangular projection footprint!)
  float rectBorder(vec2 uv, float uMin, float uMax, float thickU, float thickV) {
    if (uv.x < uMin || uv.x > uMax) return 0.0;
    float edgeL = 1.0 - smoothstep(0.0, thickU, uv.x - uMin);
    float edgeR = 1.0 - smoothstep(0.0, thickU, uMax - uv.x);
    float edgeB = 1.0 - smoothstep(0.0, thickV, uv.y);
    float edgeT = 1.0 - smoothstep(0.0, thickV, 1.0 - uv.y);
    return max(max(edgeL, edgeR), max(edgeB, edgeT));
  }

  vec3 architecturalPanoramaArt(vec2 uv, float t) {
    float y = 1.0 - uv.y;
    vec2 p = vec2(uv.x * 4.0, y);

    vec3 zenith = vec3(0.055, 0.085, 0.165);
    vec3 midSky = vec3(0.11, 0.19, 0.34);
    vec3 horizonWarm = vec3(0.45, 0.34, 0.22);
    float hCurve = smoothstep(0.28, 0.96, y);
    vec3 sky = mix(midSky, zenith, hCurve);
    float horGlow = exp(-pow((y - 0.30) * 5.8, 2.0));
    sky += horizonWarm * horGlow * (0.65 + 0.25 * sin(uv.x * 3.14159));

    float ridge = 0.30
      + 0.15 * exp(-pow((uv.x - 0.25) * 5.0, 2.0))
      + 0.19 * exp(-pow((uv.x - 0.50) * 4.5, 2.0))
      + 0.15 * exp(-pow((uv.x - 0.75) * 5.0, 2.0))
      + 0.020 * sin(uv.x * 28.0 + 0.5)
      + 0.010 * cos(uv.x * 64.0);
    float inRidge = smoothstep(ridge + 0.008, ridge - 0.006, y) * step(0.28, y);
    vec3 ridgeCol = mix(vec3(0.06, 0.095, 0.175), vec3(0.16, 0.25, 0.40), smoothstep(0.28, ridge, y));
    vec3 col = mix(sky, ridgeCol, inRidge);

    float bCol = floor(uv.x * 76.0);
    float bRnd = fract(sin(bCol * 127.1 + 311.7) * 43758.5453);
    float bCluster = exp(-pow((uv.x - 0.50) * 3.0, 2.0)) * 0.16 + 0.045;
    float bH = 0.28 + (0.045 + 0.17 * bRnd) * (0.45 + 3.4 * bCluster);
    float inBldg = step(0.28, y) * step(y, bH) * step(0.14, fract(uv.x * 76.0));
    float winLit = step(0.54, fract(y * 56.0)) * step(0.32, fract(sin(bCol * 41.0 + floor(y * 56.0) * 19.0) * 9123.4));
    vec3 bldgBase = vec3(0.075, 0.115, 0.195);
    vec3 winCol = mix(vec3(0.62, 0.86, 1.0), vec3(1.0, 0.84, 0.56), step(0.58, bRnd));
    col = mix(col, bldgBase + winCol * winLit * 0.56, inBldg * 0.90);

    if (y < 0.28) {
      float mirrorY = 0.28 + (0.28 - y);
      float rip = 0.004 * sin(y * 190.0 - t * 2.2 + uv.x * 32.0);
      float wBand = exp(-pow((mirrorY - 0.34) * 5.0, 2.0));
      vec3 water = mix(vec3(0.045, 0.070, 0.130), vec3(0.15, 0.25, 0.42), y / 0.28);
      water += vec3(0.42, 0.34, 0.24) * wBand * 0.55;
      water += vec3(0.55, 0.82, 1.0) * exp(-pow((uv.x - 0.5 + rip * 4.0) * 3.8, 2.0)) * 0.24;
      col = water;
    }

    for (float i = 0.0; i < 3.0; i++) {
      float ribbonY = 0.58 + 0.16 * sin(p.x * (0.85 + i * 0.22) - t * (0.42 + i * 0.11) + i * 1.9)
                           * cos(p.x * 0.35 + t * 0.25);
      float d = abs(y - ribbonY);
      float glow = 0.0052 / (d + 0.0040);
      vec3 ribCol = mix(vec3(0.90, 0.76, 0.54), vec3(0.55, 0.86, 1.0), i / 2.0);
      col += ribCol * glow * 0.42;
    }

    vec2 g = abs(fract(vec2(p.x * 4.0, y * 4.0) - 0.5) - 0.5) / fwidth(vec2(p.x * 4.0, y * 4.0));
    float gLine = 1.0 - min(min(g.x, g.y), 1.0);
    float sweep = exp(-pow(fract(uv.x - t * 0.09) - 0.5, 2.0) * 28.0);
    col += vec3(0.80, 0.90, 1.0) * gLine * (0.055 + 0.22 * sweep);
    col += vec3(0.94, 0.78, 0.56) * exp(-pow((y - 0.28) * 44.0, 2.0)) * 0.48;

    return col;
  }

  vec3 interactiveSensorShader(vec2 uv, float t) {
    float y = 1.0 - uv.y;
    vec2 p = vec2(uv.x * 4.0, y);
    vec3 col = vec3(0.032, 0.058, 0.110);

    for (float i = 1.0; i <= 4.0; i++) {
      float waveY = 0.5 + 0.22 * sin(p.x * (1.1 + i * 0.3) - t * (0.85 + i * 0.16) + i * 1.5)
                        * cos(p.x * 0.58 + t * 0.42);
      float dist = abs(y - waveY);
      float glow = 0.0075 / (dist + 0.005);
      vec3 waveCol = mix(vec3(0.24, 0.88, 0.72), vec3(0.55, 0.85, 1.0), 0.5 + 0.5 * sin(p.x * 0.7 + i + t * 0.5));
      col += waveCol * glow * 0.36;
    }

    vec2 gcoord = vec2(p.x * 6.0, y * 6.0);
    vec2 grid = abs(fract(gcoord - 0.5) - 0.5) / fwidth(gcoord);
    float line = 1.0 - min(min(grid.x, grid.y), 1.0);
    float sweep = exp(-pow(fract(uv.x - t * 0.14) - 0.5, 2.0) * 32.0);
    col += vec3(0.28, 0.88, 0.78) * line * (0.11 + 0.52 * sweep);

    float dCenter = length(vec2((uv.x - 0.5) * 3.8, (y - 0.5) * 1.1));
    float ring = smoothstep(0.035, 0.0, abs(fract(dCenter * 1.5 - t * 0.28) - 0.5));
    col += vec3(0.88, 0.74, 0.52) * ring * 0.34;

    return col;
  }

  void main() {
    vec3 promo = texture2D(uArchPromo, vUv).rgb;
    vec3 calib = texture2D(uCalibration, vUv).rgb;
    vec4 blendOv = texture2D(uBlendOverlay, vUv);

    vec3 content = promo;
    if (uMode < 0.5) {
      content = promo * 1.12;
    } else if (uMode < 1.5) {
      content = architecturalPanoramaArt(vUv, uTime);
    } else if (uMode < 2.5) {
      float scan = exp(-pow((vUv.x - fract(uTime * 0.16)), 2.0) * 1800.0);
      content = calib * 0.96 + vec3(0.55, 0.88, 1.0) * scan * 0.65;
    } else if (uMode < 3.5) {
      vec3 baseDim = architecturalPanoramaArt(vUv, uTime) * 0.74;
      float pulse = 0.82 + 0.18 * sin(uTime * 2.4);
      content = mix(baseDim, blendOv.rgb * 1.12, blendOv.a * pulse);
    } else if (uMode < 4.5) {
      content = interactiveSensorShader(vUv, uTime);
    } else if (uMode < 5.5) {
      // Gentle cinematic cover-crop so 16:9 Veo video fills the 3.8:1 curved 180° wall with natural architectural proportions
      vec2 vidUv = vec2(vUv.x, clamp(0.5 + ((1.0 - vUv.y) - 0.5) * 0.62, 0.0, 1.0));
      vec3 vid = texture2D(uRealVideo, vidUv).rgb;
      content = mix(promo * 1.12, vid * 1.06, uRealVideoReady);
    } else if (uMode < 6.5) {
      vec3 art = texture2D(uArt2D, vec2(vUv.x, 1.0 - vUv.y)).rgb;
      content = mix(architecturalPanoramaArt(vUv, uTime), art * 1.06, uArt2DReady);
    } else {
      content = texture2D(uAmenities, vUv).rgb * 1.08;
    }

    // 4 Short-Throw Projector Rectangular Overlapping Zones (Exact 0.047 Overlap everywhere -> w1+w2+w3+w4 === 1.0000!)
    // P1: [0.000..0.285], P2: [0.238..0.523], P3: [0.476..0.762], P4: [0.715..1.000]
    float ov = 0.047;
    float w1 = projWeight(vUv.x, 0.000, 0.285, 0.0, ov, uEdgeBlend) * uProjPower.x;
    float w2 = projWeight(vUv.x, 0.238, 0.523, ov,  ov, uEdgeBlend) * uProjPower.y;
    float w3 = projWeight(vUv.x, 0.476, 0.762, ov,  ov, uEdgeBlend) * uProjPower.z;
    float w4 = projWeight(vUv.x, 0.715, 1.000, ov,  0.0, uEdgeBlend) * uProjPower.w;

    float totalLight = w1 + w2 + w3 + w4;
    // When uEdgeBlend = 0.0, overlap regions sum to 2.0 -> realistic double-bright seam + Black Level Elevation!
    vec3 baseMatteWall = vec3(0.055, 0.065, 0.088);
    vec3 blackFloorLeak = (uEdgeBlend < 0.5) ? vec3(0.09, 0.10, 0.13) * max(totalLight - 1.0, 0.0) : vec3(0.0);
    vec3 finalCol = mix(baseMatteWall, content * min(totalLight, 1.75) + blackFloorLeak, clamp(totalLight, 0.0, 1.0));

    // Crisp Rectangular Projection Footprint Preview (shows exact square/rect frames + 15% overlap corridors!)
    if (uShowFootprints > 0.05) {
      float inP1 = step(0.000, vUv.x) * step(vUv.x, 0.285) * uProjPower.x;
      float inP2 = step(0.238, vUv.x) * step(vUv.x, 0.523) * uProjPower.y;
      float inP3 = step(0.477, vUv.x) * step(vUv.x, 0.762) * uProjPower.z;
      float inP4 = step(0.715, vUv.x) * step(vUv.x, 1.000) * uProjPower.w;

      // When focusing a single projector (P1..P4), spotlight its exact rectangular throw zone and gently dim outside zones!
      float focusSum = uFocusMask.x + uFocusMask.y + uFocusMask.z + uFocusMask.w;
      float isSingleFocus = clamp((3.5 - focusSum) * 0.5, 0.0, 1.0);
      float inFocused = clamp(
        inP1 * uFocusMask.x + inP2 * uFocusMask.y + inP3 * uFocusMask.z + inP4 * uFocusMask.w,
        0.0,
        1.0
      );
      finalCol *= mix(1.0, mix(0.36, 1.08, inFocused), isSingleFocus * uShowFootprints);

      float b1 = rectBorder(vUv, 0.000, 0.285, 0.0024, 0.010) * uProjPower.x * mix(1.0, 0.20 + 0.95 * uFocusMask.x, isSingleFocus);
      float b2 = rectBorder(vUv, 0.238, 0.523, 0.0024, 0.010) * uProjPower.y * mix(1.0, 0.20 + 0.95 * uFocusMask.y, isSingleFocus);
      float b3 = rectBorder(vUv, 0.477, 0.762, 0.0024, 0.010) * uProjPower.z * mix(1.0, 0.20 + 0.95 * uFocusMask.z, isSingleFocus);
      float b4 = rectBorder(vUv, 0.715, 1.000, 0.0024, 0.010) * uProjPower.w * mix(1.0, 0.20 + 0.95 * uFocusMask.w, isSingleFocus);

      // Highlight overlap zones belonging to the focused projector (or all 3 seams in overview!)
      float ov12Focus = mix(1.0, max(uFocusMask.x, uFocusMask.y), isSingleFocus);
      float ov23Focus = mix(1.0, max(uFocusMask.y, uFocusMask.z), isSingleFocus);
      float ov34Focus = mix(1.0, max(uFocusMask.z, uFocusMask.w), isSingleFocus);
      float inOv12 = step(0.238, vUv.x) * step(vUv.x, 0.285) * uProjPower.x * uProjPower.y * ov12Focus;
      float inOv23 = step(0.477, vUv.x) * step(vUv.x, 0.523) * uProjPower.y * uProjPower.z * ov23Focus;
      float inOv34 = step(0.715, vUv.x) * step(vUv.x, 0.762) * uProjPower.z * uProjPower.w * ov34Focus;
      float ovMask = clamp(inOv12 + inOv23 + inOv34, 0.0, 1.0);

      // Subtle diagonal hatching inside the rectangular overlap zones
      float hatch = step(0.55, fract((vUv.x * 90.0 + vUv.y * 22.0) - uTime * 0.6));
      finalCol += vec3(0.98, 0.78, 0.24) * ovMask * (0.14 + 0.12 * hatch) * uShowFootprints;

      // Crisp orange/cyan rectangular border lines of each projector
      finalCol = mix(finalCol, vec3(0.96, 0.76, 0.45), clamp(b1 + b4, 0.0, 1.0) * 0.92 * uShowFootprints);
      finalCol = mix(finalCol, vec3(0.49, 0.85, 1.00), clamp(b2 + b3, 0.0, 1.0) * 0.92 * uShowFootprints);
    }

    if (uSensorsActive > 0.05) {
      float scanY = fract(1.0 - uTime * 0.30);
      float beamLine = exp(-pow((vUv.y - scanY) * 28.0, 2.0));
      finalCol += vec3(0.22, 0.94, 0.74) * beamLine * 0.22 * uSensorsActive;
    }

    if (uTouchAge < 2.4) {
      vec2 aspectDiff = vec2((vUv.x - uTouchUV.x) * 4.0, vUv.y - uTouchUV.y);
      float dist = length(aspectDiff);
      float waveR = uTouchAge * 0.60;
      float ring1 = exp(-pow((dist - waveR) * 20.0, 2.0)) * exp(-uTouchAge * 1.25);
      float ring2 = exp(-pow((dist - waveR * 0.62) * 26.0, 2.0)) * exp(-uTouchAge * 1.55);
      float core = exp(-dist * 16.0) * exp(-uTouchAge * 2.1);
      vec3 rippleCol = vec3(0.22, 0.96, 0.74) * (ring1 * 1.15 + ring2 * 0.68) + vec3(0.90, 0.76, 0.54) * core * 0.85;
      finalCol += rippleCol;
    }

    gl_FragColor = vec4(finalCol, 1.0);
  }
`

const MAQUETTE_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const MAQUETTE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec4 uFacePower; // x: P5 Front (+Z), y: P6 Left (-X), z: P7 Right (+X), w: P8 Back (-Z)
  uniform float uMode;
  uniform float uPulseAge;
  uniform float uAmenityActive;  // 1.0 when focusing a surrounding amenity zone -> dims towers & rest of maquette!
  uniform vec2 uAmenityPos;      // XZ world position of active amenity zone
  uniform float uAmenityRadius;
  uniform vec3 uAmenityColor;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 topLight = normalize(vec3(0.18, 1.0, 0.28));
    float ndl = 0.52 + 0.48 * max(dot(n, topLight), 0.0);
    vec3 whiteModel = vec3(0.88, 0.91, 0.96) * ndl;

    // Real directional 4-face projection coverage (each vertical facade is lit by its dedicated ceiling projector!)
    float wFront = max(n.z, 0.0) * uFacePower.x;
    float wLeft  = max(-n.x, 0.0) * uFacePower.y;
    float wRight = max(n.x, 0.0) * uFacePower.z;
    float wBack  = max(-n.z, 0.0) * uFacePower.w;
    float activeSum = uFacePower.x + uFacePower.y + uFacePower.z + uFacePower.w;
    float roofCov = max(n.y, 0.0) * clamp(activeSum * 0.45, 0.0, 1.0);
    float faceLight = clamp(wFront + wLeft + wRight + wBack + roofCov, 0.0, 1.0);

    float hNorm = clamp((vWorldPos.y - 0.58) / 1.32, 0.0, 1.0);
    float isRoof = step(0.68, abs(n.y));
    vec3 mapped = whiteModel;

    if (uMode < 0.5) {
      // Final ArchViz photorealistic architectural curtain-wall glazing:
      // Warm tungsten interior offices with depth gradients, sky-reflective unlit glass, thin champagne aluminum mullions & honed slate roofs!
      vec2 winGrid = vec2((vWorldPos.x + vWorldPos.z) * 16.0 + vUv.x * 4.0, (vWorldPos.y - 0.58) * 11.4);
      vec2 cell = floor(winGrid);
      vec2 f = fract(winGrid);

      // Hairline vertical aluminum mullions + sleek structural floor spandrel bands
      float mullionX = smoothstep(0.04, 0.09, f.x) * smoothstep(0.96, 0.91, f.x);
      float spandrelY = smoothstep(0.14, 0.21, f.y) * smoothstep(0.93, 0.87, f.y);
      float windowPane = mullionX * spandrelY * (1.0 - isRoof);

      float floorRnd = hash21(vec2(cell.y * 1.7, floor(vWorldPos.x * 1.9) + floor(vWorldPos.z * 1.9)));
      float roomRnd = hash21(cell + floor(vWorldPos.xz * 3.1));
      float subRnd = hash21(cell * 2.3 + vec2(3.7, 9.1));

      // Natural architectural occupancy (~58% warm lit interiors, ~42% cool twilight reflective glass)
      float litWeight = smoothstep(0.30, 0.62, roomRnd * 0.72 + floorRnd * 0.38);
      float twinkle = 0.92 + 0.08 * sin(uTime * 1.1 + roomRnd * 19.0);

      // Realistic interior room depth: brighter warm ceiling wash near top of pane, softer warm amber bounce below
      float ceilingGrad = mix(0.68, 1.24, smoothstep(0.20, 0.88, f.y));
      float blindShade = mix(1.0, 0.52, step(0.76, subRnd) * smoothstep(0.55, 0.85, f.y));
      vec3 warm2700 = vec3(1.00, 0.78, 0.48);
      vec3 warm3600 = vec3(1.00, 0.91, 0.74);
      vec3 warmInterior = mix(warm2700, warm3600, smoothstep(0.25, 0.85, subRnd)) * ceilingGrad * blindShade;

      // Cool twilight architectural sky-glass reflection on unlit windows (reflects the 180° screen!)
      vec3 coolSkyGlass = mix(vec3(0.11, 0.17, 0.28), vec3(0.26, 0.40, 0.58), clamp(hNorm * 0.7 + f.y * 0.4, 0.0, 1.0));
      float glassSheen = pow(max(0.0, 1.0 - abs(f.x - 0.5) * 1.6), 2.0) * 0.18;
      vec3 unlitPane = coolSkyGlass + vec3(0.35, 0.52, 0.76) * glassSheen;

      float warmBoost = mix(1.16, 0.88, hNorm);
      vec3 paneCol = mix(unlitPane, warmInterior * warmBoost * twinkle, litWeight);

      // Satin architectural champagne-graphite aluminum mullions & horizontal spandrels
      vec3 spandrelMetal = mix(vec3(0.14, 0.155, 0.19), vec3(0.24, 0.23, 0.24), smoothstep(0.05, 0.20, f.y)) * (0.72 + 0.36 * ndl);
      // Warm glowing double-height retail/lobby storefront along the ground podium
      float lobbyBand = (1.0 - smoothstep(0.58, 0.70, vWorldPos.y)) * (1.0 - isRoof);
      vec3 facade = mix(spandrelMetal, paneCol, windowPane);
      facade = mix(facade, vec3(1.0, 0.86, 0.62) * (0.72 + 0.35 * mullionX), lobbyBand * 0.62);

      // Subtle architectural light pulse rising across the glass curtain-wall
      float scan = exp(-pow((hNorm - fract(uTime * 0.10)) * 20.0, 2.0));
      // Sleek honed dark slate rooftop deck
      vec3 slateRoof = vec3(0.11, 0.13, 0.17) * (0.70 + 0.40 * ndl);
      mapped = mix(facade, slateRoof, isRoof);
      mapped += vec3(1.0, 0.88, 0.66) * scan * 0.18 * (1.0 - isRoof);
    } else if (uMode < 1.5) {
      vec2 g = abs(fract(vec2(vWorldPos.x * 14.0 + vWorldPos.z * 14.0, vWorldPos.y * 20.0) - 0.5) - 0.5);
      float wire = smoothstep(0.44, 0.49, max(g.x, g.y));
      float laserBand = exp(-pow((hNorm - fract(uTime * 0.35)) * 24.0, 2.0));
      mapped = whiteModel * 0.42 + vec3(0.50, 0.86, 1.0) * wire * 1.2 + vec3(0.92, 0.76, 0.52) * laserBand * 1.3;
    } else {
      float wave = 0.5 + 0.5 * sin(vWorldPos.y * 11.0 - uTime * 2.8 + length(vWorldPos.xz - vec2(0.0, 1.65)) * 5.5);
      vec3 dataCol = mix(vec3(0.18, 0.82, 0.68), vec3(0.50, 0.74, 1.0), wave);
      float floorBand = smoothstep(0.84, 0.96, fract(vWorldPos.y * 18.0));
      mapped = whiteModel * 0.36 + dataCol * (0.62 + 0.50 * hNorm) + vec3(0.92, 0.82, 0.62) * floorBand * 0.72;
    }

    if (uPulseAge < 2.0) {
      float pWave = exp(-pow((hNorm - uPulseAge * 0.80) * 14.0, 2.0)) * exp(-uPulseAge * 1.1);
      mapped += vec3(0.24, 0.98, 0.76) * pWave * 1.7;
    }

    vec3 bareWhite = whiteModel * 0.82;
    vec3 finalBuilding = mix(bareWhite, mapped, faceLight);

    // Real architectural mapping spotlighting: when inspecting a surrounding amenity zone,
    // dramatically dim all skyscrapers & non-selected buildings into moody silhouettes
    // so only the glowing micro-dot amenity zone & adjacent plinth edge stand out!
    if (uAmenityActive > 0.01) {
      float dZone = length(vWorldPos.xz - uAmenityPos);
      float nearZone = 1.0 - smoothstep(uAmenityRadius * 0.72, uAmenityRadius * 1.42, dZone);
      float lowBase = 1.0 - smoothstep(0.62, 1.05, vWorldPos.y);
      vec3 dimmedSilhouette = vec3(0.035, 0.048, 0.075) * (0.45 + 0.55 * ndl);
      // Faint crisp structural edge rim so dark towers remain sculpted architectural silhouettes
      float rimEdge = pow(1.0 - abs(n.y), 2.0) * 0.06;
      vec3 focusedCol = dimmedSilhouette + vec3(0.22, 0.34, 0.52) * rimEdge;
      focusedCol += uAmenityColor * nearZone * (0.35 + 0.65 * lowBase) * 0.85;
      finalBuilding = mix(finalBuilding, focusedCol, uAmenityActive);
    }

    gl_FragColor = vec4(finalBuilding, 1.0);
  }
`

// SHARP 4-CORNER RECTANGULAR FRUSTUM BEAM SHADER (NO oval/circular vignette — authentic 16:10 projector throw!)
const RECT_BEAM_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const RECT_BEAM_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uAmbientMist;
  uniform vec3 uLensPos;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    // vUv.y = 1 at rectangular lens gate, 0 at screen corners
    float axial = smoothstep(0.0, 0.92, vUv.y);
    // Crisp luminous corner rays along the 4 straight edges of the rectangular frustum (vUv.x near 0 or 1)
    float cornerEdge = exp(-pow(min(vUv.x, 1.0 - vUv.x) * 26.0, 2.0));
    float sheetFill = 0.28 + 0.72 * cornerEdge;
    float shimmer = 0.92 + 0.08 * sin(vUv.y * 14.0 - uTime * 2.2);
    float techAlpha = (0.14 + 0.86 * axial) * sheetFill * shimmer * uOpacity;

    // True 3D world-space photographic optical lens haze (0..0.95m from physical lens ONLY — soft feathered cone, 0.000 on screen!)
    float distFromLens = length(vWorldPos - uLensPos);
    float worldFalloff = 1.0 - smoothstep(0.04, 0.95, distFromLens);
    float softSideFeather = smoothstep(0.0, 0.26, vUv.x) * smoothstep(1.0, 0.74, vUv.x);
    float mistAlpha = pow(worldFalloff, 1.85) * (0.35 + 0.65 * softSideFeather) * shimmer * uAmbientMist;

    vec3 mistCol = vec3(0.58, 0.84, 1.0) * (0.95 + 0.65 * worldFalloff);
    vec3 techCol = uColor * (1.05 + 0.45 * cornerEdge);
    float totalAlpha = clamp(techAlpha + mistAlpha, 0.0, 0.85);
    vec3 outCol = mix(mistCol, techCol, clamp(techAlpha / max(totalAlpha, 0.0001), 0.0, 1.0));
    gl_FragColor = vec4(outCol, totalAlpha);
  }
`

const SCAN_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float grad = smoothstep(0.0, 0.9, vUv.y);
    float sweep = 0.55 + 0.45 * sin(vUv.y * 26.0 + uTime * 5.2);
    float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
    gl_FragColor = vec4(vec3(0.22, 0.95, 0.74), grad * sweep * edge * uOpacity);
  }
`

// WORLD-SPACE ANIMATED ARCHITECTURAL CEILING PERIMETER LED CHASER SHADER
// Glides warm champagne + optical cyan light pulses continuously around the entire ceiling border!
const CEILING_LED_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const CEILING_LED_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uStudioLight;
  uniform float uPulseAge;
  varying vec3 vWorldPos;

  void main() {
    // Continuous angular phase around the exhibition hall center (X=0, Z=2.8)
    float ang = atan(vWorldPos.z - 2.8, vWorldPos.x); // [-pi .. pi]
    float normP = (ang + 3.14159265) / 6.2831853;     // [0 .. 1] seamless wrap!

    // Continuous warm architectural champagne-gold ceiling cove glow (refined luxury cinema tone)
    float d1 = abs(fract(normP - uTime * 0.07) - 0.5);
    float runnerWarm = exp(-pow(d1 * 6.5, 2.0));
    float shimmer = 0.94 + 0.06 * sin(normP * 25.13 - uTime * 1.8);

    vec3 baseCol = vec3(1.0, 0.86, 0.64) * mix(0.76, 1.08, uStudioLight);
    vec3 warmPeak = vec3(1.0, 0.95, 0.84) * runnerWarm * 0.55;

    // Brief emerald sensor reaction wave when a visitor interacts with GL or LiDAR
    float sensorFlash = (uPulseAge < 2.2) ? exp(-uPulseAge * 1.5) * (0.5 + 0.5 * sin(normP * 18.85 - uTime * 8.0)) : 0.0;
    vec3 sensorGlow = vec3(0.22, 0.96, 0.72) * sensorFlash * 0.85;

    vec3 col = (baseCol * shimmer + warmPeak + sensorGlow);
    gl_FragColor = vec4(col, 1.0);
  }
`

// Grounded First-Person Floor Physics: Room & Furniture Colliders (Player Capsule Radius = 0.42m)
interface BoxCollider2D {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

interface CircleCollider2D {
  x: number
  z: number
  r: number
}

interface SegmentCollider2D {
  ax: number
  az: number
  bx: number
  bz: number
  thickness: number
}

const PLAYER_RADIUS = 0.42
const EYE_HEIGHT = 1.68

const FLOOR_BOX_COLLIDERS: BoxCollider2D[] = [
  // Central 3.90m × 2.35m matte-white architectural maquette table
  { minX: -2.02, maxX: 2.02, minZ: 0.22, maxZ: 2.68 },
  // Compact Control Room workstation desk, monitors & AV rack (right behind East wall door!)
  { minX: 12.20, maxX: 13.95, minZ: -2.35, maxZ: 1.15 },
]

const FLOOR_CIRCLE_COLLIDERS: CircleCollider2D[] = [
  // GL Touch Kiosk beside left wall
  { x: -7.05, z: 5.55, r: 0.56 },
  // Two rear botanical indoor tree planters flanking the 3-tier VIP seating
  { x: -7.78, z: 6.95, r: 0.52 },
  { x: 7.78, z: 6.95, r: 0.52 },
]

const FLOOR_SEGMENT_COLLIDERS: SegmentCollider2D[] = [
  // Wall-to-wall seamless 180° projection screen (X = -8.46..+8.46)
  { ax: -8.46, az: -1.84, bx: -4.95, bz: -3.84, thickness: 0.24 },
  { ax: -4.95, az: -3.84, bx: 4.95, bz: -3.84, thickness: 0.24 },
  { ax: 4.95, az: -3.84, bx: 8.46, bz: -1.84, thickness: 0.24 },
  // Solid soundproof partition behind the wall-to-wall screen
  { ax: -8.45, az: -5.36, bx: 8.45, bz: -5.36, thickness: 0.24 },
]

function getFloorSurfaceY(x: number, z: number): number {
  // Ergonomic 3-row VIP cinema seating bleachers along the back wall (Z = 7.20..10.80)
  // Row 1 deck = 0.04m, half-step = 0.225m, Row 2 deck = 0.45m, half-step = 0.675m, Row 3 deck = 0.90m
  if (z > 7.20 && Math.abs(x) <= 8.45) {
    if (z < 7.80) return 0.04
    if (z < 8.10) return 0.225
    if (z < 9.00) return 0.45
    if (z < 9.30) return 0.675
    return 0.90
  }
  return 0.0
}

function resolveFloorCollisions(x: number, z: number): [number, number] {
  let px = x
  let pz = z

  // Continuous multi-room architectural bounds:
  // 1. Main Hall (X: -8.02..+8.02, Z: -4.95..10.22) — Left Entrance Door at X=-8.44 is solid/non-walkable!
  // 2. Instant-Entry Compact Control Room directly behind Right-Wall Door (Z: -0.08..+1.05 -> X: 8.02..13.65, Z: -2.68..+1.05) — ZERO corridor!
  // 3. Light-Trap Corridor (X: 8.02..11.80, Z: 4.65..6.15) -> Room B Immersive 8x8m Cube (X: 11.80..18.98, Z: 1.82..8.98)
  const inRoomB = px >= 11.80 && pz > 1.35
  if (inRoomB) {
    const atWestPortal = pz >= 4.65 && pz <= 6.15
    px = THREE.MathUtils.clamp(px, atWestPortal ? 8.0 : 11.82, 18.98)
    pz = THREE.MathUtils.clamp(pz, 1.82, 8.98)
    return [px, pz]
  }

  const inImmersiveCorridor = px > 8.02 && pz >= 4.20 && pz <= 6.60
  if (inImmersiveCorridor) {
    pz = THREE.MathUtils.clamp(pz, 4.72, 6.08)
    return [px, pz]
  }

  const inCompactTechRoom = px > 8.02 && pz <= 1.35
  if (inCompactTechRoom) {
    const atHallDoor = pz >= -0.08 && pz <= 1.05
    px = THREE.MathUtils.clamp(px, atHallDoor ? 7.80 : 8.85, 13.65)
    pz = THREE.MathUtils.clamp(pz, -2.68, 1.05)
  } else {
    const atCorridorPortal = pz >= 4.72 && pz <= 6.08
    const atTechDoor = pz >= -0.08 && pz <= 1.05
    px = THREE.MathUtils.clamp(px, -8.02, atCorridorPortal ? 18.98 : atTechDoor ? 13.65 : 8.02)
    pz = THREE.MathUtils.clamp(pz, -4.95, 10.22)
  }

  // Two quick relaxation passes for smooth corner sliding
  for (let pass = 0; pass < 2; pass++) {
    // Axis-aligned furniture boxes (Maquette, Workstation Desk)
    for (const box of FLOOR_BOX_COLLIDERS) {
      const closestX = THREE.MathUtils.clamp(px, box.minX, box.maxX)
      const closestZ = THREE.MathUtils.clamp(pz, box.minZ, box.maxZ)
      const dx = px - closestX
      const dz = pz - closestZ
      const distSq = dx * dx + dz * dz
      if (distSq < PLAYER_RADIUS * PLAYER_RADIUS) {
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq)
          const push = PLAYER_RADIUS - dist
          px += (dx / dist) * push
          pz += (dz / dist) * push
        } else {
          // Inside box: eject along nearest face
          const dLeft = Math.abs(px - box.minX)
          const dRight = Math.abs(box.maxX - px)
          const dFront = Math.abs(pz - box.minZ)
          const dBack = Math.abs(box.maxZ - pz)
          const minD = Math.min(dLeft, dRight, dFront, dBack)
          if (minD === dBack) pz = box.maxZ + PLAYER_RADIUS
          else if (minD === dFront) pz = box.minZ - PLAYER_RADIUS
          else if (minD === dLeft) px = box.minX - PLAYER_RADIUS
          else px = box.maxX + PLAYER_RADIUS
        }
      }
    }

    // Circular props (Kiosk GL, Planters)
    for (const c of FLOOR_CIRCLE_COLLIDERS) {
      const dx = px - c.x
      const dz = pz - c.z
      const minR = c.r + PLAYER_RADIUS
      const distSq = dx * dx + dz * dz
      if (distSq < minR * minR) {
        const dist = Math.max(0.0001, Math.sqrt(distSq))
        const push = minR - dist
        px += (dx / dist) * push
        pz += (dz / dist) * push
      }
    }

    // Angled 180° Screen & solid back partition wall (only in Main Hall)
    if (px <= 8.20) {
      for (const seg of FLOOR_SEGMENT_COLLIDERS) {
        const vx = seg.bx - seg.ax
        const vz = seg.bz - seg.az
        const lenSq = vx * vx + vz * vz
        const t = lenSq > 1e-6 ? THREE.MathUtils.clamp(((px - seg.ax) * vx + (pz - seg.az) * vz) / lenSq, 0, 1) : 0
        const cx = seg.ax + vx * t
        const cz = seg.az + vz * t
        const dx = px - cx
        const dz = pz - cz
        const minR = seg.thickness + PLAYER_RADIUS
        const distSq = dx * dx + dz * dz
        if (distSq < minR * minR) {
          const dist = Math.max(0.0001, Math.sqrt(distSq))
          const push = minR - dist
          px += (dx / dist) * push
          pz += (dz / dist) * push
        }
      }
    }
  }

  // Final perimeter clamp
  if (px > 8.02 && pz <= 1.35) {
    const atHallDoor = pz >= -0.08 && pz <= 1.05
    px = THREE.MathUtils.clamp(px, atHallDoor ? 7.80 : 8.85, 13.65)
    pz = THREE.MathUtils.clamp(pz, -2.68, 1.05)
  } else {
    const atPortal = pz >= 4.72 && pz <= 6.08
    const atTechDoor = pz >= -0.08 && pz <= 1.05
    px = THREE.MathUtils.clamp(px, -8.02, atPortal ? 11.95 : atTechDoor ? 13.65 : 8.02)
    pz = THREE.MathUtils.clamp(pz, -4.95, 10.22)
  }
  return [px, pz]
}

function ScrollDrivenCamera({
  roomBWalkerRef,
  onCenterReticleClick,
}: {
  roomBWalkerRef: MutableRefObject<{ x: number; z: number; active: boolean }>
  onCenterReticleClick: () => void
}) {
  const { camera, size, gl } = useThree()
  const freeOrbit = useExhibitionStore((s) => s.freeOrbit)
  const setPointerLocked = useExhibitionStore((s) => s.setPointerLocked)
  const setCurrentWalkZone = useExhibitionStore((s) => s.setCurrentWalkZone)
  const activeScene = useExhibitionStore((s) => s.activeScene)
  const scrollProgress = useExhibitionStore((s) => s.scrollProgress)
  const immersiveSubView = useExhibitionStore((s) => s.immersiveSubView)
  const workstationZoom = useExhibitionStore((s) => s.workstationZoom)
  const maquetteCamAngle = useExhibitionStore((s) => s.maquetteCamAngle)
  const interactiveCamAngle = useExhibitionStore((s) => s.interactiveCamAngle)
  const projectorLensType = useExhibitionStore((s) => s.projectorLensType)
  const activeProjectorFocus = useExhibitionStore((s) => s.activeProjectorFocus)
  const guideOpen = useExhibitionStore((s) => s.guideOpen)

  // 360° turntable orbit drag around the 3D physical maquette in Scene 03 (03 Sa bàn)!
  const maqOrbitEnabled = !freeOrbit && activeScene === 2
  // Universal 360° mouse-drag look at EVERY scroll position outside Scene 03 (which orbits the maquette) & Walk mode!
  const immDragLookEnabled = !freeOrbit && !maqOrbitEnabled
  const immTargetYaw = useRef(0)
  const immTargetPitch = useRef(0)
  const immSmoothYaw = useRef(0)
  const immSmoothPitch = useRef(0)
  const immBaseYawSmooth = useRef<number | null>(null)
  const immBasePitchSmooth = useRef<number | null>(null)
  const immDragging = useRef(false)
  const immLastPointer = useRef({ x: 0, y: 0 })
  const lastDragScrollRef = useRef(0)

  const maqOrbitActive = useRef(false)
  const maqDragging = useRef(false)
  const maqLastPointer = useRef({ x: 0, y: 0 })
  const maqTargetAzimuth = useRef(0)
  const maqTargetElev = useRef(0.50)
  const maqSmoothAzimuth = useRef(0)
  const maqSmoothElev = useRef(0.50)
  const maqOrbitRadius = useRef(4.35)

  const subCamRef = useRef({
    posX: WORKSTATION_VIEWS.dual.pos[0],
    posY: WORKSTATION_VIEWS.dual.pos[1],
    posZ: WORKSTATION_VIEWS.dual.pos[2],
    tgtX: WORKSTATION_VIEWS.dual.tgt[0],
    tgtY: WORKSTATION_VIEWS.dual.tgt[1],
    tgtZ: WORKSTATION_VIEWS.dual.tgt[2],
    fov: WORKSTATION_VIEWS.dual.fov,
  })
  const smoothTarget = useRef(new THREE.Vector3(...SCENE_CHAPTERS[0].camTarget))
  const desiredPos = useRef(new THREE.Vector3())
  const desiredTgt = useRef(new THREE.Vector3())
  const currentOffsetX = useRef(0)

  // Grounded First-Person Floor Physics rig (Gravity, Inertia, Sliding Collisions, Step-Up & Footstep Bob!)
  const walkEuler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'))
  const walkTargetYaw = useRef(0)
  const walkTargetPitch = useRef(0)
  const walkVelXZ = useRef(new THREE.Vector2(0, 0))
  const walkVelY = useRef(0)
  const walkFeetY = useRef(0)
  const walkGrounded = useRef(true)
  const walkStepPhase = useRef(0)
  const walkLandingDip = useRef(0)
  const isDraggingLook = useRef(false)
  const lastPointer = useRef({ x: 0, y: 0 })
  const fwdVec = useRef(new THREE.Vector3())
  const rightVec = useRef(new THREE.Vector3())
  const moveVec = useRef(new THREE.Vector3())

  useEffect(() => {
    const view = WORKSTATION_VIEWS[workstationZoom]
    gsap.to(subCamRef.current, {
      posX: view.pos[0],
      posY: view.pos[1],
      posZ: view.pos[2],
      tgtX: view.tgt[0],
      tgtY: view.tgt[1],
      tgtZ: view.tgt[2],
      fov: view.fov,
      duration: 0.85,
      ease: 'power3.inOut',
    })
  }, [workstationZoom])

  useEffect(() => {
    if (!freeOrbit) {
      resetWalkInput()
      isDraggingLook.current = false
      setPointerLocked(false)
      if (document.pointerLockElement === gl.domElement) {
        try {
          document.exitPointerLock()
        } catch {
          // Ignore exit lock errors if already unlocked
        }
      }
      return
    }

    const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ')
    walkEuler.current.copy(e)
    walkTargetYaw.current = e.y
    // Level gaze gently when dropping from overhead camera (e.g., Scene 03 P5 top-down view) to human standing eye level
    walkTargetPitch.current = THREE.MathUtils.clamp(e.x, -0.55, 0.45)

    // Eject cleanly onto nearest walkable floor tile if entering from above an obstacle (like the Maquette)
    const [safeX, safeZ] = resolveFloorCollisions(camera.position.x, camera.position.z)
    camera.position.x = safeX
    camera.position.z = safeZ

    const floorY = getFloorSurfaceY(safeX, safeZ)
    walkFeetY.current = Math.max(floorY, camera.position.y - EYE_HEIGHT)
    walkVelY.current = 0
    walkVelXZ.current.set(0, 0)
    walkGrounded.current = walkFeetY.current <= floorY + 0.03
    walkStepPhase.current = 0
    walkLandingDip.current = 0

    // Immediately release focus from any HUD button (e.g. "Đi bộ 3D" / "Thoát đi bộ") so Spacebar ONLY jumps and never clicks a button!
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }

    const onKey = (ev: KeyboardEvent, down: boolean) => {
      if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement) return
      const code = ev.code
      if (code === 'KeyW' || code === 'ArrowUp') {
        if (down) ev.preventDefault()
        walkInputState.forward = down
      } else if (code === 'KeyS' || code === 'ArrowDown') {
        if (down) ev.preventDefault()
        walkInputState.backward = down
      } else if (code === 'KeyA' || code === 'ArrowLeft') {
        if (down) ev.preventDefault()
        walkInputState.left = down
      } else if (code === 'KeyD' || code === 'ArrowRight') {
        if (down) ev.preventDefault()
        walkInputState.right = down
      } else if (code === 'Space') {
        ev.preventDefault()
        ev.stopPropagation()
        if (document.activeElement instanceof HTMLButtonElement) {
          document.activeElement.blur()
        }
        walkInputState.up = down
      } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
        walkInputState.fast = down
      }
    }

    const onKeyDown = (ev: KeyboardEvent) => onKey(ev, true)
    const onKeyUp = (ev: KeyboardEvent) => onKey(ev, false)

    const dom = gl.domElement
    const requestLock = () => {
      if (document.pointerLockElement === dom) return
      try {
        const res = dom.requestPointerLock?.() as unknown as Promise<void> | undefined
        if (res && typeof res.catch === 'function') {
          res.catch(() => {})
        }
      } catch {
        // Fallback to drag-look if browser blocks pointer lock
      }
    }

    const onPointerLockChange = () => {
      const locked = document.pointerLockElement === dom
      setPointerLocked(locked)
      if (locked) isDraggingLook.current = false
    }

    const onPointerDown = (ev: PointerEvent) => {
      if (ev.button !== 0 && ev.button !== 2) return
      if (ev.button === 0) {
        if (document.pointerLockElement === dom) {
          // While FPS Pointer Lock is active, left-click interacts directly with whatever the center reticle aims at!
          onCenterReticleClick()
          return
        }
        // First click locks the center reticle for FPS look
        requestLock()
      }
      isDraggingLook.current = true
      lastPointer.current = { x: ev.clientX, y: ev.clientY }
    }
    const onPointerMove = (ev: PointerEvent) => {
      const isLocked = document.pointerLockElement === dom
      if (isLocked) {
        // Guard against single-frame pointer-lock spikes on Windows
        const mx = THREE.MathUtils.clamp(ev.movementX || 0, -120, 120)
        const my = THREE.MathUtils.clamp(ev.movementY || 0, -120, 120)
        const sens = 0.0024
        walkTargetYaw.current -= mx * sens
        walkTargetPitch.current = THREE.MathUtils.clamp(walkTargetPitch.current - my * sens, -1.2, 1.2)
        return
      }
      if (!isDraggingLook.current) return
      const dx = ev.clientX - lastPointer.current.x
      const dy = ev.clientY - lastPointer.current.y
      lastPointer.current = { x: ev.clientX, y: ev.clientY }
      const sens = 0.0042
      walkTargetYaw.current -= dx * sens
      walkTargetPitch.current = THREE.MathUtils.clamp(walkTargetPitch.current - dy * sens, -1.2, 1.2)
    }
    const onPointerUp = () => {
      isDraggingLook.current = false
    }
    const onWheel = (ev: WheelEvent) => {
      ev.preventDefault()
      // Mouse wheel gives a gentle physics impulse forward/backward along the floor (respects all collisions!)
      fwdVec.current.set(0, 0, -1).applyEuler(new THREE.Euler(0, walkTargetYaw.current, 0, 'YXZ'))
      const step = -Math.sign(ev.deltaY) * 1.9
      walkVelXZ.current.x += fwdVec.current.x * step
      walkVelXZ.current.y += fwdVec.current.z * step
    }
    const onBlur = () => {
      resetWalkInput()
      isDraggingLook.current = false
    }

    // Sync initial lock state (if already triggered from the HUD button gesture)
    setPointerLocked(document.pointerLockElement === dom)

    document.addEventListener('pointerlockchange', onPointerLockChange)
    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('keyup', onKeyUp, true)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('blur', onBlur)
    dom.addEventListener('pointerdown', onPointerDown)
    dom.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      document.removeEventListener('pointerlockchange', onPointerLockChange)
      window.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('keyup', onKeyUp, true)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('blur', onBlur)
      dom.removeEventListener('pointerdown', onPointerDown)
      dom.removeEventListener('wheel', onWheel)
    }
  }, [freeOrbit, camera, gl, setPointerLocked, onCenterReticleClick])

  // Reset maquette 360° orbit when leaving Scene 03 or switching camera presets
  useEffect(() => {
    maqOrbitActive.current = false
    maqDragging.current = false
  }, [activeScene, maquetteCamAngle])

  // Smooth 360° drag-to-orbit around the physical maquette (all 4 vertical tower facades P5–P8!)
  useEffect(() => {
    const dom = gl.domElement
    if (!maqOrbitEnabled) {
      maqDragging.current = false
      maqOrbitActive.current = false
      if (!freeOrbit && !immDragLookEnabled && (dom.style.cursor === 'grab' || dom.style.cursor === 'grabbing')) {
        dom.style.cursor = ''
      }
      return
    }

    dom.style.cursor = 'grab'

    const onDown = (ev: PointerEvent) => {
      if (ev.button !== 0) return
      maqDragging.current = true
      maqLastPointer.current = { x: ev.clientX, y: ev.clientY }
      dom.style.cursor = 'grabbing'

      // Capture exact current spherical coordinates around Maquette center [0, 1.15, 1.45] for zero-jump orbit start!
      if (!maqOrbitActive.current) {
        const dx = camera.position.x - 0.0
        const dy = camera.position.y - 1.15
        const dz = camera.position.z - 1.45
        const r = THREE.MathUtils.clamp(Math.hypot(dx, dy, dz), 3.35, 4.45)
        const az = Math.atan2(dx, dz)
        const el = THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(dy / Math.max(r, 0.1), -0.95, 0.95)), 0.22, 1.24)
        maqOrbitRadius.current = r
        maqTargetAzimuth.current = az
        maqSmoothAzimuth.current = az
        maqTargetElev.current = el
        maqSmoothElev.current = el
        maqOrbitActive.current = true
      }
    }
    const onMove = (ev: PointerEvent) => {
      if (!maqDragging.current) return
      const dx = ev.clientX - maqLastPointer.current.x
      const dy = ev.clientY - maqLastPointer.current.y
      maqLastPointer.current = { x: ev.clientX, y: ev.clientY }
      maqTargetAzimuth.current -= dx * 0.0068
      maqTargetElev.current = THREE.MathUtils.clamp(maqTargetElev.current + dy * 0.0046, 0.22, 1.24)
    }
    const onUp = () => {
      if (!maqDragging.current) return
      maqDragging.current = false
      dom.style.cursor = 'grab'
    }
    const onDblClick = () => {
      maqOrbitActive.current = false
    }

    dom.addEventListener('pointerdown', onDown)
    dom.addEventListener('dblclick', onDblClick)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('blur', onUp)

    return () => {
      maqDragging.current = false
      dom.removeEventListener('pointerdown', onDown)
      dom.removeEventListener('dblclick', onDblClick)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('blur', onUp)
      if (!immDragLookEnabled && (dom.style.cursor === 'grab' || dom.style.cursor === 'grabbing')) {
        dom.style.cursor = ''
      }
    }
  }, [maqOrbitEnabled, immDragLookEnabled, freeOrbit, camera, gl])

  // Smoothly recenter 360° drag look when switching scenes, sub-views, or actively scrolling to a new spot
  useEffect(() => {
    immTargetYaw.current = 0
    immTargetPitch.current = 0
  }, [activeScene, immersiveSubView, workstationZoom, interactiveCamAngle, activeProjectorFocus])

  useEffect(() => {
    if (!immDragging.current && Math.abs(scrollProgress - lastDragScrollRef.current) > 0.0025) {
      immTargetYaw.current = 0
      immTargetPitch.current = 0
    }
    lastDragScrollRef.current = scrollProgress
  }, [scrollProgress])

  // Universal 360° drag-to-look at ANY scroll position (no Pointer Lock required — clicks < 7px still work!)
  useEffect(() => {
    const dom = gl.domElement
    if (!immDragLookEnabled) {
      immDragging.current = false
      immBaseYawSmooth.current = null
      immBasePitchSmooth.current = null
      if (!freeOrbit && !maqOrbitEnabled && (dom.style.cursor === 'grab' || dom.style.cursor === 'grabbing')) {
        dom.style.cursor = ''
      }
      return
    }

    dom.style.cursor = 'grab'

    const onDown = (ev: PointerEvent) => {
      if (ev.button !== 0) return
      immDragging.current = true
      immLastPointer.current = { x: ev.clientX, y: ev.clientY }
      dom.style.cursor = 'grabbing'
    }
    const onMove = (ev: PointerEvent) => {
      if (!immDragging.current) return
      const dx = ev.clientX - immLastPointer.current.x
      const dy = ev.clientY - immLastPointer.current.y
      immLastPointer.current = { x: ev.clientX, y: ev.clientY }
      // Grab-and-pan 360° feel: drag left -> look right, drag down -> tilt up
      immTargetYaw.current += dx * 0.0056
      immTargetPitch.current = THREE.MathUtils.clamp(immTargetPitch.current + dy * 0.0044, -1.22, 1.22)
    }
    const onUp = () => {
      if (!immDragging.current) return
      immDragging.current = false
      dom.style.cursor = 'grab'
    }
    const onDblClick = () => {
      immTargetYaw.current = 0
      immTargetPitch.current = 0
    }

    dom.addEventListener('pointerdown', onDown)
    dom.addEventListener('dblclick', onDblClick)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('blur', onUp)

    return () => {
      immDragging.current = false
      dom.removeEventListener('pointerdown', onDown)
      dom.removeEventListener('dblclick', onDblClick)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('blur', onUp)
      if (!maqOrbitEnabled && (dom.style.cursor === 'grab' || dom.style.cursor === 'grabbing')) {
        dom.style.cursor = ''
      }
    }
  }, [immDragLookEnabled, maqOrbitEnabled, freeOrbit, gl])

  useEffect(() => {
    return () => {
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.clearViewOffset()
      }
    }
  }, [camera])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const damp = 1 - Math.exp(-dt * 7.2)

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetOffsetX = !freeOrbit && guideOpen && size.width >= 1024 ? 190 : 0
      currentOffsetX.current = THREE.MathUtils.lerp(currentOffsetX.current, targetOffsetX, damp)
      if (Math.abs(currentOffsetX.current) > 0.5) {
        camera.setViewOffset(size.width, size.height, currentOffsetX.current, 0, size.width, size.height)
      } else if (camera.view?.enabled) {
        camera.clearViewOffset()
      }
    }

    if (freeOrbit) {
      const lookDamp = 1 - Math.exp(-dt * 14.0)
      walkEuler.current.y = THREE.MathUtils.lerp(walkEuler.current.y, walkTargetYaw.current, lookDamp)
      walkEuler.current.x = THREE.MathUtils.lerp(walkEuler.current.x, walkTargetPitch.current, lookDamp)

      // Horizontal ground velocity with realistic acceleration & floor friction
      const maxSpeed = walkInputState.fast ? 4.8 : 2.65
      fwdVec.current.set(0, 0, -1).applyEuler(new THREE.Euler(0, walkEuler.current.y, 0, 'YXZ')).normalize()
      rightVec.current.set(1, 0, 0).applyEuler(new THREE.Euler(0, walkEuler.current.y, 0, 'YXZ')).normalize()

      moveVec.current.set(0, 0, 0)
      if (walkInputState.forward) moveVec.current.add(fwdVec.current)
      if (walkInputState.backward) moveVec.current.sub(fwdVec.current)
      if (walkInputState.right) moveVec.current.add(rightVec.current)
      if (walkInputState.left) moveVec.current.sub(rightVec.current)

      const hasInput = moveVec.current.lengthSq() > 0.0001
      if (hasInput) {
        moveVec.current.normalize().multiplyScalar(maxSpeed)
      }

      const accelDamp = 1 - Math.exp(-dt * (hasInput ? 11.5 : 10.0))
      walkVelXZ.current.x = THREE.MathUtils.lerp(walkVelXZ.current.x, moveVec.current.x, accelDamp)
      walkVelXZ.current.y = THREE.MathUtils.lerp(walkVelXZ.current.y, moveVec.current.z, accelDamp)

      const prevX = camera.position.x
      const prevZ = camera.position.z
      const proposedX = prevX + walkVelXZ.current.x * dt
      const proposedZ = prevZ + walkVelXZ.current.y * dt
      const [resolvedX, resolvedZ] = resolveFloorCollisions(proposedX, proposedZ)
      camera.position.x = resolvedX
      camera.position.z = resolvedZ

      // Update active room zone (Room A vs Room B — exclude Compact Control Room at Z <= 1.35!)
      const inZoneB = resolvedX >= 10.2 && resolvedZ > 1.35
      setCurrentWalkZone(inZoneB ? 'B' : 'A')
      const localBX = resolvedX - ROOM_B_OFFSET[0]
      const localBZ = resolvedZ - ROOM_B_OFFSET[2]
      const onRoomBFloor = Math.abs(localBX) <= 4.0 && Math.abs(localBZ) <= 4.0
      roomBWalkerRef.current.active = onRoomBFloor
      if (onRoomBFloor) {
        roomBWalkerRef.current.x = THREE.MathUtils.clamp(localBX / 4.0, -1, 1)
        roomBWalkerRef.current.z = THREE.MathUtils.clamp(-localBZ / 4.0, -1, 1)
      }

      // Actual ground speed after wall/obstacle sliding
      const actualSpeed = Math.hypot(resolvedX - prevX, resolvedZ - prevZ) / Math.max(dt, 0.0001)

      // Ground elevation solver (Flat main hall floor + 4-tier cinema seating steps)
      const floorY = getFloorSurfaceY(resolvedX, resolvedZ)

      // Jump impulse when grounded (Space key)
      if (walkInputState.up && walkGrounded.current) {
        walkVelY.current = 4.6
        walkGrounded.current = false
      }

      // Gravity & smooth step-up physics
      if (!walkGrounded.current || walkFeetY.current > floorY + 0.015) {
        walkVelY.current -= 15.5 * dt
        walkFeetY.current += walkVelY.current * dt
        if (walkFeetY.current <= floorY) {
          const impact = Math.min(0.11, Math.abs(walkVelY.current) * 0.016)
          walkLandingDip.current = -impact
          walkFeetY.current = floorY
          walkVelY.current = 0
          walkGrounded.current = true
        }
      } else {
        // Smooth stair climb onto 4-tier bleachers
        walkFeetY.current = THREE.MathUtils.lerp(walkFeetY.current, floorY, 1 - Math.exp(-dt * 14.0))
        walkVelY.current = 0
        walkGrounded.current = true
      }

      // Recover soft landing dip
      walkLandingDip.current = THREE.MathUtils.lerp(walkLandingDip.current, 0, 1 - Math.exp(-dt * 11.0))

      // Subtle natural human footstep head-bob while walking on the floor
      let bobY = 0
      let bobRoll = 0
      if (walkGrounded.current && actualSpeed > 0.18) {
        const pace = walkInputState.fast ? 11.5 : 8.4
        walkStepPhase.current += dt * pace * Math.min(1.25, actualSpeed / 2.4)
        const amp = Math.min(1.0, actualSpeed / 2.5)
        bobY = Math.sin(walkStepPhase.current * 2.0) * 0.024 * amp
        bobRoll = Math.sin(walkStepPhase.current) * 0.0045 * amp
      }

      walkEuler.current.z = THREE.MathUtils.lerp(walkEuler.current.z, bobRoll, 1 - Math.exp(-dt * 12.0))
      camera.quaternion.setFromEuler(walkEuler.current)

      const targetEyeY = Math.min(4.45, walkFeetY.current + EYE_HEIGHT + walkLandingDip.current + bobY)
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetEyeY, 1 - Math.exp(-dt * 18.0))

      if (camera instanceof THREE.PerspectiveCamera) {
        const targetFov = walkInputState.fast && actualSpeed > 2.8 ? 57 : 54
        const nextFov = THREE.MathUtils.lerp(camera.fov, targetFov, damp)
        if (Math.abs(nextFov - camera.fov) > 0.02) {
          camera.fov = nextFov
          camera.updateProjectionMatrix()
        }
      }
      return
    }

    roomBWalkerRef.current.active = false

    const useWsZoom = activeScene === 4 && workstationZoom !== 'dual'
    const useMaqSide = activeScene === 2 && maquetteCamAngle === 'side_3d'
    const useWallSensors = activeScene === 3 && interactiveCamAngle === 'wall_sensors'
    const useImmSub = activeScene === 5 && immersiveSubView !== 'scroll'

    if (useImmSub) {
      const iv = IMMERSIVE_SUBVIEWS[immersiveSubView]
      desiredPos.current.set(...iv.pos)
      desiredTgt.current.set(...iv.tgt)
    } else if (maqOrbitEnabled && maqOrbitActive.current) {
      const orbitDamp = 1 - Math.exp(-dt * 11.5)
      maqSmoothAzimuth.current = THREE.MathUtils.lerp(maqSmoothAzimuth.current, maqTargetAzimuth.current, orbitDamp)
      maqSmoothElev.current = THREE.MathUtils.lerp(maqSmoothElev.current, maqTargetElev.current, orbitDamp)
      const cosE = Math.cos(maqSmoothElev.current)
      const r = maqOrbitRadius.current
      const ox = Math.sin(maqSmoothAzimuth.current) * cosE * r
      const oy = Math.sin(maqSmoothElev.current) * r
      const oz = Math.cos(maqSmoothAzimuth.current) * cosE * r
      // Keep camera comfortably inside the hall (never crossing behind the 180° screen at Z = -3.6!)
      desiredPos.current.set(
        THREE.MathUtils.clamp(ox, -6.4, 6.4),
        THREE.MathUtils.clamp(1.15 + oy, 1.38, 4.55),
        THREE.MathUtils.clamp(1.45 + oz, -2.65, 6.4),
      )
      desiredTgt.current.set(0.0, 1.15, 1.45)
    } else if (useMaqSide) {
      desiredPos.current.set(...MAQUETTE_SIDE_VIEW.pos)
      desiredTgt.current.set(...MAQUETTE_SIDE_VIEW.tgt)
    } else if (useWallSensors) {
      desiredPos.current.set(...WALL_SENSORS_VIEW.pos)
      desiredTgt.current.set(...WALL_SENSORS_VIEW.tgt)
    } else {
      const src = useWsZoom ? subCamRef.current : gsapCameraRig
      const isStd = activeScene === 1 && projectorLensType === 'standard_throw'
      const isOverview = activeProjectorFocus === 'all'
      const stdPullZ = isStd ? (isOverview ? 1.3 : 2.1) : 0.0
      const stdPullY = isStd ? (isOverview ? -0.45 : 0.0) : 0.0
      // Subtle organic Steadicam breathing when stationary (disabled in reduced-motion or active dragging)
      const tNow = performance.now() * 0.001
      const allowBreath = !maqDragging.current && !immDragging.current && activeScene !== 4
      const breathX = allowBreath ? Math.sin(tNow * 0.42) * 0.014 : 0
      const breathY = allowBreath ? Math.cos(tNow * 0.58) * 0.010 : 0
      desiredPos.current.set(src.posX + breathX, src.posY + stdPullY + breathY, src.posZ + stdPullZ)
      desiredTgt.current.set(src.tgtX, src.tgtY, src.tgtZ)
    }

    camera.position.lerp(desiredPos.current, damp)

    const hasDragLookOffset =
      immDragLookEnabled &&
      (immDragging.current ||
        Math.abs(immTargetYaw.current) > 0.001 ||
        Math.abs(immTargetPitch.current) > 0.001 ||
        Math.abs(immSmoothYaw.current) > 0.001 ||
        Math.abs(immSmoothPitch.current) > 0.001)

    if (hasDragLookOffset) {
      // Smooth 360° spherical look-around from ANY scroll position (zero gimbal cut-through on fast spins!)
      const dirX = desiredTgt.current.x - desiredPos.current.x
      const dirY = desiredTgt.current.y - desiredPos.current.y
      const dirZ = desiredTgt.current.z - desiredPos.current.z
      const baseYaw = Math.atan2(-dirX, -dirZ)
      const basePitch = Math.atan2(dirY, Math.max(Math.hypot(dirX, dirZ), 0.0001))

      if (immBaseYawSmooth.current === null || immBasePitchSmooth.current === null) {
        const curDir = smoothTarget.current.clone().sub(camera.position)
        immBaseYawSmooth.current = Math.atan2(-curDir.x, -curDir.z)
        immBasePitchSmooth.current = Math.atan2(curDir.y, Math.max(Math.hypot(curDir.x, curDir.z), 0.0001))
      }

      const yawDelta = Math.atan2(
        Math.sin(baseYaw - immBaseYawSmooth.current),
        Math.cos(baseYaw - immBaseYawSmooth.current),
      )
      immBaseYawSmooth.current += yawDelta * damp
      immBasePitchSmooth.current = THREE.MathUtils.lerp(immBasePitchSmooth.current, basePitch, damp)

      const lookDamp = 1 - Math.exp(-dt * 12.0)
      immSmoothYaw.current = THREE.MathUtils.lerp(immSmoothYaw.current, immTargetYaw.current, lookDamp)
      immSmoothPitch.current = THREE.MathUtils.lerp(immSmoothPitch.current, immTargetPitch.current, lookDamp)

      const finalYaw = immBaseYawSmooth.current + immSmoothYaw.current
      const finalPitch = THREE.MathUtils.clamp(immBasePitchSmooth.current + immSmoothPitch.current, -1.28, 1.28)
      const cosP = Math.cos(finalPitch)
      const lookX = camera.position.x - Math.sin(finalYaw) * cosP * 4.0
      const lookY = camera.position.y + Math.sin(finalPitch) * 4.0
      const lookZ = camera.position.z - Math.cos(finalYaw) * cosP * 4.0

      smoothTarget.current.set(lookX, lookY, lookZ)
      camera.lookAt(smoothTarget.current)
    } else {
      immBaseYawSmooth.current = null
      immBasePitchSmooth.current = null
      immSmoothYaw.current = THREE.MathUtils.lerp(immSmoothYaw.current, 0, damp)
      immSmoothPitch.current = THREE.MathUtils.lerp(immSmoothPitch.current, 0, damp)
      smoothTarget.current.lerp(desiredTgt.current, damp)
      camera.lookAt(smoothTarget.current)
    }

    if (camera instanceof THREE.PerspectiveCamera) {
      const stdFovBoost =
        activeScene === 1 && projectorLensType === 'standard_throw' && activeProjectorFocus === 'all'
          ? 5
          : 0
      const targetFov = useImmSub
        ? IMMERSIVE_SUBVIEWS[immersiveSubView].fov
        : useMaqSide
          ? MAQUETTE_SIDE_VIEW.fov
          : useWallSensors
            ? WALL_SENSORS_VIEW.fov
            : (useWsZoom ? subCamRef.current.fov : gsapCameraRig.fov + stdFovBoost)
      const nextFov = THREE.MathUtils.lerp(camera.fov, targetFov, damp)
      if (Math.abs(nextFov - camera.fov) > 0.02) {
        camera.fov = nextFov
        camera.updateProjectionMatrix()
      }
    }
  })

  return null
}

// World-space ceiling pull-back deltas when switching from Short-Throw (~2.0m, TR 0.6)
// to Standard / Long-Throw (~4.2m, TR 1.4) so all 4 projectors glide smoothly on ceiling rails!
const STANDARD_THROW_DELTAS: [number, number, number][] = [
  [0.1, 0.0, 2.1],
  [0.15, 0.0, 2.2],
  [-0.15, 0.0, 2.2],
  [-0.1, 0.0, 2.1],
]

const PROJ_HOTSPOT_IDS = ['proj-1', 'proj-2', 'proj-3', 'proj-4'] as const

function getHotspotPos(
  hsId: string,
  basePos: [number, number, number],
  lensType: 'short_throw' | 'standard_throw',
): [number, number, number] {
  if (lensType !== 'standard_throw') return basePos
  const idx = PROJ_HOTSPOT_IDS.indexOf(hsId as (typeof PROJ_HOTSPOT_IDS)[number])
  if (idx < 0) return basePos
  const d = STANDARD_THROW_DELTAS[idx]
  return [basePos[0] + d[0], basePos[1] + d[1], basePos[2] + d[2]]
}

const PLAZA_SPOTLIGHT_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uActive;
  uniform vec2 uZone0;
  uniform vec2 uZone1;
  uniform vec2 uZone2;
  uniform vec2 uZone3;
  uniform vec3 uCol0;
  uniform vec3 uCol1;
  uniform vec3 uCol2;
  uniform vec3 uCol3;
  uniform float uRadius;
  uniform int uActiveIdx;
  varying vec2 vWorldXZ;

  void evalZone(
    vec2 pos,
    vec3 zCol,
    bool isSel,
    inout float minKeep,
    inout vec3 litAcc,
    inout float alphaAcc
  ) {
    float r = isSel ? uRadius * 1.15 : uRadius * 0.85;
    float d = length(vWorldXZ - pos);
    // Keep this zone bright through the dark mask!
    float localMask = smoothstep(r * 0.72, r * 1.25, d);
    minKeep = min(minKeep, localMask);

    float angle = atan(vWorldXZ.y - pos.y, vWorldXZ.x - pos.x);
    float dots = pow(0.5 + 0.5 * cos(angle * 28.0 - uTime * (isSel ? 2.1 : 1.1)), 9.0);
    float ringLine = exp(-pow((d - r) / 0.015, 2.0));
    float centerDot = exp(-pow(d / 0.045, 2.0));
    float innerGlow = exp(-pow(d / (r * 0.75), 2.0)) * (isSel ? 0.36 : 0.16);
    float pulse = isSel
      ? exp(-pow((d - r * (0.95 + 0.35 * fract(uTime * 0.5))) / 0.014, 2.0)) * (1.0 - fract(uTime * 0.5))
      : 0.0;

    float boost = isSel ? 1.35 : 0.72;
    litAcc += zCol * (innerGlow + centerDot * 0.95 + ringLine * (0.30 + 1.55 * dots) + pulse * 0.65) * boost;
    alphaAcc = max(alphaAcc, (centerDot * 0.85 + ringLine * (0.45 + 0.50 * dots) + pulse * 0.45) * (isSel ? 1.0 : 0.75));
  }

  void main() {
    if (uActive < 0.01) discard;
    float outsideMask = 1.0;
    vec3 litAcc = vec3(0.0);
    float alphaAcc = 0.0;

    evalZone(uZone0, uCol0, uActiveIdx == 0, outsideMask, litAcc, alphaAcc);
    evalZone(uZone1, uCol1, uActiveIdx == 1, outsideMask, litAcc, alphaAcc);
    evalZone(uZone2, uCol2, uActiveIdx == 2, outsideMask, litAcc, alphaAcc);
    evalZone(uZone3, uCol3, uActiveIdx == 3, outsideMask, litAcc, alphaAcc);

    vec3 darkShadow = vec3(0.014, 0.022, 0.040);
    vec3 col = mix(litAcc, darkShadow, outsideMask) + litAcc * 0.65;
    float alpha = max(outsideMask * 0.86, alphaAcc) * uActive;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.96));
  }
`

const PLAZA_SPOTLIGHT_VERT = /* glsl */ `
  varying vec2 vWorldXZ;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldXZ = wp.xz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const SPARKLE_VERT = /* glsl */ `
  attribute float aPhase;
  attribute float aSize;
  uniform float uTime;
  varying float vTwinkle;
  void main() {
    vec3 p = position;
    float lift = fract(aPhase + uTime * 0.22);
    p.y += lift * 0.16;
    vTwinkle = sin(lift * 3.14159265) * (0.55 + 0.45 * sin(uTime * 5.2 + aPhase * 28.0));
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * (22.0 / max(1.0, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;
  }
`

const SPARKLE_FRAG = /* glsl */ `
  uniform vec3 uColor;
  varying float vTwinkle;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float core = exp(-d * d * 18.0);
    gl_FragColor = vec4(uColor * 1.45 + vec3(0.35), core * vTwinkle);
  }
`

const MAQUETTE_LINE_VERT = /* glsl */ `
  attribute float aProgress;
  attribute float aSpeed;
  attribute float aPhase;
  attribute vec3 aColor;
  varying float vProgress;
  varying float vSpeed;
  varying float vPhase;
  varying vec3 vColor;
  void main() {
    vProgress = aProgress;
    vSpeed = aSpeed;
    vPhase = aPhase;
    vColor = aColor;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const MAQUETTE_LINE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  varying float vProgress;
  varying float vSpeed;
  varying float vPhase;
  varying vec3 vColor;

  void main() {
    // Base subtle architectural trace + bright travelling light comet with long tail
    float p = fract(vProgress - uTime * vSpeed + vPhase);
    float tail = pow(1.0 - p, 5.0);
    float head = exp(-pow(p * 18.0, 2.0));
    float p2 = fract(vProgress - uTime * vSpeed + vPhase + 0.5);
    float tail2 = pow(1.0 - p2, 6.0) * 0.65;
    float head2 = exp(-pow(p2 * 22.0, 2.0)) * 0.7;

    float glow = 0.20 + tail * 0.95 + head * 1.65 + tail2 + head2;
    vec3 col = vColor * glow + vec3(0.45, 0.52, 0.60) * (head * 0.65);
    float alpha = clamp((0.26 + tail * 0.7 + head + tail2 * 0.6) * uIntensity, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`

// Exact millimeter footprints extracted from projection_room_4proj.blend (Three.js world X, Z)
const MAQUETTE_TOWER_FOOTPRINTS: [number, number, number, number][] = [
  [-0.36, 0.36, 1.05, 1.57],   // Tower 1 Landmark
  [-1.29, -0.67, 1.11, 1.59],  // Tower 2 West
  [0.65, 1.31, 1.13, 1.61],    // Tower 3 East
]

const MAQUETTE_BLOCK_FOOTPRINTS: [number, number, number, number][] = [
  [-1.70, -1.22, 1.87, 2.19],
  [-1.11, -0.65, 1.97, 2.25],
  [-0.48, 0.04, 1.99, 2.27],
  [0.20, 0.68, 1.96, 2.26],
  [0.85, 1.39, 1.92, 2.22],
  [1.37, 1.71, 1.40, 1.86],
  [-1.71, -1.37, 1.01, 1.53],
  [-1.68, -1.16, 0.56, 0.86],
  [-0.90, -0.34, 0.53, 0.81],
  [-0.03, 0.55, 0.53, 0.81],
  [0.97, 1.51, 0.56, 0.86],
]

function MaquetteLightLines() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: MAQUETTE_LINE_VERT,
        fragmentShader: MAQUETTE_LINE_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uIntensity: { value: 0.45 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )

  const geometry = useMemo(() => {
    const positions: number[] = []
    const progresses: number[] = []
    const speeds: number[] = []
    const phases: number[] = []
    const colors: number[] = []

    const Y_ROAD = 0.593
    const Y_BLDG = 0.595
    const gold = new THREE.Color('#f2cd87')
    const cyan = new THREE.Color('#67d4ff')
    const emerald = new THREE.Color('#3ee8b0')

    const addPolyline = (
      pts: [number, number, number][],
      color: THREE.Color,
      speed: number,
      phase: number,
      halfWidth: number,
    ) => {
      // Subdivide each segment into ribbon quads so lines look crisp & bright on WebGL (where lineWidth > 1 is ignored on Windows!)
      const segLens: number[] = []
      let totalLen = 0
      for (let i = 0; i < pts.length - 1; i++) {
        const dx = pts[i + 1][0] - pts[i][0]
        const dz = pts[i + 1][2] - pts[i][2]
        const l = Math.hypot(dx, dz)
        segLens.push(l)
        totalLen += l
      }
      if (totalLen < 0.0001) return

      let accum = 0
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i]
        const b = pts[i + 1]
        const len = segLens[i]
        const steps = Math.max(2, Math.ceil(len / 0.10))
        const dx = (b[0] - a[0]) / len
        const dz = (b[2] - a[2]) / len
        // Perpendicular in XZ plane
        const px = -dz * halfWidth
        const pz = dx * halfWidth

        for (let s = 0; s < steps; s++) {
          const f0 = s / steps
          const f1 = (s + 1) / steps
          const x0 = a[0] + (b[0] - a[0]) * f0
          const z0 = a[2] + (b[2] - a[2]) * f0
          const y0 = a[1]
          const x1 = a[0] + (b[0] - a[0]) * f1
          const z1 = a[2] + (b[2] - a[2]) * f1
          const y1 = b[1]

          const pr0 = (accum + len * f0) / totalLen
          const pr1 = (accum + len * f1) / totalLen

          // 2 triangles forming a thin glowing light ribbon on the plaza surface
          const verts: [number, number, number, number][] = [
            [x0 - px, y0, z0 - pz, pr0],
            [x0 + px, y0, z0 + pz, pr0],
            [x1 + px, y1, z1 + pz, pr1],
            [x0 - px, y0, z0 - pz, pr0],
            [x1 + px, y1, z1 + pz, pr1],
            [x1 - px, y1, z1 - pz, pr1],
          ]
          for (const [vx, vy, vz, pr] of verts) {
            positions.push(vx, vy, vz)
            progresses.push(pr)
            speeds.push(speed)
            phases.push(phase)
            colors.push(color.r, color.g, color.b)
          }
        }
        accum += len
      }
    }

    const addRectLoop = (
      x0: number,
      x1: number,
      z0: number,
      z1: number,
      y: number,
      margin: number,
      color: THREE.Color,
      speed: number,
      phase: number,
      halfWidth: number,
    ) => {
      const lx0 = x0 - margin
      const lx1 = x1 + margin
      const lz0 = z0 - margin
      const lz1 = z1 + margin
      addPolyline(
        [
          [lx0, y, lz0],
          [lx1, y, lz0],
          [lx1, y, lz1],
          [lx0, y, lz1],
          [lx0, y, lz0],
        ],
        color,
        speed,
        phase,
        halfWidth,
      )
    }

    // 1. Animated Glowing Road Network (Dual-lane traffic light trails along the actual maquette roads!)
    // Main East-West Boulevard (Z = 1.790)
    addPolyline([[-1.82, Y_ROAD, 1.778], [1.82, Y_ROAD, 1.778]], cyan, 0.24, 0.0, 0.011)
    addPolyline([[1.82, Y_ROAD, 1.802], [-1.82, Y_ROAD, 1.802]], gold, 0.20, 0.35, 0.011)
    // Secondary Rear Cross-Avenue behind the 3 towers (Z = 0.94)
    addPolyline([[-1.80, Y_ROAD, 0.935], [1.80, Y_ROAD, 0.935]], cyan, 0.22, 0.18, 0.009)
    addPolyline([[1.80, Y_ROAD, 0.955], [-1.80, Y_ROAD, 0.955]], emerald, 0.18, 0.62, 0.009)
    // West Avenue (X = -0.620)
    addPolyline([[-0.630, Y_ROAD, 0.40], [-0.630, Y_ROAD, 2.50]], gold, 0.26, 0.12, 0.011)
    addPolyline([[-0.610, Y_ROAD, 2.50], [-0.610, Y_ROAD, 0.40]], cyan, 0.23, 0.54, 0.011)
    // East Avenue (X = +0.620)
    addPolyline([[0.610, Y_ROAD, 2.50], [0.610, Y_ROAD, 0.40]], gold, 0.25, 0.28, 0.011)
    addPolyline([[0.630, Y_ROAD, 0.40], [0.630, Y_ROAD, 2.50]], cyan, 0.22, 0.72, 0.011)
    // Outer Urban Ring Road around the whole plaza
    addRectLoop(-1.79, 1.79, 0.41, 2.49, Y_ROAD, 0.0, cyan, 0.11, 0.08, 0.009)

    // 2. Animated Glowing Base Contour Lines chasing tightly around the 3 Hero Towers!
    MAQUETTE_TOWER_FOOTPRINTS.forEach(([x0, x1, z0, z1], idx) => {
      addRectLoop(x0, x1, z0, z1, Y_BLDG, 0.024, gold, 0.28, idx * 0.31, 0.011)
    })

    // 3. Animated Glowing Base Contour Lines chasing tightly around all 11 Surrounding Buildings!
    MAQUETTE_BLOCK_FOOTPRINTS.forEach(([x0, x1, z0, z1], idx) => {
      const col = idx % 2 === 0 ? cyan : emerald
      addRectLoop(x0, x1, z0, z1, Y_BLDG, 0.018, col, 0.26 + (idx % 3) * 0.04, idx * 0.17, 0.008)
    })

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geo.setAttribute('aProgress', new THREE.Float32BufferAttribute(progresses, 1))
    geo.setAttribute('aSpeed', new THREE.Float32BufferAttribute(speeds, 1))
    geo.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1))
    geo.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3))
    return geo
  }, [])

  useEffect(() => {
    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [geometry, material])

  useFrame((state, delta) => {
    const st = useExhibitionStore.getState()
    const anyMaqProj = st.maquetteFaceProjectors.some(Boolean)
    // Brightest & most vivid when scrolled onto Scene 03 (Sa bàn), subtle ambient glow on Scene 01/02/05/Walk,
    // and smoothly dimmed when focusing an amenity spotlight so the sparkling amenity zone stays the hero!
    const targetIntensity = !anyMaqProj
      ? 0.0
      : st.activeAmenityId
        ? 0.22
        : st.activeScene === 2
          ? 1.15
          : st.activeScene === 0 || st.activeScene === 3 || st.freeOrbit
            ? 0.58
            : 0.35
    material.uniforms.uTime.value = state.clock.elapsedTime
    material.uniforms.uIntensity.value = THREE.MathUtils.lerp(
      material.uniforms.uIntensity.value,
      targetIntensity,
      Math.min(delta * 6.0, 1),
    )
  })

  return <mesh geometry={geometry} material={material} renderOrder={4} raycast={() => {}} />
}

function MaquetteAmenityZones() {
  const activeAmenityId = useExhibitionStore((s) => s.activeAmenityId)
  const activeScene = useExhibitionStore((s) => s.activeScene)
  const freeOrbit = useExhibitionStore((s) => s.freeOrbit)
  const setActiveAmenity = useExhibitionStore((s) => s.setActiveAmenity)
  const orbitDotsRef = useRef<THREE.Points>(null)

  const activeIdx = AMENITY_ZONES.findIndex((z) => z.id === activeAmenityId)
  const activeZone = activeIdx >= 0 ? AMENITY_ZONES[activeIdx] : null
  const showMarkers = activeAmenityId !== null || activeScene === 3 || activeScene === 2 || freeOrbit

  // Plaza dark-mask + ALL 4 sparkling dotted amenity rings simultaneously!
  const plazaMaskMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PLAZA_SPOTLIGHT_VERT,
        fragmentShader: PLAZA_SPOTLIGHT_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uActive: { value: 0 },
          uZone0: { value: new THREE.Vector2(AMENITY_ZONES[0].maquettePos[0], AMENITY_ZONES[0].maquettePos[2]) },
          uZone1: { value: new THREE.Vector2(AMENITY_ZONES[1].maquettePos[0], AMENITY_ZONES[1].maquettePos[2]) },
          uZone2: { value: new THREE.Vector2(AMENITY_ZONES[2].maquettePos[0], AMENITY_ZONES[2].maquettePos[2]) },
          uZone3: { value: new THREE.Vector2(AMENITY_ZONES[3].maquettePos[0], AMENITY_ZONES[3].maquettePos[2]) },
          uCol0: { value: new THREE.Color(AMENITY_ZONES[0].accent) },
          uCol1: { value: new THREE.Color(AMENITY_ZONES[1].accent) },
          uCol2: { value: new THREE.Color(AMENITY_ZONES[2].accent) },
          uCol3: { value: new THREE.Color(AMENITY_ZONES[3].accent) },
          uRadius: { value: 0.24 },
          uActiveIdx: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
      }),
    [],
  )

  // Sparkling pinpoint micro-dots orbiting the zone perimeter + rising inside the highlighted amenity zone
  const sparkleGeo = useMemo(() => {
    const ringCount = 44
    const innerCount = 28
    const total = ringCount + innerCount
    const positions = new Float32Array(total * 3)
    const phases = new Float32Array(total)
    const sizes = new Float32Array(total)

    for (let i = 0; i < ringCount; i++) {
      const a = (i / ringCount) * Math.PI * 2
      const jitterR = 0.96 + ((i * 37) % 10) * 0.009
      positions[i * 3] = Math.cos(a) * jitterR
      positions[i * 3 + 1] = 0.012
      positions[i * 3 + 2] = Math.sin(a) * jitterR
      phases[i] = (i * 0.173) % 1
      sizes[i] = i % 3 === 0 ? 1.55 : 1.05
    }
    for (let j = 0; j < innerCount; j++) {
      const idx = ringCount + j
      const a = ((j * 137.5) * Math.PI) / 180
      const r = Math.sqrt((j + 0.5) / innerCount) * 0.85
      positions[idx * 3] = Math.cos(a) * r
      positions[idx * 3 + 1] = 0.015
      positions[idx * 3 + 2] = Math.sin(a) * r
      phases[idx] = (j * 0.291) % 1
      sizes[idx] = 0.9 + (j % 3) * 0.35
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    return geo
  }, [])

  const sparkleMats = useMemo(
    () =>
      AMENITY_ZONES.map(
        (z) =>
          new THREE.ShaderMaterial({
            vertexShader: SPARKLE_VERT,
            fragmentShader: SPARKLE_FRAG,
            uniforms: {
              uTime: { value: 0 },
              uColor: { value: new THREE.Color(z.accent) },
            },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
      ),
    [],
  )

  useEffect(() => {
    return () => {
      plazaMaskMat.dispose()
      sparkleGeo.dispose()
      sparkleMats.forEach((m) => m.dispose())
    }
  }, [plazaMaskMat, sparkleGeo, sparkleMats])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const lerp = Math.min(delta * 7.0, 1)
    plazaMaskMat.uniforms.uTime.value = t
    plazaMaskMat.uniforms.uActive.value = THREE.MathUtils.lerp(
      plazaMaskMat.uniforms.uActive.value,
      activeZone ? 1.0 : 0.0,
      lerp,
    )
    if (activeZone) {
      plazaMaskMat.uniforms.uActiveIdx.value = activeIdx
      sparkleMats.forEach((m) => {
        m.uniforms.uTime.value = t
      })
      if (orbitDotsRef.current) {
        orbitDotsRef.current.rotation.y = t * 0.28
      }
    }
  })

  if (!showMarkers) return null

  return (
    <group>
      {/* Full maquette plaza dark projection mask revealing ALL 4 sparkling dotted amenity zones simultaneously! */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0.0, 0.588, 1.45]}
        material={plazaMaskMat}
        raycast={() => {}}
      >
        <planeGeometry args={[3.74, 2.19]} />
      </mesh>

      {/* 4 clickable sparkling micro-dot amenity clusters right on the open maquette plaza around the buildings */}
      {AMENITY_ZONES.map((zone, idx) => {
        const isActive = zone.id === activeAmenityId
        return (
          <group key={zone.id} position={zone.maquettePos}>
            <mesh
              name={`AmenityZone_${zone.id}`}
              rotation={[-Math.PI / 2, 0, 0]}
              onPointerDown={(e) => {
                e.stopPropagation()
                setActiveAmenity(zone.id)
              }}
            >
              <circleGeometry args={[zone.radius * 1.15, 24]} />
              <meshBasicMaterial transparent opacity={0.0} depthWrite={false} />
            </mesh>
            {activeZone && (
              <points
                ref={isActive ? orbitDotsRef : undefined}
                scale={[zone.radius * (isActive ? 1.15 : 0.85), isActive ? 1.0 : 0.55, zone.radius * (isActive ? 1.15 : 0.85)]}
                geometry={sparkleGeo}
                material={sparkleMats[idx]}
                raycast={() => {}}
              />
            )}
          </group>
        )
      })}
    </group>
  )
}

function SceneGpuWarmup() {
  const { gl, scene, camera } = useThree()
  const boot = useExhibitionStore((s) => s.bootCheckpoints)
  const sceneReady = useExhibitionStore((s) => s.sceneReady)
  const markBootCheckpoint = useExhibitionStore((s) => s.markBootCheckpoint)
  const setSceneReady = useExhibitionStore((s) => s.setSceneReady)

  const compiledRef = useRef(false)
  const warmupFramesRef = useRef(0)
  const [fallbackArmed, setFallbackArmed] = useState(false)

  // Hard safety timeout: once Room A GLB is mounted, never keep user behind loader longer than 5.0s
  useEffect(() => {
    if (!boot.roomAModel || sceneReady) return
    const timer = window.setTimeout(() => setFallbackArmed(true), 5000)
    return () => window.clearTimeout(timer)
  }, [boot.roomAModel, sceneReady])

  const assetsReady =
    boot.roomAModel &&
    ((boot.roomBModel && boot.videoReady && boot.art2DReady && boot.pano360Ready) || fallbackArmed)

  useEffect(() => {
    if (!assetsReady || compiledRef.current || sceneReady) return
    let rafId = 0
    rafId = window.requestAnimationFrame(() => {
      try {
        // Pre-compile all WebGL shaders (Room A + Room B + Reflector + Environment) behind the opaque curtain!
        gl.compile(scene, camera)
      } catch {
        // Ignore if WebGL context is busy; frames below will still warm up shaders
      }
      compiledRef.current = true
    })
    return () => window.cancelAnimationFrame(rafId)
  }, [assetsReady, gl, scene, camera, sceneReady])

  useFrame(() => {
    if (sceneReady || !compiledRef.current) return
    warmupFramesRef.current += 1
    // Allow 3 real frames to flush GPU texture uploads & PMREM cubemap before lifting the curtain
    if (warmupFramesRef.current >= 3) {
      markBootCheckpoint('shadersCompiled')
      setSceneReady(true)
    }
  })

  return null
}

const DUST_VERT = /* glsl */ `
  attribute float aPhase;
  attribute float aSize;
  uniform float uTime;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.22 + aPhase * 6.2831) * 0.28;
    p.y += cos(uTime * 0.18 + aPhase * 11.4) * 0.18;
    p.z += sin(uTime * 0.15 + aPhase * 8.9) * 0.22;
    vAlpha = 0.45 + 0.55 * sin(uTime * 1.1 + aPhase * 19.0);
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * (18.0 / max(1.5, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;
  }
`

const DUST_FRAG = /* glsl */ `
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = exp(-d * d * 14.0);
    vec3 col = mix(vec3(0.62, 0.86, 1.0), vec3(0.96, 0.82, 0.56), vAlpha);
    gl_FragColor = vec4(col, soft * vAlpha * uOpacity);
  }
`

function AtmosphericLightDust() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: DUST_VERT,
        fragmentShader: DUST_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0.18 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )

  const geometry = useMemo(() => {
    const count = 150
    const positions = new Float32Array(count * 3)
    const phases = new Float32Array(count)
    const sizes = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      // Deterministic golden-ratio low-discrepancy distribution inside the cinema beam hall
      const u1 = ((i * 0.6180339887) % 1)
      const u2 = ((i * 0.3819660113 + 0.17) % 1)
      const u3 = ((i * 0.7548776662 + 0.31) % 1)
      positions[i * 3] = (u1 - 0.5) * 12.6
      positions[i * 3 + 1] = 1.05 + u2 * 3.25
      positions[i * 3 + 2] = -3.1 + u3 * 7.8
      phases[i] = u3
      sizes[i] = 1.15 + (i % 4) * 0.45
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    return geo
  }, [])

  useEffect(() => {
    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [geometry, material])

  useFrame((state, delta) => {
    const st = useExhibitionStore.getState()
    const visibleHall = st.activeScene !== 4 && st.activeScene !== 5
    const targetOp = !visibleHall ? 0.0 : st.activeScene === 1 || st.activeScene === 2 ? 0.34 : 0.18
    material.uniforms.uTime.value = state.clock.elapsedTime
    material.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      material.uniforms.uOpacity.value,
      targetOp,
      Math.min(delta * 4.0, 1),
    )
  })

  return <points geometry={geometry} material={material} renderOrder={8} raycast={() => {}} />
}

export function ExhibitionRoomScene() {
  // v=18: Dark acoustic Control Room (walnut slats + bias LED), South-hinged door (0 occlusion), clear GL sightlines!
  const { scene } = useGLTF(`${import.meta.env.BASE_URL}models/projection_room_4proj.glb?v=18`)
  const currentWalkZone = useExhibitionStore((s) => s.currentWalkZone)
  const basaltTiles = useMemo(() => createBasaltTileTextures(), [])
  useEffect(() => {
    return () => {
      basaltTiles.map.dispose()
      basaltTiles.roughnessMap.dispose()
    }
  }, [basaltTiles])
  const markBootCheckpoint = useExhibitionStore((s) => s.markBootCheckpoint)

  useEffect(() => {
    markBootCheckpoint('roomAModel')
    // Quietly warm up amenity gallery thumbnails in browser cache during initial load
    AMENITY_ZONES.forEach((z) => {
      const img = new Image()
      img.decoding = 'async'
      img.src = z.imageUrl
    })
  }, [markBootCheckpoint])

  const activeScene = useExhibitionStore((s) => s.activeScene)
  const activeProjectorFocus = useExhibitionStore((s) => s.activeProjectorFocus)
  const scrollProgress = useExhibitionStore((s) => s.scrollProgress)
  const freeOrbit = useExhibitionStore((s) => s.freeOrbit)
  const studioLight = useExhibitionStore((s) => s.studioLight)
  const projectorLensType = useExhibitionStore((s) => s.projectorLensType)
  const activeProjectors = useExhibitionStore((s) => s.activeProjectors)
  const activeAmenityId = useExhibitionStore((s) => s.activeAmenityId)
  const showSensors = useExhibitionStore((s) => s.showSensors)
  const showHotspots = useExhibitionStore((s) => s.showHotspots)
  const selectedHotspotId = useExhibitionStore((s) => s.selectedHotspotId)
  const hoveredHotspotId = useExhibitionStore((s) => s.hoveredHotspotId)

  const selectHotspot = useExhibitionStore((s) => s.selectHotspot)
  const hoverHotspot = useExhibitionStore((s) => s.hoverHotspot)
  const triggerScreenTouch = useExhibitionStore((s) => s.triggerScreenTouch)
  const triggerSensorReaction = useExhibitionStore((s) => s.triggerSensorReaction)
  const cycleMaquetteMode = useExhibitionStore((s) => s.cycleMaquetteMode)
  const selectKioskAction = useExhibitionStore((s) => s.selectKioskAction)
  const setActiveAmenity = useExhibitionStore((s) => s.setActiveAmenity)

  const touchStartRef = useRef(-10)
  const maqPulseStartRef = useRef(-10)
  const lastTouchIdRef = useRef(0)
  const lastMaqIdRef = useRef(0)
  const lastCanvasUpdateRef = useRef(0)

  const liveRenderers = useMemo(() => {
    const calibration = createCalibrationGridTexture()
    calibration.flipY = false
    const blendOverlay = createEdgeBlendOverlayTexture()
    blendOverlay.flipY = false
    return {
      promo: new ArchitecturalPromoCanvas(),
      amenities: new AmenitiesGalleryCanvas(),
      resolume: new ResolumeMonitorCanvas(),
      madmapper: new MadMapperMonitorCanvas(),
      kiosk: new TouchKioskCanvas(),
      calibration,
      blendOverlay,
    }
  }, [])

  // Mutable ref to the active <video> element created inside StrictMode-safe useEffect
  const realVideoRef = useRef<HTMLVideoElement | null>(null)

  const placeholderTex = useMemo(() => {
    const tex = new THREE.DataTexture(new Uint8Array([12, 18, 30, 255]), 1, 1)
    tex.needsUpdate = true
    return tex
  }, [])

  // ONE unified physically-blended seamless 180° wall shader material
  const seamlessWallMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SCREEN_VERT,
        fragmentShader: SEAMLESS_WALL_FRAG,
        uniforms: {
          uArchPromo: { value: liveRenderers.promo.texture },
          uCalibration: { value: liveRenderers.calibration },
          uBlendOverlay: { value: liveRenderers.blendOverlay },
          uRealVideo: { value: placeholderTex },
          uRealVideoReady: { value: 0.0 },
          uArt2D: { value: placeholderTex },
          uArt2DReady: { value: 0.0 },
          uAmenities: { value: liveRenderers.amenities.texture },
          uTime: { value: 0 },
          uMode: { value: 0 },
          uProjPower: { value: new THREE.Vector4(1, 1, 1, 1) },
          uEdgeBlend: { value: 1.0 },
          uShowFootprints: { value: 0.0 },
          uFocusMask: { value: new THREE.Vector4(1, 1, 1, 1) },
          uTouchUV: { value: new THREE.Vector2(0.5, 0.5) },
          uTouchAge: { value: 10 },
          uSensorsActive: { value: 0 },
        },
      }),
    [liveRenderers, placeholderTex],
  )

  // StrictMode-safe lifecycle: creates fresh <video> + VideoTexture + Art Texture on every mount and disposes cleanly on unmount!
  useEffect(() => {
    let disposed = false

    const vid = document.createElement('video')
    vid.src = `${import.meta.env.BASE_URL}media/aetheria_showcase_30s.mp4?v=2`
    vid.muted = true
    vid.loop = true
    vid.playsInline = true
    vid.crossOrigin = 'anonymous'
    vid.preload = 'auto'
    realVideoRef.current = vid

    let videoTex: THREE.VideoTexture | null = null
    const attachVideoTexture = () => {
      if (disposed || videoTex || vid.readyState < 2) return
      const vt = new THREE.VideoTexture(vid)
      vt.colorSpace = THREE.SRGBColorSpace
      vt.minFilter = THREE.LinearFilter
      vt.magFilter = THREE.LinearFilter
      videoTex = vt
      seamlessWallMat.uniforms.uRealVideo.value = vt
      seamlessWallMat.uniforms.uRealVideoReady.value = 1.0
      if (useExhibitionStore.getState().wallMode === 'real_video' && vid.paused) {
        vid.play().catch(() => {})
      }
      markBootCheckpoint('videoReady')
    }
    const handleVideoFallback = () => {
      if (!disposed) markBootCheckpoint('videoReady')
    }
    vid.addEventListener('loadeddata', attachVideoTexture)
    vid.addEventListener('canplay', attachVideoTexture)
    vid.addEventListener('error', handleVideoFallback)
    const videoSafetyTimer = window.setTimeout(handleVideoFallback, 4200)
    vid.load()
    if (vid.readyState >= 2) attachVideoTexture()

    let loadedArt: THREE.Texture | null = null
    const loader = new THREE.TextureLoader()
    loader.load(
      `${import.meta.env.BASE_URL}media/aetheria_art_2d.jpg?v=2`,
      (tex) => {
        if (disposed) {
          tex.dispose()
          return
        }
        tex.colorSpace = THREE.SRGBColorSpace
        tex.anisotropy = 4
        loadedArt = tex
        seamlessWallMat.uniforms.uArt2D.value = tex
        seamlessWallMat.uniforms.uArt2DReady.value = 1.0
        markBootCheckpoint('art2DReady')
      },
      undefined,
      () => {
        if (!disposed) markBootCheckpoint('art2DReady')
      },
    )

    return () => {
      disposed = true
      window.clearTimeout(videoSafetyTimer)
      realVideoRef.current = null
      seamlessWallMat.uniforms.uRealVideo.value = placeholderTex
      seamlessWallMat.uniforms.uRealVideoReady.value = 0.0
      seamlessWallMat.uniforms.uArt2D.value = placeholderTex
      seamlessWallMat.uniforms.uArt2DReady.value = 0.0
      vid.removeEventListener('loadeddata', attachVideoTexture)
      vid.removeEventListener('canplay', attachVideoTexture)
      vid.removeEventListener('error', handleVideoFallback)
      vid.pause()
      vid.removeAttribute('src')
      vid.load()
      if (videoTex) videoTex.dispose()
      if (loadedArt) loadedArt.dispose()
    }
  }, [placeholderTex, seamlessWallMat, markBootCheckpoint])

  const maquetteShaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: MAQUETTE_VERT,
        fragmentShader: MAQUETTE_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uFacePower: { value: new THREE.Vector4(1, 1, 1, 1) },
          uMode: { value: 0 },
          uPulseAge: { value: 10 },
          uAmenityActive: { value: 0.0 },
          uAmenityPos: { value: new THREE.Vector2(0.0, 2.26) },
          uAmenityRadius: { value: 0.42 },
          uAmenityColor: { value: new THREE.Color('#e0be85') },
        },
      }),
    [],
  )

  // 8 Sharp Rectangular Pyramid Frustum Beam Shaders (P1-P4 Wall 180° + P5-P8 4-Face Maquette)
  const beamMaterials = useMemo(() => {
    const defaultLensPositions: [number, number, number][] = [
      [-3.76, 4.38, -1.70],
      [-1.685, 4.38, -2.03],
      [1.685, 4.38, -2.03],
      [3.76, 4.38, -1.70],
      [0.0, 4.18, 3.28],
      [-3.18, 4.18, 1.45],
      [3.18, 4.18, 1.45],
      [0.0, 4.18, -0.28],
    ]
    return [0, 1, 2, 3, 4, 5, 6, 7].map(
      (idx) =>
        new THREE.ShaderMaterial({
          vertexShader: RECT_BEAM_VERT,
          fragmentShader: RECT_BEAM_FRAG,
          uniforms: {
            uTime: { value: 0 },
            uOpacity: { value: 0.0 },
            uAmbientMist: { value: 0.24 },
            uLensPos: { value: new THREE.Vector3(...defaultLensPositions[idx]) },
            uColor: {
              value: new THREE.Color(
                idx === 4 || idx === 7
                  ? '#e0be85'
                  : idx === 5 || idx === 6
                    ? '#7dd3fc'
                    : idx === 0 || idx === 3
                      ? '#f0c47a'
                      : '#7dd3fc',
              ),
            },
          },
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
        }),
    )
  }, [])

  const scanPlaneMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SCREEN_VERT,
        fragmentShader: SCAN_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0.0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  )

  const ceilingLedMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CEILING_LED_VERT,
        fragmentShader: CEILING_LED_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uStudioLight: { value: 1.0 },
          uPulseAge: { value: 10.0 },
        },
      }),
    [],
  )

  const lensMatsRef = useRef<(THREE.MeshStandardMaterial | null)[]>([null, null, null, null, null, null, null, null])
  const allBeamMeshesRef = useRef<(THREE.Mesh | null)[]>([null, null, null, null, null, null, null, null])
  const scanPlaneMeshesRef = useRef<THREE.Mesh[]>([])
  const techDoorPivotRef = useRef<THREE.Object3D | null>(null)
  const portalDoorLRef = useRef<THREE.Object3D | null>(null)
  const portalDoorRRef = useRef<THREE.Object3D | null>(null)
  const roomBWalkerRef = useRef({ x: 0, z: 0, active: false })
  const floorRingRef = useRef<THREE.Mesh>(null)
  const shadowZoneRef = useRef<THREE.Mesh>(null)
  const throwBlendRef = useRef(0)

  // Dynamic Cinema Lighting Choreography refs (auto-dim house lights during 02 Laser Beams & 03 Maquette Mapping!)
  const hemiLightRef = useRef<THREE.HemisphereLight>(null)
  const dirKeyRef = useRef<THREE.DirectionalLight>(null)
  const dirWarmRef = useRef<THREE.DirectionalLight>(null)
  const leftCoveRef = useRef<THREE.PointLight>(null)
  const rightCoveRef = useRef<THREE.PointLight>(null)
  const seatingLightRef = useRef<THREE.PointLight>(null)
  const cinemaDimRef = useRef(1.0)

  const wallProjRigRef = useRef<
    {
      root: THREE.Object3D
      head: THREE.Object3D | null
      basePos: THREE.Vector3
      baseHeadRotX: number
      beamMesh: THREE.Mesh | null
      beamOrigPos: Float32Array | null
      lensVertIndices: number[]
    }[]
  >([])

  useEffect(() => {
    const lenses: (THREE.MeshStandardMaterial | null)[] = [null, null, null, null, null, null, null, null]

    const resolumeMat = new THREE.MeshBasicMaterial({ map: liveRenderers.resolume.texture })
    const madmapperMat = new THREE.MeshBasicMaterial({ map: liveRenderers.madmapper.texture })
    const kioskMat = new THREE.MeshBasicMaterial({ map: liveRenderers.kiosk.texture })

    const projRootNames = [
      'Projector_1_LeftSide',
      'Projector_2_CenterLeft',
      'Projector_3_CenterRight',
      'Projector_4_RightSide',
    ]
    const beamNames = [
      'Beam_1_LeftSide',
      'Beam_2_CenterLeft',
      'Beam_3_CenterRight',
      'Beam_4_RightSide',
      'Beam_5_Maquette',
      'Beam_6_Maquette_Left',
      'Beam_7_Maquette_Right',
      'Beam_8_Maquette_Back',
    ]
    const lensNames = [
      'Projector_1_LeftSide_LensGlass',
      'Projector_2_CenterLeft_LensGlass',
      'Projector_3_CenterRight_LensGlass',
      'Projector_4_RightSide_LensGlass',
      'Projector_5_Maquette_LensGlass',
      'Projector_6_Maquette_Left_LensGlass',
      'Projector_7_Maquette_Right_LensGlass',
      'Projector_8_Maquette_Back_LensGlass',
    ]

    const projRoots: (THREE.Object3D | null)[] = [null, null, null, null]
    const projHeads: (THREE.Object3D | null)[] = [null, null, null, null]
    const beamMeshes: (THREE.Mesh | null)[] = [null, null, null, null]
    const allBeams: (THREE.Mesh | null)[] = [null, null, null, null, null, null, null, null]
    const scanMeshes: THREE.Mesh[] = []

    scene.traverse((obj) => {
      if (obj.name === 'TechRoom_Door_Pivot') {
        techDoorPivotRef.current = obj
        obj.rotation.y = 0
      }
      if (obj.name === 'Portal_AB_Door_L_Pivot') {
        portalDoorLRef.current = obj
        obj.rotation.y = 0
      }
      if (obj.name === 'Portal_AB_Door_R_Pivot') {
        portalDoorRRef.current = obj
        obj.rotation.y = 0
      }

      const pIdx = projRootNames.indexOf(obj.name)
      if (pIdx >= 0) projRoots[pIdx] = obj

      for (let i = 0; i < 4; i++) {
        if (obj.name === `${projRootNames[i]}_Head`) {
          projHeads[i] = obj
        }
      }

      if (!(obj instanceof THREE.Mesh)) return

      if (obj.material instanceof THREE.MeshStandardMaterial) {
        obj.material.envMapIntensity = 1.35
      }

      if (obj.name === 'Seamless_Wall_180') {
        obj.material = seamlessWallMat
      }

      if (obj.name.startsWith('Ceiling_LED_')) {
        obj.material = ceilingLedMat
      }

      if (obj.name === 'Maquette_UnderglowLED' || obj.name === 'Maquette_PlazaBorderGlow' || obj.name.startsWith('Wall_WarmCove_')) {
        obj.material = new THREE.MeshStandardMaterial({
          color: '#ffd494',
          emissive: '#ffba5c',
          emissiveIntensity: obj.name === 'Maquette_UnderglowLED' ? 1.65 : 1.35,
          roughness: 0.25,
          toneMapped: true,
        })
      }

      const bIdx = beamNames.indexOf(obj.name)
      if (bIdx >= 0) {
        obj.material = beamMaterials[bIdx]
        obj.renderOrder = 10
        // Volumetric beams must never steal pointer clicks from the 180° screen or 3D maquette!
        obj.raycast = () => {}
        allBeams[bIdx] = obj
        if (bIdx < 4) beamMeshes[bIdx] = obj
      }

      const lIdx = lensNames.indexOf(obj.name)
      if (lIdx >= 0) {
        const cloned = (obj.material as THREE.MeshStandardMaterial).clone()
        obj.material = cloned
        lenses[lIdx] = cloned
      }

      if (obj.name === 'Monitor_Resolume_Screen') obj.material = resolumeMat
      if (obj.name === 'Monitor_MadMapper_Screen') obj.material = madmapperMat
      if (obj.name === 'TouchKiosk_Screen') obj.material = kioskMat

      if (obj.name.startsWith('ScanPlane_')) {
        obj.material = scanPlaneMat
        obj.renderOrder = 12
        obj.raycast = () => {}
        scanMeshes.push(obj)
      }

      if (obj.name.startsWith('Maquette_Tower_') || obj.name === 'Maquette_UrbanContext') {
        obj.material = maquetteShaderMat
      }

      if (obj.name === 'Room_Floor') {
        obj.visible = false
      }
    })

    lensMatsRef.current = lenses
    allBeamMeshesRef.current = allBeams
    scanPlaneMeshesRef.current = scanMeshes

    // Capture base Short-Throw positions & lens-gate vertex indices for live Short <-> Standard Throw glide
    const rigs: typeof wallProjRigRef.current = []
    for (let i = 0; i < 4; i++) {
      const root = projRoots[i]
      if (!root) continue
      if (!root.userData.basePos) {
        root.userData.basePos = root.position.clone()
      }
      const head = projHeads[i]
      if (head && head.userData.baseRotX === undefined) {
        head.userData.baseRotX = head.rotation.x
      }
      const bm = beamMeshes[i]
      let origPos: Float32Array | null = null
      const lensIdx: number[] = []
      if (bm) {
        const posAttr = bm.geometry.getAttribute('position') as THREE.BufferAttribute
        if (!bm.geometry.userData.origPos) {
          bm.geometry.userData.origPos = new Float32Array(posAttr.array as Float32Array)
        }
        origPos = bm.geometry.userData.origPos as Float32Array
        for (let v = 0; v < posAttr.count; v++) {
          if (origPos[v * 3 + 1] > 4.0) {
            lensIdx.push(v)
          }
        }
      }
      rigs.push({
        root,
        head,
        basePos: (root.userData.basePos as THREE.Vector3).clone(),
        baseHeadRotX: head ? (head.userData.baseRotX as number) : 0,
        beamMesh: bm,
        beamOrigPos: origPos,
        lensVertIndices: lensIdx,
      })
    }
    wallProjRigRef.current = rigs

    return () => {
      resolumeMat.dispose()
      madmapperMat.dispose()
      kioskMat.dispose()
      seamlessWallMat.dispose()
      beamMaterials.forEach((m) => m.dispose())
      maquetteShaderMat.dispose()
      scanPlaneMat.dispose()
      ceilingLedMat.dispose()
      liveRenderers.promo.dispose()
      liveRenderers.amenities.dispose()
      liveRenderers.resolume.dispose()
      liveRenderers.madmapper.dispose()
      liveRenderers.kiosk.dispose()
      liveRenderers.calibration.dispose()
      liveRenderers.blendOverlay.dispose()
    }
  }, [scene, seamlessWallMat, beamMaterials, maquetteShaderMat, scanPlaneMat, liveRenderers])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const store = useExhibitionStore.getState()
    const lerp = Math.min(delta * 7.5, 1)

    if (store.touchPulseId !== lastTouchIdRef.current) {
      lastTouchIdRef.current = store.touchPulseId
      touchStartRef.current = t
    }
    if (store.maquettePulseId !== lastMaqIdRef.current) {
      lastMaqIdRef.current = store.maquettePulseId
      maqPulseStartRef.current = t
    }

    // Auto-play the 30s muted showcase video ONLY while real_video mode is active (0% cost otherwise)
    const activeVid = realVideoRef.current
    if (activeVid) {
      if (store.wallMode === 'real_video') {
        if (activeVid.paused) {
          activeVid.play().catch(() => {})
        }
      } else if (!activeVid.paused) {
        activeVid.pause()
      }
    }

    if (t - lastCanvasUpdateRef.current > 0.042) {
      lastCanvasUpdateRef.current = t
      if (store.wallMode === 'arch_promo') {
        liveRenderers.promo.update(t)
      }
      if (store.wallMode === 'amenities') {
        liveRenderers.amenities.update(t, store.activeAmenityId)
      }
      if (store.activeScene === 4 || store.freeOrbit) {
        liveRenderers.resolume.update(t, store.wallMode, store.maquetteMode, store.activeProjectors[4])
        liveRenderers.madmapper.update(t, store.wallMode, store.maquetteMode, store.activeProjectors)
      }
      if (store.activeScene === 3 || store.freeOrbit) {
        liveRenderers.kiosk.update(
          t,
          store.wallMode,
          store.maquetteMode,
          store.lastSensorEvent?.type ?? null,
          store.activeAmenityId,
        )
      }
    }

    const touchAge = t - touchStartRef.current
    const maqAge = t - maqPulseStartRef.current
    const wallModeIdx = WALL_MODE_IDX[store.wallMode]
    const maqModeIdx = MAQ_MODE_IDX[store.maquetteMode]

    // Update Seamless 180° Wall Shader with smooth independent P1..P4 powers!
    seamlessWallMat.uniforms.uTime.value = t
    seamlessWallMat.uniforms.uMode.value = wallModeIdx
    const pp = seamlessWallMat.uniforms.uProjPower.value as THREE.Vector4
    pp.x = THREE.MathUtils.lerp(pp.x, store.activeProjectors[0] ? 1.0 : 0.0, lerp)
    pp.y = THREE.MathUtils.lerp(pp.y, store.activeProjectors[1] ? 1.0 : 0.0, lerp)
    pp.z = THREE.MathUtils.lerp(pp.z, store.activeProjectors[2] ? 1.0 : 0.0, lerp)
    pp.w = THREE.MathUtils.lerp(pp.w, store.activeProjectors[3] ? 1.0 : 0.0, lerp)
    seamlessWallMat.uniforms.uEdgeBlend.value = store.edgeBlendActive ? 1.0 : 0.0
    seamlessWallMat.uniforms.uShowFootprints.value = THREE.MathUtils.lerp(
      seamlessWallMat.uniforms.uShowFootprints.value,
      store.showFootprints ? 1.0 : 0.0,
      lerp,
    )
    const focusIdx =
      !store.freeOrbit && store.activeScene === 1
        ? store.activeProjectorFocus === 'p1'
          ? 0
          : store.activeProjectorFocus === 'p2'
            ? 1
            : store.activeProjectorFocus === 'p3'
              ? 2
              : store.activeProjectorFocus === 'p4'
                ? 3
                : -1
        : -1
    const fm = seamlessWallMat.uniforms.uFocusMask.value as THREE.Vector4
    fm.x = THREE.MathUtils.lerp(fm.x, focusIdx === -1 || focusIdx === 0 ? 1.0 : 0.0, lerp)
    fm.y = THREE.MathUtils.lerp(fm.y, focusIdx === -1 || focusIdx === 1 ? 1.0 : 0.0, lerp)
    fm.z = THREE.MathUtils.lerp(fm.z, focusIdx === -1 || focusIdx === 2 ? 1.0 : 0.0, lerp)
    fm.w = THREE.MathUtils.lerp(fm.w, focusIdx === -1 || focusIdx === 3 ? 1.0 : 0.0, lerp)
    seamlessWallMat.uniforms.uTouchUV.value.set(store.lastTouchUV[0], store.lastTouchUV[1])
    seamlessWallMat.uniforms.uTouchAge.value = touchAge
    seamlessWallMat.uniforms.uSensorsActive.value = THREE.MathUtils.lerp(
      seamlessWallMat.uniforms.uSensorsActive.value,
      store.showSensors ? 1.0 : 0.0,
      lerp,
    )

    maquetteShaderMat.uniforms.uTime.value = t
    maquetteShaderMat.uniforms.uMode.value = maqModeIdx
    const fp = maquetteShaderMat.uniforms.uFacePower.value as THREE.Vector4
    fp.x = THREE.MathUtils.lerp(fp.x, store.maquetteFaceProjectors[0] ? 1.0 : 0.0, lerp)
    fp.y = THREE.MathUtils.lerp(fp.y, store.maquetteFaceProjectors[1] ? 1.0 : 0.0, lerp)
    fp.z = THREE.MathUtils.lerp(fp.z, store.maquetteFaceProjectors[2] ? 1.0 : 0.0, lerp)
    fp.w = THREE.MathUtils.lerp(fp.w, store.maquetteFaceProjectors[3] ? 1.0 : 0.0, lerp)
    maquetteShaderMat.uniforms.uPulseAge.value = maqAge

    // Smoothly dim skyscrapers & highlight active amenity spotlight zone on the physical maquette!
    const activeAmenity = AMENITY_ZONES.find((z) => z.id === store.activeAmenityId) ?? null
    maquetteShaderMat.uniforms.uAmenityActive.value = THREE.MathUtils.lerp(
      maquetteShaderMat.uniforms.uAmenityActive.value,
      activeAmenity ? 1.0 : 0.0,
      lerp,
    )
    if (activeAmenity) {
      const ap = maquetteShaderMat.uniforms.uAmenityPos.value as THREE.Vector2
      ap.x = THREE.MathUtils.lerp(ap.x, activeAmenity.maquettePos[0], lerp)
      ap.y = THREE.MathUtils.lerp(ap.y, activeAmenity.maquettePos[2], lerp)
      maquetteShaderMat.uniforms.uAmenityRadius.value = THREE.MathUtils.lerp(
        maquetteShaderMat.uniforms.uAmenityRadius.value,
        activeAmenity.radius,
        lerp,
      )
      ;(maquetteShaderMat.uniforms.uAmenityColor.value as THREE.Color).lerp(
        new THREE.Color(activeAmenity.accent),
        lerp,
      )
    }

    for (let i = 0; i < 8; i++) {
      const isOn = i < 4 ? store.activeProjectors[i] : store.maquetteFaceProjectors[i - 4]
      const bm = beamMaterials[i]
      bm.uniforms.uTime.value = t

      let sceneBeamWeight = 1.0
      if (!store.freeOrbit) {
        if (store.activeScene === 1 && i >= 4) sceneBeamWeight = 0.0
        if (store.activeScene === 1 && i < 4 && focusIdx >= 0) {
          // Emphasize ONLY the focused projector's rectangular beam pyramid while gently dimming the other 3!
          sceneBeamWeight = i === focusIdx ? 1.28 : 0.16
        }
        if (store.activeScene === 2 && i < 4) sceneBeamWeight = 0.22
        if (store.activeScene === 2 && i >= 4) sceneBeamWeight = 1.05
        if (store.activeScene === 3 && store.interactiveCamAngle === 'gallery_seating') sceneBeamWeight = 0.0
      }

      const baseOp = i >= 4 ? 0.24 : 0.26
      bm.uniforms.uOpacity.value = THREE.MathUtils.lerp(
        bm.uniforms.uOpacity.value,
        store.showBeams && isOn ? baseOp * sceneBeamWeight : 0.0,
        lerp,
      )
      // Delicate short sapphire optical puff right at every powered-on projector lens (never obscures the 180° screen!)
      const allowMist = isOn && !(store.activeScene === 4 && !store.freeOrbit) && store.activeScene !== 5
      const targetMist = allowMist ? (store.showBeams ? 0.16 : i >= 4 ? 0.24 : 0.26) : 0.0
      bm.uniforms.uAmbientMist.value = THREE.MathUtils.lerp(bm.uniforms.uAmbientMist.value, targetMist, lerp)
      const bMesh = allBeamMeshesRef.current[i]
      if (bMesh) bMesh.visible = bm.uniforms.uOpacity.value > 0.004 || bm.uniforms.uAmbientMist.value > 0.004
      const lm = lensMatsRef.current[i]
      if (lm) {
        lm.emissiveIntensity = THREE.MathUtils.lerp(lm.emissiveIntensity, isOn ? 5.2 : 0.1, lerp)
      }
    }

    // Dynamic Cinema House-Light Choreography ("Dim the House Lights" when entering 02 Beams & 03 Maquette!)
    const targetCinemaDim = store.freeOrbit
      ? 0.92
      : store.activeScene === 2
        ? 0.30
        : store.activeScene === 1
          ? 0.42
          : store.activeScene === 3
            ? 0.48
            : store.activeScene === 4
              ? 0.24
              : 1.0
    cinemaDimRef.current = THREE.MathUtils.lerp(cinemaDimRef.current, targetCinemaDim, Math.min(delta * 3.5, 1))
    const cd = cinemaDimRef.current
    const lightMul = store.studioLight ? 1.0 : 0.48
    if (hemiLightRef.current) hemiLightRef.current.intensity = 0.88 * lightMul * (0.38 + 0.62 * cd)
    if (dirKeyRef.current) dirKeyRef.current.intensity = 1.15 * lightMul * (0.30 + 0.70 * cd)
    if (dirWarmRef.current) dirWarmRef.current.intensity = 0.95 * lightMul * (0.28 + 0.72 * cd)
    if (leftCoveRef.current) leftCoveRef.current.intensity = 42 * lightMul * (0.32 + 0.68 * cd)
    if (rightCoveRef.current) rightCoveRef.current.intensity = 42 * lightMul * (0.32 + 0.68 * cd)
    if (seatingLightRef.current) seatingLightRef.current.intensity = 22 * lightMul * (0.35 + 0.65 * cd)

    scanPlaneMat.uniforms.uTime.value = t
    scanPlaneMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      scanPlaneMat.uniforms.uOpacity.value,
      store.showSensors ? 0.24 : 0.0,
      lerp,
    )
    const showScan = scanPlaneMat.uniforms.uOpacity.value > 0.004
    for (const sm of scanPlaneMeshesRef.current) {
      sm.visible = showScan
    }

    // Animated Ceiling Perimeter LED Chaser (respects studioLight & sensor pulses!)
    ceilingLedMat.uniforms.uTime.value = t
    ceilingLedMat.uniforms.uStudioLight.value = THREE.MathUtils.lerp(
      ceilingLedMat.uniforms.uStudioLight.value,
      store.studioLight ? 1.0 : 0.0,
      lerp,
    )
    ceilingLedMat.uniforms.uPulseAge.value = touchAge

    // 1. South-Hinged Right-Wall Control Door Swing (pivot at [8.56, 0, +1.11], swings -1.48 rad flush against South wall -> ZERO camera occlusion!)
    const doorPivot = techDoorPivotRef.current
    if (doorPivot) {
      let targetDoorAngle = 0.0
      const dist = Math.hypot(state.camera.position.x - 8.56, state.camera.position.z - 0.50)
      if (store.freeOrbit) {
        if (dist < 3.4) targetDoorAngle = -1.48
      } else {
        const p = store.scrollProgress
        if ((p >= 0.54 && p <= 0.725) || dist < 3.6) {
          targetDoorAngle = -1.48
        }
      }
      doorPivot.rotation.y = THREE.MathUtils.lerp(
        doorPivot.rotation.y,
        targetDoorAngle,
        1 - Math.exp(-delta * 5.8),
      )
    }

    // 2. Portal A -> Corridor -> Room B Walnut Double Doors (smooth phase window — zero mid-approach re-closing glitch!)
    if (portalDoorLRef.current && portalDoorRRef.current) {
      let portalOpen = 0.0
      const distAB = Math.hypot(state.camera.position.x - 8.45, state.camera.position.z - 5.40)
      if (store.freeOrbit) {
        if (distAB < 3.6) portalOpen = 1.0
      } else if (store.immersiveSubView === 'scroll') {
        const p = store.scrollProgress
        if ((p >= 0.742 && p <= 0.840) || (p >= 0.908 && p <= 0.978)) {
          portalOpen = 1.0
        }
      }
      const dDamp = 1 - Math.exp(-delta * 5.2)
      portalDoorLRef.current.rotation.y = THREE.MathUtils.lerp(
        portalDoorLRef.current.rotation.y,
        -1.46 * portalOpen,
        dDamp,
      )
      portalDoorRRef.current.rotation.y = THREE.MathUtils.lerp(
        portalDoorRRef.current.rotation.y,
        1.46 * portalOpen,
        dDamp,
      )
    }

    if (floorRingRef.current) {
      const pulse = 1 + 0.14 * Math.sin(t * 2.5)
      floorRingRef.current.scale.set(pulse, pulse, 1)
    }

    // Smoothly glide the 4 wall projectors + their 4 rectangular frustum beams between
    // Short-Throw (0.0, ~2.0m, TR 0.6) and Standard / Long-Throw (1.0, ~4.2m, TR 1.4)!
    const targetThrow = store.projectorLensType === 'standard_throw' ? 1.0 : 0.0
    const prevThrow = throwBlendRef.current
    throwBlendRef.current = THREE.MathUtils.lerp(throwBlendRef.current, targetThrow, lerp)
    if (
      Math.abs(throwBlendRef.current - prevThrow) > 0.0002 ||
      Math.abs(throwBlendRef.current - targetThrow) > 0.0002
    ) {
      const k = throwBlendRef.current
      wallProjRigRef.current.forEach((rig, idx) => {
        const d = STANDARD_THROW_DELTAS[idx]
        const dx = d[0] * k
        const dy = d[1] * k
        const dz = d[2] * k
        rig.root.position.set(rig.basePos.x + dx, rig.basePos.y + dy, rig.basePos.z + dz)
        if (rig.head) {
          // Standard-Throw aims at a gentler downward pitch from farther back
          rig.head.rotation.x = rig.baseHeadRotX + 0.22 * k
        }
        if (rig.beamMesh && rig.beamOrigPos) {
          const posAttr = rig.beamMesh.geometry.getAttribute('position') as THREE.BufferAttribute
          const arr = posAttr.array as Float32Array
          for (const v of rig.lensVertIndices) {
            arr[v * 3] = rig.beamOrigPos[v * 3] + dx
            arr[v * 3 + 1] = rig.beamOrigPos[v * 3 + 1] + dy
            arr[v * 3 + 2] = rig.beamOrigPos[v * 3 + 2] + dz
          }
          posAttr.needsUpdate = true
        }
      })
    }

    if (shadowZoneRef.current) {
      const showShadowZone =
        (store.activeScene === 1 || store.freeOrbit) && throwBlendRef.current > 0.15
      shadowZoneRef.current.visible = showShadowZone
      const mat = shadowZoneRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = showShadowZone ? (0.14 + 0.05 * Math.sin(t * 3.0)) * throwBlendRef.current : 0
    }
  })

  const { camera, scene: rootThreeScene } = useThree()
  const reticleRaycaster = useMemo(() => new THREE.Raycaster(), [])
  const reticleNDC = useMemo(() => new THREE.Vector2(0, 0), [])

  const interactWithObject = (objName: string, uv?: THREE.Vector2) => {
    if (objName === 'Seamless_Wall_180' && uv) {
      const curWall = useExhibitionStore.getState().wallMode
      // When Amenity Gallery is on the 180° screen, clicking any of the 4 photo cards selects that exact amenity without overwriting the status banner!
      if (curWall === 'amenities' && uv.y > 0.20) {
        const idx = Math.min(3, Math.max(0, Math.floor(uv.x * 4)))
        setActiveAmenity(AMENITY_ZONES[idx].id)
        return true
      }
      triggerScreenTouch(uv.x, uv.y)
      return true
    }
    if (objName.startsWith('AmenityZone_')) {
      const zId = objName.replace('AmenityZone_', '') as (typeof AMENITY_ZONES)[number]['id']
      setActiveAmenity(zId)
      return true
    }
    if (objName.startsWith('Maquette_Tower_') || objName === 'Maquette_UrbanContext') {
      cycleMaquetteMode()
      return true
    }
    if (objName === 'TouchKiosk_Screen' && uv) {
      const u = uv.x
      const v = uv.y
      // Direct UV hit-test mapped 1:1 to the 4 Vietnamese touch cards on TouchKioskCanvas (flipY=false => v=0 top, v=1 bottom)
      if (v < 0.48) {
        if (u < 0.50) {
          selectKioskAction('real_video')
        } else {
          selectKioskAction('art_2d')
        }
      } else if (u < 0.50) {
        if (v > 0.67 && v < 0.82 && u > 0.06 && u < 0.48) {
          const chipIdx = Math.min(3, Math.max(0, Math.floor(((u - 0.06) / 0.42) * 4)))
          setActiveAmenity(AMENITY_ZONES[chipIdx].id)
        } else {
          selectKioskAction('amenities')
        }
      } else {
        selectKioskAction('maquette')
      }
      return true
    }
    if (objName.startsWith('TouchKiosk_')) {
      selectKioskAction('amenities')
      return true
    }
    return false
  }

  const handleCenterReticleClick = () => {
    reticleRaycaster.setFromCamera(reticleNDC, camera)
    const hits = reticleRaycaster.intersectObjects(rootThreeScene.children, true)
    for (const hit of hits) {
      if (!hit.object.visible) continue
      const nm = hit.object.name || ''
      if (
        nm === 'TouchKiosk_Screen' ||
        nm === 'Seamless_Wall_180' ||
        nm.startsWith('AmenityZone_') ||
        nm.startsWith('Maquette_Tower_') ||
        nm === 'Maquette_UrbanContext' ||
        nm === 'Floor_Interactive_5' ||
        nm.startsWith('Wall_') ||
        nm.startsWith('Baseboard_')
      ) {
        if (nm === 'Floor_Interactive_5') {
          const nx = hit.uv ? hit.uv.x * 2.0 - 1.0 : 0.0
          const ny = hit.uv ? hit.uv.y * 2.0 - 1.0 : 0.0
          const stImm = useExhibitionStore.getState()
          if (stImm.immersiveTheme === 'panorama360') {
            stImm.triggerImmersiveFloorRipple(nx, ny)
            stImm.cycleImmersivePano()
          } else {
            stImm.triggerImmersiveFloorRipple(
              nx,
              ny,
              `ToF Sàn Immersive 360° → Tạo sóng tương tác tại (${(nx * 4).toFixed(1)}m, ${(ny * 4).toFixed(1)}m)`,
            )
          }
          return
        }
        if (nm.startsWith('Wall_') || nm.startsWith('Baseboard_')) {
          const stImm = useExhibitionStore.getState()
          stImm.triggerImmersiveWallTouch(hit.uv?.x ?? 0.5, hit.uv?.y ?? 0.5, 'Tường Immersive 360°')
          if (stImm.immersiveTheme === 'panorama360') stImm.cycleImmersivePano()
          return
        }
        if (interactWithObject(nm, hit.uv)) return
      }
    }
  }

  const roomAPointerDownRef = useRef<{ x: number; y: number } | null>(null)

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    roomAPointerDownRef.current = { x: e.clientX, y: e.clientY }
    // When in universal drag-look or maquette orbit mode, defer interactive clicks to onClick (< 7px guard)
    // so dragging anywhere to look around 360° never triggers unintended screen/kiosk/maquette clicks!
    if (!useExhibitionStore.getState().freeOrbit) return
    const name = e.object?.name || ''
    if (interactWithObject(name, e.uv)) {
      e.stopPropagation()
    }
  }

  const handleRoomAClick = (e: ThreeEvent<MouseEvent>) => {
    if (useExhibitionStore.getState().freeOrbit) return
    if (roomAPointerDownRef.current) {
      const moved = Math.hypot(
        e.clientX - roomAPointerDownRef.current.x,
        e.clientY - roomAPointerDownRef.current.y,
      )
      if (moved >= 7) return
    }
    const name = e.object?.name || ''
    if (interactWithObject(name, e.uv)) {
      e.stopPropagation()
    }
  }

  return (
    <>
      <color attach="background" args={[studioLight ? '#08090c' : '#050608']} />
      <fog attach="fog" args={[studioLight ? '#08090c' : '#050608', 24, 52]} />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={studioLight ? 1.85 : 0.95}
          color="#cfe2ff"
          position={[0, 6, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[14, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={studioLight ? 2.8 : 1.6}
          color="#ffd8a0"
          position={[-9, 3, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[12, 4.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={studioLight ? 2.8 : 1.6}
          color="#ffd8a0"
          position={[9, 3, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[12, 4.5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={studioLight ? 1.4 : 0.7}
          color="#93c5fd"
          position={[0, 3, 10]}
          scale={8}
        />
      </Environment>

      {/* ArchViz Cinema Lighting with Smooth Scroll-Choreographed Auto-Dimming */}
      <hemisphereLight ref={hemiLightRef} args={['#c8ddff', '#1c1a18', studioLight ? 0.88 : 0.42]} />
      <directionalLight ref={dirKeyRef} position={[1.5, 7.2, 6.2]} intensity={studioLight ? 1.15 : 0.65} color="#eef4ff" />
      <directionalLight ref={dirWarmRef} position={[-5.5, 5.2, 4.0]} intensity={studioLight ? 0.95 : 0.45} color="#ffdfb0" />
      {/* Warm architectural wall-washer coves grazing Left & Right ribbed side walls */}
      <pointLight ref={leftCoveRef} position={[-7.65, 3.25, -1.65]} intensity={studioLight ? 42 : 24} distance={15.0} color="#ffd394" />
      <pointLight ref={rightCoveRef} position={[7.65, 3.25, -1.65]} intensity={studioLight ? 42 : 24} distance={15.0} color="#ffd394" />
      {/* Cool sapphire screen bounce onto honed basalt tile floor (softened to eliminate raw floor blob!) */}
      <pointLight position={[0.0, 2.55, -2.4]} intensity={studioLight ? 14 : 10} distance={12.0} color="#76beff" />
      {/* Warm golden halo floor-bounce right beneath the floating maquette pedestal */}
      <pointLight position={[0.0, 0.32, 1.45]} intensity={activeAmenityId ? 4 : studioLight ? 12 : 8} distance={5.8} color="#ffcf82" />
      {/* Dedicated warm lighting for Luxury Tiered Seating, Wood Entrance Door & GL Gallery Kiosk */}
      <pointLight ref={seatingLightRef} position={[0.0, 4.1, 8.2]} intensity={studioLight ? 22 : 11} distance={14} color="#ffe0b5" />
      <pointLight position={[6.5, 2.7, 5.4]} intensity={studioLight ? 16 : 9} distance={9} color="#ffdba8" />
      <pointLight position={[-5.8, 2.6, 6.1]} intensity={studioLight ? 14 : 8} distance={8} color="#d1fae5" />
      {/* Moody Dark Mastering Studio Bias Lighting INSIDE Control Room 05 (lets Resolume & MadMapper glow!) */}
      <pointLight position={[13.35, 1.45, -0.45]} intensity={studioLight ? 9 : 6} distance={5.5} color="#7dd3fc" />
      <pointLight position={[11.45, 2.85, -0.35]} intensity={studioLight ? 7 : 5} distance={6.5} color="#ffdfb0" />
      {/* Focused warm-ivory museum pin-spot illuminating the miniature architectural maquette & landscape trees */}
      <spotLight
        position={[0, 4.45, 1.45]}
        angle={0.62}
        penumbra={0.65}
        intensity={activeAmenityId ? 3 : activeProjectors[4] ? (activeScene === 2 ? 44 : studioLight ? 36 : 26) : 5}
        color="#fff0d4"
        distance={9.5}
      />

      <primitive object={scene} onPointerDown={handlePointerDown} onClick={handleRoomAClick} />

      {/* Large-Format Honed Dark Basalt Stone Tile Floor with Architectural Screen & Cove Reflections */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.002, 2.8]}
        visible={activeScene !== 5 || freeOrbit}
      >
        <planeGeometry args={[17, 16]} />
        <MeshReflectorMaterial
          map={basaltTiles.map}
          roughnessMap={basaltTiles.roughnessMap}
          blur={[280, 96]}
          resolution={512}
          mixBlur={0.82}
          mixStrength={studioLight ? 1.95 : 2.35}
          roughness={studioLight ? 0.56 : 0.48}
          depthScale={0.34}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color={studioLight ? '#5c6678' : '#3a4252'}
          metalness={0.28}
          mirror={0.68}
        />
      </mesh>

      <mesh
        ref={floorRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-7.05, 0.014, 5.55]}
        visible={activeScene === 3 || freeOrbit}
      >
        <ringGeometry args={[0.82, 0.88, 48]} />
        <meshBasicMaterial color="#34d399" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>

      {/* Floor Visitor Shadow-Risk Zone — appears ONLY when switching to Standard / Long-Throw! */}
      <mesh
        ref={shadowZoneRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.015, -1.65]}
        visible={false}
      >
        <planeGeometry args={[8.4, 2.3]} />
        <meshBasicMaterial color="#fb7185" transparent opacity={0.0} side={THREE.DoubleSide} />
      </mesh>

      <AtmosphericLightDust />
      <MaquetteLightLines />
      <MaquetteAmenityZones />

      {/* Permanently mount all <Html> hotspots and toggle visibility via CSS to eliminate React 19 nested-root unmount race crashes! */}
      {EQUIPMENT_HOTSPOTS.map((hs) => {
        // Scroll-choreographed reveal: hotspots only appear as the camera scrolls into their station
        const inScene = hs.scenes.includes(activeScene)
        const techRoomEntered = activeScene !== 4 || scrollProgress >= 0.57
        const sensorOverride = (hs.id === 'lidar-left' || hs.id === 'lidar-right') && showSensors && activeScene >= 1
        const isVisible = showHotspots && ((freeOrbit && currentWalkZone === 'A') || (!freeOrbit && inScene && techRoomEntered) || (!freeOrbit && sensorOverride))

        // Highlight the exact projector/device the user scrolled into
        const focusedProjId =
          activeScene === 1 && activeProjectorFocus !== 'all'
            ? `proj-${activeProjectorFocus.slice(1)}`
            : null
        const isFocusedByScroll =
          isVisible &&
          (focusedProjId === hs.id ||
            (activeScene === 2 && (hs.id === 'proj-5' || hs.id === 'maquette')) ||
            (activeScene === 3 && hs.id === 'touch-kiosk') ||
            (activeScene === 4 && hs.id === 'workstation'))
        const isDimmedSibling = isVisible && focusedProjId !== null && focusedProjId !== hs.id && hs.scenes.includes(1)

        const isSelected = selectedHotspotId === hs.id
        const isHovered = hoveredHotspotId === hs.id
        const active = isSelected || isHovered || isFocusedByScroll
        const showRoleLabel = isSelected || isHovered || isFocusedByScroll
        const livePos = getHotspotPos(hs.id, hs.pos3D, projectorLensType)

        return (
          <Html key={hs.id} position={livePos} center zIndexRange={[20, 0]}>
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
                !isVisible
                  ? 'opacity-0 pointer-events-none scale-75 translate-y-1.5'
                  : isDimmedSibling && !isSelected && !isHovered
                    ? 'opacity-45 hover:opacity-100 pointer-events-auto cursor-pointer scale-95'
                    : 'opacity-100 pointer-events-auto cursor-pointer active:scale-95'
              }`}
            >
              {/* Luxury glowing architectural node + subtle pulse halo when active */}
              <span
                aria-hidden="true"
                className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 ${
                  active
                    ? 'scale-110 border-white/90 bg-canvas/90 shadow-[0_0_20px_rgba(224,190,133,0.45)]'
                    : 'border-white/50 bg-canvas/75 group-hover:border-white/85'
                }`}
              >
                {active && isVisible && (
                  <span
                    className="hotspot-pulse-ring absolute inset-0 rounded-full border"
                    style={{ borderColor: hs.accent }}
                  />
                )}
                <span
                  className="h-2 w-2 rounded-full shadow-sm"
                  style={{ backgroundColor: hs.accent }}
                />
              </span>

              {/* Architectural pill: shows CODE + concise live function when scrolled to / focused */}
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
                    <span className="text-xs font-medium text-ink-primary">
                      {hs.shortRole}
                    </span>
                  </>
                )}
              </span>
            </button>
          </Html>
        )
      })}

      {/* Physically Connected Room B (Immersive 360° 5-Projector Room) pre-mounted behind the loading curtain for zero mid-scroll stutter! */}
      <Suspense fallback={null}>
        <ImmersiveRoomScene walkerFloorRef={roomBWalkerRef} />
      </Suspense>

      <SceneGpuWarmup />

      <ScrollDrivenCamera
        roomBWalkerRef={roomBWalkerRef}
        onCenterReticleClick={handleCenterReticleClick}
      />
    </>
  )
}

useGLTF.preload(`${import.meta.env.BASE_URL}models/projection_room_4proj.glb?v=18`)
useGLTF.preload(`${import.meta.env.BASE_URL}models/immersive_room_5proj.glb?v=5`)
