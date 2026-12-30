/**
 * Standalone mutable input bus for First-Person 3D Walkthrough (WASD / Arrow Keys / Touch D-Pad).
 * Kept in its own zero-dependency module so Vite HMR never breaks exports between HUD and R3F Scene.
 */
export const walkInputState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  up: false,
  down: false,
  fast: false,
}

export function resetWalkInput() {
  walkInputState.forward = false
  walkInputState.backward = false
  walkInputState.left = false
  walkInputState.right = false
  walkInputState.up = false
  walkInputState.down = false
  walkInputState.fast = false
}
