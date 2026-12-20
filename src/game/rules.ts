import { terrainHeightAt } from './terrain';
import type {
  AcousticTrialState,
  Act2FieldState,
  Act3NestState,
  Act4SkyState,
  ActId,
  ActRealm,
  AnchorNode,
  ArchiveQuestState,
  Ch3CompassTarget,
  Ch3StepState,
  ChapterPhase,
  DewQuestState,
  DifficultyLevel,
  EchoQuestState,
  FearState,
  FlySpecies,
  GameOutcome,
  GlossaryTermId,
  GreenhouseState,
  GuardianResonanceQuestState,
  LocationZone,
  MemoryTrialState,
  MoonBudsState,
  MothMemoryState,
  ObstacleCollider,
  PatternMemoryState,
  PatternShape,
  RootCacheQuestState,
  SilkEchoState,
  SilkResonanceState,
  SilkStrand,
  UnderhiveState,
  Vec3,
  WaspState,
  WeatherState,
  WinterCanopyState,
  WovenPattern,
} from './types';

export interface DifficultyConfig {
  maxComposure: number;
  initialSilk: number;
  silkRewardMultiplier: number;
  waspDetectionScale: number;
  waspSpeedScale: number;
  windGustDurationRatio: number;
}

export const DIFFICULTY_CONFIGS: Record<DifficultyLevel, DifficultyConfig> = {
  story: {
    maxComposure: 5,
    initialSilk: 58,
    silkRewardMultiplier: 1.35,
    waspDetectionScale: 0.72,
    waspSpeedScale: 0.78,
    windGustDurationRatio: 0.3,
  },
  normal: {
    maxComposure: 3,
    initialSilk: 44,
    silkRewardMultiplier: 1.0,
    waspDetectionScale: 1.0,
    waspSpeedScale: 1.0,
    windGustDurationRatio: 0.47,
  },
  hard: {
    maxComposure: 2,
    initialSilk: 34,
    silkRewardMultiplier: 0.85,
    waspDetectionScale: 1.24,
    waspSpeedScale: 1.22,
    windGustDurationRatio: 0.58,
  },
  eclipse: {
    maxComposure: 1,
    initialSilk: 26,
    silkRewardMultiplier: 0.75,
    waspDetectionScale: 1.45,
    waspSpeedScale: 1.4,
    windGustDurationRatio: 0.68,
  },
};

export function detectLocationZone(
  pos: Vec3,
  nettleZones: { x: number; z: number; radius: number }[],
  realm: ActRealm = 'hollow',
): LocationZone {
  if (realm === 'fields') {
    const dxD = pos.x - FIELD_DITCH_POS.x;
    const dzD = pos.z - FIELD_DITCH_POS.z;
    if (dxD * dxD + dzD * dzD < 20.25) {
      return 'ditch';
    }
    if (pos.z < -12.0 && pos.x > -2.5 && pos.x < 9.5) {
      return 'windmill';
    }
    return 'field';
  }
  if (realm === 'thicket') {
    return 'thicket';
  }
  if (realm === 'fortress') {
    if (pos.z < -8.0 && Math.abs(pos.x) < 6.0) {
      return 'nest_queen';
    }
    const dxW = pos.x - 5.2;
    const dzW = pos.z - 2.4;
    if (dxW * dxW + dzW * dzW < 23.04) {
      return 'nest_wax';
    }
    return 'nest_sentry';
  }
  if (realm === 'sky') {
    const dzS = pos.z + 11.5;
    if (pos.x * pos.x + dzS * dzS < 30.25) {
      return 'lunar_tear';
    }
    return 'sky_canopy';
  }
  if (realm === 'greenhouse') {
    if (pos.z < -2.5) {
      return 'greenhouse_glass';
    }
    return 'greenhouse_yard';
  }
  if (realm === 'underhive') {
    if (pos.z < -8.0 && Math.abs(pos.x) < 7.5) {
      return 'underhive_throne';
    }
    return 'underhive_roots';
  }
  if (realm === 'memory') {
    return 'memory_sanctum';
  }
  if (realm === 'winter') {
    if (pos.z < -8.5 && Math.abs(pos.x) < 7.5) {
      return 'winter_crown';
    }
    return 'winter_ridge';
  }

  for (let i = 0; i < nettleZones.length; i++) {
    const nz = nettleZones[i];
    const dx = pos.x - nz.x;
    const dz = pos.z - nz.z;
    if (dx * dx + dz * dz <= nz.radius * nz.radius) {
      return 'nettle';
    }
  }
  if (pos.x < -13.5 && pos.z > -4 && pos.z < 7) {
    return 'stump';
  }
  if (pos.x < -7.0 && pos.z > -3.8 && pos.z < 6.8) {
    return 'hollow';
  }
  if (pos.x < -6.2 && pos.z < -7.5) {
    return 'left_birch';
  }
  if (pos.x > 6.5 && pos.z < -7.0) {
    return 'right_birch';
  }
  if (pos.z < -8.0 && Math.abs(pos.x) <= 6.8) {
    return 'field';
  }
  return 'log';
}

export const ALL_FLY_SPECIES: readonly FlySpecies[] = [
  'fatbelly',
  'nimble',
  'greenie',
  'tearbearer',
  'false_fly',
  'dew_moth',
  'wind_skipper',
  'amber_drone',
  'mist_gnat',
  'wax_borer',
  'storm_beetle',
  'moon_midge',
] as const;

export const SPECIES_BY_REALM: Record<ActRealm, readonly FlySpecies[]> = {
  hollow: ['fatbelly', 'nimble', 'greenie', 'tearbearer', 'dew_moth'],
  fields: ['wind_skipper', 'fatbelly', 'greenie', 'false_fly', 'dew_moth'],
  thicket: ['mist_gnat', 'amber_drone', 'nimble', 'tearbearer'],
  fortress: ['wax_borer', 'amber_drone', 'tearbearer', 'mist_gnat'],
  sky: ['storm_beetle', 'moon_midge', 'wind_skipper', 'tearbearer'],
  greenhouse: ['dew_moth', 'greenie', 'false_fly', 'tearbearer'],
  underhive: ['wax_borer', 'amber_drone', 'mist_gnat', 'tearbearer'],
  memory: ['dew_moth', 'moon_midge', 'nimble', 'tearbearer'],
  winter: ['storm_beetle', 'moon_midge', 'wind_skipper', 'tearbearer'],
};

export const SILK_COST_BY_SHAPE: Record<PatternShape, number> = {
  triangle: 8,
  circle: 10,
  star: 14,
  decoy: 12,
  fan: 11,
  snare: 13,
};

export const SILK_REWARD_BY_SPECIES: Record<FlySpecies, number> = {
  fatbelly: 28,
  nimble: 22,
  greenie: 18,
  tearbearer: 35,
  false_fly: 26,
  dew_moth: 25,
  wind_skipper: 24,
  amber_drone: 30,
  mist_gnat: 20,
  wax_borer: 29,
  storm_beetle: 32,
  moon_midge: 34,
};

export const PATTERN_SPECS: Record<
  PatternShape,
  {
    strength: number;
    lureRadius: number;
    targetSpecies: FlySpecies;
    labelRu: string;
    hintRu: string;
  }
> = {
  triangle: {
    strength: 1.0,
    lureRadius: 7.5,
    targetSpecies: 'fatbelly',
    labelRu: 'Треугольник',
    hintRu: 'Крепок от ветра · манит толстобрюхих мух',
  },
  star: {
    strength: 0.85,
    lureRadius: 9.0,
    targetSpecies: 'nimble',
    labelRu: 'Звезда',
    hintRu: 'Прочна на излом · манит шустрых миррушек',
  },
  circle: {
    strength: 0.5,
    lureRadius: 11.5,
    targetSpecies: 'greenie',
    labelRu: 'Круг',
    hintRu: 'Изящен, но рвуч · манит мух-зелонок издалека',
  },
  decoy: {
    strength: 0.65,
    lureRadius: 15.0,
    targetSpecies: 'greenie',
    labelRu: 'Узор-обман',
    hintRu: 'Сияет чужим гнездом · отводит ос и ведёт в канаву',
  },
  fan: {
    strength: 0.78,
    lureRadius: 13.5,
    targetSpecies: 'wind_skipper',
    labelRu: 'Веер-заглушка',
    hintRu: 'Пугает Муху-Ложную, заглушает жужжание часовых и манит в ложбину',
  },
  snare: {
    strength: 0.92,
    lureRadius: 10.5,
    targetSpecies: 'wax_borer',
    labelRu: 'Ткань-Ловушка',
    hintRu: 'Увязывает ступившую осу на полу — можно отпустить её с честью',
  },
};

export const INITIAL_WORLD_Y = 0;

/**
 * Deterministic procedural terrain height for any ActRealm ("земля").
 * Used identically by chunk mesh generation, prop grounding, NPCs, and spider physics.
 */
export function groundHeightAt(x: number, z: number, realm: ActRealm = 'hollow'): number {
  return terrainHeightAt(x, z, realm);
}

export interface WorldBounds2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const DEFAULT_WORLD_BOUNDS: WorldBounds2D = {
  minX: -38.0,
  maxX: 38.0,
  minZ: -38.0,
  maxZ: 24.0,
};

/**
 * Walkable height considering sculpted terrain, the fallen log ("Коряга"),
 * and any climbable flat-topped boulder or Old Stump.
 */
export function computeSurfaceHeight(
  x: number,
  z: number,
  colliders: ObstacleCollider[],
  realm: ActRealm = 'hollow',
): number {
  let gy = groundHeightAt(x, z, realm);
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (!c.climbable) continue;
    const r = c.kind === 'log' && c.centerY !== undefined ? c.radius : c.radius * 0.96;
    const dx = x - c.x;
    if (dx > r || dx < -r) continue;
    const dz = z - c.z;
    if (dz > r || dz < -r) continue;
    const distSq = dx * dx + dz * dz;
    if (distSq > r * r) continue;
    if (c.kind === 'log' && c.centerY !== undefined) {
      const cylOffset = Math.sqrt(Math.max(0, r * r - distSq));
      gy = Math.max(gy, c.centerY + cylOffset + 0.03);
    } else {
      gy = Math.max(gy, c.topY);
    }
  }
  return gy;
}

/**
 * Resolves 2D horizontal circle collisions against trees, rocks, logs, and stumps,
 * allowing smooth tangential sliding and stepping atop climbable surfaces when above their shoulder height.
 */
export function resolveObstacleCollisions(
  pos: Vec3,
  entityRadius: number,
  colliders: ObstacleCollider[],
  bounds: WorldBounds2D = DEFAULT_WORLD_BOUNDS,
): boolean {
  let collided = false;

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (c.climbable) {
        const climbThreshold =
          c.kind === 'log' && c.centerY !== undefined
            ? c.centerY + 0.12
            : c.topY - 0.36;
        if (pos.y >= climbThreshold) {
          continue;
        }
      }
      const minDist = c.radius + entityRadius;
      const dx = pos.x - c.x;
      if (dx > minDist || dx < -minDist) continue;
      const dz = pos.z - c.z;
      if (dz > minDist || dz < -minDist) continue;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        collided = true;
        const dist = Math.sqrt(distSq);
        if (dist < 1e-5) {
          pos.x = c.x + minDist;
        } else {
          const push = minDist / dist;
          pos.x = c.x + dx * push;
          pos.z = c.z + dz * push;
        }
      }
    }

    if (pos.x < bounds.minX) {
      pos.x = bounds.minX;
      collided = true;
    } else if (pos.x > bounds.maxX) {
      pos.x = bounds.maxX;
      collided = true;
    }
    if (pos.z < bounds.minZ) {
      pos.z = bounds.minZ;
      collided = true;
    } else if (pos.z > bounds.maxZ) {
      pos.z = bounds.maxZ;
      collided = true;
    }
  }

  return collided;
}

export function distance3D(a: Vec3, b: Vec3): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function distance2D(a: Vec3, b: Vec3): number {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dz * dz);
}

/**
 * Classifies a closed loop of nodes and player intent into one of the canonical patterns.
 */
export function classifyPattern(
  nodeIds: string[],
  intendedMode: PatternShape,
): PatternShape {
  if (intendedMode === 'decoy' || intendedMode === 'fan' || intendedMode === 'snare') {
    return intendedMode;
  }
  const uniqueCount = new Set(nodeIds).size;
  if (uniqueCount <= 3) {
    return 'triangle';
  }
  if (intendedMode === 'star' || uniqueCount >= 5) {
    return intendedMode === 'circle' ? 'circle' : 'star';
  }
  if (uniqueCount === 4) {
    return intendedMode === 'circle' ? 'circle' : 'star';
  }
  return intendedMode;
}

/**
 * Computes Pavutin's Fear & Tremor state based on wasp proximity, nettle cover, and wind.
 * - Nearby wasp raises tremor intensity [0..1]
 * - Tremor scatters precise web aim & alerts the wasp via swaying nettle ripples if moving
 * - Tremor simultaneously sharpens hearing so the player tracks Khryazh-Syakaya through leaves
 */
export function computeFearState(
  params: {
    spiderPos: Vec3;
    waspPos: Vec3;
    waspState: WaspState;
    isHiddenInNettle: boolean;
    isMoving: boolean;
    windStrength: number;
  },
  out?: FearState,
): FearState {
  const {
    spiderPos,
    waspPos,
    waspState,
    isHiddenInNettle,
    isMoving,
    windStrength,
  } = params;

  const res: FearState = out ?? {
    intensity: 0,
    aimScatterRad: 0,
    hearingMultiplier: 1,
    leafRippleRisk: 0,
    blocksPrecision: false,
  };

  if (waspState === 'absent' || waspState === 'departed') {
    res.intensity = 0;
    res.aimScatterRad = 0;
    res.hearingMultiplier = 1;
    res.leafRippleRisk = 0;
    res.blocksPrecision = false;
    return res;
  }

  const dist = distance3D(spiderPos, waspPos);
  const rawProximity = Math.max(0, Math.min(1, 1 - (dist - 3.5) / 14.5));
  const stateBoost =
    waspState === 'dive'
      ? 1.0
      : waspState === 'investigate'
        ? 0.85
        : waspState === 'perch'
          ? 0.55
          : waspState === 'lured'
            ? 0.25
            : 0.7;

  const coverDamping = isHiddenInNettle ? 0.45 : isMoving ? 1.0 : 0.78;
  const intensity = Math.max(0, Math.min(1, rawProximity * stateBoost * coverDamping));

  // Moving in wind/cover creates leaf ripples that expose the spider; standing still quiets leaves
  const movementNoise = isMoving ? 0.65 + windStrength * 0.35 : 0.03;
  const leafRippleRisk =
    intensity > 0.25
      ? Math.min(1, intensity * movementNoise * (isHiddenInNettle ? 0.48 : 1.0))
      : 0;

  res.intensity = intensity;
  res.aimScatterRad = intensity * 0.24;
  res.hearingMultiplier = 1 + intensity * 1.5;
  res.leafRippleRisk = leafRippleRisk;
  res.blocksPrecision = intensity > 0.8 && !isHiddenInNettle;
  return res;
}

export interface WaspAIStepResult {
  nextState: WaspState;
  nextTimer: number;
  triggeredDiveHit: boolean;
  dodgedDive: boolean;
}

/**
 * Pure AI transition step for Хряж-Сякая with fair lock-on telegraphs,
 * single-hit dive discipline, post-dive cooldowns, and stillness/dodge counterplay.
 */
export function stepWaspAI(
  params: {
    state: WaspState;
    stateTimer: number;
    dt: number;
    spiderPos: Vec3;
    waspPos: Vec3;
    isHiddenInNettle: boolean;
    leafRippleRisk: number;
    nearestDecoyPos: Vec3 | null;
    chapter: ChapterPhase;
    detectionScale?: number;
    isMoving?: boolean;
    isDodging?: boolean;
    diveHitCommitted?: boolean;
    postDiveCooldown?: number;
    diveTargetPos?: Vec3 | null;
    ch2ChaseElapsed?: number;
  },
  out?: WaspAIStepResult,
): WaspAIStepResult {
  const {
    state,
    stateTimer,
    dt,
    spiderPos,
    waspPos,
    isHiddenInNettle,
    leafRippleRisk,
    nearestDecoyPos,
    chapter,
    detectionScale = 1.0,
    isMoving = true,
    isDodging = false,
    diveHitCommitted = false,
    postDiveCooldown = 0,
    diveTargetPos = null,
    ch2ChaseElapsed = 0,
  } = params;

  const res: WaspAIStepResult = out ?? {
    nextState: state,
    nextTimer: 0,
    triggeredDiveHit: false,
    dodgedDive: false,
  };
  const ret = (
    nextState: WaspState,
    nextTimer: number,
    triggeredDiveHit = false,
    dodgedDive = false,
  ): WaspAIStepResult => {
    res.nextState = nextState;
    res.nextTimer = nextTimer;
    res.triggeredDiveHit = triggeredDiveHit;
    res.dodgedDive = dodgedDive;
    return res;
  };

  if (
    chapter === 'prologue' ||
    chapter === 'ch1_threads' ||
    chapter === 'ch7_dark_thicket' ||
    chapter === 'ch9_uspokh_confession' ||
    chapter === 'ch10_sky_flight' ||
    chapter === 'ch11_storm_moon' ||
    chapter === 'ch12_shadow_finale' ||
    chapter === 'epilogue' ||
    chapter === 'victory'
  ) {
    return ret('absent', 0);
  }

  const timer = stateTimer + dt;
  const distToSpider = distance3D(spiderPos, waspPos);
  // Freezing still noticeably shrinks Pavutin's silhouette to the hunting wasp
  const effectiveDetection = detectionScale * (isMoving ? 1.0 : 0.58);

  if (state === 'absent') {
    return ret('patrol', 0);
  }

  if (state === 'departed') {
    const returnDuration = (chapter === 'ch2_wasp' ? 28 : 22) / Math.max(0.7, detectionScale);
    if (timer >= returnDuration) {
      return ret('patrol', 0);
    }
    return ret('departed', timer);
  }

  if (state === 'lured') {
    if (timer >= 2.4) {
      return ret('departed', 0);
    }
    return ret('lured', timer);
  }

  if (nearestDecoyPos) {
    const ddx = waspPos.x - nearestDecoyPos.x;
    const ddy = waspPos.y - nearestDecoyPos.y;
    const ddz = waspPos.z - nearestDecoyPos.z;
    if (ddx * ddx + ddy * ddy + ddz * ddz < 256) {
      return ret('lured', 0);
    }
  }

  if (state === 'patrol') {
    if (chapter === 'ch2_wasp' && ch2ChaseElapsed >= 36) {
      return ret('departed', 0);
    }
    if (postDiveCooldown <= 0) {
      if (!isHiddenInNettle && distToSpider < 7.2 * effectiveDetection) {
        return ret('investigate', 0);
      }
      if (leafRippleRisk > 0.58 && distToSpider < 11.5 * effectiveDetection) {
        return ret('investigate', 0);
      }
    }
    if (timer >= 8.5) {
      return ret('perch', 0);
    }
    return ret('patrol', timer);
  }

  if (state === 'perch') {
    if (chapter === 'ch2_wasp' && ch2ChaseElapsed >= 36) {
      return ret('departed', 0);
    }
    // Generous window to weave a Decoy unless Pavutin walks right up in front of her
    if (postDiveCooldown <= 0 && !isHiddenInNettle && distToSpider < 4.4 * effectiveDetection) {
      return ret('investigate', 0);
    }
    if (timer >= 7.5) {
      return ret('patrol', 0);
    }
    return ret('perch', timer);
  }

  if (state === 'investigate') {
    // Ducking into nettle cover OR freezing completely still out of immediate reach breaks her lock
    if (isHiddenInNettle && leafRippleRisk < 0.35 && timer >= 2.2) {
      return ret('patrol', 0);
    }
    if (!isMoving && distToSpider > 4.2 && timer >= 2.4) {
      return ret('patrol', 0);
    }
    const windupDelay = Math.max(1.8, 2.5 / Math.max(0.75, detectionScale));
    if (!isHiddenInNettle && distToSpider < 6.4 * detectionScale && timer >= windupDelay) {
      return ret('dive', 0);
    }
    if (timer >= 4.8) {
      return ret('patrol', 0);
    }
    return ret('investigate', timer);
  }

  if (state === 'dive') {
    // 0.0..0.58s: high hover lock-on telegraph. 0.62s..0.95s: single impact strike check at locked aim point.
    let canStrike = false;
    if (
      !diveHitCommitted &&
      !isHiddenInNettle &&
      !isDodging &&
      timer >= 0.62 &&
      timer <= 0.95 &&
      distToSpider < 2.65
    ) {
      const strikeTarget = diveTargetPos ?? waspPos;
      const sx = spiderPos.x - strikeTarget.x;
      const sy = spiderPos.y - strikeTarget.y;
      const sz = spiderPos.z - strikeTarget.z;
      canStrike = sx * sx + sy * sy + sz * sz < 4.2025; // 2.05^2
    }

    if (timer >= 1.2) {
      return ret('patrol', 0, false, !diveHitCommitted);
    }
    return ret('dive', timer, canStrike, false);
  }

  return ret(state, timer);
}

/**
 * Computes wasp horizontal bearing in degrees relative to camera forward direction
 * (-180..+180, where 0 = straight ahead, +90 = right, -90 = left).
 */
export function computeWaspRelativeBearingDeg(
  spiderPos: Vec3,
  camYaw: number,
  waspPos: Vec3,
): number {
  const dx = waspPos.x - spiderPos.x;
  const dz = waspPos.z - spiderPos.z;
  const worldAngle = Math.atan2(dx, -dz);
  const camForwardAngle = -camYaw;
  let rel = worldAngle - camForwardAngle;
  while (rel > Math.PI) rel -= Math.PI * 2;
  while (rel < -Math.PI) rel += Math.PI * 2;
  return Math.round((rel * 180) / Math.PI);
}

/**
 * Validates whether a Great Anchor strand can survive the wind at the Left Birch.
 * Canon Ch3: "вторая рвётся под ветром" — needs either a triangle brace at the birch or calm weather.
 */
export function canBearingStrandHold(params: {
  anchorZone: 'stump' | 'left_birch' | 'right_birch';
  weather: WeatherState;
  hasLeftBirchTriangleBrace: boolean;
  hasGrapple: boolean;
}): { holds: boolean; reasonRu: string | null } {
  const { anchorZone, weather, hasLeftBirchTriangleBrace, hasGrapple } = params;

  if (anchorZone === 'stump' && !hasGrapple) {
    return {
      holds: false,
      reasonRu: 'Ложина слишком глубока — нужна Нить-хвать из Главы 2.',
    };
  }

  if (anchorZone === 'left_birch' && weather === 'gusty' && !hasLeftBirchTriangleBrace) {
    return {
      holds: false,
      reasonRu: 'Порыв ветра рвёт длинную нить! Сплети треугольник-распорку у березы или дождись затишья.',
    };
  }

  return { holds: true, reasonRu: null };
}

export function checkGreatPatternComplete(
  bearingStrands: SilkStrand[],
  silk: number,
  requiredSilk = 100,
): { ready: boolean; count: number; missingSilk: number } {
  const count = bearingStrands.filter((s) => s.isBearing).length;
  const missingSilk = Math.max(0, requiredSilk - silk);
  return {
    ready: count >= 6 && silk >= requiredSilk,
    count,
    missingSilk,
  };
}

export const ANCHOR_INTERACT_RADIUS = 4.8;

export const GLOSSARY_TERM_IDS: readonly GlossaryTermId[] = [
  'anchor',
  'bearing_strand',
  'stov',
  'decoy_web',
  'echo_sense',
];

export const CH2_DEPART_CONFIRM_SEC = 1.0;

export function computeCh3StepState(params: {
  chapter: ChapterPhase;
  strands: readonly SilkStrand[];
  boundGreatAnchorIds: readonly string[];
  silk: number;
  requiredSilk?: number;
}): Ch3StepState | null {
  if (params.chapter !== 'ch3_great_pattern') return null;

  const requiredSilk = params.requiredSilk ?? 100;
  let hasStump = false;
  let hasLeftBirch = false;
  let hasRightBirch = false;
  for (let i = 0; i < params.boundGreatAnchorIds.length; i++) {
    const id = params.boundGreatAnchorIds[i];
    if (id === 'anchor_stump') hasStump = true;
    else if (id === 'anchor_left_birch') hasLeftBirch = true;
    else if (id === 'anchor_right_birch') hasRightBirch = true;
  }
  let bearingCount = 0;

  for (let i = 0; i < params.strands.length; i++) {
    const s = params.strands[i];
    if (!s.isBearing) continue;
    bearingCount++;
    if (s.fromId === 'anchor_stump' || s.toId === 'anchor_stump') hasStump = true;
    if (s.fromId === 'anchor_left_birch' || s.toId === 'anchor_left_birch') hasLeftBirch = true;
    if (s.fromId === 'anchor_right_birch' || s.toId === 'anchor_right_birch') hasRightBirch = true;
  }

  const anchorsConnected = Number(hasStump) + Number(hasLeftBirch) + Number(hasRightBirch);
  const clampedBearing = Math.min(6, bearingCount);
  const step1Done = anchorsConnected >= 3;
  const step2Done = clampedBearing >= 6;
  const step3Done = params.silk >= requiredSilk;

  let activeStep: 1 | 2 | 3 = 1;
  if (!step1Done) {
    activeStep = 1;
  } else if (!step2Done) {
    activeStep = 2;
  } else {
    activeStep = 3;
  }

  return {
    activeStep,
    anchorsConnected,
    anchorsTotal: 3,
    bearingCount: clampedBearing,
    bearingTotal: 6,
    silk: Math.round(params.silk),
    silkGoal: requiredSilk,
    step1Done,
    step2Done,
    step3Done,
  };
}

/**
 * Unconditional Chapter 2 completion check: completes as soon as Хряж-Сякая has departed the clearing
 * and stayed away for N seconds — regardless of whether caused by Decoy pattern, Silk Echo, or chase timeout.
 */
export function shouldTriggerCh2Completion(params: {
  chapter: ChapterPhase;
  hasGrapple: boolean;
  waspState: WaspState;
  departedElapsedSec: number;
}): boolean {
  return (
    params.chapter === 'ch2_wasp' &&
    !params.hasGrapple &&
    params.waspState === 'departed' &&
    params.departedElapsedSec >= CH2_DEPART_CONFIRM_SEC
  );
}

/**
 * Computes the nearest incomplete sub-objective compass direction for Chapter 3:
 * 1) carrying active Great Anchor thread -> Frame node
 * 2) carrying active Frame thread -> incomplete Great Anchor
 * 3) any Great Anchor missing bearing strands -> nearest incomplete Anchor
 * 4) 6 bearing strands complete -> Pantry/Great Frame to gather remaining silk
 */
export function computeCh3CompassTarget(params: {
  chapter: ChapterPhase;
  spiderPos: Vec3;
  camYaw: number;
  anchors: readonly AnchorNode[];
  strands: readonly SilkStrand[];
  activeThreadFromId: string | null;
  silk: number;
}): Ch3CompassTarget | null {
  if (params.chapter !== 'ch3_great_pattern') return null;

  let bearingCount = 0;
  let stumpCount = 0;
  let leftBirchCount = 0;
  let rightBirchCount = 0;
  for (let i = 0; i < params.strands.length; i++) {
    const s = params.strands[i];
    if (!s.isBearing) continue;
    bearingCount++;
    if (s.fromId === 'anchor_stump' || s.toId === 'anchor_stump') stumpCount++;
    if (s.fromId === 'anchor_left_birch' || s.toId === 'anchor_left_birch') leftBirchCount++;
    if (s.fromId === 'anchor_right_birch' || s.toId === 'anchor_right_birch') rightBirchCount++;
  }

  const getAnchorLinkCount = (id: string): number =>
    id === 'anchor_stump'
      ? stumpCount
      : id === 'anchor_left_birch'
        ? leftBirchCount
        : id === 'anchor_right_birch'
          ? rightBirchCount
          : 0;

  const incompleteAnchorsCount =
    Number(stumpCount === 0) +
    Number(leftBirchCount === 0) +
    Number(rightBirchCount === 0);

  let activeNode: AnchorNode | null = null;
  if (params.activeThreadFromId) {
    for (let i = 0; i < params.anchors.length; i++) {
      if (params.anchors[i].id === params.activeThreadFromId) {
        activeNode = params.anchors[i];
        break;
      }
    }
  }

  const isConnectedTo = (aId: string, bId: string): boolean => {
    for (let i = 0; i < params.strands.length; i++) {
      const s = params.strands[i];
      if (!s.isBearing) continue;
      if ((s.fromId === aId && s.toId === bId) || (s.fromId === bId && s.toId === aId)) {
        return true;
      }
    }
    return false;
  };

  const distSqToSpider = (pos: Vec3): number => {
    const dx = params.spiderPos.x - pos.x;
    const dy = params.spiderPos.y - pos.y;
    const dz = params.spiderPos.z - pos.z;
    return dx * dx + dy * dy + dz * dz;
  };

  const isGreatAnchorId = (id: string): boolean =>
    id === 'anchor_stump' || id === 'anchor_left_birch' || id === 'anchor_right_birch';

  let chosen: AnchorNode | null = null;
  let kind: Ch3CompassTarget['targetKind'] = 'pantry';

  if (bearingCount < 6 && activeNode?.isGreatAnchor) {
    let bestUnconnected: AnchorNode | null = null;
    let bestUnconnectedDist = Infinity;
    let bestAny: AnchorNode | null = null;
    let bestAnyDist = Infinity;
    for (let i = 0; i < params.anchors.length; i++) {
      const a = params.anchors[i];
      if (!a.isFrameNode) continue;
      const d = distSqToSpider(a.position);
      if (d < bestAnyDist) {
        bestAnyDist = d;
        bestAny = a;
      }
      if (!isConnectedTo(activeNode.id, a.id) && d < bestUnconnectedDist) {
        bestUnconnectedDist = d;
        bestUnconnected = a;
      }
    }
    chosen = bestUnconnected ?? bestAny;
    if (chosen) kind = 'frame';
  } else if (bearingCount < 6 && activeNode?.isFrameNode) {
    let bestUnconnected: AnchorNode | null = null;
    let bestUnconnectedLinks = Infinity;
    let bestUnconnectedDist = Infinity;
    let bestAny: AnchorNode | null = null;
    let bestAnyLinks = Infinity;
    let bestAnyDist = Infinity;
    for (let i = 0; i < params.anchors.length; i++) {
      const a = params.anchors[i];
      if (!isGreatAnchorId(a.id)) continue;
      const links = getAnchorLinkCount(a.id);
      const d = distSqToSpider(a.position);
      if (links < bestAnyLinks || (links === bestAnyLinks && d < bestAnyDist)) {
        bestAnyLinks = links;
        bestAnyDist = d;
        bestAny = a;
      }
      if (
        !isConnectedTo(a.id, activeNode.id) &&
        (links < bestUnconnectedLinks || (links === bestUnconnectedLinks && d < bestUnconnectedDist))
      ) {
        bestUnconnectedLinks = links;
        bestUnconnectedDist = d;
        bestUnconnected = a;
      }
    }
    chosen = bestUnconnected ?? bestAny;
    if (chosen) {
      kind =
        chosen.id === 'anchor_stump'
          ? 'stump'
          : chosen.id === 'anchor_left_birch'
            ? 'left_birch'
            : 'right_birch';
    }
  } else if (bearingCount < 6) {
    let bestUnlinked: AnchorNode | null = null;
    let bestUnlinkedDist = Infinity;
    let bestNeedTwo: AnchorNode | null = null;
    let bestNeedTwoDist = Infinity;
    let bestAny: AnchorNode | null = null;
    let bestAnyDist = Infinity;
    for (let i = 0; i < params.anchors.length; i++) {
      const a = params.anchors[i];
      if (!isGreatAnchorId(a.id)) continue;
      const links = getAnchorLinkCount(a.id);
      const d = distSqToSpider(a.position);
      if (d < bestAnyDist) {
        bestAnyDist = d;
        bestAny = a;
      }
      if (links === 0 && d < bestUnlinkedDist) {
        bestUnlinkedDist = d;
        bestUnlinked = a;
      } else if (links < 2 && d < bestNeedTwoDist) {
        bestNeedTwoDist = d;
        bestNeedTwo = a;
      }
    }
    chosen = bestUnlinked ?? bestNeedTwo ?? bestAny;
    if (chosen) {
      kind =
        chosen.id === 'anchor_stump'
          ? 'stump'
          : chosen.id === 'anchor_left_birch'
            ? 'left_birch'
            : 'right_birch';
    }
  }

  const targetX = chosen ? chosen.position.x : 0;
  const targetY = chosen ? chosen.position.y : 1.5;
  const targetZ = chosen ? chosen.position.z : -13.5;
  const targetPos: Vec3 = chosen ? chosen.position : { x: targetX, y: targetY, z: targetZ };

  return {
    targetId: chosen ? chosen.id : 'great_frame',
    targetKind: kind,
    bearingDeg: computeWaspRelativeBearingDeg(params.spiderPos, params.camYaw, targetPos),
    distanceM: Math.round(
      Math.hypot(targetX - params.spiderPos.x, targetZ - params.spiderPos.z),
    ),
    incompleteAnchorsCount,
  };
}

const REC_EMPTY: PatternShape[] = [];
const REC_TRIANGLE: PatternShape[] = ['triangle'];
const REC_CIRCLE: PatternShape[] = ['circle'];
const REC_DECOY: PatternShape[] = ['decoy'];
const REC_FAN: PatternShape[] = ['fan'];
const REC_SNARE: PatternShape[] = ['snare'];
const REC_FAN_SNARE: PatternShape[] = ['fan', 'snare'];
const REC_CH1_BY_MASK: PatternShape[][] = [
  REC_TRIANGLE, // 0: all done -> fallback triangle
  ['triangle'],
  ['star'],
  ['triangle', 'star'],
  ['circle'],
  ['triangle', 'circle'],
  ['star', 'circle'],
  ['triangle', 'star', 'circle'],
];

/**
 * Recommends which pattern buttons (1..4+) should display an objective highlight border.
 */
export function computeRecommendedPatterns(params: {
  chapter: ChapterPhase;
  waspState: WaspState;
  weather: WeatherState;
  hasLeftBirchBrace: boolean;
  dewQuest: DewQuestState;
  snareUnlocked: boolean;
}): PatternShape[] {
  const { chapter, weather, hasLeftBirchBrace, dewQuest, snareUnlocked } = params;
  if (chapter === 'prologue') return REC_TRIANGLE;
  if (chapter === 'ch1_threads') {
    const mask =
      (dewQuest.fatbellyTriangle ? 0 : 1) |
      (dewQuest.nimbleStar ? 0 : 2) |
      (dewQuest.greenieCircle ? 0 : 4);
    return REC_CH1_BY_MASK[mask];
  }
  if (chapter === 'ch2_wasp') {
    return REC_DECOY;
  }
  if (chapter === 'ch3_great_pattern') {
    if (weather === 'gusty' && !hasLeftBirchBrace) return REC_TRIANGLE;
    return hasLeftBirchBrace ? REC_CIRCLE : REC_TRIANGLE;
  }
  if (chapter === 'ch5_verzil' || chapter === 'ch6_field_pattern') {
    return REC_FAN;
  }
  if (chapter === 'ch8_wasp_nest') {
    return snareUnlocked ? REC_FAN_SNARE : REC_FAN;
  }
  if (chapter === 'ch12_shadow_finale' && snareUnlocked) {
    return REC_SNARE;
  }
  if (chapter === 'epilogue') return REC_TRIANGLE;
  return REC_EMPTY;
}

export function resolveOutcome(params: {
  chapter: ChapterPhase;
  composure: number;
}): GameOutcome {
  if (params.composure <= 0) {
    return 'retreat';
  }
  if (params.chapter === 'victory') {
    return 'victory';
  }
  return null;
}

export function createPatternRecord(params: {
  id: string;
  shape: PatternShape;
  nodeIds: string[];
  positions: Vec3[];
  createdAt: number;
}): WovenPattern {
  const { id, shape, nodeIds, positions, createdAt } = params;
  const count = Math.max(1, positions.length);
  const center = positions.reduce(
    (acc, p) => ({
      x: acc.x + p.x / count,
      y: acc.y + p.y / count,
      z: acc.z + p.z / count,
    }),
    { x: 0, y: 0, z: 0 },
  );
  let maxR = 1.0;
  for (const p of positions) {
    const d = distance3D(center, p);
    if (d > maxR) maxR = d;
  }
  const spec = PATTERN_SPECS[shape];
  return {
    id,
    shape,
    nodeIds: [...nodeIds],
    center,
    radius: maxR,
    strength: spec.strength,
    lureRadius: spec.lureRadius,
    targetSpecies: spec.targetSpecies,
    durability: 100,
    maxDurability: 100,
    createdAt,
  };
}

export const POND_WATER_Y = -0.66;

/**
 * Computes walkable tightrope elevation when Pavutin walks near or lands atop a spun silk strand.
 * Allows crossing over nettle groves, hollows, and rocks directly along high silk bridges.
 */
export interface SilkBridgeHeightResult {
  height: number | null;
  strandId: string | null;
}

export function computeSilkBridgeHeight(
  x: number,
  z: number,
  spiderY: number,
  strands: SilkStrand[],
  anchorPositions: ReadonlyMap<string, Vec3>,
  out?: SilkBridgeHeightResult,
): SilkBridgeHeightResult {
  let bestY: number | null = null;
  let bestId: string | null = null;
  const maxCorridorSq = 0.54 * 0.54;

  for (let i = 0; i < strands.length; i++) {
    const s = strands[i];
    const a = anchorPositions.get(s.fromId);
    const b = anchorPositions.get(s.toId);
    if (!a || !b) continue;

    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const lenSq = abx * abx + abz * abz;
    if (lenSq < 0.05) continue;

    const t = Math.max(0, Math.min(1, ((x - a.x) * abx + (z - a.z) * abz) / lenSq));
    const px = a.x + abx * t;
    const pz = a.z + abz * t;
    const dx = x - px;
    const dz = z - pz;
    if (dx * dx + dz * dz > maxCorridorSq) continue;

    const strandY = a.y + (b.y - a.y) * t + 0.03;
    // Engage tightrope when jumping/landing near or climbing from connected anchor ends
    if (spiderY >= strandY - 0.58 && (bestY === null || strandY > bestY)) {
      bestY = strandY;
      bestId = s.id;
    }
  }

  const res = out ?? { height: null, strandId: null };
  res.height = bestY;
  res.strandId = bestId;
  return res;
}

/**
 * Computes silk reward for catching a fly, granting an acrobatic mid-air pounce bonus.
 */
export function computeAerialCatchReward(
  baseReward: number,
  isAirborne: boolean,
): { totalReward: number; aerialBonus: number } {
  if (!isAirborne) {
    return { totalReward: baseReward, aerialBonus: 0 };
  }
  const aerialBonus = Math.max(6, Math.round(baseReward * 0.3));
  return { totalReward: baseReward + aerialBonus, aerialBonus };
}

/**
 * Species affinity multiplier: matching a web shape to its ideal prey pulls them farther and faster.
 */
export function computePatternSpeciesAffinity(
  patternShape: PatternShape,
  flySpecies: FlySpecies,
): number {
  if (patternShape === 'decoy') return 0;
  if (PATTERN_SPECS[patternShape].targetSpecies === flySpecies) {
    return 1.38;
  }
  if (flySpecies === 'tearbearer') {
    return 1.2;
  }
  return 0.88;
}

/**
 * Advances pattern durability over time, decaying delicate circular webs faster in gusty winds.
 */
export function stepPatternDurability(
  patterns: WovenPattern[],
  dt: number,
  isGusty: boolean,
  windDecayScale = 1.0,
): boolean {
  if (dt <= 0) return false;
  let removedAny = false;
  for (let i = patterns.length - 1; i >= 0; i--) {
    const p = patterns[i];
    if (p.shape === 'decoy') continue;
    const weatherWear = (isGusty ? (1.12 - p.strength) * 3.8 : 0.08) * windDecayScale;
    p.durability = Math.max(0, p.durability - weatherWear * dt);
    if (p.durability <= 0) {
      patterns.splice(i, 1);
      removedAny = true;
    }
  }
  return removedAny;
}

/**
 * Computes automatic combat/pounce stance blend [0..1] when Pavutin approaches a live fly.
 */
export function computeCombatStanceBlend(
  nearestFlyDist: number,
  isGrounded: boolean,
): number {
  if (!isGrounded || !Number.isFinite(nearestFlyDist) || nearestFlyDist >= 4.2) {
    return 0;
  }
  const t = Math.max(0, Math.min(1, (4.2 - nearestFlyDist) / (4.2 - 2.1)));
  return t * t * (3 - 2 * t);
}

/**
 * Blends macro DoF focus distance smoothly between Pavutin and any nearby target fly.
 */
export function computeMacroFocusDistance(
  spiderCamDist: number,
  flyCamDist: number | null,
  nearestFlyDist: number,
): number {
  const base = Math.max(2.0, spiderCamDist);
  if (flyCamDist === null || !Number.isFinite(nearestFlyDist) || nearestFlyDist > 5.0) {
    return base;
  }
  const weight = Math.max(0, Math.min(0.45, (1 - nearestFlyDist / 5.0) * 0.45));
  return base * (1 - weight) + Math.max(2.0, flyCamDist) * weight;
}

/**
 * Selects discrete LOD tier (0 = high 3D, 1 = low-poly 3D, 2 = flat sprite card).
 */
export function computeLodStage(
  distance: number,
  midDist = 15,
  farDist = 23,
): 0 | 1 | 2 {
  if (distance >= farDist) return 2;
  if (distance >= midDist) return 1;
  return 0;
}

export const INITIAL_DEW_QUEST: DewQuestState = {
  fatbellyTriangle: false,
  nimbleStar: false,
  greenieCircle: false,
  completed: false,
};

/**
 * Pure progression step for optional side quest "Three Drops of Moon Dew":
 * catching matched species from their resonant web shapes unlocks -35% wind decay on silk.
 */
export function stepDewQuest(
  current: DewQuestState,
  species: FlySpecies,
  caughtShape: PatternShape | null,
): { next: DewQuestState; progressed: boolean; justCompleted: boolean } {
  if (current.completed || !caughtShape) {
    return { next: current, progressed: false, justCompleted: false };
  }
  const next: DewQuestState = { ...current };
  let progressed = false;

  if (species === 'fatbelly' && caughtShape === 'triangle' && !next.fatbellyTriangle) {
    next.fatbellyTriangle = true;
    progressed = true;
  } else if (species === 'nimble' && caughtShape === 'star' && !next.nimbleStar) {
    next.nimbleStar = true;
    progressed = true;
  } else if (species === 'greenie' && caughtShape === 'circle' && !next.greenieCircle) {
    next.greenieCircle = true;
    progressed = true;
  }

  const allDone = next.fatbellyTriangle && next.nimbleStar && next.greenieCircle;
  const justCompleted = progressed && allDone && !current.completed;
  if (allDone) {
    next.completed = true;
  }

  return { next, progressed, justCompleted };
}

export const BASE_MAX_SILK = 160;
export const ALCHEMY_MAX_SILK = 200;

export const INITIAL_ARCHIVE_QUEST: ArchiveQuestState = {
  totalCaught: 0,
  resonantCaught: 0,
  goalTotal: 12,
  goalResonant: 4,
  alchemyUnlocked: false,
};

export const INITIAL_ACOUSTIC_TRIAL: AcousticTrialState = {
  charge: 0,
  attuned: false,
  attunedTimer: 0,
  catchesInMist: 0,
};

export function computeEffectiveMaxSilk(alchemyUnlocked: boolean): number {
  return alchemyUnlocked ? ALCHEMY_MAX_SILK : BASE_MAX_SILK;
}

/**
 * Side quest: "Archive of 12 Flies & Dew Alchemy"
 * Collecting 12 flies across the hollow (including at least 4 caught from resonant webs)
 * unlocks Dew Alchemy: Silk capacity permanently rises from 160 to 200.
 */
export function stepArchiveQuest(
  current: ArchiveQuestState,
  species: FlySpecies,
  caughtShape: PatternShape | null,
): { next: ArchiveQuestState; progressed: boolean; justCompleted: boolean } {
  const isResonant =
    Boolean(caughtShape) &&
    caughtShape !== 'decoy' &&
    PATTERN_SPECS[caughtShape!].targetSpecies === species;

  const totalCaught = Math.min(current.goalTotal, current.totalCaught + 1);
  const resonantCaught = Math.min(
    current.goalResonant,
    current.resonantCaught + (isResonant ? 1 : 0),
  );
  const progressed =
    totalCaught > current.totalCaught || resonantCaught > current.resonantCaught;
  const ready =
    totalCaught >= current.goalTotal && resonantCaught >= current.goalResonant;
  const justCompleted = ready && !current.alchemyUnlocked;

  return {
    next: {
      ...current,
      totalCaught,
      resonantCaught,
      alchemyUnlocked: current.alchemyUnlocked || ready,
    },
    progressed,
    justCompleted,
  };
}

/**
 * Pure acoustic mist perception trial: standing still near the misty Hollow/Stump
 * (or listening calmly during a gust warning) tunes Pavutin's trichobothria whiskers,
 * extending sonar sense across the clearing and empowering ambush silk harvest.
 */
export interface AcousticTrialStepResult {
  next: AcousticTrialState;
  justAttuned: boolean;
}

export function stepAcousticTrial(
  params: {
    current: AcousticTrialState;
    dt: number;
    zone: LocationZone;
    isMoving: boolean;
    isGrounded: boolean;
    windWarning: boolean;
    fearIntensity: number; // 0..1
  },
  out?: AcousticTrialStepResult,
): AcousticTrialStepResult {
  const { current, dt, zone, isMoving, isGrounded, windWarning, fearIntensity } = params;
  const res: AcousticTrialStepResult = out ?? { next: current, justAttuned: false };
  if (dt <= 0) {
    res.next = current;
    res.justAttuned = false;
    return res;
  }

  const inMistZone = zone === 'hollow' || zone === 'stump' || windWarning;
  const listeningCalmly = isGrounded && !isMoving && inMistZone && fearIntensity < 0.72;

  let charge = current.charge;
  let attuned = current.attuned;
  let attunedTimer = current.attunedTimer;
  let justAttuned = false;

  if (listeningCalmly) {
    charge = Math.min(1, charge + dt / 1.45);
    if (charge >= 1) {
      if (!attuned) {
        justAttuned = true;
      }
      attuned = true;
      attunedTimer = 14.0;
    }
  } else {
    if (attuned) {
      attunedTimer = Math.max(0, attunedTimer - dt);
      if (attunedTimer <= 0) {
        attuned = false;
        charge = 0.25;
      }
    } else if (charge > 0) {
      const decayRate = isMoving ? 0.52 : 0.24;
      charge = Math.max(0, charge - dt * decayRate);
    }
  }

  const roundedCharge = Math.round(charge * 1000) * 0.001;
  const roundedAttuned = Math.round(attunedTimer * 1000) * 0.001;
  if (
    roundedCharge === current.charge &&
    attuned === current.attuned &&
    roundedAttuned === current.attunedTimer &&
    !justAttuned
  ) {
    res.next = current;
    res.justAttuned = false;
    return res;
  }

  res.next = {
    charge: roundedCharge,
    attuned,
    attunedTimer: roundedAttuned,
    catchesInMist: current.catchesInMist,
  };
  res.justAttuned = justAttuned;
  return res;
}

export const SILK_ECHO_DURATION_SEC = 11.0;
export const SILK_ECHO_BASE_COST = 10;
export const SILK_ECHO_MASTERED_COST = 7;
export const SILK_ECHO_BASE_COOLDOWN = 9.0;
export const SILK_ECHO_MASTERED_COOLDOWN = 6.3;

export const INITIAL_SILK_ECHO: SilkEchoState = {
  active: false,
  pos: null,
  remainingSec: 0,
  cooldownSec: 0,
};

export const INITIAL_ECHO_QUEST: EchoQuestState = {
  luresCount: 0,
  goalLures: 2,
  completed: false,
};

export function computeSilkEchoCost(echoQuestCompleted: boolean): number {
  return echoQuestCompleted ? SILK_ECHO_MASTERED_COST : SILK_ECHO_BASE_COST;
}

export function computeSilkEchoCooldown(echoQuestCompleted: boolean): number {
  return echoQuestCompleted ? SILK_ECHO_MASTERED_COOLDOWN : SILK_ECHO_BASE_COOLDOWN;
}

export interface SilkEchoStepResult {
  next: SilkEchoState;
  justExpired: boolean;
}

export function stepSilkEcho(
  state: SilkEchoState,
  dt: number,
  out?: SilkEchoStepResult,
): SilkEchoStepResult {
  const res: SilkEchoStepResult = out ?? { next: state, justExpired: false };
  if (dt <= 0) {
    res.next = state;
    res.justExpired = false;
    return res;
  }
  const nextCooldown = Math.max(0, state.cooldownSec - dt);
  if (!state.active) {
    if (nextCooldown === state.cooldownSec) {
      res.next = state;
      res.justExpired = false;
      return res;
    }
    res.next = { ...state, cooldownSec: nextCooldown };
    res.justExpired = false;
    return res;
  }
  const nextRemaining = Math.max(0, state.remainingSec - dt);
  const justExpired = nextRemaining <= 0;
  res.next = {
    active: !justExpired,
    pos: justExpired ? null : state.pos,
    remainingSec: nextRemaining,
    cooldownSec: nextCooldown,
  };
  res.justExpired = justExpired;
  return res;
}

export function stepEchoQuestOnLure(current: EchoQuestState): {
  next: EchoQuestState;
  progressed: boolean;
  justCompleted: boolean;
} {
  const luresCount = Math.min(current.goalLures, current.luresCount + 1);
  const progressed = luresCount > current.luresCount;
  const ready = luresCount >= current.goalLures;
  const justCompleted = ready && !current.completed;
  return {
    next: {
      ...current,
      luresCount,
      completed: current.completed || ready,
    },
    progressed,
    justCompleted,
  };
}

/**
 * Tightrope Resonance: running atop elevated spun silk strands grants an agile +18% speed surge.
 */
export function computeSilkBridgeSpeedMult(onSilkBridge: boolean): number {
  return onSilkBridge ? 1.18 : 1.0;
}

export const LORE_ENTRY_IDS = [
  'shadow_stitch',
  'uspokh_wisdom',
  'khryazh_trail',
  'three_anchors',
  'dew_temper',
  'archive_alchemy',
  'sound_weave',
  'silk_echo',
  'moon_buds',
  'uspokh_cache',
  'pond_mirror',
  'aranea_song',
  'aranea_crown',
  'first_pattern',
  'silk_sail',
  'moon_fields',
  'moth_first_tear',
  'moth_uspokh_vow',
  'moth_aranea_loom',
  'guardian_harmony',
] as const;

export function computeUnlockedLoreIds(params: {
  chapter: ChapterPhase;
  greatStrandsDone: number;
  dewQuestCompleted: boolean;
  caughtSpecies: Partial<Record<FlySpecies, number>>;
  hasGlided?: boolean;
  archiveCompleted?: boolean;
  acousticCatches?: number;
  acousticAttuned?: boolean;
  echoDeployed?: boolean;
  echoQuestCompleted?: boolean;
  visitedPondMirror?: boolean;
  moonBudsBloomed?: number;
  rootCachesFound?: number;
  mothCocoonsFound?: readonly string[];
  guardianCompleted?: boolean;
}): string[] {
  const {
    chapter,
    greatStrandsDone,
    dewQuestCompleted,
    caughtSpecies,
    hasGlided,
    archiveCompleted,
    acousticCatches = 0,
    acousticAttuned = false,
    echoDeployed = false,
    echoQuestCompleted = false,
    visitedPondMirror = false,
    moonBudsBloomed = 0,
    rootCachesFound = 0,
    mothCocoonsFound = [],
    guardianCompleted = false,
  } = params;
  const unlocked: string[] = ['shadow_stitch'];
  const totalCaught =
    (caughtSpecies.fatbelly ?? 0) +
    (caughtSpecies.nimble ?? 0) +
    (caughtSpecies.greenie ?? 0) +
    (caughtSpecies.tearbearer ?? 0);

  if (chapter !== 'prologue' || totalCaught > 0) {
    unlocked.push('uspokh_wisdom');
  }
  const stormBoost = chapter === 'victory' || chapter === 'epilogue' || chapter === 'ch12_shadow_finale';
  if (chapter === 'ch2_wasp' || chapter === 'ch3_great_pattern' || chapter === 'ch6_field_pattern' || stormBoost) {
    unlocked.push('khryazh_trail');
  }
  if (chapter === 'ch3_great_pattern' || greatStrandsDone > 0 || stormBoost || getActForChapter(chapter) !== 'act1') {
    unlocked.push('three_anchors');
  }
  if (dewQuestCompleted) {
    unlocked.push('dew_temper');
  }
  if (archiveCompleted || totalCaught >= 12) {
    unlocked.push('archive_alchemy');
  }
  if (acousticAttuned || acousticCatches > 0) {
    unlocked.push('sound_weave');
  }
  if (echoDeployed || echoQuestCompleted) {
    unlocked.push('silk_echo');
  }
  if (moonBudsBloomed > 0) {
    unlocked.push('moon_buds');
  }
  if (rootCachesFound > 0) {
    unlocked.push('uspokh_cache');
  }
  if (visitedPondMirror) {
    unlocked.push('pond_mirror');
  }
  if ((dewQuestCompleted && totalCaught >= 6) || greatStrandsDone >= 3) {
    unlocked.push('aranea_song');
  }
  if (chapter === 'victory' || (dewQuestCompleted && Boolean(archiveCompleted) && echoQuestCompleted)) {
    unlocked.push('aranea_crown');
  }
  if (chapter === 'victory' || greatStrandsDone >= 6 || getActForChapter(chapter) !== 'act1') {
    unlocked.push('first_pattern');
  }
  if (hasGlided) {
    unlocked.push('silk_sail');
  }
  if (chapter === 'victory' || getActForChapter(chapter) !== 'act1') {
    unlocked.push('moon_fields');
  }
  if (mothCocoonsFound.length >= 1) {
    unlocked.push('moth_first_tear');
  }
  if (mothCocoonsFound.length >= 2 || mothCocoonsFound.includes('moth_uspokh_hollow')) {
    unlocked.push('moth_uspokh_vow');
  }
  if (mothCocoonsFound.length >= 4) {
    unlocked.push('moth_aranea_loom');
  }
  if (guardianCompleted || chapter === 'victory') {
    unlocked.push('guardian_harmony');
  }
  return unlocked;
}

/**
 * Pure vertical/horizontal glide step when Pavutin deploys the triangular Silk Sail ("Парус") mid-air.
 * Reduces sink speed smoothly and catches night gusts/storm thermals for buoyant lift and directional drift.
 */
export interface SailGlideResult {
  gliding: boolean;
  nextVelY: number;
  windDriftX: number;
  windDriftZ: number;
}

export function computeSailGlideStep(
  params: {
    canSail: boolean;
    isGrounded: boolean;
    jumpHeld: boolean;
    velY: number;
    weather: WeatherState;
    windStrength: number;
    dt: number;
    wetness?: number;
    sailIntegrity?: number;
    windDirDeg?: number;
  },
  out?: SailGlideResult,
): SailGlideResult {
  const {
    canSail,
    isGrounded,
    jumpHeld,
    velY,
    weather,
    windStrength,
    dt,
    wetness = 0,
    sailIntegrity = 1,
    windDirDeg = 20,
  } = params;
  const res: SailGlideResult = out ?? {
    gliding: false,
    nextVelY: velY,
    windDriftX: 0,
    windDriftZ: 0,
  };
  if (!canSail || isGrounded || !jumpHeld || dt <= 0 || sailIntegrity <= 0.15) {
    res.gliding = false;
    res.nextVelY = velY;
    res.windDriftX = 0;
    res.windDriftZ = 0;
    return res;
  }

  // Only unfurl Silk Sail once near/past apex so rising jumps remain crisp
  if (velY > 1.65) {
    res.gliding = false;
    res.nextVelY = velY;
    res.windDriftX = 0;
    res.windDriftZ = 0;
    return res;
  }

  const isGusty = weather === 'gusty' || weather === 'stormy';
  const isWet = weather === 'rainy' || weather === 'stormy' || wetness > 0.25;
  const wetPenalty = isWet ? Math.max(0.32, 1 - wetness * 0.65) : 1.0;
  const targetSinkBase = isGusty ? Math.min(1.1, 0.35 + windStrength * 0.75) : -1.35;
  const targetSink =
    isGusty
      ? targetSinkBase * wetPenalty - (1 - wetPenalty) * 0.85
      : targetSinkBase - wetness * 0.9;
  const blend = Math.min(1, dt * 6.5);
  const nextVelY = velY + (targetSink - velY) * blend;
  const driftSpeed =
    (0.75 + windStrength * 2.2) * (isGusty ? 1.45 : 0.7) * Math.max(0.45, sailIntegrity);
  res.gliding = true;
  res.nextVelY = nextVelY;
  if (windDirDeg === 20 && weather !== 'rainy' && weather !== 'stormy' && wetness === 0 && sailIntegrity === 1) {
    // Exact Act I deterministic vector
    res.windDriftX = driftSpeed * 0.85 * dt;
    res.windDriftZ = driftSpeed * 0.32 * dt;
    return res;
  }
  const rad = (windDirDeg * Math.PI) / 180;
  res.windDriftX = Math.cos(rad) * driftSpeed * dt;
  res.windDriftZ = Math.sin(rad) * driftSpeed * dt;
  return res;
}

/**
 * Checks if the hunting wasp grazes any spun player hunting web low enough for sticky silk threads to slow her wings.
 */
export function isWaspSnaredInWeb(
  waspPos: Vec3,
  patterns: WovenPattern[],
): boolean {
  for (let i = 0; i < patterns.length; i++) {
    const p = patterns[i];
    if (p.shape === 'decoy') continue;
    const dx = waspPos.x - p.center.x;
    const dz = waspPos.z - p.center.z;
    const r = Math.max(1.2, p.radius * 0.85);
    if (dx * dx + dz * dz <= r * r && Math.abs(waspPos.y - p.center.y) <= 1.35) {
      return true;
    }
  }
  return false;
}

/**
 * Computes sensory setae (hair) vibration amplitude for Pavutin's breathing, combat readiness, and wind tremor.
 */
export function computeSetaeVibrationAmp(params: {
  breathPulse: number;
  combatBlend: number;
  fearIntensity: number; // 0..1
  windStrength: number;
  isGrounded: boolean;
}): number {
  const { breathPulse, combatBlend, fearIntensity, windStrength, isGrounded } = params;
  const breath = 0.0048 + Math.abs(breathPulse) * 0.0024;
  const leapReady = combatBlend * 0.0046 + (isGrounded ? 0 : 0.0032);
  const tension = fearIntensity * 0.0038 + Math.min(0.6, windStrength) * 0.003;
  return Math.min(0.018, breath + leapReady + tension);
}

/**
 * Computes front-leg idle soil tapping waveform [0..1] when Pavutin stands motionless on the ground.
 */
export function computeIdleTapPulse(
  elapsed: number,
  legIndex: number,
  side: -1 | 1,
  isIdleStanding: boolean,
): number {
  if (!isIdleStanding) return 0;
  if (legIndex === 0) {
    const s = Math.max(0, Math.sin(elapsed * 4.4 + (side === 1 ? 0 : 1.15)));
    return Math.pow(s, 8);
  }
  if (legIndex === 1) {
    const s = Math.max(0, Math.sin(elapsed * 2.7 + (side === 1 ? 0.6 : 2.1)));
    return Math.pow(s, 12) * 0.35;
  }
  return 0;
}

/**
 * Projects a 3D world position onto a normalized [-1..1] circular spider-web radar
 * oriented to the camera's forward yaw (north/top of radar = camera forward).
 */
export interface RadarCoordResult {
  x: number;
  z: number;
  clamped: boolean;
}

export function projectToRadarCoords(
  playerPos: Vec3,
  camYaw: number,
  targetPos: Vec3,
  maxRange = 22,
  out?: RadarCoordResult,
): RadarCoordResult {
  const dx = targetPos.x - playerPos.x;
  const dz = targetPos.z - playerPos.z;
  const fwdX = -Math.sin(camYaw);
  const fwdZ = -Math.cos(camYaw);
  const rightX = Math.cos(camYaw);
  const rightZ = -Math.sin(camYaw);

  const localRight = dx * rightX + dz * rightZ;
  const localFwd = dx * fwdX + dz * fwdZ;

  const safeRange = Math.max(1, maxRange);
  let nx = localRight / safeRange;
  let nz = -localFwd / safeRange; // +fwd maps upward (-y in SVG/screen space)
  const rSq = nx * nx + nz * nz;
  const clamped = rSq > 1;
  if (clamped) {
    const invR = 1 / Math.sqrt(rSq);
    nx *= invR;
    nz *= invR;
  }
  const res: RadarCoordResult = out ?? { x: 0, z: 0, clamped: false };
  res.x = Math.round(nx * 1000) / 1000;
  res.z = Math.round(nz * 1000) / 1000;
  res.clamped = clamped;
  return res;
}

/**
 * Computes silk-thread tension, parabolic sag depth, and spool winding angle for the HUD SVG gauge.
 */
export function computeSilkThreadGauge(
  silk: number,
  maxSilk: number,
): { ratio: number; sagPx: number; spoolTurnsDeg: number } {
  const ratio = Math.max(0, Math.min(1, maxSilk > 0 ? silk / maxSilk : 0));
  // Lower silk slackens the thread gently; full silk pulls taut with minimal sag
  const sagPx = Number((13 - ratio * 9.5).toFixed(2));
  const spoolTurnsDeg = Math.round(ratio * 720);
  return { ratio, sagPx, spoolTurnsDeg };
}

export const GRAPHICS_QUALITY_ORDER = [
  'lowest',
  'low',
  'medium',
  'high',
  'ultra',
  'cinematic',
] as const;

/**
 * Calm nocturnal air condenses moon-dew on mature hunting webs,
 * gently mending weathered strands and distilling passive silk drops.
 */
export interface WebDewRegenResult {
  nextAccumulator: number;
  silkGained: number;
  repairedCount: number;
}

export function stepWebDewRegeneration(
  params: {
    patterns: WovenPattern[];
    dt: number;
    isCalm: boolean;
    dewTempered: boolean;
    accumulator: number;
    silk: number;
    maxSilk: number;
  },
  out?: WebDewRegenResult,
): WebDewRegenResult {
  const { patterns, dt, isCalm, dewTempered, accumulator, silk, maxSilk } = params;
  const res: WebDewRegenResult = out ?? {
    nextAccumulator: accumulator,
    silkGained: 0,
    repairedCount: 0,
  };
  if (!isCalm || dt <= 0 || patterns.length === 0) {
    res.nextAccumulator = accumulator;
    res.silkGained = 0;
    res.repairedCount = 0;
    return res;
  }

  let activeHuntingWebs = 0;
  let repairedCount = 0;
  const repairRate = dewTempered ? 2.4 : 1.5;

  for (let i = 0; i < patterns.length; i++) {
    const p = patterns[i];
    if (p.shape === 'decoy') continue;
    activeHuntingWebs++;
    if (p.durability < p.maxDurability) {
      p.durability = Math.min(p.maxDurability, p.durability + repairRate * dt);
      repairedCount++;
    }
  }

  if (activeHuntingWebs === 0) {
    res.nextAccumulator = accumulator;
    res.silkGained = 0;
    res.repairedCount = 0;
    return res;
  }

  const distillRate = (0.1 + Math.min(3, activeHuntingWebs) * 0.03) * (dewTempered ? 1.35 : 1.0);
  let nextAcc = accumulator + dt * distillRate;
  let silkGained = 0;
  while (nextAcc >= 1.0) {
    nextAcc -= 1.0;
    if (silk + silkGained < maxSilk) {
      silkGained += 1;
    }
  }

  res.nextAccumulator = nextAcc;
  res.silkGained = silkGained;
  res.repairedCount = repairedCount;
  return res;
}

export interface MoonBudSpot {
  id: string;
  x: number;
  z: number;
}

export const MOON_BUD_SPOTS: readonly MoonBudSpot[] = [
  { id: 'bud_log_bank', x: -5.2, z: 2.8 },
  { id: 'bud_pond_south', x: -7.1, z: 4.1 },
  { id: 'bud_pond_north', x: -5.8, z: -5.2 },
  { id: 'bud_nettle_glade', x: 5.2, z: -4.2 },
  { id: 'bud_west_birch', x: -7.4, z: -10.4 },
  { id: 'bud_east_birch', x: 8.6, z: -9.2 },
];

const EMPTY_MOON_BUD_SPOTS: MoonBudSpot[] = [];

export const INITIAL_MOON_BUDS_STATE: MoonBudsState = {
  bloomedIds: [],
  totalCount: MOON_BUD_SPOTS.length,
};

export interface MoonBudsStepResult {
  next: MoonBudsState;
  newlyBloomedSpots: MoonBudSpot[];
  silkReward: number;
}

/**
 * Bioluminescent Moon-Buds bloom when Pavutin steps beside them (<= 2.6m)
 * or weaves a pattern nearby (<= 4.8m), releasing nocturnal dew silk and calming nearby fear.
 */
export function stepMoonBuds(
  params: {
    current: MoonBudsState;
    spiderPos: Vec3;
    recentWebCenter?: Vec3 | null;
  },
  out?: MoonBudsStepResult,
): MoonBudsStepResult {
  const { current, spiderPos, recentWebCenter = null } = params;
  const res: MoonBudsStepResult = out ?? {
    next: current,
    newlyBloomedSpots: EMPTY_MOON_BUD_SPOTS,
    silkReward: 0,
  };
  if (current.bloomedIds.length >= MOON_BUD_SPOTS.length) {
    res.next = current;
    res.newlyBloomedSpots = EMPTY_MOON_BUD_SPOTS;
    res.silkReward = 0;
    return res;
  }

  let bloomedSet: Set<string> | null = null;
  let newlyBloomedSpots: MoonBudSpot[] | null = null;

  for (let i = 0; i < MOON_BUD_SPOTS.length; i++) {
    const spot = MOON_BUD_SPOTS[i];
    if (bloomedSet ? bloomedSet.has(spot.id) : current.bloomedIds.includes(spot.id)) {
      continue;
    }
    const dxS = spiderPos.x - spot.x;
    const dzS = spiderPos.z - spot.z;
    const nearSpider = dxS * dxS + dzS * dzS <= 2.6 * 2.6;
    let nearWeb = false;
    if (recentWebCenter) {
      const dxW = recentWebCenter.x - spot.x;
      const dzW = recentWebCenter.z - spot.z;
      nearWeb = dxW * dxW + dzW * dzW <= 4.8 * 4.8;
    }
    if (nearSpider || nearWeb) {
      if (!bloomedSet) bloomedSet = new Set(current.bloomedIds);
      if (!newlyBloomedSpots) newlyBloomedSpots = [];
      bloomedSet.add(spot.id);
      newlyBloomedSpots.push(spot);
    }
  }

  if (!newlyBloomedSpots || !bloomedSet) {
    res.next = current;
    res.newlyBloomedSpots = EMPTY_MOON_BUD_SPOTS;
    res.silkReward = 0;
    return res;
  }

  res.next = {
    bloomedIds: Array.from(bloomedSet),
    totalCount: MOON_BUD_SPOTS.length,
  };
  res.newlyBloomedSpots = newlyBloomedSpots;
  res.silkReward = newlyBloomedSpots.length * 8;
  return res;
}

/**
 * Standing near a bloomed Bioluminescent Moon-Bud soothes nocturnal panic (-20% tremor).
 */
export function computeMoonBudFearDampening(
  spiderPos: Vec3,
  bloomedIds: readonly string[],
): number {
  if (bloomedIds.length === 0) return 1.0;
  for (let i = 0; i < MOON_BUD_SPOTS.length; i++) {
    const spot = MOON_BUD_SPOTS[i];
    if (!bloomedIds.includes(spot.id)) continue;
    const dx = spiderPos.x - spot.x;
    const dz = spiderPos.z - spot.z;
    if (dx * dx + dz * dz <= 3.2 * 3.2) {
      return 0.8;
    }
  }
  return 1.0;
}

export interface RootCacheSpot {
  id: string;
  zone: 'log' | 'stump' | 'right_birch';
  x: number;
  z: number;
}

export const ROOT_CACHE_SPOTS: readonly RootCacheSpot[] = [
  { id: 'cache_log', zone: 'log', x: -3.2, z: -0.2 },
  { id: 'cache_stump', zone: 'stump', x: -14.2, z: 3.4 },
  { id: 'cache_birch', zone: 'right_birch', x: 10.6, z: -9.8 },
];

export const INITIAL_ROOT_CACHE_QUEST: RootCacheQuestState = {
  foundIds: [],
  totalCount: ROOT_CACHE_SPOTS.length,
  completed: false,
};

const EMPTY_ROOT_CACHE_SPOTS: RootCacheSpot[] = [];

export interface RootCacheStepResult {
  next: RootCacheQuestState;
  newlyFoundSpots: RootCacheSpot[];
  justCompleted: boolean;
  silkReward: number;
  composureReward: number;
}

/**
 * Elder Uspokh's Root Cache side quest: inspecting all 3 amber-notched root caches
 * awards +20 silk and restores +1 composure upon completion (+6 silk per single cache).
 */
export function stepRootCacheQuest(
  params: {
    current: RootCacheQuestState;
    spiderPos: Vec3;
  },
  out?: RootCacheStepResult,
): RootCacheStepResult {
  const { current, spiderPos } = params;
  const res: RootCacheStepResult = out ?? {
    next: current,
    newlyFoundSpots: EMPTY_ROOT_CACHE_SPOTS,
    justCompleted: false,
    silkReward: 0,
    composureReward: 0,
  };
  if (current.completed) {
    res.next = current;
    res.newlyFoundSpots = EMPTY_ROOT_CACHE_SPOTS;
    res.justCompleted = false;
    res.silkReward = 0;
    res.composureReward = 0;
    return res;
  }

  let foundSet: Set<string> | null = null;
  let newlyFoundSpots: RootCacheSpot[] | null = null;

  for (let i = 0; i < ROOT_CACHE_SPOTS.length; i++) {
    const spot = ROOT_CACHE_SPOTS[i];
    if (foundSet ? foundSet.has(spot.id) : current.foundIds.includes(spot.id)) {
      continue;
    }
    const dx = spiderPos.x - spot.x;
    const dz = spiderPos.z - spot.z;
    if (dx * dx + dz * dz <= 2.75 * 2.75) {
      if (!foundSet) foundSet = new Set(current.foundIds);
      if (!newlyFoundSpots) newlyFoundSpots = [];
      foundSet.add(spot.id);
      newlyFoundSpots.push(spot);
    }
  }

  if (!newlyFoundSpots || !foundSet) {
    res.next = current;
    res.newlyFoundSpots = EMPTY_ROOT_CACHE_SPOTS;
    res.justCompleted = false;
    res.silkReward = 0;
    res.composureReward = 0;
    return res;
  }

  const completed = foundSet.size >= ROOT_CACHE_SPOTS.length;
  const justCompleted = completed && !current.completed;
  const silkReward = newlyFoundSpots.length * 6 + (justCompleted ? 20 : 0);
  const composureReward = justCompleted ? 1 : 0;

  res.next = {
    foundIds: Array.from(foundSet),
    totalCount: ROOT_CACHE_SPOTS.length,
    completed,
  };
  res.newlyFoundSpots = newlyFoundSpots;
  res.justCompleted = justCompleted;
  res.silkReward = silkReward;
  res.composureReward = composureReward;
  return res;
}

export const SILK_RESONANCE_DURATION_SEC = 14.0;
export const SILK_RESONANCE_MAX_LEVEL = 3;

export const INITIAL_SILK_RESONANCE: SilkResonanceState = {
  level: 0,
  timerSec: 0,
};

export function triggerSilkResonance(current: SilkResonanceState): SilkResonanceState {
  return {
    level: Math.min(SILK_RESONANCE_MAX_LEVEL, current.level + 1),
    timerSec: SILK_RESONANCE_DURATION_SEC,
  };
}

export function stepSilkResonance(
  current: SilkResonanceState,
  dt: number,
): SilkResonanceState {
  if (current.level <= 0 || dt <= 0) return current;
  const nextTimer = Math.max(0, current.timerSec - dt);
  if (nextTimer <= 0) {
    return INITIAL_SILK_RESONANCE;
  }
  return {
    level: current.level,
    timerSec: nextTimer,
  };
}

export function computeResonanceBonusMultiplier(level: number): number {
  if (level >= 3) return 1.3;
  if (level === 2) return 1.15;
  return 1.0;
}

export interface MothCocoonSpot {
  id: string;
  loreKey: 'moth_first_tear' | 'moth_uspokh_vow' | 'moth_aranea_loom';
  x: number;
  z: number;
}

export const MOTH_COCOON_SPOTS: readonly MothCocoonSpot[] = [
  { id: 'moth_west_glade', loreKey: 'moth_first_tear', x: -26.0, z: 7.5 },
  { id: 'moth_uspokh_hollow', loreKey: 'moth_uspokh_vow', x: -24.5, z: -25.5 },
  { id: 'moth_north_ridge', loreKey: 'moth_first_tear', x: 26.5, z: -18.5 },
  { id: 'moth_east_clearing', loreKey: 'moth_aranea_loom', x: 27.5, z: 9.5 },
] as const;

export const INITIAL_MOTH_MEMORY: MothMemoryState = {
  foundIds: [],
  totalCount: MOTH_COCOON_SPOTS.length,
  completed: false,
};

const EMPTY_MOTH_COCOON_SPOTS: MothCocoonSpot[] = [];

export interface MothMemoryStepResult {
  next: MothMemoryState;
  newlyFoundSpots: MothCocoonSpot[];
  justCompleted: boolean;
  silkReward: number;
  composureReward: number;
}

/**
 * Forgotten Moth Voices: waking luminous silk cocoons tucked in the expanded outer woodland glades
 * reveals ancient memories of the First Tear, Uspokh's vow, and Aranea's loom (+10 silk each, +25 & +1 composure on all 4).
 */
export function stepMothMemoryQuest(
  params: {
    current: MothMemoryState;
    spiderPos: Vec3;
  },
  out?: MothMemoryStepResult,
): MothMemoryStepResult {
  const { current, spiderPos } = params;
  const res: MothMemoryStepResult = out ?? {
    next: current,
    newlyFoundSpots: EMPTY_MOTH_COCOON_SPOTS,
    justCompleted: false,
    silkReward: 0,
    composureReward: 0,
  };
  if (current.completed) {
    res.next = current;
    res.newlyFoundSpots = EMPTY_MOTH_COCOON_SPOTS;
    res.justCompleted = false;
    res.silkReward = 0;
    res.composureReward = 0;
    return res;
  }

  let foundSet: Set<string> | null = null;
  let newlyFoundSpots: MothCocoonSpot[] | null = null;

  for (let i = 0; i < MOTH_COCOON_SPOTS.length; i++) {
    const spot = MOTH_COCOON_SPOTS[i];
    if (foundSet ? foundSet.has(spot.id) : current.foundIds.includes(spot.id)) {
      continue;
    }
    const dx = spiderPos.x - spot.x;
    const dz = spiderPos.z - spot.z;
    if (dx * dx + dz * dz <= 3.1 * 3.1) {
      if (!foundSet) foundSet = new Set(current.foundIds);
      if (!newlyFoundSpots) newlyFoundSpots = [];
      foundSet.add(spot.id);
      newlyFoundSpots.push(spot);
    }
  }

  if (!newlyFoundSpots || !foundSet) {
    res.next = current;
    res.newlyFoundSpots = EMPTY_MOTH_COCOON_SPOTS;
    res.justCompleted = false;
    res.silkReward = 0;
    res.composureReward = 0;
    return res;
  }

  const completed = foundSet.size >= MOTH_COCOON_SPOTS.length;
  const justCompleted = completed && !current.completed;
  res.next = {
    foundIds: Array.from(foundSet),
    totalCount: MOTH_COCOON_SPOTS.length,
    completed,
  };
  res.newlyFoundSpots = newlyFoundSpots;
  res.justCompleted = justCompleted;
  res.silkReward = newlyFoundSpots.length * 10 + (justCompleted ? 25 : 0);
  res.composureReward = justCompleted ? 1 : 0;
  return res;
}

export const INITIAL_GUARDIAN_QUEST: GuardianResonanceQuestState = {
  patternsCount: 0,
  patternsGoal: 6,
  distinctShapesDone: [],
  distinctShapesGoal: 4,
  moonBudsGoal: 4,
  completed: false,
};

/**
 * Pattern Guardians' Resonance Quest: weaves geometric diversity (4 distinct pattern shapes),
 * at least 6 total patterns, and 4 awakened Moon-Buds into an enduring lunar barrier (+30 silk, calm bonus).
 */
export interface GuardianResonanceStepResult {
  next: GuardianResonanceQuestState;
  progressed: boolean;
  justCompleted: boolean;
  silkReward: number;
}

export function stepGuardianResonanceQuest(
  params: {
    current: GuardianResonanceQuestState;
    wovenShape?: PatternShape | null;
    totalPatterns: number;
    moonBudsCount: number;
  },
  out?: GuardianResonanceStepResult,
): GuardianResonanceStepResult {
  const { current, wovenShape = null, totalPatterns, moonBudsCount } = params;
  if (current.completed) {
    if (out) {
      out.next = current;
      out.progressed = false;
      out.justCompleted = false;
      out.silkReward = 0;
      return out;
    }
    return { next: current, progressed: false, justCompleted: false, silkReward: 0 };
  }
  const shapeMissing = wovenShape !== null && !current.distinctShapesDone.includes(wovenShape);
  const distinctSize = current.distinctShapesDone.length + (shapeMissing ? 1 : 0);
  const nextCount = Math.max(current.patternsCount, totalPatterns);
  const completed =
    nextCount >= current.patternsGoal &&
    distinctSize >= current.distinctShapesGoal &&
    moonBudsCount >= current.moonBudsGoal;
  const justCompleted = completed && !current.completed;
  const progressed = shapeMissing || nextCount > current.patternsCount;

  if (!progressed && !justCompleted) {
    if (out) {
      out.next = current;
      out.progressed = false;
      out.justCompleted = false;
      out.silkReward = 0;
      return out;
    }
    return { next: current, progressed: false, justCompleted: false, silkReward: 0 };
  }

  const nextShapes = shapeMissing && wovenShape
    ? [...current.distinctShapesDone, wovenShape]
    : current.distinctShapesDone;
  const nextState: GuardianResonanceQuestState = {
    ...current,
    patternsCount: nextCount,
    distinctShapesDone: nextShapes,
    completed,
  };
  const reward = justCompleted ? 30 : 0;
  if (out) {
    out.next = nextState;
    out.progressed = progressed;
    out.justCompleted = justCompleted;
    out.silkReward = reward;
    return out;
  }
  return {
    next: nextState,
    progressed,
    justCompleted,
    silkReward: reward,
  };
}

// ---------------------------------------------------------------------------
// FULL STORY BIBLE PROGRESSION (Acts I-IV, Epilogue, Pattern Memory, Bosses)
// ---------------------------------------------------------------------------

export function getActForChapter(chapter: ChapterPhase): ActId {
  switch (chapter) {
    case 'prologue':
    case 'ch1_threads':
    case 'ch2_wasp':
    case 'ch3_great_pattern':
      return 'act1';
    case 'ch4_winds':
    case 'ch5_verzil':
    case 'ch6_field_pattern':
      return 'act2';
    case 'ch6b_greenhouse':
      return 'greenhouse';
    case 'ch7_dark_thicket':
    case 'ch8_wasp_nest':
    case 'ch9_uspokh_confession':
      return 'act3';
    case 'ch10_sky_flight':
    case 'ch11_storm_moon':
    case 'ch12_shadow_finale':
      return 'act4';
    case 'ch13_hive_catacombs':
    case 'ch14_queen_rebellion':
      return 'underhive';
    case 'ch15_uspokh_memory':
      return 'memory';
    case 'ch16_white_comet':
    case 'ch17_winter_crown':
      return 'winter';
    case 'epilogue':
    case 'victory':
      return 'epilogue';
  }
}

export function getRealmForChapter(chapter: ChapterPhase): ActRealm {
  switch (chapter) {
    case 'prologue':
    case 'ch1_threads':
    case 'ch2_wasp':
    case 'ch3_great_pattern':
    case 'epilogue':
    case 'victory':
      return 'hollow';
    case 'ch4_winds':
    case 'ch5_verzil':
    case 'ch6_field_pattern':
      return 'fields';
    case 'ch6b_greenhouse':
      return 'greenhouse';
    case 'ch7_dark_thicket':
    case 'ch9_uspokh_confession':
      return 'thicket';
    case 'ch8_wasp_nest':
      return 'fortress';
    case 'ch10_sky_flight':
    case 'ch11_storm_moon':
    case 'ch12_shadow_finale':
      return 'sky';
    case 'ch13_hive_catacombs':
    case 'ch14_queen_rebellion':
      return 'underhive';
    case 'ch15_uspokh_memory':
      return 'memory';
    case 'ch16_white_comet':
    case 'ch17_winter_crown':
      return 'winter';
  }
}

const UNLOCKED_BASE: PatternShape[] = ['triangle', 'star', 'circle', 'decoy'];
const UNLOCKED_WITH_FAN: PatternShape[] = ['triangle', 'star', 'circle', 'decoy', 'fan'];
const UNLOCKED_WITH_SNARE: PatternShape[] = ['triangle', 'star', 'circle', 'decoy', 'snare'];
const UNLOCKED_WITH_FAN_SNARE: PatternShape[] = ['triangle', 'star', 'circle', 'decoy', 'fan', 'snare'];

export function getUnlockedPatterns(
  chapter: ChapterPhase,
  snareUnlocked: boolean,
): PatternShape[] {
  const act = getActForChapter(chapter);
  const hasFan =
    act === 'act2' ||
    act === 'greenhouse' ||
    act === 'act3' ||
    act === 'act4' ||
    act === 'epilogue' ||
    act === 'underhive' ||
    act === 'memory' ||
    act === 'winter';
  const hasSnare =
    snareUnlocked ||
    chapter === 'ch9_uspokh_confession' ||
    act === 'act4' ||
    act === 'epilogue' ||
    act === 'underhive' ||
    act === 'memory' ||
    act === 'winter';
  if (hasFan && hasSnare) return UNLOCKED_WITH_FAN_SNARE;
  if (hasFan) return UNLOCKED_WITH_FAN;
  if (hasSnare) return UNLOCKED_WITH_SNARE;
  return UNLOCKED_BASE;
}

export function createInitialCaughtSpecies(): Record<FlySpecies, number> {
  return {
    fatbelly: 0,
    nimble: 0,
    greenie: 0,
    tearbearer: 0,
    false_fly: 0,
    dew_moth: 0,
    wind_skipper: 0,
    amber_drone: 0,
    mist_gnat: 0,
    wax_borer: 0,
    storm_beetle: 0,
    moon_midge: 0,
  };
}

export const INITIAL_PATTERN_MEMORY: PatternMemoryState = {
  totalWoven: 0,
  shapesWoven: {
    triangle: 0,
    star: 0,
    circle: 0,
    decoy: 0,
    fan: 0,
    snare: 0,
  },
  greatPatterns: [false, false, false, false, false],
};

export function recordPatternInMemory(
  memory: PatternMemoryState,
  shape: PatternShape,
  greatPatternIndex?: 0 | 1 | 2 | 3 | 4,
): PatternMemoryState {
  const greatPatterns: [boolean, boolean, boolean, boolean, boolean] = [
    ...memory.greatPatterns,
  ] as [boolean, boolean, boolean, boolean, boolean];
  if (greatPatternIndex !== undefined) {
    greatPatterns[greatPatternIndex] = true;
  }
  return {
    totalWoven: memory.totalWoven + 1,
    shapesWoven: {
      ...memory.shapesWoven,
      [shape]: (memory.shapesWoven[shape] ?? 0) + 1,
    },
    greatPatterns,
  };
}

export const FIELD_SHARD_IDS = [
  'shard_meadow',
  'shard_mill_wheel',
  'shard_under_board',
  'shard_wattle_fence',
] as const;

export const INITIAL_ACT2_STATE: Act2FieldState = {
  windDirDeg: 25,
  wetness: 0,
  mowerPos: { x: 9.5, y: 0.4, z: -4.5 },
  mowerYaw: Math.PI,
  mowerStalledInDitch: false,
  bridgesBuilt: 0,
  shelteredTrapsBuilt: 0,
  mowerLureFans: 0,
  fieldShardsFound: [],
  falseFlyUnmasked: false,
  falseFlyTrailSpotted: false,
  fieldWaspRepelled: false,
};

export function stepRainAndWetness(params: {
  wetness: number;
  weather: WeatherState;
  underShelterLeaf: boolean;
  dt: number;
}): number {
  const { wetness, weather, underShelterLeaf, dt } = params;
  if (dt <= 0) return wetness;
  const wetGain =
    underShelterLeaf
      ? -0.34
      : weather === 'stormy'
        ? 0.16
        : weather === 'rainy'
          ? 0.11
          : -0.22;
  const clamped = Math.max(0, Math.min(1, wetness + wetGain * dt));
  return Math.round(clamped * 10000) / 10000;
}

/**
 * Chapter 5 non-lethal boss: Косой-Отрок (loud two-legged mower rolling through tall grass).
 * Luring him along Fan/Decoy patterns draws him toward the deep ditch at (-13.5, 5.5) where he stalls harmlessly.
 */
export const FIELD_DITCH_POS: Vec3 = { x: -13.5, y: -0.9, z: 5.5 };

export interface MowerBossStepResult {
  next: Act2FieldState;
  scaredSpider: boolean;
  justStalled: boolean;
}

export function stepMowerBoss(
  params: {
    state: Act2FieldState;
    dt: number;
    lurePos: Vec3 | null;
    spiderPos: Vec3;
  },
  out?: MowerBossStepResult,
): MowerBossStepResult {
  const { state, dt, lurePos, spiderPos } = params;
  if (state.mowerStalledInDitch || dt <= 0) {
    if (out) {
      out.next = state;
      out.scaredSpider = false;
      out.justStalled = false;
      return out;
    }
    return { next: state, scaredSpider: false, justStalled: false };
  }

  const targetX = lurePos ? lurePos.x : Math.sin(state.windDirDeg * 0.04) * 8.5;
  const targetZ = lurePos ? lurePos.z : Math.cos(state.windDirDeg * 0.03) * 6.5 - 3;

  const dx = targetX - state.mowerPos.x;
  const dz = targetZ - state.mowerPos.z;
  const dist = Math.hypot(dx, dz);
  const speed = lurePos ? 3.2 : 1.7;
  let nx = state.mowerPos.x;
  let nz = state.mowerPos.z;
  let yaw = state.mowerYaw;
  if (dist > 0.2) {
    nx += (dx / dist) * speed * dt;
    nz += (dz / dist) * speed * dt;
    yaw = Math.atan2(dx, dz);
  }

  const ditchDx = nx - FIELD_DITCH_POS.x;
  const ditchDz = nz - FIELD_DITCH_POS.z;
  const reachedDitch =
    state.mowerLureFans >= 2 && ditchDx * ditchDx + ditchDz * ditchDz < 7.84;
  const spDx = nx - spiderPos.x;
  const spDz = nz - spiderPos.z;
  const ny = reachedDitch ? -0.75 : 0.35;
  const scared = !reachedDitch && spDx * spDx + spDz * spDz < 6.76;

  if (out) {
    // Mutate state in-place when caller supplies pre-allocated out struct to avoid hot-loop spreads
    state.mowerPos.x = nx;
    state.mowerPos.y = ny;
    state.mowerPos.z = nz;
    state.mowerYaw = yaw;
    state.mowerStalledInDitch = reachedDitch;
    out.next = state;
    out.scaredSpider = scared;
    out.justStalled = reachedDitch;
    return out;
  }

  return {
    next: {
      ...state,
      mowerPos: { x: nx, y: ny, z: nz },
      mowerYaw: yaw,
      mowerStalledInDitch: reachedDitch,
    },
    scaredSpider: scared,
    justStalled: reachedDitch,
  };
}

export function stepFalseFlyUnmask(
  state: Act2FieldState,
  wovenShape: PatternShape,
  nearFalseFly: boolean,
): { next: Act2FieldState; justUnmasked: boolean } {
  if (state.falseFlyUnmasked || !nearFalseFly) {
    return { next: state, justUnmasked: false };
  }
  if (wovenShape === 'fan' || wovenShape === 'decoy') {
    return {
      next: {
        ...state,
        falseFlyUnmasked: true,
        falseFlyTrailSpotted: true,
      },
      justUnmasked: true,
    };
  }
  return { next: state, justUnmasked: false };
}

export const INITIAL_ACT3_STATE: Act3NestState = {
  darknessBlindness: 0.72,
  soundNotesPlucked: 0,
  uspokhMet: false,
  uspokhFreed: false,
  araneaFreed: false,
  sentriesMuffled: 0,
  queenSleepNoise: 0,
  queenAwake: false,
  queenDormantLulled: false,
  sleepParts: {
    queenWax: false,
    uspokhSilk: false,
    tearbearer: false,
  },
  snareUnlocked: false,
  waspsReleasedHonorably: 0,
};

/**
 * Chapter 8 Queen Tier stealth gauge: Хряп-Хряповна sleeps unless Pavutin sprints loudly or misses cover near her throne.
 * Waking her pushes Pavutin gently back to the nest entrance checkpoint rather than lethal combat.
 */
export interface QueenSleepStepResult {
  next: Act3NestState;
  justWoke: boolean;
}

export function stepQueenSleepNoise(
  params: {
    state: Act3NestState;
    dt: number;
    nearThrone: boolean;
    isMovingFast: boolean;
    hasSoundDampener: boolean;
  },
  out?: QueenSleepStepResult,
): QueenSleepStepResult {
  const { state, dt, nearThrone, isMovingFast, hasSoundDampener } = params;
  if (state.queenDormantLulled || dt <= 0) {
    if (out) {
      out.next = state;
      out.justWoke = false;
      return out;
    }
    return { next: state, justWoke: false };
  }

  let noise = state.queenSleepNoise;
  if (nearThrone && isMovingFast) {
    const rate = hasSoundDampener ? 0.14 : 0.38;
    noise = Math.min(1, noise + rate * dt);
  } else {
    noise = Math.max(0, noise - 0.22 * dt);
  }

  const roundedNoise = Math.round(noise * 1000) / 1000;
  const justWoke = noise >= 1 && !state.queenAwake;
  const nextAwake = state.queenAwake || noise >= 1;

  if (roundedNoise === state.queenSleepNoise && nextAwake === state.queenAwake) {
    if (out) {
      out.next = state;
      out.justWoke = false;
      return out;
    }
    return { next: state, justWoke: false };
  }

  if (out) {
    state.queenSleepNoise = roundedNoise;
    state.queenAwake = nextAwake;
    out.next = state;
    out.justWoke = justWoke;
    return out;
  }

  return {
    next: {
      ...state,
      queenSleepNoise: roundedNoise,
      queenAwake: nextAwake,
    },
    justWoke,
  };
}

export function stepQueenSleepRitual(
  state: Act3NestState,
  item: 'queenWax' | 'uspokhSilk' | 'tearbearer',
): { next: Act3NestState; allPartsReady: boolean } {
  const nextParts = { ...state.sleepParts, [item]: true };
  const allPartsReady = nextParts.queenWax && nextParts.uspokhSilk && nextParts.tearbearer;
  return {
    next: {
      ...state,
      sleepParts: nextParts,
      queenDormantLulled: allPartsReady ? true : state.queenDormantLulled,
      queenAwake: allPartsReady ? false : state.queenAwake,
      snareUnlocked: allPartsReady ? true : state.snareUnlocked,
    },
    allPartsReady,
  };
}

export function releaseSnaredWasp(state: Act3NestState): Act3NestState {
  return {
    ...state,
    waspsReleasedHonorably: state.waspsReleasedHonorably + 1,
  };
}

export const INITIAL_ACT4_STATE: Act4SkyState = {
  sailIntegrity: 1.0,
  underShelterLeaf: false,
  lunarSeamsDone: 0,
  zereshkiUnwoven: [false, false, false, false, false],
  shadowPhase: 'approach',
  shadowFearSignal: 0.4,
  lastStitchReady: false,
  moonCaughtThread: false,
  epilogueFlyLanded: false,
  postCreditsActive: false,
};

export const ZERESHKI_ANCHORS: readonly Vec3[] = [
  { x: -9.5, y: 1.2, z: -6.0 },
  { x: 9.2, y: 1.4, z: -7.5 },
  { x: -7.0, y: 1.6, z: 5.0 },
  { x: 7.5, y: 1.3, z: 4.5 },
  { x: 0.0, y: 1.9, z: -12.5 },
] as const;

export interface StormSkyHazardStepResult {
  next: Act4SkyState;
  tornByLightning: boolean;
}

export function stepStormSkyHazard(
  params: {
    state: Act4SkyState;
    wetness: number;
    lightningPulse: boolean;
    underShelterLeaf: boolean;
  },
  out?: StormSkyHazardStepResult,
): StormSkyHazardStepResult {
  const { state, lightningPulse, underShelterLeaf } = params;
  if (!lightningPulse || underShelterLeaf || state.moonCaughtThread) {
    if (out) {
      state.underShelterLeaf = underShelterLeaf;
      out.next = state;
      out.tornByLightning = false;
      return out;
    }
    return {
      next: state.underShelterLeaf === underShelterLeaf ? state : { ...state, underShelterLeaf },
      tornByLightning: false,
    };
  }
  const nextIntegrity = Math.max(0.18, Math.round((state.sailIntegrity - 0.34) * 100) / 100);
  const torn = nextIntegrity < state.sailIntegrity;
  if (out) {
    state.sailIntegrity = nextIntegrity;
    state.underShelterLeaf = underShelterLeaf;
    out.next = state;
    out.tornByLightning = torn;
    return out;
  }
  return {
    next: {
      ...state,
      sailIntegrity: nextIntegrity,
      underShelterLeaf,
    },
    tornByLightning: torn,
  };
}

export function stepShadowZereshekCounter(
  state: Act4SkyState,
  index: 0 | 1 | 2 | 3 | 4,
): { next: Act4SkyState; allFiveDone: boolean } {
  if (state.zereshkiUnwoven[index]) {
    return {
      next: state,
      allFiveDone: state.zereshkiUnwoven.every(Boolean),
    };
  }
  const nextArr: [boolean, boolean, boolean, boolean, boolean] = [
    ...state.zereshkiUnwoven,
  ] as [boolean, boolean, boolean, boolean, boolean];
  nextArr[index] = true;
  const allFiveDone = nextArr.every(Boolean);
  return {
    next: {
      ...state,
      zereshkiUnwoven: nextArr,
      lastStitchReady: allFiveDone,
      shadowPhase: allFiveDone ? 'last_stitch' : 'five_counters',
    },
    allFiveDone,
  };
}

export function stepLastStitchRelease(
  state: Act4SkyState,
  patternMemoryCount: number,
): { next: Act4SkyState; justHealedMoon: boolean } {
  if (!state.lastStitchReady || state.moonCaughtThread) {
    return { next: state, justHealedMoon: false };
  }
  // Pattern memory empowers the final stitch, and the Moon catches the thread when Pavutin lets go
  if (patternMemoryCount < 1) {
    return { next: state, justHealedMoon: false };
  }
  return {
    next: {
      ...state,
      moonCaughtThread: true,
      shadowPhase: 'healed',
    },
    justHealedMoon: true,
  };
}

export const CAMPAIGN_CHRONICLE_IDS = [
  'act2_sail_flight',
  'act2_kosoy_otrok',
  'act2_false_fly',
  'act2_field_pattern',
  'act3_violin_darkness',
  'act3_aranea_wax',
  'act3_queen_sleep',
  'act3_uspokh_confess',
  'act4_lunar_seams',
  'act4_shadow_healed',
] as const;

export function computeCampaignChronicles(params: {
  chapter: ChapterPhase;
  act2State: Act2FieldState;
  act3State: Act3NestState;
  act4State: Act4SkyState;
  patternMemory: PatternMemoryState;
}): string[] {
  const { act2State, act3State, act4State, patternMemory } = params;
  const act = getActForChapter(params.chapter);
  const out: string[] = [];
  if (act !== 'act1' || patternMemory.greatPatterns[0]) {
    if (act === 'act2' || act === 'act3' || act === 'act4' || act === 'epilogue') {
      out.push('act2_sail_flight');
    }
  }
  if (act2State.mowerStalledInDitch || act === 'act3' || act === 'act4' || act === 'epilogue') {
    out.push('act2_kosoy_otrok');
  }
  if (act2State.falseFlyUnmasked || act === 'act3' || act === 'act4' || act === 'epilogue') {
    out.push('act2_false_fly');
  }
  if (patternMemory.greatPatterns[1] || act === 'act3' || act === 'act4' || act === 'epilogue') {
    out.push('act2_field_pattern');
  }
  if (act3State.soundNotesPlucked > 0 || params.chapter === 'ch8_wasp_nest' || act === 'act4' || act === 'epilogue') {
    out.push('act3_violin_darkness');
  }
  if (act3State.araneaFreed || act === 'act4' || act === 'epilogue') {
    out.push('act3_aranea_wax');
  }
  if (act3State.queenDormantLulled || act === 'act4' || act === 'epilogue') {
    out.push('act3_queen_sleep');
  }
  if (patternMemory.greatPatterns[2] || act === 'act4' || act === 'epilogue') {
    out.push('act3_uspokh_confess');
  }
  if (act4State.lunarSeamsDone > 0 || act === 'epilogue') {
    out.push('act4_lunar_seams');
  }
  if (act4State.moonCaughtThread || act === 'epilogue') {
    out.push('act4_shadow_healed');
  }
  return out;
}

// ---------------------------------------------------------------------------
// 4 LARGE STORY EXPANSIONS (Greenhouse, Underhive, Memory Hollow, Winter Canopy)
// ---------------------------------------------------------------------------

export const GREENHOUSE_PRISM_SPOTS: readonly Vec3[] = [
  { x: -4.8, y: 0.9, z: -4.5 },
  { x: 4.8, y: 0.9, z: -4.5 },
  { x: 0.0, y: 1.2, z: -12.4 },
] as const;

export const GREENHOUSE_VERZIL_CLUE_POS: Vec3 = { x: -3.2, y: 0.25, z: 2.8 };

export const INITIAL_GREENHOUSE_STATE: GreenhouseState = {
  prismsAligned: [false, false, false],
  verzilClueFound: false,
  falseFlyTrailTracked: false,
  mothNotesFound: 0,
  completed: false,
};

export function stepGreenhousePrism(
  state: GreenhouseState,
  index: 0 | 1 | 2,
): { next: GreenhouseState; newlyAligned: boolean; allDone: boolean } {
  if (state.prismsAligned[index]) {
    const allDone = state.prismsAligned.every(Boolean);
    return { next: state, newlyAligned: false, allDone };
  }
  const nextPrisms: [boolean, boolean, boolean] = [...state.prismsAligned] as [
    boolean,
    boolean,
    boolean,
  ];
  nextPrisms[index] = true;
  const allDone = nextPrisms.every(Boolean);
  const completed = allDone && (state.verzilClueFound || state.falseFlyTrailTracked);
  return {
    next: {
      ...state,
      prismsAligned: nextPrisms,
      completed: state.completed || completed,
    },
    newlyAligned: true,
    allDone,
  };
}

export const UNDERHIVE_VENT_SPOTS: readonly Vec3[] = [
  { x: -6.2, y: 0.9, z: -1.8 },
  { x: 6.2, y: 0.9, z: -2.2 },
  { x: 0.0, y: 1.4, z: -6.8 },
] as const;

export const UNDERHIVE_SHRINE_POS: Vec3 = { x: -4.4, y: 0.5, z: -10.4 };
export const UNDERHIVE_QUEEN_POS: Vec3 = { x: 0.2, y: 0.6, z: -13.6 };

export const INITIAL_UNDERHIVE_STATE: UnderhiveState = {
  ventsMuffled: [false, false, false],
  araneaSnareCharged: false,
  queenCalmProgress: 0,
  rebellionPhase: 'catacombs',
  endingChoice: 'none',
  hiveAlert: 0,
  completed: false,
};

export function stepUnderhiveVent(
  state: UnderhiveState,
  index: 0 | 1 | 2,
): { next: UnderhiveState; newlyMuffled: boolean; allVentsMuffled: boolean } {
  if (state.ventsMuffled[index]) {
    const allVentsMuffled = state.ventsMuffled.every(Boolean);
    return { next: state, newlyMuffled: false, allVentsMuffled };
  }
  const nextVents: [boolean, boolean, boolean] = [...state.ventsMuffled] as [
    boolean,
    boolean,
    boolean,
  ];
  nextVents[index] = true;
  const allVentsMuffled = nextVents.every(Boolean);
  return {
    next: {
      ...state,
      ventsMuffled: nextVents,
      rebellionPhase: allVentsMuffled && state.rebellionPhase === 'catacombs'
        ? 'throne'
        : state.rebellionPhase,
    },
    newlyMuffled: true,
    allVentsMuffled,
  };
}

export function stepQueenRebellion(params: {
  state: UnderhiveState;
  snareCastNearQueen: boolean;
  araneaAssisted: boolean;
  dt: number;
  loudMoveNearQueen: boolean;
}): { next: UnderhiveState; justCalmed: boolean } {
  const { state, snareCastNearQueen, araneaAssisted, dt, loudMoveNearQueen } = params;
  if (state.rebellionPhase === 'resolved') {
    return { next: state, justCalmed: false };
  }
  let calm = state.queenCalmProgress;
  let alert = state.hiveAlert;
  if (snareCastNearQueen) {
    calm = Math.min(1, calm + (araneaAssisted ? 0.52 : 0.34));
    alert = Math.max(0, alert - 0.3);
  }
  if (dt > 0) {
    if (loudMoveNearQueen) {
      alert = Math.min(1, alert + 0.28 * dt);
    } else {
      alert = Math.max(0, alert - 0.18 * dt);
    }
  }
  const roundedCalm = Math.round(calm * 1000) / 1000;
  const roundedAlert = Math.round(alert * 1000) / 1000;
  const justCalmed = state.queenCalmProgress < 1 && roundedCalm >= 1;
  return {
    next: {
      ...state,
      araneaSnareCharged: state.araneaSnareCharged || araneaAssisted,
      queenCalmProgress: roundedCalm,
      hiveAlert: roundedAlert,
      rebellionPhase:
        roundedCalm >= 1 && state.rebellionPhase === 'catacombs'
          ? 'throne'
          : state.rebellionPhase,
    },
    justCalmed,
  };
}

export function applyUnderhiveEnding(
  state: UnderhiveState,
  choice: 'pact' | 'seal',
): UnderhiveState {
  return {
    ...state,
    queenCalmProgress: 1,
    rebellionPhase: 'resolved',
    endingChoice: choice,
    hiveAlert: 0,
    completed: true,
  };
}

export const MEMORY_TRIAL_SPOTS = {
  wind: { x: -7.2, y: 0.7, z: -2.5 },
  mirror: { x: 7.2, y: 0.7, z: -2.5 },
  violin: { x: -5.4, y: 0.9, z: -10.8 },
  air: { x: 5.4, y: 0.9, z: -10.8 },
} as const;

export const INITIAL_MEMORY_STATE: MemoryTrialState = {
  vortexTrialDone: false,
  mirrorTrialDone: false,
  violinTrialDone: false,
  airborneTrialDone: false,
  dualEchoStacks: 0,
  uspokhMemoryUnlocked: false,
  completed: false,
};

export function stepMemoryTrial(
  state: MemoryTrialState,
  trial: 'vortex' | 'mirror' | 'violin' | 'airborne',
): { next: MemoryTrialState; newlyCompletedTrial: boolean; allTrialsDone: boolean } {
  let alreadyDone = false;
  let next = { ...state };
  if (trial === 'vortex') {
    alreadyDone = state.vortexTrialDone;
    next.vortexTrialDone = true;
  } else if (trial === 'mirror') {
    alreadyDone = state.mirrorTrialDone;
    next.mirrorTrialDone = true;
  } else if (trial === 'violin') {
    alreadyDone = state.violinTrialDone;
    next.violinTrialDone = true;
  } else {
    alreadyDone = state.airborneTrialDone;
    next.airborneTrialDone = true;
  }
  const allTrialsDone =
    next.vortexTrialDone &&
    next.mirrorTrialDone &&
    next.violinTrialDone &&
    next.airborneTrialDone;
  if (!alreadyDone) {
    next.dualEchoStacks = Math.min(4, next.dualEchoStacks + 1);
  }
  if (allTrialsDone) {
    next.uspokhMemoryUnlocked = true;
    next.completed = true;
  }
  return {
    next,
    newlyCompletedTrial: !alreadyDone,
    allTrialsDone,
  };
}

export function computeDualAnchorEchoBonus(state: MemoryTrialState): {
  echoSilkRefund: number;
  cooldownReductionScale: number;
} {
  const stacks = Math.max(0, Math.min(4, state.dualEchoStacks));
  return {
    echoSilkRefund: stacks * 2,
    cooldownReductionScale: Math.max(0.55, 1 - stacks * 0.1),
  };
}

export const WINTER_BRAZIER_SPOTS: readonly Vec3[] = [
  { x: -6.8, y: 0.4, z: -1.8 },
  { x: 6.8, y: 0.4, z: -2.4 },
  { x: 0.0, y: 0.5, z: -8.8 },
] as const;

export const WINTER_CROWN_STAR_SPOTS: readonly Vec3[] = [
  { x: 0.0, y: 0.8, z: -15.6 }, // North (Sky)
  { x: 4.8, y: 0.8, z: -12.4 }, // East (Thicket)
  { x: 0.0, y: 0.8, z: -9.6 },  // South (Hollow)
  { x: -4.8, y: 0.8, z: -12.4 }, // West (Fields)
] as const;

export const INITIAL_WINTER_STATE: WinterCanopyState = {
  frostLevel: 0.12,
  nearAmberBrazier: false,
  braziersLit: [false, false, false],
  crownStarsWoven: [false, false, false, false],
  cometBeamRestored: false,
  winterPeaceUnlocked: false,
};

export interface WinterFrostStepResult {
  next: WinterCanopyState;
  frostWarningTriggered: boolean;
}

export function stepWinterFrostThermal(
  params: {
    state: WinterCanopyState;
    nearBrazier: boolean;
    weather: WeatherState;
    windStrength: number;
    dt: number;
  },
  out?: WinterFrostStepResult,
): WinterFrostStepResult {
  const { state, nearBrazier, weather, windStrength, dt } = params;
  if (dt <= 0) {
    if (out) {
      out.next = state;
      out.frostWarningTriggered = false;
      return out;
    }
    return { next: state, frostWarningTriggered: false };
  }
  const thawRate = state.winterPeaceUnlocked ? -0.35 : nearBrazier ? -0.38 : 0;
  const chillRate =
    state.winterPeaceUnlocked || nearBrazier
      ? 0
      : (weather === 'stormy' ? 0.085 : weather === 'gusty' ? 0.055 : 0.028) *
        (0.75 + Math.min(1, windStrength) * 0.55);
  const delta = (thawRate + chillRate) * dt;
  const nextFrost = Math.max(0, Math.min(1, Math.round((state.frostLevel + delta) * 1000) / 1000));
  const warning = state.frostLevel < 0.72 && nextFrost >= 0.72;

  if (out) {
    state.frostLevel = nextFrost;
    state.nearAmberBrazier = nearBrazier;
    out.next = state;
    out.frostWarningTriggered = warning;
    return out;
  }
  return {
    next: {
      ...state,
      frostLevel: nextFrost,
      nearAmberBrazier: nearBrazier,
    },
    frostWarningTriggered: warning,
  };
}

export function computeFrostMoveScale(frostLevel: number): number {
  const clamped = Math.max(0, Math.min(1, frostLevel));
  if (clamped <= 0.35) return 1.0;
  return Math.max(0.68, 1.0 - ((clamped - 0.35) / 0.65) * 0.32);
}

export function computeWinterSailUpdraft(params: {
  isWinter: boolean;
  nearUpdraft: boolean;
  isSailGliding: boolean;
  windStrength: number;
  dt: number;
}): number {
  if (!params.isWinter || !params.nearUpdraft || !params.isSailGliding || params.dt <= 0) {
    return 0;
  }
  return (4.6 + Math.min(1, params.windStrength) * 2.4) * params.dt;
}

export function stepWinterCrownStar(
  state: WinterCanopyState,
  index: 0 | 1 | 2 | 3,
): { next: WinterCanopyState; newlyWoven: boolean; allCrownComplete: boolean } {
  if (state.crownStarsWoven[index]) {
    const allDone = state.crownStarsWoven.every(Boolean);
    return { next: state, newlyWoven: false, allCrownComplete: allDone };
  }
  const nextStars: [boolean, boolean, boolean, boolean] = [
    ...state.crownStarsWoven,
  ] as [boolean, boolean, boolean, boolean];
  nextStars[index] = true;
  const allDone = nextStars.every(Boolean);
  return {
    next: {
      ...state,
      crownStarsWoven: nextStars,
      cometBeamRestored: state.cometBeamRestored || allDone,
      winterPeaceUnlocked: state.winterPeaceUnlocked || allDone,
      frostLevel: allDone ? 0 : state.frostLevel,
    },
    newlyWoven: true,
    allCrownComplete: allDone,
  };
}

export const EXPANSION_CHRONICLE_IDS = [
  'exp_greenhouse_prisms',
  'exp_greenhouse_verzil',
  'exp_underhive_vents',
  'exp_underhive_rebellion',
  'exp_memory_trials',
  'exp_winter_comet',
] as const;

export function computeExpansionChronicles(params: {
  greenhouseState: GreenhouseState;
  underhiveState: UnderhiveState;
  memoryState: MemoryTrialState;
  winterState: WinterCanopyState;
}): string[] {
  const { greenhouseState, underhiveState, memoryState, winterState } = params;
  const out: string[] = [];
  if (greenhouseState.prismsAligned.some(Boolean) || greenhouseState.completed) {
    out.push('exp_greenhouse_prisms');
  }
  if (greenhouseState.verzilClueFound || greenhouseState.falseFlyTrailTracked) {
    out.push('exp_greenhouse_verzil');
  }
  if (underhiveState.ventsMuffled.some(Boolean) || underhiveState.rebellionPhase !== 'catacombs') {
    out.push('exp_underhive_vents');
  }
  if (underhiveState.completed || underhiveState.endingChoice !== 'none') {
    out.push('exp_underhive_rebellion');
  }
  if (memoryState.dualEchoStacks > 0 || memoryState.completed) {
    out.push('exp_memory_trials');
  }
  if (winterState.braziersLit.some(Boolean) || winterState.winterPeaceUnlocked) {
    out.push('exp_winter_comet');
  }
  return out;
}

export function isOverPondWater(
  x: number,
  z: number,
  realm: ActRealm,
  bridgeHeight: number | null = null,
): boolean {
  if (realm !== 'hollow') return false;
  if (bridgeHeight !== null && bridgeHeight > POND_WATER_Y + 0.14) {
    return false;
  }
  const dx = (x + 10.2) / 5.2;
  const dz = (z + 0.6) / 7.5;
  if (dx * dx + dz * dz > 1.0) return false;
  return groundHeightAt(x, z, realm) < POND_WATER_Y + 0.04;
}

export interface TerrainSlopeAngles {
  pitch: number;
  roll: number;
}

export function computeTerrainSlopeAngles(
  x: number,
  z: number,
  yaw: number,
  colliders: ObstacleCollider[],
  out: TerrainSlopeAngles = { pitch: 0, roll: 0 },
  realm: ActRealm = 'hollow',
): TerrainSlopeAngles {
  const step = 0.28;
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  const rx = Math.cos(yaw);
  const rz = -Math.sin(yaw);

  const hFront = computeSurfaceHeight(x + fx * step, z + fz * step, colliders, realm);
  const hBack = computeSurfaceHeight(x - fx * step, z - fz * step, colliders, realm);
  const hRight = computeSurfaceHeight(x + rx * step, z + rz * step, colliders, realm);
  const hLeft = computeSurfaceHeight(x - rx * step, z - rz * step, colliders, realm);

  const rawPitch = Math.atan2(hBack - hFront, step * 2);
  const rawRoll = Math.atan2(hRight - hLeft, step * 2);

  out.pitch = Math.max(-0.45, Math.min(0.45, rawPitch));
  out.roll = Math.max(-0.42, Math.min(0.42, rawRoll));
  return out;
}

export interface SpiderBiomechanicsInput {
  elapsed: number;
  isMoving: boolean;
  isSprinting: boolean;
  isGrounded: boolean;
  velY: number;
  yawRate: number;
  terrainPitch: number;
  terrainRoll: number;
  isSwimming: boolean;
  isSailGliding: boolean;
  isFencing: boolean;
  combatBlend: number;
  shootRecoil: number;
  fearIntensity: number;
  isSpeaking: boolean;
  nearAnchor: boolean;
  gazeYawDelta: number;
  gazePitchDelta: number;
  squashY?: number;
}

export interface SpiderBiomechanicsOutput {
  gaitFreq: number;
  strideAmp: number;
  turnBankRoll: number;
  forwardPitch: number;
  swimFactor: number;
  fencingFactor: number;
  shootKick: number;
  blinkWeight: number;
  gazeYaw: number;
  gazePitch: number;
  lipAperture: number;
  fingerCurl: number;
  browTilt: number;
  sailFlex: number;
  parryArc: number;
  abdomenYawLag: number;
  abdomenRollLag: number;
  landingFlex: number;
  turnSpinBias: number;
}

export function computeSpiderBiomechanics(
  input: SpiderBiomechanicsInput,
  out: SpiderBiomechanicsOutput = {
    gaitFreq: 8.5,
    strideAmp: 0.34,
    turnBankRoll: 0,
    forwardPitch: 0,
    swimFactor: 0,
    fencingFactor: 0,
    shootKick: 0,
    blinkWeight: 0,
    gazeYaw: 0,
    gazePitch: 0,
    lipAperture: 0,
    fingerCurl: 0,
    browTilt: 0,
    sailFlex: 0,
    parryArc: 0,
    abdomenYawLag: 0,
    abdomenRollLag: 0,
    landingFlex: 0,
    turnSpinBias: 0,
  },
): SpiderBiomechanicsOutput {
  const {
    elapsed,
    isMoving,
    isSprinting,
    isGrounded,
    velY,
    yawRate,
    terrainPitch,
    terrainRoll,
    isSwimming,
    isSailGliding,
    isFencing,
    combatBlend,
    shootRecoil,
    fearIntensity,
    isSpeaking,
    nearAnchor,
    gazeYawDelta,
    gazePitchDelta,
    squashY = 1,
  } = input;

  const swimFactor = isSwimming ? 1 : 0;
  const fencingFactor = isFencing ? 1 : Math.min(1, combatBlend * 0.72);
  const shootKick = Math.max(0, Math.min(1, shootRecoil));

  const slopeEffort =
    isGrounded && !isSwimming ? Math.min(1, Math.max(0, Math.abs(terrainPitch) - 0.12) / 0.33) : 0;
  const baseFreq = isSwimming
    ? 6.4
    : isSprinting
      ? 12.8
      : isMoving
        ? 8.5
        : 2.2;
  out.gaitFreq = baseFreq * (isMoving && !isSwimming ? 1 + slopeEffort * 0.12 : 1);
  const baseStride = isSwimming
    ? 0.56
    : isSprinting
      ? 0.48
      : isMoving
        ? 0.34
        : 0.05;
  out.strideAmp = baseStride * (isMoving && !isSwimming ? 1 - slopeEffort * 0.16 : 1);

  const rawTurnBank = Math.max(-0.34, Math.min(0.34, -yawRate * 0.095));
  out.turnBankRoll =
    rawTurnBank * (isSailGliding ? 1.45 : isSprinting ? 1.2 : 0.85) +
    (isGrounded && !isSwimming ? terrainRoll * 0.78 : 0);

  if (!isGrounded && !isSwimming) {
    const airPitch = isSailGliding
      ? Math.max(-0.24, Math.min(0.18, -velY * 0.032 - 0.08))
      : Math.max(-0.32, Math.min(0.32, -velY * 0.048));
    out.forwardPitch = airPitch - shootKick * 0.22;
  } else {
    const runLean = isMoving ? (isSprinting ? 0.14 : 0.05) : 0;
    const swimBobPitch = isSwimming ? Math.sin(elapsed * 4.2) * 0.05 - 0.04 : 0;
    out.forwardPitch =
      (isSwimming ? swimBobPitch : terrainPitch * 0.82) +
      runLean -
      combatBlend * 0.14 -
      shootKick * 0.22;
  }

  out.swimFactor = swimFactor;
  out.fencingFactor = fencingFactor;
  out.shootKick = shootKick;

  // Natural rhythmic blinking every ~3.8s (~0.15s close/open), reduced during high predator alertness
  const blinkCycle = elapsed % 3.85;
  let blinkWeight = 0;
  if (blinkCycle < 0.16 && fearIntensity < 0.78) {
    blinkWeight = Math.sin((blinkCycle / 0.16) * Math.PI);
  }
  out.blinkWeight = blinkWeight;

  const gazeStab = isSprinting && isMoving ? 0.75 : 1;
  out.gazeYaw = Math.max(-0.35, Math.min(0.35, gazeYawDelta * gazeStab));
  out.gazePitch = Math.max(-0.26, Math.min(0.26, gazePitchDelta * gazeStab));

  const speechCadence = isSpeaking
    ? 0.35 + Math.abs(Math.sin(elapsed * 13.5)) * 0.55 * (0.65 + 0.35 * Math.cos(elapsed * 4.7))
    : 0.08 + Math.abs(Math.sin(elapsed * 2.1)) * 0.1;
  out.lipAperture = Math.min(1, speechCadence + fearIntensity * 0.24);

  const weaveFinger = nearAnchor ? 0.52 + Math.sin(elapsed * 7.8) * 0.32 : 0;
  const fenceFinger = fencingFactor * (0.45 + Math.sin(elapsed * 11.2) * 0.25);
  const speakFinger = isSpeaking ? 0.28 + Math.sin(elapsed * 5.6) * 0.22 : 0;
  const fearGuard =
    fearIntensity > 0.3
      ? Math.min(1, (fearIntensity - 0.3) / 0.7) * (0.35 + 0.12 * Math.sin(elapsed * 9.2))
      : 0;
  out.fingerCurl = Math.max(
    0,
    Math.min(1, Math.max(weaveFinger, fenceFinger, speakFinger, fearGuard)),
  );

  // Expressive brow tilt (-0.25 calm curious lift to +0.34 focused combat/fear furrow)
  out.browTilt = Math.max(
    -0.25,
    Math.min(
      0.34,
      fearIntensity * 0.22 +
        combatBlend * 0.18 +
        fencingFactor * 0.12 -
        (nearAnchor ? 0.14 : 0) -
        (isSpeaking ? Math.sin(elapsed * 4.2) * 0.08 : 0),
    ),
  );

  // Sail rib wave flex & fencing silk crescent arc flare
  out.sailFlex = isSailGliding
    ? Math.sin(elapsed * 10.5) * 0.14 + Math.min(0.18, Math.abs(rawTurnBank) * 0.4)
    : 0;
  out.parryArc = isFencing
    ? Math.max(0, Math.min(1, 0.72 + Math.sin(elapsed * 16) * 0.28))
    : 0;

  const lagGain = isSailGliding ? 0.11 : isSprinting ? 0.092 : 0.075;
  out.abdomenYawLag = Math.max(-0.26, Math.min(0.26, -yawRate * lagGain));
  out.abdomenRollLag = Math.max(-0.18, Math.min(0.18, yawRate * 0.055));

  // 8-leg suspension flexion under landing compression & differential counter-step bias for pivoting
  out.landingFlex = isGrounded && !isSwimming
    ? Math.max(0, Math.min(1, (1 - squashY) / 0.28))
    : 0;
  out.turnSpinBias = Math.max(-1, Math.min(1, yawRate * 0.28));

  return out;
}

export interface NpcKinematicsInput {
  elapsed: number;
  state: WaspState;
  headTargetRelYaw: number;
  headTargetRelPitch: number;
  verzilStridePhase: number;
  windStrength: number;
}

export interface NpcKinematicsOutput {
  waspHeadYaw: number;
  waspHeadPitch: number;
  waspLegCurl: number;
  waspBankRoll: number;
  verzilArmSwingL: number;
  verzilArmSwingR: number;
  verzilStrideLift: number;
}

export function computeNpcKinematics(
  input: NpcKinematicsInput,
  out: NpcKinematicsOutput = {
    waspHeadYaw: 0,
    waspHeadPitch: 0,
    waspLegCurl: 0,
    waspBankRoll: 0,
    verzilArmSwingL: 0,
    verzilArmSwingR: 0,
    verzilStrideLift: 0,
  },
): NpcKinematicsOutput {
  const { elapsed, state, headTargetRelYaw, headTargetRelPitch, verzilStridePhase, windStrength } =
    input;
  out.waspHeadYaw = Math.max(-0.55, Math.min(0.55, headTargetRelYaw));
  out.waspHeadPitch = Math.max(-0.42, Math.min(0.42, headTargetRelPitch));

  if (state === 'perch') {
    out.waspLegCurl = 0.08 + Math.sin(elapsed * 3.1) * 0.05;
    out.waspBankRoll = Math.sin(elapsed * 1.4) * 0.04;
  } else if (state === 'dive') {
    out.waspLegCurl = -0.38;
    out.waspBankRoll = Math.sin(elapsed * 7.2) * 0.16;
  } else {
    out.waspLegCurl = 0.26 + Math.sin(elapsed * 5.4) * 0.09;
    out.waspBankRoll = Math.sin(elapsed * 2.2) * (0.12 + windStrength * 0.1);
  }

  out.verzilArmSwingL = Math.sin(verzilStridePhase) * 0.42;
  out.verzilArmSwingR = -Math.sin(verzilStridePhase) * 0.42;
  out.verzilStrideLift = Math.max(0, Math.cos(verzilStridePhase)) * 0.95;

  return out;
}

/**
 * Returns IDs of low ground webs threatened by Verzil giant footsteps when neither sheltered under a leaf
 * nor built above path stomp clearance.
 */
export function findVerzilTrampledPatternIds(params: {
  patterns: WovenPattern[];
  bootPositions: readonly { x: number; z: number }[];
  shelterRadius?: number;
  trampleRadius?: number;
  outHitIds?: string[];
}): string[] {
  const { patterns, bootPositions, trampleRadius = 2.0, outHitIds } = params;
  const hit = outHitIds ?? [];
  hit.length = 0;
  const trampleRadiusSq = trampleRadius * trampleRadius;
  for (let i = 0; i < patterns.length; i++) {
    const p = patterns[i];
    if (p.shape === 'fan' || p.shape === 'snare') continue;
    let nearBoot = false;
    for (let bi = 0; bi < bootPositions.length; bi++) {
      const b = bootPositions[bi];
      const dx = p.center.x - b.x;
      const dz = p.center.z - b.z;
      if (dx * dx + dz * dz < trampleRadiusSq) {
        nearBoot = true;
        break;
      }
    }
    if (!nearBoot) continue;
    // Elevated bridge webs (>= 1.05m above terrain) clear low giant boots
    if (p.center.y - groundHeightAt(p.center.x, p.center.z, 'fields') >= 1.05) continue;
    hit.push(p.id);
  }
  return hit;
}

export function shouldConfirmDestructiveMenuAction(params: {
  action: 'menu' | 'restart' | 'new_game' | 'switch_act';
  screen: 'title' | 'playing' | 'paused' | 'gameover';
  hasSuspendedBattle: boolean;
}): boolean {
  const { action, screen, hasSuspendedBattle } = params;
  // Returning to Main Menu from Pause or HUD preserves suspendedBattle -> always instant 1-click
  if (action === 'menu') return false;
  if (action === 'restart') return screen === 'paused';
  return hasSuspendedBattle;
}

/**
 * Clamps and monotonically advances resource initialization progress [0..1].
 */
export function clampLoadProgress(value: number, prevProgress = 0): number {
  if (!Number.isFinite(value)) return Math.max(0, Math.min(1, prevProgress));
  const clamped = Math.max(0, Math.min(1, value));
  return Math.max(Math.max(0, Math.min(1, prevProgress)), clamped);
}

/**
 * Tactile Hit-Stop dilation solver: instead of hard-freezing simulation or desyncing UI timers,
 * slows physics/entity deltaTime down to `0.08x` for 50-100ms on heavy impacts or parries.
 */
export interface HitstopStepResult {
  nextTimer: number;
  timeScale: number;
}

export function stepHitstopTimeScale(
  hitstopTimer: number,
  dt: number,
  reducedEffects: boolean,
  out?: HitstopStepResult,
): HitstopStepResult {
  const res: HitstopStepResult = out ?? { nextTimer: 0, timeScale: 1 };
  if (reducedEffects || hitstopTimer <= 0) {
    res.nextTimer = 0;
    res.timeScale = 1;
    return res;
  }
  res.nextTimer = Math.max(0, hitstopTimer - Math.max(0, dt));
  res.timeScale = 0.08;
  return res;
}

export interface CameraShakeOffset {
  posX: number;
  posY: number;
  posZ: number;
  rotZ: number;
  rotX: number;
}

/**
 * Deterministic multi-frequency damped positional & rotational camera shake solver
 * scaled by quadratic `trauma^2` plus mild proximity fear tremor.
 */
export function computeCameraShakeOffset(
  trauma: number,
  elapsed: number,
  reducedEffects: boolean,
  fear: number,
  out: CameraShakeOffset = { posX: 0, posY: 0, posZ: 0, rotZ: 0, rotX: 0 },
): CameraShakeOffset {
  if (reducedEffects) {
    out.posX = 0;
    out.posY = 0;
    out.posZ = 0;
    out.rotZ = 0;
    out.rotX = 0;
    return out;
  }
  const clampedTrauma = Math.max(0, Math.min(1, trauma));
  const shakeSq = clampedTrauma * clampedTrauma;
  const fearTremor = fear > 25 ? ((fear - 25) / 75) * 0.018 : 0;
  const ampPos = shakeSq * 0.24 + fearTremor;

  out.posX = (Math.sin(elapsed * 43.7) * 0.65 + Math.cos(elapsed * 71.3) * 0.35) * ampPos;
  out.posY = (Math.cos(elapsed * 49.1) * 0.65 + Math.sin(elapsed * 83.9) * 0.35) * ampPos;
  out.posZ = Math.sin(elapsed * 37.9 + 1.1) * ampPos * 0.45;
  out.rotZ = (Math.sin(elapsed * 33.4) * 0.7 + Math.cos(elapsed * 61.2) * 0.3) * shakeSq * 0.036;
  out.rotX = (Math.cos(elapsed * 39.2) * 0.6 + Math.sin(elapsed * 54.8) * 0.4) * shakeSq * 0.022;
  return out;
}

/**
 * Computes subtle tactile FOV breath during sprint, silk-dash, or sail glide
 * while remaining locked to baseFov when reducedEffects is enabled.
 */
export function computeDynamicCameraFov(params: {
  baseFov: number;
  isSprinting: boolean;
  isDashing: boolean;
  isSailGliding: boolean;
  reducedEffects: boolean;
}): number {
  const { baseFov, isSprinting, isDashing, isSailGliding, reducedEffects } = params;
  if (reducedEffects) return baseFov;
  let boost = 0;
  if (isDashing) {
    boost = 3.2;
  } else if (isSailGliding) {
    boost = 2.4;
  } else if (isSprinting) {
    boost = 1.6;
  }
  return baseFov + boost;
}

export interface NearMissAirWakeResult {
  clothWake: number;
  cameraTraumaFloor: number;
}

/**
 * Computes non-lethal aerodynamic wake intensity for Pavutin's silk cloth and
 * subtle camera tremble when heavy threats (wasp dive, mower, Verzil boots) pass close by.
 */
export function computeNearMissAirWake(
  params: {
    spiderPos: Vec3;
    waspPos: Vec3;
    waspActive: boolean;
    mowerPos: Vec3;
    mowerActive: boolean;
    bootPositions: readonly { x: number; z: number }[];
    bootActive: boolean;
    reducedEffects: boolean;
  },
  out: NearMissAirWakeResult = { clothWake: 0, cameraTraumaFloor: 0 },
): NearMissAirWakeResult {
  let wake = 0;
  const { spiderPos, waspPos, waspActive, mowerPos, mowerActive, bootPositions, bootActive, reducedEffects } = params;

  if (waspActive) {
    const dx = spiderPos.x - waspPos.x;
    const dy = spiderPos.y - waspPos.y;
    const dz = spiderPos.z - waspPos.z;
    const distSq = dx * dx + dy * dy + dz * dz;
    if (distSq < 4.2 * 4.2) {
      const w = 1 - Math.sqrt(distSq) / 4.2;
      if (w > wake) wake = w;
    }
  }

  if (mowerActive) {
    const dx = spiderPos.x - mowerPos.x;
    const dz = spiderPos.z - mowerPos.z;
    const distSq = dx * dx + dz * dz;
    if (distSq < 4.8 * 4.8) {
      const w = 1 - Math.sqrt(distSq) / 4.8;
      if (w > wake) wake = w;
    }
  }

  if (bootActive) {
    const bootRadiusSq = 4.4 * 4.4;
    for (let i = 0; i < bootPositions.length; i++) {
      const b = bootPositions[i];
      const dx = spiderPos.x - b.x;
      const dz = spiderPos.z - b.z;
      const distSq = dx * dx + dz * dz;
      if (distSq < bootRadiusSq) {
        const w = (1 - Math.sqrt(distSq) / 4.4) * 0.85;
        if (w > wake) wake = w;
      }
    }
  }

  out.clothWake = Math.min(1, wake * 0.9);
  out.cameraTraumaFloor = reducedEffects ? 0 : Math.min(0.16, wake * 0.16);
  return out;
}

export interface EnvironmentLightEnvelope {
  moonKeyBoost: number;
  dewShimmerBoost: number;
  beamOpacity: number;
}

/**
 * Computes atmospheric lunar beam opacity, web/anchor dew shimmer, and Act IV
 * double-peak lightning sky illumination with zero heap allocation.
 */
export function computeEnvironmentLightEnvelope(
  params: {
    lightningFlashSec: number;
    moonRestored: number;
    windStrength: number;
    elapsed: number;
    reducedEffects: boolean;
  },
  out: EnvironmentLightEnvelope = { moonKeyBoost: 0, dewShimmerBoost: 0, beamOpacity: 0.036 },
): EnvironmentLightEnvelope {
  const { lightningFlashSec, moonRestored, windStrength, elapsed, reducedEffects } = params;
  const clampedMoon = Math.max(0, Math.min(1, moonRestored));
  const clampedWind = Math.max(0, Math.min(1.5, windStrength));
  const flashPhase = Math.max(0, Math.min(1, lightningFlashSec / 0.65));

  // Sharp double-peak lightning envelope (primary arc + secondary flicker)
  const lightningCurve =
    flashPhase > 0
      ? Math.pow(flashPhase, 1.5) * (0.72 + 0.28 * Math.sin(flashPhase * Math.PI * 5.0))
      : 0;
  const flashCap = reducedEffects ? 0.35 : 2.15;
  const lightningBoost = Math.max(0, lightningCurve) * flashCap;

  out.moonKeyBoost = clampedMoon * 0.36 + lightningBoost;
  out.dewShimmerBoost =
    clampedMoon * 0.14 +
    Math.sin(elapsed * 2.4 + clampedWind * 1.8) * (0.04 + clampedWind * 0.045) +
    lightningBoost * 0.24;
  out.beamOpacity =
    0.032 +
    clampedMoon * 0.014 +
    Math.sin(elapsed * 0.55) * (0.01 + clampedWind * 0.005) +
    lightningBoost * 0.022;
  return out;
}

