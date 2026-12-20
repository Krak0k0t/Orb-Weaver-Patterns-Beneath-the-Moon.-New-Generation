import * as THREE from 'three';

/**
 * Zero-Allocation Verlet Cloth Physics Solver
 * -----------------------------------------------------------------------------
 * Insertion & integration guide:
 * - Attach to a dedicated cloned `THREE.BufferGeometry` created from a grid
 *   `PlaneGeometry(w, h, segX, segY)` (never mutate shared static NPC meshes).
 * - Call `sim.step(input)` once per frame ONLY when the cloth mesh is visible;
 *   updates `position.needsUpdate = true` and recomputes smooth normals.
 */

export interface SilkClothStepInput {
  dt: number;
  elapsed: number;
  forwardSpeed: number;
  verticalVel: number;
  yawRate: number;
  windStrength: number;
  windAngle?: number;
  glideLift?: number;
  airBurst?: number;
  wetness?: number;
  frostStiffness?: number;
}

export interface SilkClothConfig {
  segX: number;
  segY: number;
  /** Pin vertices with normalized anchor factor >= pinRowLimit (PlaneGeometry Y runs top-to-bottom). */
  pinMode?: 'top_row' | 'bottom_edge';
  damping?: number;
  gravityY?: number;
  restoreStiffness?: number;
  maxDisplacement?: number;
  iterations?: number;
}

export class SilkClothSim {
  private readonly geo: THREE.BufferGeometry;
  private readonly posAttr: THREE.BufferAttribute;
  private readonly count: number;
  private readonly cur: Float32Array;
  private readonly prev: Float32Array;
  private readonly rest: Float32Array;
  private readonly pinned: Uint8Array;
  private readonly freeWeight: Float32Array;
  private readonly constraintCount: number;
  private readonly cA: Int32Array;
  private readonly cB: Int32Array;
  private readonly cPinMode: Uint8Array; // 0 = both free, 1 = a pinned, 2 = b pinned
  private readonly cRestLen: Float32Array;
  private readonly cStiff: Float32Array;
  private readonly damping: number;
  private readonly gravityY: number;
  private readonly restoreStiffness: number;
  private readonly maxDisplacementSq: number;
  private readonly iterations: number;
  private normalFrameParity = 0;

  constructor(geometry: THREE.BufferGeometry, config: SilkClothConfig) {
    this.geo = geometry;
    const attr = geometry.getAttribute('position');
    if (!(attr instanceof THREE.BufferAttribute)) {
      throw new Error('SilkClothSim requires a BufferGeometry with a position BufferAttribute.');
    }
    this.posAttr = attr;
    this.count = attr.count;
    this.cur = new Float32Array(this.count * 3);
    this.prev = new Float32Array(this.count * 3);
    this.rest = new Float32Array(this.count * 3);
    this.pinned = new Uint8Array(this.count);
    this.freeWeight = new Float32Array(this.count);

    this.damping = config.damping ?? 0.945;
    this.gravityY = config.gravityY ?? -2.4;
    this.restoreStiffness = config.restoreStiffness ?? 0.14;
    const maxDisp = config.maxDisplacement ?? 0.42;
    this.maxDisplacementSq = maxDisp * maxDisp;
    this.iterations = config.iterations ?? 3;

    const cols = config.segX + 1;
    const rows = config.segY + 1;
    const expected = cols * rows;
    const pinBottom = config.pinMode === 'bottom_edge';
    const invRows = rows > 1 ? 1 / (rows - 1) : 1;

    for (let i = 0; i < this.count; i++) {
      const x = attr.getX(i);
      const y = attr.getY(i);
      const z = attr.getZ(i);
      const i3 = i * 3;
      this.cur[i3] = x;
      this.cur[i3 + 1] = y;
      this.cur[i3 + 2] = z;
      this.prev[i3] = x;
      this.prev[i3 + 1] = y;
      this.prev[i3 + 2] = z;
      this.rest[i3] = x;
      this.rest[i3 + 1] = y;
      this.rest[i3 + 2] = z;

      if (this.count === expected) {
        const row = Math.floor(i / cols);
        this.pinned[i] = pinBottom
          ? (row >= rows - 2 ? 1 : 0)
          : (row === 0 ? 1 : 0);
        const freeT = pinBottom
          ? Math.max(0, 1 - row * invRows)
          : row * invRows;
        this.freeWeight[i] = 0.45 + freeT * 0.75;
      } else {
        this.pinned[i] = pinBottom ? (y <= 0.1 ? 1 : 0) : (y >= 0.05 ? 1 : 0);
        this.freeWeight[i] = 1.0;
      }
    }

    const tmpA: number[] = [];
    const tmpB: number[] = [];
    const tmpPin: number[] = [];
    const tmpLen: number[] = [];
    const tmpStiff: number[] = [];

    if (this.count === expected) {
      const addConstraint = (a: number, b: number, stiffness: number) => {
        const pinA = this.pinned[a] === 1;
        const pinB = this.pinned[b] === 1;
        if (pinA && pinB) return;
        const a3 = a * 3;
        const b3 = b * 3;
        const dx = this.rest[b3] - this.rest[a3];
        const dy = this.rest[b3 + 1] - this.rest[a3 + 1];
        const dz = this.rest[b3 + 2] - this.rest[a3 + 2];
        const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (len > 1e-5) {
          tmpA.push(a);
          tmpB.push(b);
          tmpPin.push(pinA ? 1 : pinB ? 2 : 0);
          tmpLen.push(len);
          tmpStiff.push(stiffness);
        }
      };

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          if (c + 1 < cols) addConstraint(idx, idx + 1, 0.92);
          if (r + 1 < rows) addConstraint(idx, idx + cols, 0.95);
          if (c + 1 < cols && r + 1 < rows) {
            addConstraint(idx, idx + cols + 1, 0.52);
            addConstraint(idx + 1, idx + cols, 0.52);
          }
          if (r + 2 < rows) addConstraint(idx, idx + cols * 2, 0.3);
        }
      }
    }

    this.constraintCount = tmpA.length;
    this.cA = Int32Array.from(tmpA);
    this.cB = Int32Array.from(tmpB);
    this.cPinMode = Uint8Array.from(tmpPin);
    this.cRestLen = Float32Array.from(tmpLen);
    this.cStiff = Float32Array.from(tmpStiff);
  }

  public reset(): void {
    this.cur.set(this.rest);
    this.prev.set(this.rest);
    this.syncToGeometry(true);
  }

  public step(input: SilkClothStepInput): void {
    const dt = Math.min(0.033, Math.max(0.001, input.dt));
    const dtSq = dt * dt;
    const {
      elapsed,
      forwardSpeed,
      verticalVel,
      yawRate,
      windStrength,
      windAngle = 0.4,
      glideLift = 0,
      airBurst = 0,
      wetness = 0,
      frostStiffness = 0,
    } = input;

    // Local cloth coordinates: -Z flows backward behind Pavutin, +X/-X swings cleanly on yaw turns
    const wetClamp = Math.max(0, Math.min(1, wetness));
    const frostClamp = Math.max(0, Math.min(1, frostStiffness));
    const burst = Math.max(0, Math.min(1.5, airBurst));
    const dragZ = -Math.min(8.5, Math.abs(forwardSpeed) * 1.15 + burst * 4.2) - 0.35;
    const lateralInertiaX = Math.max(-4.5, Math.min(4.5, -yawRate * 1.35));
    const verticalLiftY =
      this.gravityY * (1 + wetClamp * 0.65) +
      Math.max(-3.5, Math.min(5.2, -verticalVel * 0.55 + glideLift * 2.2 + burst * 1.45));
    const windCos = Math.cos(windAngle);
    const windSin = Math.sin(windAngle);

    const cur = this.cur;
    const prev = this.prev;
    const rest = this.rest;
    const pinned = this.pinned;
    const freeWeight = this.freeWeight;
    const count = this.count;
    const baseTimePhase = elapsed * (5.8 + frostClamp * 2.4 - wetClamp * 1.2);
    const gustAmp = (0.65 + windStrength * 2.4) * (1 - wetClamp * 0.25);
    const flutterAmp = (0.42 + forwardSpeed * 0.35 + windStrength * 1.5) * (1 - wetClamp * 0.22 + frostClamp * 0.14);
    const liftFlutterAmp = (0.28 + windStrength * 0.9) * (1 - wetClamp * 0.28);
    const windForceX = windCos * windStrength * 1.65;
    const windForceZ = windSin * windStrength * 1.15;
    const stiffMult = 1 + frostClamp * 0.72;
    const restoreK18 = this.restoreStiffness * 18 * stiffMult;
    const restoreK14 = this.restoreStiffness * 14 * stiffMult;
    const damp = this.damping * (1 - wetClamp * 0.035);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      if (pinned[i] === 1) {
        cur[i3] = rest[i3];
        cur[i3 + 1] = rest[i3 + 1];
        cur[i3 + 2] = rest[i3 + 2];
        prev[i3] = rest[i3];
        prev[i3 + 1] = rest[i3 + 1];
        prev[i3 + 2] = rest[i3 + 2];
        continue;
      }

      const cx = cur[i3];
      const cy = cur[i3 + 1];
      const cz = cur[i3 + 2];
      const vx = (cx - prev[i3]) * damp;
      const vy = (cy - prev[i3 + 1]) * damp;
      const vz = (cz - prev[i3 + 2]) * damp;

      prev[i3] = cx;
      prev[i3 + 1] = cy;
      prev[i3 + 2] = cz;

      const phase = baseTimePhase + i * 0.65 + cx * 4.2 + cy * 3.1;
      const sinP = Math.sin(phase);
      const cosP = Math.cos(phase);
      const sin2P = 2 * sinP * cosP;
      const fw = freeWeight[i];

      const gustWave = sinP * gustAmp * fw;
      const flutterZ = (cosP * 0.72 + sin2P * 0.28) * flutterAmp * fw;

      const ax =
        lateralInertiaX * fw +
        windForceX +
        gustWave * 0.45 +
        (rest[i3] - cx) * restoreK18;
      const ay =
        verticalLiftY +
        (sinP * 0.7 + sin2P * 0.3) * liftFlutterAmp * fw +
        (rest[i3 + 1] - cy) * restoreK14;
      const az =
        dragZ * fw +
        windForceZ +
        flutterZ +
        (rest[i3 + 2] - cz) * restoreK18;

      cur[i3] = cx + vx + ax * dtSq;
      cur[i3 + 1] = cy + vy + ay * dtSq;
      cur[i3 + 2] = cz + vz + az * dtSq;
    }

    // Structural, shear & bend distance constraints (contiguous typed arrays)
    const cCount = this.constraintCount;
    const cA = this.cA;
    const cB = this.cB;
    const cPinMode = this.cPinMode;
    const cRestLen = this.cRestLen;
    const cStiff = this.cStiff;
    for (let iter = 0; iter < this.iterations; iter++) {
      for (let c = 0; c < cCount; c++) {
        const a3 = cA[c] * 3;
        const b3 = cB[c] * 3;
        const dx = cur[b3] - cur[a3];
        const dy = cur[b3 + 1] - cur[a3 + 1];
        const dz = cur[b3 + 2] - cur[a3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < 1e-6) continue;
        const diff = ((dist - cRestLen[c]) / dist) * cStiff[c];
        const pm = cPinMode[c];
        if (pm === 1) {
          cur[b3] -= dx * diff;
          cur[b3 + 1] -= dy * diff;
          cur[b3 + 2] -= dz * diff;
        } else if (pm === 2) {
          cur[a3] += dx * diff;
          cur[a3 + 1] += dy * diff;
          cur[a3 + 2] += dz * diff;
        } else {
          const half = diff * 0.5;
          cur[a3] += dx * half;
          cur[a3 + 1] += dy * half;
          cur[a3 + 2] += dz * half;
          cur[b3] -= dx * half;
          cur[b3 + 1] -= dy * half;
          cur[b3 + 2] -= dz * half;
        }
      }
    }

    // Clamp max excursion from rest pose to guarantee zero NaN/clipping artifacts
    for (let i = 0; i < count; i++) {
      if (pinned[i] === 1) continue;
      const i3 = i * 3;
      const ox = cur[i3] - rest[i3];
      const oy = cur[i3 + 1] - rest[i3 + 1];
      const oz = cur[i3 + 2] - rest[i3 + 2];
      const dSq = ox * ox + oy * oy + oz * oz;
      if (dSq > this.maxDisplacementSq) {
        const s = Math.sqrt(this.maxDisplacementSq / dSq);
        cur[i3] = rest[i3] + ox * s;
        cur[i3 + 1] = rest[i3 + 1] + oy * s;
        cur[i3 + 2] = rest[i3 + 2] + oz * s;
      }
    }

    const highMotion =
      Math.abs(forwardSpeed) > 0.25 ||
      Math.abs(yawRate) > 0.25 ||
      glideLift > 0.05 ||
      burst > 0.05 ||
      windStrength > 0.35;
    this.syncToGeometry(false, highMotion);
  }

  private syncToGeometry(resetOnly: boolean, highMotion = true): void {
    const arr = this.posAttr.array as Float32Array;
    arr.set(this.cur);
    this.posAttr.needsUpdate = true;
    this.normalFrameParity = (this.normalFrameParity + 1) & 1;
    const shouldRecomputeNormals =
      resetOnly || !this.geo.getAttribute('normal') || highMotion || this.normalFrameParity === 0;
    if (shouldRecomputeNormals) {
      this.geo.computeVertexNormals();
    }
  }
}
