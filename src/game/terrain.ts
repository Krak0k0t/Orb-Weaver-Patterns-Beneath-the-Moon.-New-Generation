import type { ActRealm } from './types';

export const CHUNK_SIZE = 56;
export const CHUNK_SEGMENTS = 20;
export const CHUNK_RADIUS = 2; // 5x5 chunk neighborhood around the player
export const GRASS_MAX_RADIUS = 30;
export const POND_WATER_SURFACE_Y = -0.36;

export interface QuestFlattenPad {
  x: number;
  z: number;
  targetY: number;
  flatRadius: number;
  blendRadius: number;
}

export interface BiomePalette {
  grass: [number, number, number];
  moss: [number, number, number];
  soil: [number, number, number];
  stone: [number, number, number];
  wetShore: [number, number, number];
}

export interface RealmTerrainConfig {
  seed: number;
  noiseScale: number;
  amplitude: number;
  octaves: number;
  lacunarity: number;
  gain: number;
  baseY: number;
  maxSlopeAmp: number;
  treeDensity: number; // average procedural trees per chunk (outside clearings)
  rockDensity: number; // average procedural rocks per chunk
  stumpDensity: number; // average procedural stumps per chunk
  grassDensity: number; // average grass tufts per chunk (culled > 30m)
  birchRatio: number; // fraction of procedural trees that are birches vs pines
  fogHex: number;
  fogDensity: number;
  palette: BiomePalette;
}

export const REALM_TERRAIN_CONFIGS: Record<ActRealm, RealmTerrainConfig> = {
  hollow: {
    seed: 104729,
    noiseScale: 0.036,
    amplitude: 0.88,
    octaves: 3,
    lacunarity: 2.04,
    gain: 0.48,
    baseY: 0.0,
    maxSlopeAmp: 1.05,
    treeDensity: 8,
    rockDensity: 5,
    stumpDensity: 3,
    grassDensity: 68,
    birchRatio: 0.38,
    fogHex: 0x070d18,
    fogDensity: 0.022,
    palette: {
      grass: [0.84, 0.96, 0.84],
      moss: [0.74, 0.94, 0.78],
      soil: [0.78, 0.72, 0.66],
      stone: [0.68, 0.74, 0.82],
      wetShore: [0.62, 0.75, 0.84],
    },
  },
  fields: {
    seed: 224737,
    noiseScale: 0.024,
    amplitude: 0.76,
    octaves: 3,
    lacunarity: 2.02,
    gain: 0.45,
    baseY: 0.0,
    maxSlopeAmp: 0.9,
    treeDensity: 3,
    rockDensity: 3,
    stumpDensity: 2,
    grassDensity: 84,
    birchRatio: 0.25,
    fogHex: 0x0c1724,
    fogDensity: 0.021,
    palette: {
      grass: [0.86, 0.98, 0.82],
      moss: [0.78, 0.92, 0.76],
      soil: [0.8, 0.75, 0.66],
      stone: [0.74, 0.78, 0.84],
      wetShore: [0.6, 0.72, 0.78],
    },
  },
  thicket: {
    seed: 350377,
    noiseScale: 0.044,
    amplitude: 1.18,
    octaves: 4,
    lacunarity: 2.08,
    gain: 0.5,
    baseY: 0.0,
    maxSlopeAmp: 1.35,
    treeDensity: 13,
    rockDensity: 7,
    stumpDensity: 5,
    grassDensity: 52,
    birchRatio: 0.14,
    fogHex: 0x04060c,
    fogDensity: 0.026,
    palette: {
      grass: [0.58, 0.74, 0.66],
      moss: [0.5, 0.78, 0.64],
      soil: [0.56, 0.52, 0.54],
      stone: [0.54, 0.6, 0.7],
      wetShore: [0.44, 0.56, 0.66],
    },
  },
  fortress: {
    seed: 479909,
    noiseScale: 0.03,
    amplitude: 0.0,
    octaves: 3,
    lacunarity: 2.0,
    gain: 0.45,
    baseY: 0.0,
    maxSlopeAmp: 0.2,
    treeDensity: 0,
    rockDensity: 0,
    stumpDensity: 0,
    grassDensity: 0,
    birchRatio: 0.0,
    fogHex: 0x160f08,
    fogDensity: 0.024,
    palette: {
      grass: [0.86, 0.72, 0.48],
      moss: [0.78, 0.62, 0.38],
      soil: [0.7, 0.52, 0.32],
      stone: [0.62, 0.48, 0.34],
      wetShore: [0.58, 0.44, 0.28],
    },
  },
  sky: {
    seed: 611953,
    noiseScale: 0.032,
    amplitude: 1.45,
    octaves: 4,
    lacunarity: 2.05,
    gain: 0.5,
    baseY: 0.0,
    maxSlopeAmp: 1.8,
    treeDensity: 9,
    rockDensity: 4,
    stumpDensity: 2,
    grassDensity: 0, // canopy is high above the valley floor
    birchRatio: 0.22,
    fogHex: 0x0f1428,
    fogDensity: 0.02,
    palette: {
      grass: [0.46, 0.58, 0.76],
      moss: [0.42, 0.6, 0.74],
      soil: [0.38, 0.44, 0.6],
      stone: [0.5, 0.58, 0.78],
      wetShore: [0.34, 0.46, 0.66],
    },
  },
  greenhouse: {
    seed: 733823,
    noiseScale: 0.028,
    amplitude: 0.68,
    octaves: 3,
    lacunarity: 2.02,
    gain: 0.46,
    baseY: 0.0,
    maxSlopeAmp: 0.8,
    treeDensity: 4,
    rockDensity: 2,
    stumpDensity: 2,
    grassDensity: 46,
    birchRatio: 0.35,
    fogHex: 0x0a171c,
    fogDensity: 0.02,
    palette: {
      grass: [0.68, 0.88, 0.76],
      moss: [0.58, 0.82, 0.72],
      soil: [0.54, 0.6, 0.64],
      stone: [0.64, 0.72, 0.78],
      wetShore: [0.48, 0.68, 0.74],
    },
  },
  underhive: {
    seed: 845917,
    noiseScale: 0.03,
    amplitude: 0.0,
    octaves: 3,
    lacunarity: 2.0,
    gain: 0.45,
    baseY: 0.0,
    maxSlopeAmp: 0.22,
    treeDensity: 0,
    rockDensity: 0,
    stumpDensity: 0,
    grassDensity: 0,
    birchRatio: 0.0,
    fogHex: 0x140b1d,
    fogDensity: 0.023,
    palette: {
      grass: [0.56, 0.42, 0.64],
      moss: [0.48, 0.68, 0.62],
      soil: [0.42, 0.32, 0.48],
      stone: [0.52, 0.44, 0.58],
      wetShore: [0.46, 0.62, 0.7],
    },
  },
  memory: {
    seed: 912463,
    noiseScale: 0.034,
    amplitude: 0.82,
    octaves: 3,
    lacunarity: 2.04,
    gain: 0.46,
    baseY: 0.0,
    maxSlopeAmp: 0.9,
    treeDensity: 5,
    rockDensity: 3,
    stumpDensity: 1,
    grassDensity: 22,
    birchRatio: 0.62,
    fogHex: 0x090b22,
    fogDensity: 0.02,
    palette: {
      grass: [0.52, 0.62, 0.88],
      moss: [0.48, 0.72, 0.92],
      soil: [0.36, 0.42, 0.62],
      stone: [0.58, 0.64, 0.86],
      wetShore: [0.42, 0.54, 0.84],
    },
  },
  winter: {
    seed: 987641,
    noiseScale: 0.028,
    amplitude: 0.92,
    octaves: 3,
    lacunarity: 2.02,
    gain: 0.46,
    baseY: 0.0,
    maxSlopeAmp: 0.95,
    treeDensity: 7,
    rockDensity: 4,
    stumpDensity: 2,
    grassDensity: 18,
    birchRatio: 0.86,
    fogHex: 0x0c172a,
    fogDensity: 0.019,
    palette: {
      grass: [0.9, 0.95, 1.0],
      moss: [0.8, 0.89, 0.98],
      soil: [0.68, 0.76, 0.88],
      stone: [0.76, 0.83, 0.94],
      wetShore: [0.66, 0.8, 0.94],
    },
  },
};

/**
 * Fixed quest coordinates where terrain smoothly blends (~10m) to canonical
 * heights so anchors, NPCs, log/stump/windmill/ditch never float or sink.
 */
export const QUEST_FLATTEN_PADS_BY_REALM: Record<ActRealm, readonly QuestFlattenPad[]> = {
  hollow: [
    // Spawn & Rotting Log + Pantry
    { x: 0.4, z: 1.5, targetY: 0.0, flatRadius: 4.5, blendRadius: 10.5 },
    // Nettle Grove
    { x: 7.6, z: -2.4, targetY: 0.04, flatRadius: 3.6, blendRadius: 9.8 },
    // Great Pattern Frame Glade
    { x: 0.0, z: -13.5, targetY: 0.08, flatRadius: 4.6, blendRadius: 10.5 },
    // Anchor #1: Old Stump Mound
    { x: -17.0, z: 1.8, targetY: 0.56, flatRadius: 3.2, blendRadius: 9.5 },
    // Anchor #2: Left Birch
    { x: -9.8, z: -13.2, targetY: 0.48, flatRadius: 3.4, blendRadius: 9.8 },
    // Anchor #3: Right Birch
    { x: 11.4, z: -12.2, targetY: 0.48, flatRadius: 3.4, blendRadius: 9.8 },
  ],
  fields: [
    // Fields spawn & main meadow
    { x: 0.6, z: -9.2, targetY: 0.0, flatRadius: 4.5, blendRadius: 10.5 },
    // Old Windmill & Field Shard
    { x: 3.4, z: -16.5, targetY: 0.14, flatRadius: 4.4, blendRadius: 10.5 },
    // Verzil Giants corridor
    { x: 0.0, z: -5.5, targetY: 0.0, flatRadius: 5.5, blendRadius: 11.0 },
    // Ditch anchors rim
    { x: -11.5, z: 6.2, targetY: -0.18, flatRadius: 2.2, blendRadius: 9.5 },
    // Remaining Field Shards
    { x: -6.5, z: -9.5, targetY: 0.05, flatRadius: 2.4, blendRadius: 8.5 },
    { x: 11.2, z: -2.0, targetY: 0.08, flatRadius: 2.4, blendRadius: 8.5 },
    { x: -9.5, z: 3.8, targetY: 0.04, flatRadius: 2.4, blendRadius: 8.5 },
  ],
  thicket: [
    // Spawn & Dark Thicket Violin Strings + Living Uspokh glade
    { x: 0.0, z: -5.2, targetY: 0.06, flatRadius: 6.8, blendRadius: 11.5 },
  ],
  fortress: [
    // Entire interior nest hall kept flat for wax columns, Aranea cocoon, and Queen throne
    { x: 0.0, z: -4.0, targetY: 0.0, flatRadius: 22.0, blendRadius: 30.0 },
  ],
  sky: [
    // Inner playfield stays grounded at y=0 under shared anchors/boulders while outer hills roll gently
    { x: 0.0, z: -4.0, targetY: 0.0, flatRadius: 20.0, blendRadius: 32.0 },
  ],
  greenhouse: [
    { x: 0.0, z: -5.5, targetY: 0.0, flatRadius: 15.0, blendRadius: 24.0 },
  ],
  underhive: [
    { x: 0.0, z: -5.0, targetY: 0.0, flatRadius: 21.0, blendRadius: 30.0 },
  ],
  memory: [
    { x: 0.0, z: -6.0, targetY: 0.0, flatRadius: 16.0, blendRadius: 25.0 },
  ],
  winter: [
    { x: 0.0, z: 1.5, targetY: 0.0, flatRadius: 5.0, blendRadius: 11.0 },
    { x: -6.8, z: -1.8, targetY: 0.14, flatRadius: 3.4, blendRadius: 9.5 },
    { x: 6.8, z: -2.4, targetY: 0.14, flatRadius: 3.4, blendRadius: 9.5 },
    { x: 0.0, z: -12.0, targetY: 0.28, flatRadius: 7.2, blendRadius: 14.0 },
  ],
};

/**
 * Clearings kept free of procedural trees, boulders, and stumps so fixed landmarks,
 * spawn routes, and quest interactions never get obstructed.
 */
export interface ClearingCircle {
  x: number;
  z: number;
  radius: number;
}

export const PROTECTED_CLEARINGS_BY_REALM: Record<ActRealm, readonly ClearingCircle[]> = {
  hollow: [
    { x: 0.2, z: 0.8, radius: 7.4 }, // Log + Pantry + Spawn
    { x: -10.2, z: -0.2, radius: 7.6 }, // Left Pond + shore
    { x: 7.6, z: -2.4, radius: 4.8 }, // Nettle grove
    { x: 0.0, z: -13.6, radius: 6.2 }, // First Field Great Frame
    { x: -16.8, z: 1.8, radius: 5.2 }, // Old Stump
    { x: -9.8, z: -13.2, radius: 5.2 }, // Left Birch
    { x: 11.4, z: -12.2, radius: 5.2 }, // Right Birch
    { x: -4.2, z: -5.6, radius: 3.6 },
    { x: 13.8, z: 3.2, radius: 3.2 },
    { x: -14.2, z: -6.4, radius: 3.2 },
  ],
  fields: [
    { x: 0.6, z: -9.2, radius: 6.0 },
    { x: 3.4, z: -16.8, radius: 6.2 }, // Windmill
    { x: 0.0, z: -5.5, radius: 7.2 }, // Verzil Giants path
    { x: -11.5, z: 6.2, radius: 5.8 }, // Ditch + anchors
    { x: -6.5, z: -9.5, radius: 3.2 },
    { x: 11.2, z: -2.0, radius: 3.2 },
    { x: -9.5, z: 3.8, radius: 3.2 },
  ],
  thicket: [
    { x: 0.0, z: -4.8, radius: 8.6 }, // Violin strings + Living Uspokh + spawn
  ],
  fortress: [{ x: 0.0, z: -3.0, radius: 28.0 }],
  sky: [{ x: 0.0, z: -4.0, radius: 19.0 }],
  greenhouse: [{ x: 0.0, z: -5.5, radius: 17.5 }],
  underhive: [{ x: 0.0, z: -5.0, radius: 28.0 }],
  memory: [{ x: 0.0, z: -6.0, radius: 17.0 }],
  winter: [
    { x: 0.0, z: -4.5, radius: 11.0 },
    { x: 0.0, z: -12.4, radius: 9.2 },
  ],
};

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash2D(ix: number, iz: number, seed: number): number {
  let h = (Math.imul(ix | 0, 374761393) + Math.imul(iz | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967295;
}

export function smoothstep01(t: number): number {
  const c = t <= 0 ? 0 : t >= 1 ? 1 : t;
  return c * c * (3 - 2 * c);
}

/**
 * Smooth 2D value noise returning [-1, 1]. Pure math, zero allocations.
 */
export function valueNoise2D(x: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const v00 = hash2D(ix, iz, seed);
  const v10 = hash2D(ix + 1, iz, seed);
  const v01 = hash2D(ix, iz + 1, seed);
  const v11 = hash2D(ix + 1, iz + 1, seed);

  const x0 = v00 + (v10 - v00) * ux;
  const x1 = v01 + (v11 - v01) * ux;
  return (x0 + (x1 - x0) * uz) * 2 - 1;
}

/**
 * Deterministic multi-octave fractal Brownian motion returning [-1, 1].
 */
export function fbm2D(
  x: number,
  z: number,
  seed: number,
  octaves = 3,
  lacunarity = 2.04,
  gain = 0.48,
): number {
  let sum = 0;
  let amp = 1.0;
  let freq = 1.0;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += valueNoise2D(x * freq, z * freq, seed + o * 1013) * amp;
    norm += amp;
    amp *= gain;
    freq *= lacunarity;
  }
  return norm > 0 ? sum / norm : 0;
}

interface PreparedFlattenPad extends QuestFlattenPad {
  flatRadiusSq: number;
  blendRadiusSq: number;
  invBlendSpan: number;
}

function prepareFlattenPads(pads: readonly QuestFlattenPad[]): readonly PreparedFlattenPad[] {
  return pads.map((p) => ({
    ...p,
    flatRadiusSq: p.flatRadius * p.flatRadius,
    blendRadiusSq: p.blendRadius * p.blendRadius,
    invBlendSpan: 1 / Math.max(0.001, p.blendRadius - p.flatRadius),
  }));
}

const PREPARED_FLATTEN_PADS_BY_REALM: Record<ActRealm, readonly PreparedFlattenPad[]> = {
  hollow: prepareFlattenPads(QUEST_FLATTEN_PADS_BY_REALM.hollow),
  fields: prepareFlattenPads(QUEST_FLATTEN_PADS_BY_REALM.fields),
  thicket: prepareFlattenPads(QUEST_FLATTEN_PADS_BY_REALM.thicket),
  fortress: prepareFlattenPads(QUEST_FLATTEN_PADS_BY_REALM.fortress),
  sky: prepareFlattenPads(QUEST_FLATTEN_PADS_BY_REALM.sky),
  greenhouse: prepareFlattenPads(QUEST_FLATTEN_PADS_BY_REALM.greenhouse),
  underhive: prepareFlattenPads(QUEST_FLATTEN_PADS_BY_REALM.underhive),
  memory: prepareFlattenPads(QUEST_FLATTEN_PADS_BY_REALM.memory),
  winter: prepareFlattenPads(QUEST_FLATTEN_PADS_BY_REALM.winter),
};

const _padBlendOut = {
  maxWeight: 0,
  targetY: 0,
};

function evaluateQuestFlattenPads(
  x: number,
  z: number,
  pads: readonly PreparedFlattenPad[],
  out: typeof _padBlendOut,
): void {
  let maxWeight = 0;
  let weightedTarget = 0;
  let weightSum = 0;

  for (let i = 0; i < pads.length; i++) {
    const p = pads[i];
    const dx = x - p.x;
    const dz = z - p.z;
    const dSq = dx * dx + dz * dz;
    if (dSq >= p.blendRadiusSq) continue;

    let w: number;
    if (dSq <= p.flatRadiusSq) {
      w = 1;
    } else {
      const d = Math.sqrt(dSq);
      w = 1 - smoothstep01((d - p.flatRadius) * p.invBlendSpan);
    }

    if (w > 0) {
      if (w > maxWeight) maxWeight = w;
      weightedTarget += p.targetY * w;
      weightSum += w;
    }
  }

  out.maxWeight = maxWeight;
  out.targetY = weightSum > 0 ? weightedTarget / weightSum : 0;
}

function sampleRawTerrainSurface(x: number, z: number, realm: ActRealm): number {
  const cfg = REALM_TERRAIN_CONFIGS[realm];
  if (realm === 'fortress' || realm === 'underhive') {
    const dz = z + 3.0;
    const rSq = x * x + dz * dz;
    if (rSq <= 576) return 0; // 24^2
    const r = Math.sqrt(rSq);
    const wallT = smoothstep01((r - 24) / 14);
    const n = fbm2D(x * cfg.noiseScale, z * cfg.noiseScale, cfg.seed, 3, 2.0, 0.45);
    return wallT * (1.2 + n * 0.45);
  }

  const pads = PREPARED_FLATTEN_PADS_BY_REALM[realm];
  evaluateQuestFlattenPads(x, z, pads, _padBlendOut);

  let h: number;
  if (_padBlendOut.maxWeight >= 1) {
    // When strictly inside a quest flatten pad (weight === 1), raw fbm/micro noise cancels out completely
    h = _padBlendOut.targetY;
  } else {
    const n = fbm2D(
      x * cfg.noiseScale,
      z * cfg.noiseScale,
      cfg.seed,
      cfg.octaves,
      cfg.lacunarity,
      cfg.gain,
    );
    // Gentle micro soil variation without harsh spikes
    const micro = valueNoise2D(x * 0.16, z * 0.16, cfg.seed + 7919) * 0.055;
    h = cfg.baseY + n * cfg.amplitude + micro;
    if (_padBlendOut.maxWeight > 0) {
      h += (_padBlendOut.targetY - h) * _padBlendOut.maxWeight;
    }
  }

  if (realm === 'hollow') {
    // Preserve exact Hollow ("Ложина") & shallow left forest pool for POND_WATER_Y (-0.36)
    const dxH = (x + 11.2) / 3.6;
    const dzH = (z - 1.5) / 5.4;
    const hollowDistSq = dxH * dxH + dzH * dzH;
    if (hollowDistSq < 1.65) {
      const falloff = Math.max(0, 1 - hollowDistSq / 1.65);
      h -= falloff * falloff * 1.98;
    }
    const dxP = (x + 9.0) / 3.0;
    const dzP = (z + 3.4) / 3.4;
    const poolArmSq = dxP * dxP + dzP * dzP;
    if (poolArmSq < 1.35) {
      const armFalloff = Math.max(0, 1 - poolArmSq / 1.35);
      h -= armFalloff * armFalloff * 1.05;
    }
  } else if (realm === 'fields') {
    // Muddy Ditch depression at (-11.5, 6.2) for mower stall
    const dxD = (x + 11.5) / 3.4;
    const dzD = (z - 6.2) / 3.4;
    const ditchSq = dxD * dxD + dzD * dzD;
    if (ditchSq < 1.15) {
      const f = Math.max(0, 1 - ditchSq / 1.15);
      h -= f * f * 0.68;
    }
  }

  return h;
}

/**
 * Canonical procedural height function shared by terrain chunk meshes,
 * prop placement, NPC grounding, camera smoothing, and Pavutin physics.
 *
 * For 'sky', gameplay canopy walks on y = 0 (handcrafted sky canopy platforms),
 * while `skyVistaFloorHeightAt(x, z)` builds the procedural forest vista far below.
 */
export function terrainHeightAt(x: number, z: number, realm: ActRealm = 'hollow'): number {
  if (realm === 'sky') {
    return 0;
  }
  return sampleRawTerrainSurface(x, z, realm);
}

/**
 * Terrain surface height rendered on chunks.
 */
export function terrainChunkSurfaceHeightAt(x: number, z: number, realm: ActRealm): number {
  return sampleRawTerrainSurface(x, z, realm);
}

/**
 * Computes deterministic RGB vertex color [0..1] for terrain chunks based on
 * elevation, slope, moisture, and biome palette (zero extra material slots).
 */
export function terrainVertexColor(
  x: number,
  z: number,
  height: number,
  slope: number,
  realm: ActRealm,
  outRgb: [number, number, number],
): [number, number, number] {
  const cfg = REALM_TERRAIN_CONFIGS[realm];
  const pal = cfg.palette;

  const patch = valueNoise2D(x * 0.085, z * 0.085, cfg.seed + 3137) * 0.5 + 0.5;
  const micro = valueNoise2D(x * 0.24, z * 0.24, cfg.seed + 9001) * 0.04;

  // Blend grass <-> moss based on spatial patch noise
  let r = pal.grass[0] + (pal.moss[0] - pal.grass[0]) * patch;
  let g = pal.grass[1] + (pal.moss[1] - pal.grass[1]) * patch;
  let b = pal.grass[2] + (pal.moss[2] - pal.grass[2]) * patch;

  // Exposed soil on lower troughs & subtle trail wear
  const soilMix = smoothstep01((-height + cfg.baseY + 0.25) * 0.65) * 0.45;
  r += (pal.soil[0] - r) * soilMix;
  g += (pal.soil[1] - g) * soilMix;
  b += (pal.soil[2] - b) * soilMix;

  // Stone blend on steeper slopes
  const stoneMix = smoothstep01((slope - 0.14) * 3.2) * 0.72;
  r += (pal.stone[0] - r) * stoneMix;
  g += (pal.stone[1] - g) * stoneMix;
  b += (pal.stone[2] - b) * stoneMix;

  // Wet shore darkening near hollow pond rim or fields ditch
  if (realm === 'hollow') {
    const px = (x + 10.2) / 6.2;
    const pz = (z + 0.6) / 8.2;
    if (px * px + pz * pz < 1.5625) {
      const wetBlend = Math.max(0, Math.min(1, (POND_WATER_SURFACE_Y + 0.44 - height) / 0.68));
      r += (pal.wetShore[0] - r) * wetBlend;
      g += (pal.wetShore[1] - g) * wetBlend;
      b += (pal.wetShore[2] - b) * wetBlend;
    }
  } else if (realm === 'fields') {
    const dx = x + 11.5;
    const dz = z - 6.2;
    const ditchDistSq = dx * dx + dz * dz;
    if (ditchDistSq < 23.04) {
      const ditchDist = Math.sqrt(ditchDistSq);
      const wetBlend = (1 - ditchDist / 4.8) * 0.68;
      r += (pal.wetShore[0] - r) * wetBlend;
      g += (pal.wetShore[1] - g) * wetBlend;
      b += (pal.wetShore[2] - b) * wetBlend;
    }
  }

  outRgb[0] = Math.max(0.18, Math.min(1.0, r + micro));
  outRgb[1] = Math.max(0.18, Math.min(1.0, g + micro));
  outRgb[2] = Math.max(0.18, Math.min(1.0, b + micro));
  return outRgb;
}

export function isPointInProtectedClearing(
  x: number,
  z: number,
  realm: ActRealm,
  extraMargin = 0,
): boolean {
  const clearings = PROTECTED_CLEARINGS_BY_REALM[realm];
  for (let i = 0; i < clearings.length; i++) {
    const c = clearings[i];
    const r = c.radius + extraMargin;
    const dx = x - c.x;
    const dz = z - c.z;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}

export function worldToChunkCoord(val: number, chunkSize = CHUNK_SIZE): number {
  return Math.floor((val + chunkSize * 0.5) / chunkSize);
}

export function chunkCoordKey(realm: ActRealm, cx: number, cz: number): string {
  return `${realm}:${cx}:${cz}`;
}

export interface ChunkCoordItem {
  cx: number;
  cz: number;
  distSq: number;
}

/**
 * Computes active chunk grid around (px, pz) sorted strictly closest-first.
 * Reuses `out` array slots when provided to avoid frame GC.
 */
export function getActiveChunkCoordsSorted(
  px: number,
  pz: number,
  radius = CHUNK_RADIUS,
  out: ChunkCoordItem[] = [],
  chunkSize = CHUNK_SIZE,
): ChunkCoordItem[] {
  const centerCx = worldToChunkCoord(px, chunkSize);
  const centerCz = worldToChunkCoord(pz, chunkSize);
  const needed = (radius * 2 + 1) * (radius * 2 + 1);
  out.length = needed;

  let idx = 0;
  for (let dz = -radius; dz <= radius; dz++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const cx = centerCx + dx;
      const cz = centerCz + dz;
      const worldCenterX = cx * chunkSize;
      const worldCenterZ = cz * chunkSize;
      const ddx = worldCenterX - px;
      const ddz = worldCenterZ - pz;
      const distSq = ddx * ddx + ddz * ddz;
      let slot = out[idx];
      if (!slot) {
        slot = { cx, cz, distSq };
        out[idx] = slot;
      } else {
        slot.cx = cx;
        slot.cz = cz;
        slot.distSq = distSq;
      }
      idx++;
    }
  }

  out.sort((a, b) => a.distSq - b.distSq);
  return out;
}
