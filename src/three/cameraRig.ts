/**
 * Mutable camera rig target driven continuously by GSAP ScrollTrigger.
 * Kept in its own module so ExhibitionRoomScene.tsx remains React Fast Refresh compatible
 * (avoiding React 19 <Html> synchronous unmount errors during HMR).
 */
export const gsapCameraRig = {
  posX: 0,
  posY: 2.58,
  posZ: 8.55,
  tgtX: 0,
  tgtY: 1.98,
  tgtZ: -3.0,
  fov: 50,
}
