import type { PatternShape } from './types';

export const RADIAL_PATTERN_ORDER: PatternShape[] = [
  'triangle',
  'star',
  'circle',
  'decoy',
];

export const ALL_PATTERN_ORDER: PatternShape[] = [
  'triangle',
  'star',
  'circle',
  'decoy',
  'fan',
  'snare',
];

export function clampUiScale(value: number): number {
  if (!Number.isFinite(value)) return 1;
  const clamped = Math.max(0.8, Math.min(1.5, value));
  return Math.round(clamped * 20) / 20;
}

export const MIN_CAMERA_ZOOM_DIST = 1.25;
export const MAX_CAMERA_ZOOM_DIST = 11.5;

export function computeWheelZoomDistance(
  currentTargetDist: number,
  deltaY: number,
  deltaMode = 0,
  minDist = MIN_CAMERA_ZOOM_DIST,
  maxDist = MAX_CAMERA_ZOOM_DIST,
): number {
  if (!Number.isFinite(currentTargetDist)) return 5.4;
  if (!Number.isFinite(deltaY) || Math.abs(deltaY) < 1e-4) {
    return Math.max(minDist, Math.min(maxDist, currentTargetDist));
  }
  const modeScale = deltaMode === 1 ? 32 : deltaMode === 2 ? 320 : 1;
  const normDelta = Math.max(-320, Math.min(320, deltaY * modeScale));
  const next = currentTargetDist * Math.exp(normDelta * 0.0014);
  return Math.max(minDist, Math.min(maxDist, next));
}

export function computeSilkPercent(silk: number, maxSilk: number): number {
  if (maxSilk <= 0) return 0;
  return Math.max(0, Math.min(100, (silk / maxSilk) * 100));
}

/**
 * Maps pointer offset (dx, dy) from radial menu center to one of N wedge indices,
 * centered at Top (-Y) = sector 0, increasing clockwise.
 */
export function computeRadialSectorDynamic(
  dx: number,
  dy: number,
  sectorCount: number,
  deadzone = 16,
): number | null {
  const dist = Math.hypot(dx, dy);
  if (dist < deadzone || sectorCount <= 0) return null;
  let deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  if (deg < 0) deg += 360;
  const slice = 360 / sectorCount;
  return Math.floor(((deg + slice / 2) % 360) / slice);
}

/**
 * Maps pointer offset (dx, dy) from radial menu center to one of 4 cardinal wedge indices:
 * 0 = Top (-Y), 1 = Right (+X), 2 = Bottom (+Y), 3 = Left (-X).
 */
export function computeRadialSectorFromDelta(
  dx: number,
  dy: number,
  deadzone = 16,
): number | null {
  return computeRadialSectorDynamic(dx, dy, 4, deadzone);
}

export function clampRadialCenter(
  x: number,
  y: number,
  viewportW: number,
  viewportH: number,
  radius = 128,
): { x: number; y: number } {
  const pad = radius + 12;
  const maxX = Math.max(pad, viewportW - pad);
  const maxY = Math.max(pad, viewportH - pad);
  return {
    x: Math.round(Math.max(pad, Math.min(maxX, x))),
    y: Math.round(Math.max(pad, Math.min(maxY, y))),
  };
}

export function projectNdcToViewport(
  ndcX: number,
  ndcY: number,
  ndcZ: number,
  viewportW: number,
  viewportH: number,
  marginX = 96,
  marginY = 64,
): { x: number; y: number } | null {
  if (ndcZ < -1 || ndcZ > 1 || viewportW <= 0 || viewportH <= 0) {
    return null;
  }
  const rawX = (ndcX * 0.5 + 0.5) * viewportW;
  const rawY = (-ndcY * 0.5 + 0.5) * viewportH;
  return {
    x: Math.round(Math.max(marginX, Math.min(viewportW - marginX, rawX))),
    y: Math.round(Math.max(marginY, Math.min(viewportH - marginY, rawY))),
  };
}

/**
 * Intersects a camera pointer ray with the horizontal plane at spiderPos.y
 * and returns a normalized world XZ direction toward the cursor (or null if
 * the cursor rests directly on top of the spider inside deadzone).
 */
export function computeCursorMoveDirection(params: {
  rayOrigin: { x: number; y: number; z: number };
  rayDir: { x: number; y: number; z: number };
  spiderPos: { x: number; y: number; z: number };
  deadzone?: number;
}): { dirX: number; dirZ: number } | null {
  const { rayOrigin, rayDir, spiderPos, deadzone = 0.35 } = params;
  if (rayDir.y < -0.02) {
    const t = (spiderPos.y - rayOrigin.y) / rayDir.y;
    if (t > 0 && t < 160) {
      const hitX = rayOrigin.x + rayDir.x * t;
      const hitZ = rayOrigin.z + rayDir.z * t;
      const dx = hitX - spiderPos.x;
      const dz = hitZ - spiderPos.z;
      const len = Math.hypot(dx, dz);
      if (len <= deadzone) return null;
      return { dirX: dx / len, dirZ: dz / len };
    }
  }
  // Pointing near/above horizon: move horizontally along the projected ray direction
  const flatLen = Math.hypot(rayDir.x, rayDir.z);
  if (flatLen < 1e-4) return null;
  return { dirX: rayDir.x / flatLen, dirZ: rayDir.z / flatLen };
}

export function normalizeAngle(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export interface WowLocomotionInput {
  camYaw: number;
  spiderYaw: number;
  spiderPos: { x: number; z: number };
  targetPos: { x: number; z: number } | null;
  isLeftMouseDown: boolean;
  isRightMouseDown: boolean;
  moveForwardHeld: boolean;
  moveBackwardHeld: boolean;
  moveLeftHeld: boolean;
  moveRightHeld: boolean;
  touchMoveVec?: { x: number; y: number };
  dt: number;
  turnSpeed?: number;
}

export interface WowLocomotionOutput {
  nextSpiderYaw: number;
  targetFaceYaw: number | null;
  moveDirX: number;
  moveDirZ: number;
  moveScale: number;
  forwardX: number;
  forwardZ: number;
  rightX: number;
  rightZ: number;
}

/**
 * Pure World-of-Warcraft style third-person camera + character movement solver:
 * - forwardVector = camera look projected on XZ = (-sin(camYaw), -cos(camYaw))
 * - rightVector = cross(forwardVector, up) = (cos(camYaw), -sin(camYaw))
 * - No target:
 *   - RMB held: spider aligns with camera forward; W/S move forward/back, A/D strafe along rightVector.
 *   - LMB + RMB held: auto-run forward along camera forwardVector (A/D still strafes).
 *   - No RMB: W/S move along spider's own facing without spinning 180 on S; A/D rotate spider around Y.
 * - Active target (targetPos !== null):
 *   - Spider smoothly faces targetPos (targetFaceYaw via Quaternion.slerp in engine);
 *   - W/S approach/retreat relative to target, A/D orbit along target rightVector (or camera forward if LMB+RMB).
 */
export function computeWowCameraAndMovementStep(
  input: WowLocomotionInput,
  out?: WowLocomotionOutput,
): WowLocomotionOutput {
  const {
    camYaw,
    spiderYaw,
    spiderPos,
    targetPos,
    isLeftMouseDown,
    isRightMouseDown,
    moveForwardHeld,
    moveBackwardHeld,
    moveLeftHeld,
    moveRightHeld,
    touchMoveVec,
    dt,
    turnSpeed = 2.85,
  } = input;

  const res: WowLocomotionOutput = out ?? {
    nextSpiderYaw: 0,
    targetFaceYaw: null,
    moveDirX: 0,
    moveDirZ: 0,
    moveScale: 0,
    forwardX: 0,
    forwardZ: 0,
    rightX: 0,
    rightZ: 0,
  };

  const forwardX = -Math.sin(camYaw);
  const forwardZ = -Math.cos(camYaw);
  const rightX = Math.cos(camYaw);
  const rightZ = -Math.sin(camYaw);
  const camForwardYaw = Math.atan2(forwardX, forwardZ);
  res.forwardX = forwardX;
  res.forwardZ = forwardZ;
  res.rightX = rightX;
  res.rightZ = rightZ;

  const touchX = touchMoveVec?.x ?? 0;
  const touchY = touchMoveVec?.y ?? 0;
  const touchLen = Math.hypot(touchX, touchY);
  if (touchLen > 0.08) {
    const scale = Math.min(1, touchLen);
    const nx = touchX / touchLen;
    const ny = touchY / touchLen;
    const wx = forwardX * ny + rightX * nx;
    const wz = forwardZ * ny + rightZ * nx;
    const wLen = Math.hypot(wx, wz) || 1;
    const moveDirX = wx / wLen;
    const moveDirZ = wz / wLen;
    let targetFaceYaw: number | null = null;
    if (targetPos) {
      const tx = targetPos.x - spiderPos.x;
      const tz = targetPos.z - spiderPos.z;
      if (Math.hypot(tx, tz) > 0.001) {
        targetFaceYaw = Math.atan2(tx, tz);
      }
    }
    const desiredYaw = targetFaceYaw ?? Math.atan2(moveDirX, moveDirZ);
    const diff = normalizeAngle(desiredYaw - spiderYaw);
    res.nextSpiderYaw = normalizeAngle(spiderYaw + diff * Math.min(1, dt * 12));
    res.targetFaceYaw = targetFaceYaw;
    res.moveDirX = moveDirX;
    res.moveDirZ = moveDirZ;
    res.moveScale = scale;
    return res;
  }

  const bothMouse = isLeftMouseDown && isRightMouseDown;
  const fwdInput = (moveForwardHeld || bothMouse ? 1 : 0) - (moveBackwardHeld ? 1 : 0);
  const strafeInput = (moveRightHeld ? 1 : 0) - (moveLeftHeld ? 1 : 0);

  if (targetPos) {
    const toTargetX = targetPos.x - spiderPos.x;
    const toTargetZ = targetPos.z - spiderPos.z;
    const targetDist = Math.hypot(toTargetX, toTargetZ);
    const tFwdX = targetDist > 0.001 ? toTargetX / targetDist : forwardX;
    const tFwdZ = targetDist > 0.001 ? toTargetZ / targetDist : forwardZ;
    // tRight = cross(tFwd, up) = (-tFwdZ, 0, tFwdX)
    const tRightX = -tFwdZ;
    const tRightZ = tFwdX;
    const targetFaceYaw = Math.atan2(tFwdX, tFwdZ);

    let worldMoveX = 0;
    let worldMoveZ = 0;
    if (bothMouse && !moveForwardHeld && !moveBackwardHeld) {
      worldMoveX = forwardX + rightX * strafeInput;
      worldMoveZ = forwardZ + rightZ * strafeInput;
    } else {
      worldMoveX = tFwdX * fwdInput + tRightX * strafeInput;
      worldMoveZ = tFwdZ * fwdInput + tRightZ * strafeInput;
    }
    const len = Math.hypot(worldMoveX, worldMoveZ);
    res.nextSpiderYaw = normalizeAngle(spiderYaw);
    res.targetFaceYaw = targetFaceYaw;
    res.moveDirX = len > 0.001 ? worldMoveX / len : 0;
    res.moveDirZ = len > 0.001 ? worldMoveZ / len : 0;
    res.moveScale = len > 0.001 ? 1 : 0;
    return res;
  }

  if (isRightMouseDown) {
    const worldMoveX = forwardX * fwdInput + rightX * strafeInput;
    const worldMoveZ = forwardZ * fwdInput + rightZ * strafeInput;
    const len = Math.hypot(worldMoveX, worldMoveZ);
    res.nextSpiderYaw = normalizeAngle(camForwardYaw);
    res.targetFaceYaw = null;
    res.moveDirX = len > 0.001 ? worldMoveX / len : 0;
    res.moveDirZ = len > 0.001 ? worldMoveZ / len : 0;
    res.moveScale = len > 0.001 ? 1 : 0;
    return res;
  }

  // No target, no RMB: A/D rotate spider around Y; W/S move forward/backward along spider facing
  const turnInput = (moveLeftHeld ? 1 : 0) - (moveRightHeld ? 1 : 0);
  const nextSpiderYaw = normalizeAngle(spiderYaw + turnInput * turnSpeed * dt);
  const charFwdX = Math.sin(nextSpiderYaw);
  const charFwdZ = Math.cos(nextSpiderYaw);
  const worldMoveX = charFwdX * fwdInput;
  const worldMoveZ = charFwdZ * fwdInput;
  const len = Math.hypot(worldMoveX, worldMoveZ);

  res.nextSpiderYaw = nextSpiderYaw;
  res.targetFaceYaw = null;
  res.moveDirX = len > 0.001 ? worldMoveX / len : 0;
  res.moveDirZ = len > 0.001 ? worldMoveZ / len : 0;
  res.moveScale = len > 0.001 ? 1 : 0;
  return res;
}

