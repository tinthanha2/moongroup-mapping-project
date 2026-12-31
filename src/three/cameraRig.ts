import * as THREE from 'three'
import { CAMERA_SCROLL_WAYPOINTS } from '../store/useExhibitionStore'

/**
 * Mutable camera rig target driven continuously by GSAP ScrollTrigger along a C1-smooth
 * hold-safe Hermite/Catmull-Rom architectural crane spline.
 */
export const gsapCameraRig = {
  posX: 0,
  posY: 2.38,
  posZ: 8.35,
  tgtX: 0,
  tgtY: 1.88,
  tgtZ: -3.0,
  fov: 48,
}

const _p0 = new THREE.Vector3()
const _p1 = new THREE.Vector3()
const _p2 = new THREE.Vector3()
const _p3 = new THREE.Vector3()
const _m1 = new THREE.Vector3()
const _m2 = new THREE.Vector3()
const _out = new THREE.Vector3()

function evalHoldSafeSpline(
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  p3: THREE.Vector3,
  t: number,
  out: THREE.Vector3,
) {
  // Exact zero-drift hold plateau when consecutive waypoints share the same position (e.g. Gallery hold)
  if (p1.distanceToSquared(p2) < 1e-6) {
    return out.copy(p1)
  }

  // Smooth Hermite tangents clamped near hold plateaus to prevent overshoot
  if (p0.distanceToSquared(p1) < 1e-6) {
    _m1.subVectors(p2, p1).multiplyScalar(0.55)
  } else {
    _m1.subVectors(p2, p0).multiplyScalar(0.42)
  }

  if (p2.distanceToSquared(p3) < 1e-6) {
    _m2.subVectors(p2, p1).multiplyScalar(0.55)
  } else {
    _m2.subVectors(p3, p1).multiplyScalar(0.42)
  }

  const t2 = t * t
  const t3 = t2 * t
  const h00 = 2 * t3 - 3 * t2 + 1
  const h10 = t3 - 2 * t2 + t
  const h01 = -2 * t3 + 3 * t2
  const h11 = t3 - t2

  out.set(
    h00 * p1.x + h10 * _m1.x + h01 * p2.x + h11 * _m2.x,
    h00 * p1.y + h10 * _m1.y + h01 * p2.y + h11 * _m2.y,
    h00 * p1.z + h10 * _m1.z + h01 * p2.z + h11 * _m2.z,
  )
  return out
}

export function sampleCinematicSpline(progress: number) {
  const wps = CAMERA_SCROLL_WAYPOINTS
  const n = wps.length
  if (n === 0) return

  const clamped = Math.min(1, Math.max(0, progress))
  let i = 0
  while (i < n - 2 && clamped > wps[i + 1].progress) {
    i++
  }

  const wPrev = wps[Math.max(0, i - 1)]
  const wA = wps[i]
  const wB = wps[Math.min(n - 1, i + 1)]
  const wNext = wps[Math.min(n - 1, i + 2)]

  const span = Math.max(1e-5, wB.progress - wA.progress)
  const rawU = Math.min(1, Math.max(0, (clamped - wA.progress) / span))
  // Gentle cinematic ease-in-out per segment while preserving continuous momentum across waypoints
  const u = rawU * 0.55 + (rawU * rawU * (3 - 2 * rawU)) * 0.45

  _p0.set(...wPrev.camPos)
  _p1.set(...wA.camPos)
  _p2.set(...wB.camPos)
  _p3.set(...wNext.camPos)
  evalHoldSafeSpline(_p0, _p1, _p2, _p3, u, _out)
  gsapCameraRig.posX = _out.x
  gsapCameraRig.posY = _out.y
  gsapCameraRig.posZ = _out.z

  _p0.set(...wPrev.camTarget)
  _p1.set(...wA.camTarget)
  _p2.set(...wB.camTarget)
  _p3.set(...wNext.camTarget)
  evalHoldSafeSpline(_p0, _p1, _p2, _p3, u, _out)
  gsapCameraRig.tgtX = _out.x
  gsapCameraRig.tgtY = _out.y
  gsapCameraRig.tgtZ = _out.z

  gsapCameraRig.fov = THREE.MathUtils.lerp(wA.fov, wB.fov, u)
}
