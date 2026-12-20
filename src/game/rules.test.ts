import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { SilkClothSim } from './clothPhysics';
import { getTranslations, isRtlLanguage, LANGUAGE_OPTIONS } from './i18n';
import {
  ALCHEMY_MAX_SILK,
  ALL_FLY_SPECIES,
  ANCHOR_INTERACT_RADIUS,
  BASE_MAX_SILK,
  CAMPAIGN_CHRONICLE_IDS,
  CH2_DEPART_CONFIRM_SEC,
  canBearingStrandHold,
  checkGreatPatternComplete,
  clampLoadProgress,
  classifyPattern,
  computeCameraShakeOffset,
  computeAerialCatchReward,
  computeCampaignChronicles,
  computeCh3CompassTarget,
  computeCh3StepState,
  computeCombatStanceBlend,
  computeDynamicCameraFov,
  computeEffectiveMaxSilk,
  computeEnvironmentLightEnvelope,
  computeFearState,
  computeIdleTapPulse,
  computeLodStage,
  computeMacroFocusDistance,
  computeMoonBudFearDampening,
  computeNearMissAirWake,
  computeNpcKinematics,
  computePatternSpeciesAffinity,
  computeRecommendedPatterns,
  computeResonanceBonusMultiplier,
  computeSailGlideStep,
  computeSetaeVibrationAmp,
  computeSilkBridgeHeight,
  computeSilkBridgeSpeedMult,
  computeSilkEchoCooldown,
  computeSilkEchoCost,
  computeSilkThreadGauge,
  computeSpiderBiomechanics,
  computeSurfaceHeight,
  computeTerrainSlopeAngles,
  computeUnlockedLoreIds,
  computeWaspRelativeBearingDeg,
  createInitialCaughtSpecies,
  createPatternRecord,
  DEFAULT_WORLD_BOUNDS,
  detectLocationZone,
  DIFFICULTY_CONFIGS,
  FIELD_DITCH_POS,
  findVerzilTrampledPatternIds,
  getActForChapter,
  getRealmForChapter,
  getUnlockedPatterns,
  GLOSSARY_TERM_IDS,
  GRAPHICS_QUALITY_ORDER,
  groundHeightAt,
  INITIAL_ACOUSTIC_TRIAL,
  INITIAL_ACT2_STATE,
  INITIAL_ACT3_STATE,
  INITIAL_ACT4_STATE,
  INITIAL_ARCHIVE_QUEST,
  INITIAL_DEW_QUEST,
  INITIAL_ECHO_QUEST,
  INITIAL_GUARDIAN_QUEST,
  INITIAL_MOON_BUDS_STATE,
  INITIAL_MOTH_MEMORY,
  INITIAL_PATTERN_MEMORY,
  INITIAL_ROOT_CACHE_QUEST,
  INITIAL_SILK_ECHO,
  INITIAL_SILK_RESONANCE,
  isOverPondWater,
  isWaspSnaredInWeb,
  LORE_ENTRY_IDS,
  MOON_BUD_SPOTS,
  MOTH_COCOON_SPOTS,
  POND_WATER_Y,
  projectToRadarCoords,
  recordPatternInMemory,
  releaseSnaredWasp,
  resolveObstacleCollisions,
  resolveOutcome,
  ROOT_CACHE_SPOTS,
  shouldConfirmDestructiveMenuAction,
  shouldTriggerCh2Completion,
  SILK_ECHO_BASE_COOLDOWN,
  SILK_ECHO_BASE_COST,
  SILK_ECHO_DURATION_SEC,
  SILK_ECHO_MASTERED_COOLDOWN,
  SILK_ECHO_MASTERED_COST,
  SILK_REWARD_BY_SPECIES,
  SILK_RESONANCE_DURATION_SEC,
  stepAcousticTrial,
  stepArchiveQuest,
  stepDewQuest,
  stepEchoQuestOnLure,
  stepFalseFlyUnmask,
  stepGuardianResonanceQuest,
  stepLastStitchRelease,
  stepMoonBuds,
  stepMothMemoryQuest,
  stepMowerBoss,
  stepQueenSleepNoise,
  stepQueenSleepRitual,
  stepRainAndWetness,
  stepShadowZereshekCounter,
  stepHitstopTimeScale,
  stepStormSkyHazard,
  stepPatternDurability,
  stepRootCacheQuest,
  stepSilkEcho,
  stepSilkResonance,
  stepWaspAI,
  stepWebDewRegeneration,
  triggerSilkResonance,
  type GuardianResonanceStepResult,
  type MowerBossStepResult,
  type NearMissAirWakeResult,
  type QueenSleepStepResult,
  type StormSkyHazardStepResult,
  EXPANSION_CHRONICLE_IDS,
  GREENHOUSE_PRISM_SPOTS,
  GREENHOUSE_VERZIL_CLUE_POS,
  INITIAL_GREENHOUSE_STATE,
  INITIAL_MEMORY_STATE,
  INITIAL_UNDERHIVE_STATE,
  INITIAL_WINTER_STATE,
  MEMORY_TRIAL_SPOTS,
  UNDERHIVE_QUEEN_POS,
  UNDERHIVE_SHRINE_POS,
  UNDERHIVE_VENT_SPOTS,
  WINTER_BRAZIER_SPOTS,
  WINTER_CROWN_STAR_SPOTS,
  applyUnderhiveEnding,
  computeDualAnchorEchoBonus,
  computeExpansionChronicles,
  computeFrostMoveScale,
  computeWinterSailUpdraft,
  stepGreenhousePrism,
  stepMemoryTrial,
  stepQueenRebellion,
  stepUnderhiveVent,
  stepWinterCrownStar,
  stepWinterFrostThermal,
  type WinterFrostStepResult,
} from './rules';
import {
  DEFAULT_BINDINGS,
  DEFAULT_SETTINGS,
  formatInputCode,
  loadUserSettings,
  matchesBinding,
  rebindActionSlot,
} from './settings';
import {
  computeTargetMusicVolume,
  getNextCarouselIndex,
  getPrevCarouselIndex,
  getTrackDisplay,
  resolveTrackPlaybackCandidate,
  SOUNDTRACK_TRACKS,
} from './soundtrack';
import type { ObstacleCollider, SilkStrand } from './types';
import {
  clampRadialCenter,
  clampUiScale,
  computeCursorMoveDirection,
  computeRadialSectorFromDelta,
  computeSilkPercent,
  computeWheelZoomDistance,
  computeWowCameraAndMovementStep,
  MAX_CAMERA_ZOOM_DIST,
  MIN_CAMERA_ZOOM_DIST,
  normalizeAngle,
  projectNdcToViewport,
} from './uiMath';

test('classifyPattern distinguishes triangle, star, circle, and decoy', () => {
  assert.equal(classifyPattern(['a', 'b', 'c'], 'triangle'), 'triangle');
  assert.equal(classifyPattern(['a', 'b', 'c', 'd', 'e'], 'star'), 'star');
  assert.equal(classifyPattern(['a', 'b', 'c', 'd'], 'circle'), 'circle');
  assert.equal(classifyPattern(['a', 'b', 'c'], 'decoy'), 'decoy');
});

test('computeFearState sharpens hearing and blocks precision near wasp when exposed', () => {
  const exposed = computeFearState({
    spiderPos: { x: 0, y: 0, z: 0 },
    waspPos: { x: 3.5, y: 1.2, z: 0 },
    waspState: 'investigate',
    isHiddenInNettle: false,
    isMoving: true,
    windStrength: 0.4,
  });
  assert.ok(exposed.intensity > 0.78);
  assert.equal(exposed.blocksPrecision, true);
  assert.ok(exposed.hearingMultiplier > 1.8);

  const hidden = computeFearState({
    spiderPos: { x: 0, y: 0, z: 0 },
    waspPos: { x: 3.5, y: 1.2, z: 0 },
    waspState: 'investigate',
    isHiddenInNettle: true,
    isMoving: false,
    windStrength: 0.4,
  });
  assert.equal(hidden.blocksPrecision, false);
  assert.ok(hidden.intensity < exposed.intensity);
});

test('stepWaspAI lures Khryazh-Syakaya to a decoy pattern and scales with difficulty', () => {
  const lured = stepWaspAI({
    state: 'perch',
    stateTimer: 1.0,
    dt: 0.1,
    spiderPos: { x: 8, y: 0, z: 2 },
    waspPos: { x: 10, y: 3, z: -2 },
    isHiddenInNettle: true,
    leafRippleRisk: 0.1,
    nearestDecoyPos: { x: 4, y: 1, z: -4 },
    chapter: 'ch2_wasp',
  });
  assert.equal(lured.nextState, 'lured');

  // At 8.5m distance, normal detectionScale (1.0) ignores exposed spider while eclipse (1.45) detects
  const normalPatrol = stepWaspAI({
    state: 'patrol',
    stateTimer: 1.0,
    dt: 0.1,
    spiderPos: { x: 0, y: 0, z: 0 },
    waspPos: { x: 8.5, y: 0, z: 0 },
    isHiddenInNettle: false,
    leafRippleRisk: 0.1,
    nearestDecoyPos: null,
    chapter: 'ch2_wasp',
    detectionScale: DIFFICULTY_CONFIGS.normal.waspDetectionScale,
  });
  assert.equal(normalPatrol.nextState, 'patrol');

  const eclipsePatrol = stepWaspAI({
    state: 'patrol',
    stateTimer: 1.0,
    dt: 0.1,
    spiderPos: { x: 0, y: 0, z: 0 },
    waspPos: { x: 8.5, y: 0, z: 0 },
    isHiddenInNettle: false,
    leafRippleRisk: 0.1,
    nearestDecoyPos: null,
    chapter: 'ch2_wasp',
    detectionScale: DIFFICULTY_CONFIGS.eclipse.waspDetectionScale,
  });
  assert.equal(eclipsePatrol.nextState, 'investigate');
});

test('bearing strand at Left Birch snaps in gusty wind unless triangle braced', () => {
  const snapped = canBearingStrandHold({
    anchorZone: 'left_birch',
    weather: 'gusty',
    hasLeftBirchTriangleBrace: false,
    hasGrapple: true,
  });
  assert.equal(snapped.holds, false);

  const braced = canBearingStrandHold({
    anchorZone: 'left_birch',
    weather: 'gusty',
    hasLeftBirchTriangleBrace: true,
    hasGrapple: true,
  });
  assert.equal(braced.holds, true);
});

test('checkGreatPatternComplete requires 6 bearing strands and 100 silk', () => {
  const strands: SilkStrand[] = Array.from({ length: 6 }, (_, i) => ({
    id: `b_${i}`,
    fromId: 'a',
    toId: 'b',
    isBearing: true,
    durability: 100,
    maxDurability: 100,
    createdAt: i,
  }));
  assert.deepEqual(checkGreatPatternComplete(strands, 99), {
    ready: false,
    count: 6,
    missingSilk: 1,
  });
  assert.deepEqual(checkGreatPatternComplete(strands, 100), {
    ready: true,
    count: 6,
    missingSilk: 0,
  });
});

test('groundHeightAt creates a hollow depression and detectLocationZone classifies regions', () => {
  const mainGround = groundHeightAt(0, 0);
  const hollow = groundHeightAt(-11.2, 1.5);
  assert.ok(hollow < mainGround - 1.2);

  const nettles = [{ x: 8.6, z: 2.2, radius: 3.3 }];
  assert.equal(detectLocationZone({ x: 8.5, y: 0, z: 2.0 }, nettles), 'nettle');
  assert.equal(detectLocationZone({ x: -16, y: 0, z: 2.0 }, nettles), 'stump');
  assert.equal(detectLocationZone({ x: -10, y: 0, z: 1.5 }, nettles), 'hollow');
  assert.equal(detectLocationZone({ x: -9, y: 0, z: -12 }, nettles), 'left_birch');
  assert.equal(detectLocationZone({ x: 10, y: 0, z: -11 }, nettles), 'right_birch');
  assert.equal(detectLocationZone({ x: 0, y: 0, z: -13 }, nettles), 'field');
  assert.equal(detectLocationZone({ x: 0.4, y: 0, z: 3.2 }, nettles), 'log');
});

test('resolveOutcome returns victory or retreat accurately', () => {
  assert.equal(resolveOutcome({ chapter: 'victory', composure: 3 }), 'victory');
  assert.equal(resolveOutcome({ chapter: 'ch2_wasp', composure: 0 }), 'retreat');
  assert.equal(resolveOutcome({ chapter: 'ch2_wasp', composure: 2 }), null);
});

test('default key bindings map Space (and not MouseRight) to jump and support rebinding', () => {
  assert.equal(matchesBinding('Space', DEFAULT_BINDINGS, 'jump'), true);
  assert.equal(matchesBinding('MouseRight', DEFAULT_BINDINGS, 'jump'), false);
  assert.equal(formatInputCode('MouseRight'), 'RMB');
  assert.equal(formatInputCode('KeyE'), 'E');

  const rebound = rebindActionSlot(DEFAULT_BINDINGS, 'jump', 0, 'KeyC');
  assert.equal(matchesBinding('KeyC', rebound, 'jump'), true);
  assert.equal(matchesBinding('Space', rebound, 'jump'), false);
});

test('loadUserSettings strips legacy MouseRight binding from jump', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const legacyPayload = JSON.stringify({
    language: 'ru',
    bindings: {
      ...DEFAULT_BINDINGS,
      jump: ['Space', 'MouseRight'],
    },
  });
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (key: string) =>
        key === 'orb_weaver_settings_v2' ? legacyPayload : null,
    },
  };
  try {
    const loaded = loadUserSettings();
    assert.equal(loaded.language, 'ru');
    assert.equal(loaded.bindings.jump.includes('MouseRight'), false);
    assert.equal(loaded.bindings.jump.includes('Space'), true);
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});

test('localization covers all 16 requested languages with English default and RTL flags', () => {
  assert.equal(LANGUAGE_OPTIONS.length, 16);
  assert.equal(LANGUAGE_OPTIONS[0].code, 'en');
  assert.equal(isRtlLanguage('ar'), true);
  assert.equal(isRtlLanguage('fa'), true);
  assert.equal(isRtlLanguage('en'), false);

  for (const opt of LANGUAGE_OPTIONS) {
    const bundle = getTranslations(opt.code);
    assert.ok(bundle.gameTitle.length > 0);
    assert.ok(bundle.startBtn.length > 0);
    assert.ok(bundle.actions.jump.length > 0);
  }
});

test('resolveObstacleCollisions blocks walking through trees and rocks while supporting climbable tops', () => {
  const colliders: ObstacleCollider[] = [
    {
      id: 'birch_left',
      kind: 'tree',
      x: -10.8,
      z: -14.2,
      radius: 1.55,
      topY: 22,
      climbable: false,
    },
    {
      id: 'boulder_moss',
      kind: 'rock',
      x: 4.5,
      z: 3.5,
      radius: 1.15,
      topY: 1.2,
      climbable: true,
    },
  ];

  // Spider trying to walk straight into tree trunk center is pushed outside radius + spiderRadius
  const spiderRadius = 0.42;
  const nearTree = { x: -10.4, y: 0.2, z: -13.9 };
  const hitTree = resolveObstacleCollisions(nearTree, spiderRadius, colliders);
  assert.equal(hitTree, true);
  assert.ok(
    Math.hypot(nearTree.x - (-10.8), nearTree.z - (-14.2)) >=
      1.55 + spiderRadius - 1e-4,
  );

  // Spider at ground level cannot clip inside boulder
  const lowBoulderApproach = { x: 4.9, y: 0.1, z: 3.5 };
  assert.equal(
    resolveObstacleCollisions(lowBoulderApproach, spiderRadius, colliders),
    true,
  );
  assert.ok(Math.hypot(lowBoulderApproach.x - 4.5, lowBoulderApproach.z - 3.5) >= 1.56);

  // Spider jumping above the boulder rim can stand atop it cleanly
  const highBoulderTop = { x: 4.6, y: 1.25, z: 3.5 };
  assert.equal(
    resolveObstacleCollisions(highBoulderTop, spiderRadius, colliders),
    false,
  );
  assert.ok(computeSurfaceHeight(4.6, 3.5, colliders) >= 1.2);
});

test('fallen log collider blocks ground-level entry while allowing curved top climbing after jump', () => {
  const logCenterY = 0.85;
  const logRadius = 0.85;
  const logCollider: ObstacleCollider = {
    id: 'log_seg_3',
    kind: 'log',
    x: 0.4,
    z: 0.2,
    radius: logRadius,
    centerY: logCenterY,
    topY: logCenterY + logRadius,
    climbable: true,
  };

  const spiderRadius = 0.42;
  // Walking straight into the side of the fallen log at ground level gets pushed out
  const groundApproach = { x: 0.4, y: 0.12, z: 0.95 };
  assert.equal(
    resolveObstacleCollisions(groundApproach, spiderRadius, [logCollider]),
    true,
  );
  assert.ok(
    Math.hypot(groundApproach.x - 0.4, groundApproach.z - 0.2) >=
      logRadius + spiderRadius - 1e-4,
  );

  // Jumping above the log shoulder (centerY + 0.12) lets Pavutin land on its curved bark ridge
  const jumpedAtop = { x: 0.4, y: logCenterY + 0.3, z: 0.2 };
  assert.equal(
    resolveObstacleCollisions(jumpedAtop, spiderRadius, [logCollider]),
    false,
  );
  const topHeight = computeSurfaceHeight(0.4, 0.2, [logCollider]);
  assert.ok(Math.abs(topHeight - (logCenterY + logRadius + 0.03)) < 1e-4);
});

test('combat stance activates automatically near grounded flies and macro focus tracks target', () => {
  assert.equal(computeCombatStanceBlend(5.0, true), 0);
  assert.equal(computeCombatStanceBlend(2.5, false), 0);
  const mid = computeCombatStanceBlend(3.15, true);
  assert.ok(mid > 0.3 && mid < 0.7);
  assert.equal(computeCombatStanceBlend(1.8, true), 1);

  assert.equal(computeMacroFocusDistance(5.4, 7.2, 6.0), 5.4);
  const blended = computeMacroFocusDistance(5.4, 6.4, 1.5);
  assert.ok(blended > 5.4 && blended < 6.4);

  assert.equal(computeLodStage(9, 15, 23), 0);
  assert.equal(computeLodStage(17, 15, 23), 1);
  assert.equal(computeLodStage(25, 15, 23), 2);
});

test('soundtrack carousel covers all 7 requested tracks with evocative titles and wraps cleanly', () => {
  const expectedFiles = [
    'Meditation.ogg',
    'The Night Is Their Ally.ogg',
    'Conflict of the Soul.ogg',
    'The Weight of the Hammer.ogg',
    'Pain Is Everything.ogg',
    'Our Last Dance.ogg',
    'The Last Stand of Heroes.ogg',
  ];
  assert.equal(SOUNDTRACK_TRACKS.length, 7);
  for (const file of expectedFiles) {
    assert.ok(
      SOUNDTRACK_TRACKS.some((t) => t.file === file),
      `Missing expected track ${file}`,
    );
  }
  for (const t of SOUNDTRACK_TRACKS) {
    assert.ok(t.fallbackFile.endsWith('.ogg'));
    assert.ok(t.fallbackUrl.startsWith('./music/ambient/'));
    const ru = getTrackDisplay(t, 'ru');
    const en = getTrackDisplay(t, 'en');
    assert.ok(ru.title.length > 0 && ru.mood.length > 0);
    assert.ok(en.title.length > 0 && en.mood.length > 0);
  }
  assert.equal(getNextCarouselIndex(6), 0);
  assert.equal(getPrevCarouselIndex(0), 6);
  assert.equal(getNextCarouselIndex(2), 3);
  assert.equal(getPrevCarouselIndex(2), 1);
});

test('computeSilkBridgeHeight supports walking along elevated spun silk strands', () => {
  const anchors = new Map([
    ['a', { x: 0, y: 1.5, z: 0 }],
    ['b', { x: 4, y: 2.5, z: 0 }],
  ]);
  const strands: SilkStrand[] = [
    {
      id: 's1',
      fromId: 'a',
      toId: 'b',
      durability: 100,
      maxDurability: 100,
      createdAt: 0,
    },
  ];

  // Midpoint along strand while airborne/high engages tightrope at y ~ 2.03
  const midHit = computeSilkBridgeHeight(2.0, 0.15, 1.8, strands, anchors);
  assert.equal(midHit.strandId, 's1');
  assert.ok(midHit.height !== null && Math.abs(midHit.height - 2.03) < 0.02);

  // Far below ground ignores high overhead strands
  const underneath = computeSilkBridgeHeight(2.0, 0.0, 0.2, strands, anchors);
  assert.equal(underneath.height, null);
  assert.equal(underneath.strandId, null);

  // Too far sideways misses the strand corridor
  const offSide = computeSilkBridgeHeight(2.0, 1.1, 2.2, strands, anchors);
  assert.equal(offSide.height, null);
});

test('aerial catch bonus, species-pattern lure affinity, and gust durability decay behave accurately', () => {
  assert.deepEqual(computeAerialCatchReward(20, false), {
    totalReward: 20,
    aerialBonus: 0,
  });
  assert.deepEqual(computeAerialCatchReward(20, true), {
    totalReward: 26,
    aerialBonus: 6,
  });

  assert.ok(computePatternSpeciesAffinity('triangle', 'fatbelly') > 1.3);
  assert.ok(computePatternSpeciesAffinity('star', 'nimble') > 1.3);
  assert.ok(computePatternSpeciesAffinity('circle', 'greenie') > 1.3);
  assert.ok(computePatternSpeciesAffinity('circle', 'fatbelly') < 1.0);
  assert.equal(computePatternSpeciesAffinity('decoy', 'greenie'), 0);

  const circleWeb = createPatternRecord({
    id: 'p_circle',
    shape: 'circle',
    nodeIds: ['a', 'b', 'c', 'd'],
    positions: [
      { x: 0, y: 1, z: 0 },
      { x: 2, y: 1, z: 0 },
      { x: 2, y: 1, z: 2 },
      { x: 0, y: 1, z: 2 },
    ],
    createdAt: 0,
  });
  const triWeb = createPatternRecord({
    id: 'p_tri',
    shape: 'triangle',
    nodeIds: ['a', 'b', 'c'],
    positions: [
      { x: 0, y: 1, z: 0 },
      { x: 2, y: 1, z: 0 },
      { x: 1, y: 1, z: 2 },
    ],
    createdAt: 0,
  });

  stepPatternDurability([circleWeb, triWeb], 4, true);
  assert.ok(circleWeb.durability < triWeb.durability);
  assert.ok(triWeb.durability > 95);
});

test('wasp dive hits at most once, is dodgeable by sidestepping or dashing, and stillness shrinks detection', () => {
  // Standing still at 5.5m avoids normal patrol detection (7.2 * 0.58 = 4.17m)
  const stillFar = stepWaspAI({
    state: 'patrol',
    stateTimer: 1.0,
    dt: 0.1,
    spiderPos: { x: 0, y: 0, z: 0 },
    waspPos: { x: 5.5, y: 0, z: 0 },
    isHiddenInNettle: false,
    isMoving: false,
    leafRippleRisk: 0.05,
    nearestDecoyPos: null,
    chapter: 'ch2_wasp',
    detectionScale: 1.0,
  });
  assert.equal(stillFar.nextState, 'patrol');

  // Post-dive cooldown prevents immediate re-investigation even when exposed
  const cooldownPatrol = stepWaspAI({
    state: 'patrol',
    stateTimer: 1.0,
    dt: 0.1,
    spiderPos: { x: 0, y: 0, z: 0 },
    waspPos: { x: 3.0, y: 0, z: 0 },
    isHiddenInNettle: false,
    isMoving: true,
    postDiveCooldown: 2.5,
    leafRippleRisk: 0.5,
    nearestDecoyPos: null,
    chapter: 'ch2_wasp',
  });
  assert.equal(cooldownPatrol.nextState, 'patrol');

  // Dive before 0.58s windup does not deal damage; at 0.7s without dodge/commit it hits once; with commit it never hits again
  const windup = stepWaspAI({
    state: 'dive',
    stateTimer: 0.3,
    dt: 0.1,
    spiderPos: { x: 0, y: 0, z: 0 },
    waspPos: { x: 0, y: 1.2, z: 0 },
    isHiddenInNettle: false,
    diveTargetPos: { x: 0, y: 0, z: 0 },
    leafRippleRisk: 0.5,
    nearestDecoyPos: null,
    chapter: 'ch2_wasp',
  });
  assert.equal(windup.triggeredDiveHit, false);

  const secondFrameAlreadyHit = stepWaspAI({
    state: 'dive',
    stateTimer: 0.7,
    dt: 0.05,
    spiderPos: { x: 0, y: 0, z: 0 },
    waspPos: { x: 0, y: 0.6, z: 0 },
    isHiddenInNettle: false,
    diveHitCommitted: true,
    diveTargetPos: { x: 0, y: 0, z: 0 },
    leafRippleRisk: 0.5,
    nearestDecoyPos: null,
    chapter: 'ch2_wasp',
  });
  assert.equal(secondFrameAlreadyHit.triggeredDiveHit, false);

  // Dashing away from diveTargetPos avoids the hit and rewards dodgedDive on finish
  const dodgedEnd = stepWaspAI({
    state: 'dive',
    stateTimer: 1.15,
    dt: 0.1,
    spiderPos: { x: 3.2, y: 0, z: 0 },
    waspPos: { x: 0, y: 0.7, z: 0 },
    isHiddenInNettle: false,
    diveHitCommitted: false,
    isDodging: true,
    diveTargetPos: { x: 0, y: 0, z: 0 },
    leafRippleRisk: 0.3,
    nearestDecoyPos: null,
    chapter: 'ch2_wasp',
  });
  assert.equal(dodgedEnd.triggeredDiveHit, false);
  assert.equal(dodgedEnd.dodgedDive, true);
  assert.equal(dodgedEnd.nextState, 'patrol');

  // Relative bearing checks
  assert.equal(computeWaspRelativeBearingDeg({ x: 0, y: 0, z: 0 }, 0, { x: 0, y: 2, z: -6 }), 0);
  assert.equal(computeWaspRelativeBearingDeg({ x: 0, y: 0, z: 0 }, 0, { x: 6, y: 2, z: 0 }), 90);
  assert.equal(computeWaspRelativeBearingDeg({ x: 0, y: 0, z: 0 }, 0, { x: -6, y: 2, z: 0 }), -90);
});

test('Three Drops of Moon Dew quest, Lore progression, windDecayScale, and wasp web-snare work accurately', () => {
  // Mismatched shape does not progress quest
  const mismatch = stepDewQuest(INITIAL_DEW_QUEST, 'fatbelly', 'circle');
  assert.equal(mismatch.progressed, false);
  assert.equal(mismatch.justCompleted, false);

  const s1 = stepDewQuest(INITIAL_DEW_QUEST, 'fatbelly', 'triangle');
  assert.equal(s1.progressed, true);
  assert.equal(s1.next.fatbellyTriangle, true);
  assert.equal(s1.justCompleted, false);

  const s2 = stepDewQuest(s1.next, 'nimble', 'star');
  assert.equal(s2.progressed, true);
  assert.equal(s2.next.nimbleStar, true);
  assert.equal(s2.justCompleted, false);

  const s3 = stepDewQuest(s2.next, 'greenie', 'circle');
  assert.equal(s3.progressed, true);
  assert.equal(s3.justCompleted, true);
  assert.equal(s3.next.completed, true);

  // Lore progression
  const lorePrologue = computeUnlockedLoreIds({
    chapter: 'prologue',
    greatStrandsDone: 0,
    dewQuestCompleted: false,
    caughtSpecies: { fatbelly: 0, nimble: 0, greenie: 0, tearbearer: 0 },
  });
  assert.deepEqual(lorePrologue, ['shadow_stitch']);

  const loreVictory = computeUnlockedLoreIds({
    chapter: 'victory',
    greatStrandsDone: 6,
    dewQuestCompleted: true,
    caughtSpecies: { fatbelly: 2, nimble: 1, greenie: 1, tearbearer: 1 },
    hasGlided: true,
  });
  assert.equal(loreVictory.length, 11);
  assert.ok(loreVictory.includes('dew_temper'));
  assert.ok(loreVictory.includes('aranea_song'));
  assert.ok(loreVictory.includes('aranea_crown'));
  assert.ok(loreVictory.includes('first_pattern'));
  assert.ok(loreVictory.includes('silk_sail'));
  assert.ok(loreVictory.includes('moon_fields'));
  assert.ok(loreVictory.includes('guardian_harmony'));

  const loreComplete = computeUnlockedLoreIds({
    chapter: 'victory',
    greatStrandsDone: 6,
    dewQuestCompleted: true,
    caughtSpecies: { fatbelly: 4, nimble: 3, greenie: 3, tearbearer: 2 },
    hasGlided: true,
    archiveCompleted: true,
    acousticAttuned: true,
    echoDeployed: true,
    echoQuestCompleted: true,
    visitedPondMirror: true,
    moonBudsBloomed: 2,
    rootCachesFound: 1,
    mothCocoonsFound: MOTH_COCOON_SPOTS.map((s) => s.id),
    guardianCompleted: true,
  });
  assert.equal(loreComplete.length, 20);
  assert.equal(loreComplete.length, LORE_ENTRY_IDS.length);
  assert.ok(loreComplete.includes('archive_alchemy'));
  assert.ok(loreComplete.includes('sound_weave'));
  assert.ok(loreComplete.includes('silk_echo'));
  assert.ok(loreComplete.includes('moon_buds'));
  assert.ok(loreComplete.includes('uspokh_cache'));
  assert.ok(loreComplete.includes('pond_mirror'));
  assert.ok(loreComplete.includes('moth_first_tear'));
  assert.ok(loreComplete.includes('moth_uspokh_vow'));
  assert.ok(loreComplete.includes('moth_aranea_loom'));
  assert.ok(loreComplete.includes('guardian_harmony'));

  // Dew-tempered windDecayScale slows web decay
  const webA = createPatternRecord({
    id: 'w_a',
    shape: 'circle',
    nodeIds: ['a', 'b', 'c', 'd'],
    positions: [
      { x: 0, y: 1, z: 0 },
      { x: 2, y: 1, z: 0 },
      { x: 2, y: 1, z: 2 },
      { x: 0, y: 1, z: 2 },
    ],
    createdAt: 0,
  });
  const webB = { ...webA, id: 'w_b', durability: 100 };
  stepPatternDurability([webA], 5, true, 1.0);
  stepPatternDurability([webB], 5, true, 0.65);
  assert.ok(webB.durability > webA.durability);

  // Wasp low near circle web gets snared; decoy or high flight does not snare
  assert.equal(isWaspSnaredInWeb({ x: 1, y: 1.5, z: 1 }, [webA]), true);
  assert.equal(isWaspSnaredInWeb({ x: 1, y: 4.5, z: 1 }, [webA]), false);
});

test('setae hair vibration scales smoothly with combat/fear/leap and idle front-leg tap oscillates selectively', () => {
  const calmAmp = computeSetaeVibrationAmp({
    breathPulse: 0,
    combatBlend: 0,
    fearIntensity: 0,
    windStrength: 0.12,
    isGrounded: true,
  });
  const tenseAmp = computeSetaeVibrationAmp({
    breathPulse: 1,
    combatBlend: 1,
    fearIntensity: 0.85,
    windStrength: 0.5,
    isGrounded: false,
  });
  assert.ok(calmAmp > 0.003 && calmAmp < 0.008);
  assert.ok(tenseAmp > calmAmp * 1.8 && tenseAmp <= 0.018);

  // Idle front-leg tap is zero when walking or on hind legs, and pulses [0..1] when standing
  assert.equal(computeIdleTapPulse(0.4, 0, 1, false), 0);
  assert.equal(computeIdleTapPulse(0.4, 3, 1, true), 0);
  let maxRightTap = 0;
  for (let t = 0; t < 3; t += 0.05) {
    const p = computeIdleTapPulse(t, 0, 1, true);
    assert.ok(p >= 0 && p <= 1);
    if (p > maxRightTap) maxRightTap = p;
  }
  assert.ok(maxRightTap > 0.85);
});

test('Spider-Web Radar coordinates project camera-relativity and clamp outer perimeter blips', () => {
  const player = { x: 0, y: 0, z: 0 };
  const ahead = projectToRadarCoords(player, 0, { x: 0, y: 0, z: -11 }, 22);
  assert.equal(ahead.x, 0);
  assert.equal(ahead.z, -0.5);
  assert.equal(ahead.clamped, false);

  const right = projectToRadarCoords(player, 0, { x: 11, y: 0, z: 0 }, 22);
  assert.equal(right.x, 0.5);
  assert.equal(right.z, 0);

  const far = projectToRadarCoords(player, 0, { x: 60, y: 0, z: -60 }, 22);
  assert.equal(far.clamped, true);
  assert.ok(Math.abs(Math.hypot(far.x, far.z) - 1) < 0.02);
});

test('Silk thread gauge relaxes sag as silk drains and accessibility defaults are clean', () => {
  const full = computeSilkThreadGauge(160, 160);
  const low = computeSilkThreadGauge(20, 160);
  assert.equal(full.ratio, 1);
  assert.ok(low.sagPx > full.sagPx);
  assert.ok(full.spoolTurnsDeg > low.spoolTurnsDeg);

  assert.equal(DEFAULT_SETTINGS.uiScale, 1);
  assert.equal(DEFAULT_SETTINGS.colorblindMode, false);
  assert.equal(DEFAULT_SETTINGS.reducedEffects, false);
});

test('all 6 graphics presets exist with localized labels and moon-dew regeneration works in calm weather', () => {
  assert.equal(GRAPHICS_QUALITY_ORDER.length, 6);
  assert.equal(GRAPHICS_QUALITY_ORDER[0], 'lowest');
  assert.equal(GRAPHICS_QUALITY_ORDER[5], 'cinematic');

  for (const lang of ['en', 'ru'] as const) {
    const bundle = getTranslations(lang);
    for (const tier of GRAPHICS_QUALITY_ORDER) {
      assert.ok(bundle.graphics[tier].name.length > 0);
      assert.ok(bundle.graphics[tier].desc.length > 0);
    }
  }

  const wornWeb = createPatternRecord({
    id: 'dew_web',
    shape: 'triangle',
    nodeIds: ['a', 'b', 'c'],
    positions: [
      { x: 0, y: 1, z: 0 },
      { x: 2, y: 1, z: 0 },
      { x: 1, y: 1, z: 2 },
    ],
    createdAt: 0,
  });
  wornWeb.durability = 72;

  const gustyResult = stepWebDewRegeneration({
    patterns: [wornWeb],
    dt: 5,
    isCalm: false,
    dewTempered: true,
    accumulator: 0,
    silk: 40,
    maxSilk: 160,
  });
  assert.equal(gustyResult.silkGained, 0);
  assert.equal(wornWeb.durability, 72);

  const calmResult = stepWebDewRegeneration({
    patterns: [wornWeb],
    dt: 10,
    isCalm: true,
    dewTempered: true,
    accumulator: 0,
    silk: 40,
    maxSilk: 160,
  });
  assert.ok(wornWeb.durability > 90);
  assert.ok(calmResult.silkGained >= 1);
  assert.equal(calmResult.repairedCount, 1);
});

test('uiMath helpers clamp scale (0.8..1.5), map radial sectors, clamp radial center, and project NDC safely', () => {
  assert.equal(clampUiScale(0.7), 0.8);
  assert.equal(clampUiScale(1.23), 1.25);
  assert.equal(clampUiScale(2.0), 1.5);
  assert.equal(clampUiScale(Number.NaN), 1);

  assert.equal(computeSilkPercent(80, 160), 50);
  assert.equal(computeSilkPercent(200, 160), 100);
  assert.equal(computeSilkPercent(-5, 160), 0);
  assert.equal(computeSilkPercent(10, 0), 0);

  // Cardinal sectors & deadzone
  assert.equal(computeRadialSectorFromDelta(0, 5, 16), null);
  assert.equal(computeRadialSectorFromDelta(0, -40, 16), 0); // Top
  assert.equal(computeRadialSectorFromDelta(45, 0, 16), 1);  // Right
  assert.equal(computeRadialSectorFromDelta(0, 45, 16), 2);  // Bottom
  assert.equal(computeRadialSectorFromDelta(-45, 0, 16), 3); // Left

  assert.deepEqual(clampRadialCenter(20, 20, 1280, 720, 140), { x: 152, y: 152 });
  assert.deepEqual(clampRadialCenter(1270, 710, 1280, 720, 140), { x: 1128, y: 568 });

  // Behind camera returns null
  assert.equal(projectNdcToViewport(0, 0, 1.2, 1280, 720), null);
  assert.deepEqual(projectNdcToViewport(0, 0, 0.2, 1280, 720), { x: 640, y: 360 });
  // Edge NDC clamps cleanly inside margins
  assert.deepEqual(projectNdcToViewport(-1, 1, 0.2, 1280, 720, 96, 64), { x: 96, y: 64 });

  // Cursor ray-to-ground movement direction (RMB + LMB steer toward cursor)
  const aheadDir = computeCursorMoveDirection({
    rayOrigin: { x: 0, y: 4, z: 6 },
    rayDir: { x: 0, y: -0.4, z: -0.9165 },
    spiderPos: { x: 0, y: 0, z: 0 },
  });
  assert.ok(aheadDir && aheadDir.dirZ < -0.95 && Math.abs(aheadDir.dirX) < 0.05);

  const rightDir = computeCursorMoveDirection({
    rayOrigin: { x: 0, y: 4, z: 4 },
    rayDir: { x: 0.5, y: -0.5, z: -0.5 },
    spiderPos: { x: 0, y: 0, z: 0 },
  });
  assert.ok(rightDir && rightDir.dirX > 0.99 && Math.abs(rightDir.dirZ) < 0.05);

  // Deadzone directly at spider feet returns null
  const atFeet = computeCursorMoveDirection({
    rayOrigin: { x: 0, y: 4, z: 4 },
    rayDir: { x: 0, y: -0.7071, z: -0.7071 },
    spiderPos: { x: 0, y: 0, z: 0 },
  });
  assert.equal(atFeet, null);

  // Horizon fallback still moves along camera ray XZ
  const skyFallback = computeCursorMoveDirection({
    rayOrigin: { x: 0, y: 2, z: 4 },
    rayDir: { x: 0.6, y: 0.1, z: -0.8 },
    spiderPos: { x: 0, y: 0, z: 0 },
  });
  assert.ok(skyFallback && Math.abs(skyFallback.dirX - 0.6) < 0.01 && Math.abs(skyFallback.dirZ + 0.8) < 0.01);
});

test('computeSailGlideStep slows descent in calm air and grants wind lift during gusts', () => {
  const locked = computeSailGlideStep({
    canSail: false,
    isGrounded: false,
    jumpHeld: true,
    velY: -4.0,
    weather: 'calm',
    windStrength: 0.2,
    dt: 0.05,
  });
  assert.equal(locked.gliding, false);
  assert.equal(locked.nextVelY, -4.0);

  const rising = computeSailGlideStep({
    canSail: true,
    isGrounded: false,
    jumpHeld: true,
    velY: 4.5,
    weather: 'gusty',
    windStrength: 0.8,
    dt: 0.05,
  });
  assert.equal(rising.gliding, false);

  const calmGlide = computeSailGlideStep({
    canSail: true,
    isGrounded: false,
    jumpHeld: true,
    velY: -4.5,
    weather: 'calm',
    windStrength: 0.2,
    dt: 0.1,
  });
  assert.equal(calmGlide.gliding, true);
  assert.ok(calmGlide.nextVelY > -4.5);
  assert.ok(calmGlide.windDriftX > 0);

  const gustGlide = computeSailGlideStep({
    canSail: true,
    isGrounded: false,
    jumpHeld: true,
    velY: -2.0,
    weather: 'gusty',
    windStrength: 0.85,
    dt: 0.1,
  });
  assert.equal(gustGlide.gliding, true);
  assert.ok(gustGlide.nextVelY > calmGlide.nextVelY);
  assert.ok(gustGlide.windDriftX > calmGlide.windDriftX);
});

test('12-Fly Archive & Dew Alchemy upgrades maxSilk from 160 to 200 upon completion', () => {
  assert.equal(computeEffectiveMaxSilk(false), BASE_MAX_SILK);
  assert.equal(computeEffectiveMaxSilk(true), ALCHEMY_MAX_SILK);

  let state = { ...INITIAL_ARCHIVE_QUEST };
  let unlocked = false;
  for (let i = 0; i < 12; i++) {
    const shape = i < 4 ? 'triangle' : null;
    const res = stepArchiveQuest(state, 'fatbelly', shape);
    state = res.next;
    assert.equal(res.progressed, true);
    if (i < 11) {
      assert.equal(res.justCompleted, false);
      assert.equal(state.alchemyUnlocked, false);
    } else {
      assert.equal(res.justCompleted, true);
      unlocked = state.alchemyUnlocked;
    }
  }
  assert.equal(unlocked, true);
  assert.equal(state.totalCaught, 12);
  assert.equal(state.resonantCaught, 4);
  assert.equal(computeEffectiveMaxSilk(state.alchemyUnlocked), 200);
});

test('Sound-Weave Acoustic Mist trial attunes when listening calmly in hollow mist and decays outside', () => {
  let trial = { ...INITIAL_ACOUSTIC_TRIAL };
  let justAttuned = false;
  for (let i = 0; i < 4; i++) {
    const step = stepAcousticTrial({
      current: trial,
      dt: 0.45,
      zone: 'hollow',
      isMoving: false,
      isGrounded: true,
      windWarning: false,
      fearIntensity: 0.1,
    });
    trial = step.next;
    if (step.justAttuned) justAttuned = true;
  }
  assert.equal(justAttuned, true);
  assert.equal(trial.attuned, true);
  assert.equal(trial.charge, 1);

  const decayed = stepAcousticTrial({
    current: trial,
    dt: 15,
    zone: 'log',
    isMoving: true,
    isGrounded: true,
    windWarning: false,
    fearIntensity: 0.1,
  });
  assert.equal(decayed.next.attuned, false);
  assert.ok(decayed.next.charge < 0.5);

  const lore = computeUnlockedLoreIds({
    chapter: 'ch3_great_pattern',
    greatStrandsDone: 4,
    dewQuestCompleted: true,
    caughtSpecies: { fatbelly: 6, nimble: 3, greenie: 3, tearbearer: 0 },
    hasGlided: true,
    archiveCompleted: true,
    acousticCatches: 1,
    acousticAttuned: true,
  });
  assert.ok(lore.includes('archive_alchemy'));
  assert.ok(lore.includes('sound_weave'));
  assert.ok(lore.includes('aranea_song'));
  assert.ok(LORE_ENTRY_IDS.includes('archive_alchemy'));
  assert.ok(LORE_ENTRY_IDS.includes('sound_weave'));
  assert.ok(LORE_ENTRY_IDS.includes('aranea_song'));
});

test('Silk Echo decoy lifecycle, Echo Guardian mastery, default KeyG binding, and silk-bridge haste behave accurately', () => {
  assert.equal(matchesBinding('KeyG', DEFAULT_BINDINGS, 'echo'), true);
  assert.equal(computeSilkEchoCost(false), SILK_ECHO_BASE_COST);
  assert.equal(computeSilkEchoCost(true), SILK_ECHO_MASTERED_COST);
  assert.equal(computeSilkEchoCooldown(false), SILK_ECHO_BASE_COOLDOWN);
  assert.equal(computeSilkEchoCooldown(true), SILK_ECHO_MASTERED_COOLDOWN);

  const deployed = {
    ...INITIAL_SILK_ECHO,
    active: true,
    pos: { x: 2, y: 0.4, z: -3 },
    remainingSec: SILK_ECHO_DURATION_SEC,
    cooldownSec: SILK_ECHO_BASE_COOLDOWN,
  };
  const mid = stepSilkEcho(deployed, 4.0);
  assert.equal(mid.justExpired, false);
  assert.equal(mid.next.active, true);
  assert.ok(Math.abs(mid.next.remainingSec - (SILK_ECHO_DURATION_SEC - 4.0)) < 1e-5);
  assert.ok(Math.abs(mid.next.cooldownSec - (SILK_ECHO_BASE_COOLDOWN - 4.0)) < 1e-5);

  const expired = stepSilkEcho(mid.next, 8.0);
  assert.equal(expired.justExpired, true);
  assert.equal(expired.next.active, false);
  assert.equal(expired.next.pos, null);
  assert.equal(expired.next.cooldownSec, 0);

  const q1 = stepEchoQuestOnLure(INITIAL_ECHO_QUEST);
  assert.equal(q1.progressed, true);
  assert.equal(q1.justCompleted, false);
  assert.equal(q1.next.luresCount, 1);

  const q2 = stepEchoQuestOnLure(q1.next);
  assert.equal(q2.progressed, true);
  assert.equal(q2.justCompleted, true);
  assert.equal(q2.next.completed, true);

  assert.equal(computeSilkBridgeSpeedMult(false), 1.0);
  assert.equal(computeSilkBridgeSpeedMult(true), 1.18);
});

test('Bioluminescent Moon-Buds bloom near Pavutin or webs, dampen wasp fear, and unlock Lore', () => {
  const firstSpot = MOON_BUD_SPOTS[0];
  const nearStep = stepMoonBuds({
    current: INITIAL_MOON_BUDS_STATE,
    spiderPos: { x: firstSpot.x + 1.0, y: 0, z: firstSpot.z - 0.5 },
  });
  assert.equal(nearStep.newlyBloomedSpots.length, 1);
  assert.equal(nearStep.silkReward, 8);
  assert.deepEqual(nearStep.next.bloomedIds, [firstSpot.id]);

  // Dampens wasp fear by 20% within 3.2m of a bloomed Moon-Bud
  assert.equal(
    computeMoonBudFearDampening(
      { x: firstSpot.x + 1.5, y: 0, z: firstSpot.z },
      nearStep.next.bloomedIds,
    ),
    0.8,
  );
  assert.equal(
    computeMoonBudFearDampening({ x: 30, y: 0, z: 30 }, nearStep.next.bloomedIds),
    1.0,
  );

  // Weaving nearby also blooms the second bud
  const secondSpot = MOON_BUD_SPOTS[1];
  const webStep = stepMoonBuds({
    current: nearStep.next,
    spiderPos: { x: 20, y: 0, z: 20 },
    recentWebCenter: { x: secondSpot.x + 2.5, y: 1, z: secondSpot.z },
  });
  assert.equal(webStep.newlyBloomedSpots.length, 1);
  assert.equal(webStep.next.bloomedIds.length, 2);
});

test('Elder Uspokh Root Cache quest progresses across 3 root caches and Silk Resonance stacks to x3', () => {
  let quest = { ...INITIAL_ROOT_CACHE_QUEST };
  for (let i = 0; i < ROOT_CACHE_SPOTS.length; i++) {
    const spot = ROOT_CACHE_SPOTS[i];
    const step = stepRootCacheQuest({
      current: quest,
      spiderPos: { x: spot.x, y: 0, z: spot.z },
    });
    quest = step.next;
    assert.equal(step.newlyFoundSpots.length, 1);
    if (i < ROOT_CACHE_SPOTS.length - 1) {
      assert.equal(step.justCompleted, false);
      assert.equal(step.silkReward, 6);
      assert.equal(step.composureReward, 0);
    } else {
      assert.equal(step.justCompleted, true);
      assert.equal(step.silkReward, 26);
      assert.equal(step.composureReward, 1);
    }
  }
  assert.equal(quest.completed, true);

  let res = INITIAL_SILK_RESONANCE;
  assert.equal(computeResonanceBonusMultiplier(res.level), 1.0);
  res = triggerSilkResonance(res);
  assert.equal(res.level, 1);
  res = triggerSilkResonance(res);
  assert.equal(res.level, 2);
  assert.equal(computeResonanceBonusMultiplier(res.level), 1.15);
  res = triggerSilkResonance(res);
  res = triggerSilkResonance(res);
  assert.equal(res.level, 3);
  assert.equal(res.timerSec, SILK_RESONANCE_DURATION_SEC);
  assert.equal(computeResonanceBonusMultiplier(res.level), 1.3);

  const decayed = stepSilkResonance(res, SILK_RESONANCE_DURATION_SEC + 0.5);
  assert.equal(decayed.level, 0);
  assert.equal(decayed.timerSec, 0);
});

test('Full story progression covers all 12 fly species, 6 patterns, Pattern Memory, and Act/Realm mapping', () => {
  assert.equal(ALL_FLY_SPECIES.length, 12);
  const initialCounts = createInitialCaughtSpecies();
  assert.equal(Object.keys(initialCounts).length, 12);
  ALL_FLY_SPECIES.forEach((sp) => {
    assert.ok(SILK_REWARD_BY_SPECIES[sp] > 0);
  });

  assert.equal(classifyPattern(['a', 'b', 'c'], 'fan'), 'fan');
  assert.equal(classifyPattern(['a', 'b', 'c'], 'snare'), 'snare');

  assert.equal(getActForChapter('prologue'), 'act1');
  assert.equal(getActForChapter('ch5_verzil'), 'act2');
  assert.equal(getActForChapter('ch8_wasp_nest'), 'act3');
  assert.equal(getActForChapter('ch12_shadow_finale'), 'act4');
  assert.equal(getActForChapter('epilogue'), 'epilogue');

  assert.equal(getRealmForChapter('ch4_winds'), 'fields');
  assert.equal(getRealmForChapter('ch7_dark_thicket'), 'thicket');
  assert.equal(getRealmForChapter('ch8_wasp_nest'), 'fortress');
  assert.equal(getRealmForChapter('ch11_storm_moon'), 'sky');
  assert.equal(getRealmForChapter('epilogue'), 'hollow');

  assert.deepEqual(getUnlockedPatterns('ch1_threads', false), ['triangle', 'star', 'circle', 'decoy']);
  assert.deepEqual(getUnlockedPatterns('ch5_verzil', false), ['triangle', 'star', 'circle', 'decoy', 'fan']);
  assert.deepEqual(getUnlockedPatterns('ch8_wasp_nest', true), ['triangle', 'star', 'circle', 'decoy', 'fan', 'snare']);

  let mem = INITIAL_PATTERN_MEMORY;
  mem = recordPatternInMemory(mem, 'triangle', 0);
  mem = recordPatternInMemory(mem, 'fan', 1);
  assert.equal(mem.totalWoven, 2);
  assert.equal(mem.greatPatterns[0], true);
  assert.equal(mem.greatPatterns[1], true);
  assert.equal(mem.greatPatterns[2], false);
});

test('Act II mechanics: rain wets silk, Shelter Leaf dries it, Mower Kosoy-Otrok stalls in ditch, False-Fly unmasks via Fan', () => {
  const wet = stepRainAndWetness({ wetness: 0, weather: 'rainy', underShelterLeaf: false, dt: 4.0 });
  assert.ok(wet > 0.3);
  const dried = stepRainAndWetness({ wetness: wet, weather: 'rainy', underShelterLeaf: true, dt: 2.0 });
  assert.ok(dried < wet);

  const wetGlide = computeSailGlideStep({
    canSail: true,
    isGrounded: false,
    jumpHeld: true,
    velY: -1.0,
    weather: 'rainy',
    windStrength: 0.5,
    dt: 0.25,
    wetness: 0.9,
  });
  const dryGlide = computeSailGlideStep({
    canSail: true,
    isGrounded: false,
    jumpHeld: true,
    velY: -1.0,
    weather: 'gusty',
    windStrength: 0.5,
    dt: 0.25,
    wetness: 0,
  });
  assert.ok(dryGlide.nextVelY > wetGlide.nextVelY);

  // Kosoy-Otrok guided into ditch stalls non-lethally
  const luredState = {
    ...INITIAL_ACT2_STATE,
    mowerLureFans: 2,
    mowerPos: { x: FIELD_DITCH_POS.x + 1.0, y: 0.3, z: FIELD_DITCH_POS.z },
  };
  const mowerRes = stepMowerBoss({
    state: luredState,
    dt: 0.5,
    lurePos: FIELD_DITCH_POS,
    spiderPos: { x: 0, y: 0, z: 0 },
  });
  assert.equal(mowerRes.justStalled, true);
  assert.equal(mowerRes.next.mowerStalledInDitch, true);

  // False-Fly unmasked by Fan pattern
  const ignoreCircle = stepFalseFlyUnmask(INITIAL_ACT2_STATE, 'circle', true);
  assert.equal(ignoreCircle.justUnmasked, false);
  const fanHit = stepFalseFlyUnmask(INITIAL_ACT2_STATE, 'fan', true);
  assert.equal(fanHit.justUnmasked, true);
  assert.equal(fanHit.next.falseFlyUnmasked, true);
});

test('Act III Fortress: Khryap-Khryapovna noise stealth, 3-part Eternal Slumber unlocks Snare-Cloth, and honorable release', () => {
  let nest = { ...INITIAL_ACT3_STATE };
  const noiseTick = stepQueenSleepNoise({
    state: nest,
    dt: 3.0,
    nearThrone: true,
    isMovingFast: true,
    hasSoundDampener: false,
  });
  assert.equal(noiseTick.justWoke, true);
  assert.equal(noiseTick.next.queenAwake, true);

  // Slumber ritual from Queen Wax + Uspokh Silk + Tearbearer
  const r1 = stepQueenSleepRitual(nest, 'queenWax');
  assert.equal(r1.allPartsReady, false);
  const r2 = stepQueenSleepRitual(r1.next, 'uspokhSilk');
  assert.equal(r2.allPartsReady, false);
  const r3 = stepQueenSleepRitual(r2.next, 'tearbearer');
  assert.equal(r3.allPartsReady, true);
  assert.equal(r3.next.queenDormantLulled, true);
  assert.equal(r3.next.snareUnlocked, true);

  const released = releaseSnaredWasp(r3.next);
  assert.equal(released.waspsReleasedHonorably, 1);
});

test('Act IV Finale: Lightning hazard, 5 Zereshek counters, Last Stitch moon catch, and full Campaign Chronicles', () => {
  const leafSafe = stepStormSkyHazard({
    state: INITIAL_ACT4_STATE,
    wetness: 0.2,
    lightningPulse: true,
    underShelterLeaf: true,
  });
  assert.equal(leafSafe.tornByLightning, false);

  const exposed = stepStormSkyHazard({
    state: INITIAL_ACT4_STATE,
    wetness: 0.2,
    lightningPulse: true,
    underShelterLeaf: false,
  });
  assert.equal(exposed.tornByLightning, true);
  assert.ok(exposed.next.sailIntegrity < 1.0);

  let sky = exposed.next;
  for (let i = 0; i < 5; i++) {
    const zRes = stepShadowZereshekCounter(sky, i as 0 | 1 | 2 | 3 | 4);
    sky = zRes.next;
    assert.equal(zRes.allFiveDone, i === 4);
  }
  assert.equal(sky.lastStitchReady, true);

  const healRes = stepLastStitchRelease(sky, 12);
  assert.equal(healRes.justHealedMoon, true);
  assert.equal(healRes.next.moonCaughtThread, true);
  assert.equal(healRes.next.shadowPhase, 'healed');

  const chronicles = computeCampaignChronicles({
    chapter: 'epilogue',
    act2State: { ...INITIAL_ACT2_STATE, mowerStalledInDitch: true, falseFlyUnmasked: true },
    act3State: { ...INITIAL_ACT3_STATE, soundNotesPlucked: 3, araneaFreed: true, queenDormantLulled: true },
    act4State: { ...healRes.next, lunarSeamsDone: 5 },
    patternMemory: recordPatternInMemory(INITIAL_PATTERN_MEMORY, 'circle', 2),
  });
  assert.equal(chronicles.length, CAMPAIGN_CHRONICLE_IDS.length);

  // All 16 languages preserve i18n integrity including new bundles
  LANGUAGE_OPTIONS.forEach((opt) => {
    const t = getTranslations(opt.code);
    assert.ok(t.patterns.fan.label.length > 0);
    assert.ok(t.patterns.snare.label.length > 0);
    assert.ok(t.chapters.epilogue.title.length > 0);
    assert.ok(t.sleepPartsShort.length > 0);
  });

  // Realm-aware zone detection separates Acts II-IV from Act I hollow landmarks
  assert.equal(detectLocationZone({ x: 0.6, y: 0, z: -9.2 }, [], 'fields'), 'field');
  assert.equal(detectLocationZone({ x: 3.4, y: 0, z: -15.0 }, [], 'fields'), 'windmill');
  assert.equal(detectLocationZone(FIELD_DITCH_POS, [], 'fields'), 'ditch');
  assert.equal(detectLocationZone({ x: 0, y: 0, z: -2 }, [], 'thicket'), 'thicket');
  assert.equal(detectLocationZone({ x: 0, y: 0, z: 3 }, [], 'fortress'), 'nest_sentry');
  assert.equal(detectLocationZone({ x: 5.2, y: 0, z: 2.4 }, [], 'fortress'), 'nest_wax');
  assert.equal(detectLocationZone({ x: 0.2, y: 0, z: -13.2 }, [], 'fortress'), 'nest_queen');
  assert.equal(detectLocationZone({ x: 0.2, y: 0, z: -3.5 }, [], 'sky'), 'sky_canopy');
  assert.equal(detectLocationZone({ x: 0, y: 0, z: -11.5 }, [], 'sky'), 'lunar_tear');
});

test('Pond hydroplaning detection, terrain slope alignment, and full-body biomechanics solver', () => {
  // Pond water is detected inside left pond basin in Act I hollow, but NOT while high on a silk bridge or in other realms
  assert.equal(isOverPondWater(-10.2, -0.6, 'hollow', null), true);
  assert.equal(isOverPondWater(-10.2, -0.6, 'hollow', POND_WATER_Y + 0.8), false);
  assert.equal(isOverPondWater(-10.2, -0.6, 'fields', null), false);
  assert.equal(isOverPondWater(0.4, 3.2, 'hollow', null), false);

  // Terrain slope clamps cleanly within [-0.45, 0.45]
  const slope = computeTerrainSlopeAngles(-10.2, 4.2, 0, []);
  assert.ok(slope.pitch >= -0.45 && slope.pitch <= 0.45);
  assert.ok(slope.roll >= -0.42 && slope.roll <= 0.42);

  // Biomechanics solver distinguishes walk, sprint, swim, fencing, blinking, lip speech, and finger curl
  const walkInput = {
    elapsed: 1.5,
    isMoving: true,
    isSprinting: false,
    isGrounded: true,
    velY: 0,
    yawRate: 0,
    terrainPitch: 0.1,
    terrainRoll: 0,
    isSwimming: false,
    isSailGliding: false,
    isFencing: false,
    combatBlend: 0,
    shootRecoil: 0,
    fearIntensity: 0,
    isSpeaking: false,
    nearAnchor: false,
    gazeYawDelta: 0.2,
    gazePitchDelta: -0.1,
  };
  const walk = computeSpiderBiomechanics(walkInput);
  assert.equal(walk.gaitFreq, 8.5);
  assert.equal(walk.strideAmp, 0.34);
  assert.ok(walk.gazeYaw > 0.15);

  const sprint = computeSpiderBiomechanics({
    elapsed: 0.08,
    isMoving: true,
    isSprinting: true,
    isGrounded: true,
    velY: 0,
    yawRate: 2.5,
    terrainPitch: 0,
    terrainRoll: 0,
    isSwimming: false,
    isSailGliding: false,
    isFencing: true,
    combatBlend: 0.5,
    shootRecoil: 0.8,
    fearIntensity: 0.2,
    isSpeaking: true,
    nearAnchor: true,
    gazeYawDelta: 1.4,
    gazePitchDelta: 0.9,
  });
  assert.equal(sprint.gaitFreq, 12.8);
  assert.equal(sprint.fencingFactor, 1);
  assert.ok(sprint.turnBankRoll < -0.1);
  assert.ok(sprint.blinkWeight > 0.8);
  assert.ok(sprint.lipAperture > 0.35);
  assert.ok(sprint.fingerCurl > 0.4);
  assert.equal(sprint.gazeYaw, 0.35);
  assert.equal(sprint.gazePitch, 0.26);

  const swim = computeSpiderBiomechanics({
    elapsed: 2.0,
    isMoving: true,
    isSprinting: false,
    isGrounded: true,
    velY: 0,
    yawRate: 0,
    terrainPitch: 0,
    terrainRoll: 0,
    isSwimming: true,
    isSailGliding: false,
    isFencing: false,
    combatBlend: 0,
    shootRecoil: 0,
    fearIntensity: 0,
    isSpeaking: false,
    nearAnchor: false,
    gazeYawDelta: 0,
    gazePitchDelta: 0,
  });
  assert.equal(swim.swimFactor, 1);
  assert.equal(swim.gaitFreq, 6.4);
  assert.equal(swim.strideAmp, 0.56);
  assert.equal(swim.landingFlex, 0);
  assert.ok(sprint.parryArc > 0.4);
  assert.ok(sprint.browTilt > 0);
  assert.ok(sprint.turnSpinBias > 0.5);

  const landed = computeSpiderBiomechanics({
    ...walkInput,
    yawRate: -2.0,
    squashY: 0.72,
  });
  assert.ok(landed.landingFlex > 0.9);
  assert.ok(landed.turnSpinBias < -0.4);
});

test('Expanded world bounds, Moth Cocoons, Pattern Guardians Resonance, 20 Lore IDs, and NPC kinematics', () => {
  assert.equal(DEFAULT_WORLD_BOUNDS.minX, -38.0);
  assert.equal(DEFAULT_WORLD_BOUNDS.maxX, 38.0);
  assert.equal(DEFAULT_WORLD_BOUNDS.minZ, -38.0);
  assert.equal(DEFAULT_WORLD_BOUNDS.maxZ, 24.0);

  // Outer clearings produce smooth deterministic terrain while preserving central clearing
  const outerH = groundHeightAt(-28, 12);
  assert.ok(Number.isFinite(outerH));
  assert.equal(groundHeightAt(-28, 12), outerH);

  // Moth Cocoons quest collects outer memories and expands Lore to 20 entries
  let mothState = INITIAL_MOTH_MEMORY;
  assert.equal(MOTH_COCOON_SPOTS.length, 4);
  MOTH_COCOON_SPOTS.forEach((spot, idx) => {
    const res = stepMothMemoryQuest({
      current: mothState,
      spiderPos: { x: spot.x, y: 0, z: spot.z },
    });
    mothState = res.next;
    assert.equal(res.newlyFoundSpots.length, 1);
    assert.equal(res.justCompleted, idx === 3);
    if (idx === 3) {
      assert.equal(res.silkReward, 35);
      assert.equal(res.composureReward, 1);
    }
  });
  assert.equal(mothState.completed, true);

  // Pattern Guardians Resonance quest completes upon 6 patterns, 4 distinct shapes, and 4 moon-buds
  let gQuest = INITIAL_GUARDIAN_QUEST;
  const shapes: ('triangle' | 'star' | 'circle' | 'decoy')[] = ['triangle', 'star', 'circle', 'decoy'];
  shapes.forEach((sh, i) => {
    const res = stepGuardianResonanceQuest({
      current: gQuest,
      wovenShape: sh,
      totalPatterns: i + 3,
      moonBudsCount: i + 1,
    });
    gQuest = res.next;
    if (i === 3) {
      assert.equal(res.justCompleted, true);
      assert.equal(res.silkReward, 30);
    }
  });
  assert.equal(gQuest.completed, true);

  assert.equal(LORE_ENTRY_IDS.length, 20);
  const fullLore = computeUnlockedLoreIds({
    chapter: 'victory',
    greatStrandsDone: 6,
    dewQuestCompleted: true,
    caughtSpecies: { fatbelly: 3, nimble: 3, greenie: 3, tearbearer: 3 },
    hasGlided: true,
    archiveCompleted: true,
    acousticCatches: 1,
    acousticAttuned: true,
    echoDeployed: true,
    echoQuestCompleted: true,
    visitedPondMirror: true,
    moonBudsBloomed: 4,
    rootCachesFound: 3,
    mothCocoonsFound: MOTH_COCOON_SPOTS.map((s) => s.id),
    guardianCompleted: true,
  });
  assert.equal(fullLore.length, 20);

  // NPC Kinematics computes clamped head tracking, wing/leg posture, and alternating Verzil arm swing
  const npc = computeNpcKinematics({
    elapsed: 1.2,
    state: 'dive',
    headTargetRelYaw: 1.5,
    headTargetRelPitch: -0.9,
    verzilStridePhase: 0.7,
    windStrength: 0.5,
  });
  assert.equal(npc.waspHeadYaw, 0.55);
  assert.equal(npc.waspHeadPitch, -0.42);
  assert.equal(npc.waspLegCurl, -0.38);
  assert.ok(npc.verzilArmSwingL > 0 && npc.verzilArmSwingR < 0);

  // Verzil footsteps trample low ground webs, sparing elevated bridge webs above 1.05m clearance
  const lowY = groundHeightAt(2, -4) + 0.35;
  const highY = groundHeightAt(2, -4) + 1.45;
  const trampled = findVerzilTrampledPatternIds({
    patterns: [
      {
        id: 'low_web',
        shape: 'triangle',
        targetSpecies: 'fatbelly',
        center: { x: 2, y: lowY, z: -4 },
        radius: 1.8,
        strength: 1,
        durability: 100,
        maxDurability: 100,
        createdAt: 0,
        lureRadius: 7.5,
        nodeIds: ['a', 'b', 'c'],
      },
      {
        id: 'bridge_web',
        shape: 'triangle',
        targetSpecies: 'fatbelly',
        center: { x: 2, y: highY, z: -4 },
        radius: 1.8,
        strength: 1,
        durability: 100,
        maxDurability: 100,
        createdAt: 0,
        lureRadius: 7.5,
        nodeIds: ['a', 'b', 'c'],
      },
    ],
    bootPositions: [{ x: 2.3, z: -4.2 }],
  });
  assert.deepEqual(trampled, ['low_web']);
});

test('Chapter 2 transitions unconditionally upon wasp departure via echo, decoy, or pursuit timeout', () => {
  // Pursuit timeout in ch2_wasp sends patrolling/perching wasp to departed
  const timeoutPatrol = stepWaspAI({
    state: 'patrol',
    stateTimer: 2.0,
    dt: 0.1,
    spiderPos: { x: 0, y: 0, z: 0 },
    waspPos: { x: 10, y: 3, z: -6 },
    isHiddenInNettle: true,
    leafRippleRisk: 0,
    nearestDecoyPos: null,
    chapter: 'ch2_wasp',
    ch2ChaseElapsed: 36.2,
  });
  assert.equal(timeoutPatrol.nextState, 'departed');

  // Unconditional completion checks only departed state + elapsed >= CH2_DEPART_CONFIRM_SEC
  assert.equal(
    shouldTriggerCh2Completion({
      chapter: 'ch2_wasp',
      hasGrapple: false,
      waspState: 'departed',
      departedElapsedSec: CH2_DEPART_CONFIRM_SEC - 0.1,
    }),
    false,
  );
  assert.equal(
    shouldTriggerCh2Completion({
      chapter: 'ch2_wasp',
      hasGrapple: false,
      waspState: 'departed',
      departedElapsedSec: CH2_DEPART_CONFIRM_SEC,
    }),
    true,
  );
  assert.equal(
    shouldTriggerCh2Completion({
      chapter: 'ch2_wasp',
      hasGrapple: true,
      waspState: 'departed',
      departedElapsedSec: 4.0,
    }),
    false,
  );
});

test('Ch3 compass guides player through Great Anchors -> Frame -> Pantry and highlights shapes', () => {
  const anchors = [
    { id: 'anchor_stump', label: 'Stump', position: { x: -15.6, y: 1.8, z: 1.5 }, zone: 'stump' as const, isGreatAnchor: true },
    { id: 'anchor_left_birch', label: 'Left Birch', position: { x: -8.6, y: 1.7, z: -12.5 }, zone: 'left_birch' as const, isGreatAnchor: true },
    { id: 'anchor_right_birch', label: 'Right Birch', position: { x: 10.2, y: 1.7, z: -11.5 }, zone: 'right_birch' as const, isGreatAnchor: true },
    { id: 'frame_core', label: 'Frame', position: { x: 0, y: 1.7, z: -13.5 }, zone: 'field' as const, isFrameNode: true },
  ];

  const firstTarget = computeCh3CompassTarget({
    chapter: 'ch3_great_pattern',
    spiderPos: { x: -7, y: 0.4, z: -9 },
    camYaw: 0,
    anchors,
    strands: [],
    activeThreadFromId: null,
    silk: 40,
  });
  assert.ok(firstTarget);
  assert.equal(firstTarget.targetId, 'anchor_left_birch');
  assert.equal(firstTarget.incompleteAnchorsCount, 3);

  // While holding active thread from a Great Anchor, points to Frame node
  const carryingTarget = computeCh3CompassTarget({
    chapter: 'ch3_great_pattern',
    spiderPos: { x: -8.6, y: 1.6, z: -12.5 },
    camYaw: 0,
    anchors,
    strands: [],
    activeThreadFromId: 'anchor_left_birch',
    silk: 40,
  });
  assert.equal(carryingTarget?.targetKind, 'frame');
  assert.equal(carryingTarget?.targetId, 'frame_core');

  // Once 6 bearing strands are stretched, points to Pantry/Great Frame for silk gathering
  const sixStrands = Array.from({ length: 6 }, (_, i) => ({
    id: `b_${i}`,
    fromId: i < 2 ? 'anchor_stump' : i < 4 ? 'anchor_left_birch' : 'anchor_right_birch',
    toId: 'frame_core',
    isBearing: true,
    durability: 100,
    maxDurability: 100,
    createdAt: i,
  }));
  const silkTarget = computeCh3CompassTarget({
    chapter: 'ch3_great_pattern',
    spiderPos: { x: 0, y: 0.4, z: 0 },
    camYaw: 0,
    anchors,
    strands: sixStrands,
    activeThreadFromId: null,
    silk: 65,
  });
  assert.equal(silkTarget?.targetKind, 'pantry');
  assert.equal(silkTarget?.incompleteAnchorsCount, 0);

  // Recommended pattern highlights Decoy during Ch2 wasp encounter
  assert.deepEqual(
    computeRecommendedPatterns({
      chapter: 'ch2_wasp',
      waspState: 'patrol',
      weather: 'calm',
      hasLeftBirchBrace: false,
      dewQuest: INITIAL_DEW_QUEST,
      snareUnlocked: false,
    }),
    ['decoy'],
  );
});

test('Instant menu return never confirms while destructive restart/overwrite confirms appropriately', () => {
  assert.equal(
    shouldConfirmDestructiveMenuAction({
      action: 'menu',
      screen: 'playing',
      hasSuspendedBattle: false,
    }),
    false,
  );
  assert.equal(
    shouldConfirmDestructiveMenuAction({
      action: 'menu',
      screen: 'paused',
      hasSuspendedBattle: true,
    }),
    false,
  );
  assert.equal(
    shouldConfirmDestructiveMenuAction({
      action: 'restart',
      screen: 'paused',
      hasSuspendedBattle: false,
    }),
    true,
  );
  assert.equal(
    shouldConfirmDestructiveMenuAction({
      action: 'restart',
      screen: 'gameover',
      hasSuspendedBattle: false,
    }),
    false,
  );
  assert.equal(
    shouldConfirmDestructiveMenuAction({
      action: 'new_game',
      screen: 'title',
      hasSuspendedBattle: false,
    }),
    false,
  );
  assert.equal(
    shouldConfirmDestructiveMenuAction({
      action: 'new_game',
      screen: 'title',
      hasSuspendedBattle: true,
    }),
    true,
  );
  assert.equal(
    shouldConfirmDestructiveMenuAction({
      action: 'switch_act',
      screen: 'title',
      hasSuspendedBattle: true,
    }),
    true,
  );

  for (const opt of LANGUAGE_OPTIONS) {
    const b = getTranslations(opt.code);
    assert.ok(b.continueBtn.length > 0);
    assert.ok(b.confirmDestructiveRestart.length > 0);
    assert.ok(b.confirmYes.length > 0);
    assert.ok(b.confirmCancel.length > 0);
  }
});

test('Ch3 stepped objective tracker, 4.8m anchor radius, faster Ch2 decoy departure, and 5-term glossary i18n', () => {
  assert.equal(ANCHOR_INTERACT_RADIUS, 4.8);
  assert.equal(GLOSSARY_TERM_IDS.length, 5);
  assert.equal(CH2_DEPART_CONFIRM_SEC, 1.0);

  // Outside ch3_great_pattern returns null
  assert.equal(
    computeCh3StepState({
      chapter: 'ch2_wasp',
      strands: [],
      boundGreatAnchorIds: [],
      silk: 40,
    }),
    null,
  );

  // Step 1 active while fewer than 3 anchors locked
  const step1 = computeCh3StepState({
    chapter: 'ch3_great_pattern',
    strands: [],
    boundGreatAnchorIds: ['anchor_stump', 'anchor_left_birch'],
    silk: 40,
  });
  assert.ok(step1);
  assert.equal(step1.activeStep, 1);
  assert.equal(step1.anchorsConnected, 2);
  assert.equal(step1.step1Done, false);

  // Step 2 active once all 3 Great Anchors connected, with fewer than 6 bearing strands
  const threeBearing = ['anchor_stump', 'anchor_left_birch', 'anchor_right_birch'].map((id, i) => ({
    id: `s_${i}`,
    fromId: id,
    toId: 'frame_core',
    isBearing: true,
    durability: 100,
    maxDurability: 100,
    createdAt: i,
  }));
  const step2 = computeCh3StepState({
    chapter: 'ch3_great_pattern',
    strands: threeBearing,
    boundGreatAnchorIds: ['anchor_stump', 'anchor_left_birch', 'anchor_right_birch'],
    silk: 55,
  });
  assert.ok(step2);
  assert.equal(step2.activeStep, 2);
  assert.equal(step2.step1Done, true);
  assert.equal(step2.step2Done, false);
  assert.equal(step2.bearingCount, 3);

  // Step 3 active once 6 bearing strands connected; completes at 100 silk
  const sixBearing = [...threeBearing, ...threeBearing.map((s, i) => ({ ...s, id: `s2_${i}` }))];
  const step3NeedSilk = computeCh3StepState({
    chapter: 'ch3_great_pattern',
    strands: sixBearing,
    boundGreatAnchorIds: [],
    silk: 82,
  });
  assert.ok(step3NeedSilk);
  assert.equal(step3NeedSilk.activeStep, 3);
  assert.equal(step3NeedSilk.step2Done, true);
  assert.equal(step3NeedSilk.step3Done, false);

  const step3Done = computeCh3StepState({
    chapter: 'ch3_great_pattern',
    strands: sixBearing,
    boundGreatAnchorIds: [],
    silk: 104,
  });
  assert.ok(step3Done);
  assert.equal(step3Done.step3Done, true);

  // Lured wasp departs in <= 2.5s onto decoy in ch2_wasp
  const decoyLeave = stepWaspAI({
    state: 'lured',
    stateTimer: 2.45,
    dt: 0.1,
    spiderPos: { x: 0, y: 0, z: 0 },
    waspPos: { x: 4, y: 1.5, z: -4 },
    isHiddenInNettle: true,
    leafRippleRisk: 0,
    nearestDecoyPos: { x: 4, y: 1, z: -4 },
    chapter: 'ch2_wasp',
  });
  assert.equal(decoyLeave.nextState, 'departed');

  // All 16 languages include tutorialOverlays, actionToasts, glossaryTerms, and ch3Steps
  for (const opt of LANGUAGE_OPTIONS) {
    const t = getTranslations(opt.code);
    assert.ok(t.tutorialOverlays.first_anchor.length > 0);
    assert.ok(t.tutorialOverlays.wasp_perched.length > 0);
    assert.ok(t.actionToasts.anchor_locked.length > 0);
    assert.ok(t.actionToasts.bearing_added.length > 0);
    assert.ok(t.glossaryTitle.length > 0);
    assert.ok(t.ch3Steps.step1.length > 0);
    for (const termId of GLOSSARY_TERM_IDS) {
      assert.ok(t.glossaryTerms[termId].term.length > 0);
      assert.ok(t.glossaryTerms[termId].desc.length > 0);
    }
  }
});

test('WoW camera & movement solver handles RMB align/strafe, LMB+RMB auto-run, no-RMB A/D turn, and target orbit', () => {
  // 1. LMB held alone preserves spiderYaw even if camYaw rotated
  const lmbOnly = computeWowCameraAndMovementStep({
    camYaw: Math.PI * 0.65,
    spiderYaw: 0.2,
    spiderPos: { x: 0, z: 0 },
    targetPos: null,
    isLeftMouseDown: true,
    isRightMouseDown: false,
    moveForwardHeld: false,
    moveBackwardHeld: false,
    moveLeftHeld: false,
    moveRightHeld: false,
    dt: 0.016,
  });
  assert.ok(Math.abs(lmbOnly.nextSpiderYaw - 0.2) < 1e-6);
  assert.equal(lmbOnly.moveScale, 0);

  // 2. RMB held aligns spider to camera forward (-sin(yaw), -cos(yaw)) and A/D strafes along rightVector
  const camYaw = Math.PI * 0.5; // forward = (-1, 0), right = (0, -1), yaw = -PI/2
  const rmbStrafeLeft = computeWowCameraAndMovementStep({
    camYaw,
    spiderYaw: 0,
    spiderPos: { x: 0, z: 0 },
    targetPos: null,
    isLeftMouseDown: false,
    isRightMouseDown: true,
    moveForwardHeld: false,
    moveBackwardHeld: false,
    moveLeftHeld: true,
    moveRightHeld: false,
    dt: 0.016,
  });
  const expectedCamFwdYaw = normalizeAngle(
    Math.atan2(-Math.sin(camYaw), -Math.cos(camYaw)),
  );
  assert.ok(Math.abs(rmbStrafeLeft.nextSpiderYaw - expectedCamFwdYaw) < 1e-6);
  assert.equal(rmbStrafeLeft.moveScale, 1);
  // Left strafe = -rightVector = (0, +1)
  assert.ok(Math.abs(rmbStrafeLeft.moveDirX - 0) < 1e-6);
  assert.ok(Math.abs(rmbStrafeLeft.moveDirZ - 1) < 1e-6);

  // 3. LMB + RMB held auto-runs forward along camera forwardVector
  const bothMouse = computeWowCameraAndMovementStep({
    camYaw: 0, // forward = (0, -1)
    spiderYaw: 0,
    spiderPos: { x: 0, z: 0 },
    targetPos: null,
    isLeftMouseDown: true,
    isRightMouseDown: true,
    moveForwardHeld: false,
    moveBackwardHeld: false,
    moveLeftHeld: false,
    moveRightHeld: false,
    dt: 0.016,
  });
  assert.equal(bothMouse.moveScale, 1);
  assert.ok(Math.abs(bothMouse.moveDirX - 0) < 1e-6);
  assert.ok(Math.abs(bothMouse.moveDirZ - -1) < 1e-6);

  // 4. Without RMB: A turns CCW (+yaw) without translating, S backpedals along spider facing without 180 flip
  const keyATurn = computeWowCameraAndMovementStep({
    camYaw: 0,
    spiderYaw: 0,
    spiderPos: { x: 0, z: 0 },
    targetPos: null,
    isLeftMouseDown: false,
    isRightMouseDown: false,
    moveForwardHeld: false,
    moveBackwardHeld: false,
    moveLeftHeld: true,
    moveRightHeld: false,
    dt: 0.5,
  });
  assert.ok(keyATurn.nextSpiderYaw > 0.5);
  assert.equal(keyATurn.moveScale, 0);

  const keySBackpedal = computeWowCameraAndMovementStep({
    camYaw: 0,
    spiderYaw: 0, // facing +Z
    spiderPos: { x: 0, z: 0 },
    targetPos: null,
    isLeftMouseDown: false,
    isRightMouseDown: false,
    moveForwardHeld: false,
    moveBackwardHeld: true,
    moveLeftHeld: false,
    moveRightHeld: false,
    dt: 0.016,
  });
  assert.equal(keySBackpedal.nextSpiderYaw, 0);
  assert.equal(keySBackpedal.moveScale, 1);
  assert.ok(Math.abs(keySBackpedal.moveDirZ - -1) < 1e-6);

  // 5. Active target locks face toward targetPos and A/D orbits sideways relative to target
  const targetOrbitRight = computeWowCameraAndMovementStep({
    camYaw: 0,
    spiderYaw: 0,
    spiderPos: { x: 0, z: 0 },
    targetPos: { x: 10, z: 0 }, // tFwd = (1, 0), tRight = (0, 1)
    isLeftMouseDown: false,
    isRightMouseDown: false,
    moveForwardHeld: false,
    moveBackwardHeld: false,
    moveLeftHeld: false,
    moveRightHeld: true,
    dt: 0.016,
  });
  assert.ok(targetOrbitRight.targetFaceYaw !== null);
  assert.ok(Math.abs((targetOrbitRight.targetFaceYaw ?? 0) - Math.PI / 2) < 1e-6);
  assert.equal(targetOrbitRight.moveScale, 1);
  assert.ok(Math.abs(targetOrbitRight.moveDirX - 0) < 1e-6);
  assert.ok(Math.abs(targetOrbitRight.moveDirZ - 1) < 1e-6);
});

test('Soundtrack URL fallback resolver and target volume curve handle errors and game states', () => {
  const track = SOUNDTRACK_TRACKS[2]; // Conflict of the Soul.ogg -> ./music/ambient/the_deep_path.ogg
  const available = new Set([track.file]);
  const ambient = new Set([track.fallbackFile]);

  // Custom blob overrides default files until marked failed
  assert.equal(
    resolveTrackPlaybackCandidate({
      track,
      customBlobUrl: 'blob:custom-track',
      availableFiles: available,
      ambientFiles: ambient,
    }),
    'blob:custom-track',
  );

  // Primary .ogg selected when available and not failed
  assert.equal(
    resolveTrackPlaybackCandidate({
      track,
      availableFiles: available,
      ambientFiles: ambient,
    }),
    track.url,
  );

  // Marking primary URL failed seamlessly falls back to Vorbis ambient track
  const failedPrimary = new Set([track.url]);
  assert.equal(
    resolveTrackPlaybackCandidate({
      track,
      availableFiles: available,
      ambientFiles: ambient,
      failedUrls: failedPrimary,
    }),
    track.fallbackUrl,
  );

  // Both failed returns null so carousel can advance without looping
  const failedBoth = new Set([track.url, track.fallbackUrl]);
  assert.equal(
    resolveTrackPlaybackCandidate({
      track,
      availableFiles: available,
      ambientFiles: ambient,
      failedUrls: failedBoth,
    }),
    null,
  );

  // Volume curve keeps music clearly audible alongside SFX and silences cleanly when muted
  assert.equal(
    computeTargetMusicVolume({ active: true, isTitle: false, hiddenInNettle: false, muted: false }),
    0.48,
  );
  assert.equal(
    computeTargetMusicVolume({ active: true, isTitle: true, hiddenInNettle: false, muted: false }),
    0.42,
  );
  assert.equal(
    computeTargetMusicVolume({ active: true, isTitle: false, hiddenInNettle: true, muted: false }),
    0.3,
  );
  assert.equal(
    computeTargetMusicVolume({ active: false, isTitle: false, hiddenInNettle: false, muted: false }),
    0.26,
  );
  assert.equal(
    computeTargetMusicVolume({ active: true, isTitle: false, hiddenInNettle: false, muted: true }),
    0,
  );
});

test('clampLoadProgress enforces monotonic [0, 1] resource loading telemetry', () => {
  assert.equal(clampLoadProgress(0.25, 0), 0.25);
  assert.equal(clampLoadProgress(0.1, 0.45), 0.45);
  assert.equal(clampLoadProgress(1.4, 0.7), 1);
  assert.equal(clampLoadProgress(Number.NaN, 0.62), 0.62);
  assert.equal(clampLoadProgress(-0.5, 0), 0);
});

test('stepHitstopTimeScale smoothly dilates physics delta without freezing timers', () => {
  const active = stepHitstopTimeScale(0.08, 0.016, false);
  assert.equal(active.timeScale, 0.08);
  assert.ok(Math.abs(active.nextTimer - 0.064) < 1e-6);

  const cleared = stepHitstopTimeScale(0, 0.016, false);
  assert.equal(cleared.timeScale, 1);
  assert.equal(cleared.nextTimer, 0);

  const reduced = stepHitstopTimeScale(0.09, 0.016, true);
  assert.equal(reduced.timeScale, 1);
  assert.equal(reduced.nextTimer, 0);
});

test('computeCameraShakeOffset outputs bounded positional & rotational impulses', () => {
  const calm = computeCameraShakeOffset(0, 2.5, false, 0);
  assert.equal(calm.posX, 0);
  assert.equal(calm.rotZ, 0);

  const hit = computeCameraShakeOffset(0.85, 1.37, false, 40);
  assert.ok(Math.hypot(hit.posX, hit.posY, hit.posZ) > 0.005);
  assert.ok(Math.abs(hit.rotZ) > 0 && Math.abs(hit.rotZ) < 0.04);
  assert.ok(Math.abs(hit.rotX) < 0.03);

  const reduced = computeCameraShakeOffset(0.95, 1.37, true, 90);
  assert.equal(reduced.posX, 0);
  assert.equal(reduced.posY, 0);
  assert.equal(reduced.rotZ, 0);
  assert.equal(reduced.rotX, 0);
});

test('SilkClothSim keeps pinned row fixed while fluttering tail vertices under airflow and resets cleanly', () => {
  const plane = new THREE.PlaneGeometry(0.4, 0.5, 4, 4);
  const posAttr = plane.attributes.position as THREE.BufferAttribute;
  const initialTopY = posAttr.getY(0);
  const initialTailZ = posAttr.getZ(posAttr.count - 1);

  const sim = new SilkClothSim(plane, {
    segX: 4,
    segY: 4,
    pinMode: 'top_row',
    gravityY: -4.2,
    damping: 0.94,
    iterations: 4,
    maxDisplacement: 0.25,
  });

  for (let i = 0; i < 20; i++) {
    sim.step({
      dt: 0.016,
      elapsed: i * 0.016,
      forwardSpeed: 4.5,
      verticalVel: 0.2,
      yawRate: 0.5,
      windStrength: 0.75,
    });
  }

  // Pinned top vertex must remain anchored at its rest coordinates
  assert.ok(Math.abs(posAttr.getY(0) - initialTopY) < 1e-5);
  // Unpinned tail vertex should deflect smoothly in Z under airflow
  const deflectedTailZ = posAttr.getZ(posAttr.count - 1);
  assert.notEqual(deflectedTailZ, initialTailZ);
  assert.ok(Math.abs(deflectedTailZ - initialTailZ) <= 0.2501);
  assert.ok(Number.isFinite(deflectedTailZ));

  // Wet cloth sags lower under added rain weight than dry/frosted cloth
  const wetSim = new SilkClothSim(plane.clone(), { segX: 4, segY: 4, pinMode: 'top_row', gravityY: -4.2 });
  const wetPos = (wetSim as unknown as { posAttr: THREE.BufferAttribute }).posAttr;
  for (let i = 0; i < 16; i++) {
    wetSim.step({
      dt: 0.016,
      elapsed: i * 0.016,
      forwardSpeed: 0,
      verticalVel: 0,
      yawRate: 0,
      windStrength: 0.2,
      wetness: 0.95,
      frostStiffness: 0,
    });
  }
  const wetTailY = wetPos.getY(wetPos.count - 1);

  const frostSim = new SilkClothSim(plane.clone(), { segX: 4, segY: 4, pinMode: 'top_row', gravityY: -4.2 });
  const frostPos = (frostSim as unknown as { posAttr: THREE.BufferAttribute }).posAttr;
  for (let i = 0; i < 16; i++) {
    frostSim.step({
      dt: 0.016,
      elapsed: i * 0.016,
      forwardSpeed: 0,
      verticalVel: 0,
      yawRate: 0,
      windStrength: 0.2,
      wetness: 0,
      frostStiffness: 0.95,
    });
  }
  const frostTailY = frostPos.getY(frostPos.count - 1);
  assert.ok(wetTailY < frostTailY);

  sim.reset();
  assert.ok(Math.abs(posAttr.getZ(posAttr.count - 1) - initialTailZ) < 1e-5);
  plane.dispose();
});

test('hot-loop solvers populate caller-owned out structs cleanly without allocation drift', () => {
  const wowOut = {
    nextSpiderYaw: 0,
    targetFaceYaw: null as number | null,
    moveDirX: 0,
    moveDirZ: 0,
    moveScale: 0,
    forwardX: 0,
    forwardZ: 0,
    rightX: 0,
    rightZ: 0,
  };
  const wowDirect = computeWowCameraAndMovementStep({
    camYaw: 0.4,
    spiderYaw: 0.1,
    spiderPos: { x: 1, z: -2 },
    targetPos: null,
    isLeftMouseDown: false,
    isRightMouseDown: true,
    moveForwardHeld: true,
    moveBackwardHeld: false,
    moveLeftHeld: false,
    moveRightHeld: false,
    dt: 0.016,
  });
  const wowReused = computeWowCameraAndMovementStep(
    {
      camYaw: 0.4,
      spiderYaw: 0.1,
      spiderPos: { x: 1, z: -2 },
      targetPos: null,
      isLeftMouseDown: false,
      isRightMouseDown: true,
      moveForwardHeld: true,
      moveBackwardHeld: false,
      moveLeftHeld: false,
      moveRightHeld: false,
      dt: 0.016,
    },
    wowOut,
  );
  assert.equal(wowReused, wowOut);
  assert.deepEqual(wowReused, wowDirect);

  const fearOut = {
    intensity: 0,
    aimScatterRad: 0,
    hearingMultiplier: 1,
    leafRippleRisk: 0,
    blocksPrecision: false,
  };
  const fearDirect = computeFearState({
    spiderPos: { x: 0, y: 0, z: 0 },
    waspPos: { x: 4, y: 1, z: 0 },
    waspState: 'investigate',
    isHiddenInNettle: false,
    isMoving: true,
    windStrength: 0.3,
  });
  const fearReused = computeFearState(
    {
      spiderPos: { x: 0, y: 0, z: 0 },
      waspPos: { x: 4, y: 1, z: 0 },
      waspState: 'investigate',
      isHiddenInNettle: false,
      isMoving: true,
      windStrength: 0.3,
    },
    fearOut,
  );
  assert.equal(fearReused, fearOut);
  assert.deepEqual(fearReused, fearDirect);

  const radarOut = { x: 0, z: 0, clamped: false };
  const radarReused = projectToRadarCoords({ x: 0, y: 0, z: 0 }, 0, { x: 11, y: 0, z: -11 }, 22, radarOut);
  assert.equal(radarReused, radarOut);
  assert.equal(radarOut.x, 0.5);
  assert.equal(radarOut.z, -0.5);

  const hitstopOut = { nextTimer: 0, timeScale: 1 };
  const hs = stepHitstopTimeScale(0.08, 0.016, false, hitstopOut);
  assert.equal(hs, hitstopOut);
  assert.equal(hs.timeScale, 0.08);
});

test('Pass 2 quest and status steppers preserve referential identity when idle and reuse out structs', () => {
  const budOut = { next: INITIAL_MOON_BUDS_STATE, newlyBloomedSpots: [], silkReward: 0 };
  const budIdle = stepMoonBuds(
    { current: INITIAL_MOON_BUDS_STATE, spiderPos: { x: 99, y: 0, z: 99 } },
    budOut,
  );
  assert.equal(budIdle, budOut);
  assert.equal(budIdle.next, INITIAL_MOON_BUDS_STATE);
  assert.equal(budIdle.newlyBloomedSpots.length, 0);

  const cacheOut = {
    next: INITIAL_ROOT_CACHE_QUEST,
    newlyFoundSpots: [],
    justCompleted: false,
    silkReward: 0,
    composureReward: 0,
  };
  const cacheIdle = stepRootCacheQuest(
    { current: INITIAL_ROOT_CACHE_QUEST, spiderPos: { x: 99, y: 0, z: 99 } },
    cacheOut,
  );
  assert.equal(cacheIdle, cacheOut);
  assert.equal(cacheIdle.next, INITIAL_ROOT_CACHE_QUEST);

  const mothOut = {
    next: INITIAL_MOTH_MEMORY,
    newlyFoundSpots: [],
    justCompleted: false,
    silkReward: 0,
    composureReward: 0,
  };
  const mothIdle = stepMothMemoryQuest(
    { current: INITIAL_MOTH_MEMORY, spiderPos: { x: 99, y: 0, z: 99 } },
    mothOut,
  );
  assert.equal(mothIdle, mothOut);
  assert.equal(mothIdle.next, INITIAL_MOTH_MEMORY);

  const acousticOut = { next: INITIAL_ACOUSTIC_TRIAL, justAttuned: false };
  const acousticIdle = stepAcousticTrial(
    {
      current: INITIAL_ACOUSTIC_TRIAL,
      dt: 0.016,
      zone: 'log',
      isMoving: false,
      isGrounded: true,
      windWarning: false,
      fearIntensity: 0,
    },
    acousticOut,
  );
  assert.equal(acousticIdle, acousticOut);
  assert.equal(acousticIdle.next, INITIAL_ACOUSTIC_TRIAL);

  const echoOut = { next: INITIAL_SILK_ECHO, justExpired: false };
  const echoIdle = stepSilkEcho(INITIAL_SILK_ECHO, 0.016, echoOut);
  assert.equal(echoIdle, echoOut);
  assert.equal(echoIdle.next, INITIAL_SILK_ECHO);

  const dewOut = { nextAccumulator: 0, silkGained: 0, repairedCount: 0 };
  const dewIdle = stepWebDewRegeneration(
    {
      patterns: [],
      dt: 0.016,
      isCalm: true,
      dewTempered: false,
      accumulator: 0.25,
      silk: 40,
      maxSilk: 100,
    },
    dewOut,
  );
  assert.equal(dewIdle, dewOut);
  assert.equal(dewIdle.nextAccumulator, 0.25);
});

test('computeDynamicCameraFov and SilkClothSim airBurst deliver bounded tactile response', () => {
  assert.equal(
    computeDynamicCameraFov({
      baseFov: 50,
      isSprinting: true,
      isDashing: true,
      isSailGliding: true,
      reducedEffects: true,
    }),
    50,
  );
  assert.equal(
    computeDynamicCameraFov({
      baseFov: 50,
      isSprinting: false,
      isDashing: true,
      isSailGliding: false,
      reducedEffects: false,
    }),
    53.2,
  );
  assert.equal(
    computeDynamicCameraFov({
      baseFov: 50,
      isSprinting: false,
      isDashing: false,
      isSailGliding: true,
      reducedEffects: false,
    }),
    52.4,
  );
  assert.equal(
    computeDynamicCameraFov({
      baseFov: 50,
      isSprinting: true,
      isDashing: false,
      isSailGliding: false,
      reducedEffects: false,
    }),
    51.6,
  );

  const plane = new THREE.PlaneGeometry(0.4, 0.5, 2, 3);
  const sim = new SilkClothSim(plane, { segX: 2, segY: 3, pinMode: 'top_row' });
  const posAttr = plane.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < 6; i++) {
    sim.step({
      dt: 0.016,
      elapsed: i * 0.016,
      forwardSpeed: 4.5,
      verticalVel: 0,
      yawRate: 0.2,
      windStrength: 0.3,
      glideLift: 0.5,
      airBurst: 1.0,
    });
  }
  const tailZ = posAttr.getZ(posAttr.count - 1);
  assert.ok(Number.isFinite(tailZ) && tailZ < 0);
  plane.dispose();
});

test('Pass 7 Act II-IV and Guardian steppers reuse out structs cleanly without drift', () => {
  const guardOut: GuardianResonanceStepResult = {
    next: INITIAL_GUARDIAN_QUEST,
    progressed: false,
    justCompleted: false,
    silkReward: 0,
  };
  const guardRes = stepGuardianResonanceQuest(
    {
      current: INITIAL_GUARDIAN_QUEST,
      wovenShape: null,
      totalPatterns: 0,
      moonBudsCount: 0,
    },
    guardOut,
  );
  assert.equal(guardRes, guardOut);
  assert.equal(guardRes.next, INITIAL_GUARDIAN_QUEST);
  assert.equal(guardRes.progressed, false);

  const act2Clone = {
    ...INITIAL_ACT2_STATE,
    mowerPos: { ...INITIAL_ACT2_STATE.mowerPos },
    fieldShardsFound: [...INITIAL_ACT2_STATE.fieldShardsFound],
  };
  const mowerOut: MowerBossStepResult = {
    next: act2Clone,
    scaredSpider: false,
    justStalled: false,
  };
  const mowerRes = stepMowerBoss(
    {
      state: act2Clone,
      dt: 0.05,
      lurePos: { x: 0, y: 0, z: 0 },
      spiderPos: { x: 20, y: 0, z: 20 },
    },
    mowerOut,
  );
  assert.equal(mowerRes, mowerOut);
  assert.equal(mowerRes.next, act2Clone);
  assert.ok(act2Clone.mowerPos.x < INITIAL_ACT2_STATE.mowerPos.x);

  const act3Clone = { ...INITIAL_ACT3_STATE, sleepParts: { ...INITIAL_ACT3_STATE.sleepParts } };
  const queenOut: QueenSleepStepResult = { next: act3Clone, justWoke: false };
  const qRes = stepQueenSleepNoise(
    {
      state: act3Clone,
      dt: 0.1,
      nearThrone: true,
      isMovingFast: true,
      hasSoundDampener: false,
    },
    queenOut,
  );
  assert.equal(qRes, queenOut);
  assert.equal(qRes.next, act3Clone);
  assert.ok(act3Clone.queenSleepNoise > 0);

  const act4Clone = {
    ...INITIAL_ACT4_STATE,
    zereshkiUnwoven: [...INITIAL_ACT4_STATE.zereshkiUnwoven] as [
      boolean,
      boolean,
      boolean,
      boolean,
      boolean,
    ],
  };
  const stormOut: StormSkyHazardStepResult = { next: act4Clone, tornByLightning: false };
  const sRes = stepStormSkyHazard(
    {
      state: act4Clone,
      wetness: 0.5,
      lightningPulse: true,
      underShelterLeaf: false,
    },
    stormOut,
  );
  assert.equal(sRes, stormOut);
  assert.equal(sRes.tornByLightning, true);
  assert.ok(act4Clone.sailIntegrity < 1);

  assert.equal(
    stepRainAndWetness({ wetness: 0.2, weather: 'rainy', underShelterLeaf: false, dt: 0.5 }),
    0.255,
  );

  const hitOut: string[] = ['stale'];
  const yBase = groundHeightAt(2, 2, 'fields') + 0.2;
  const pat = createPatternRecord({
    id: 'pat_trample_test',
    shape: 'triangle',
    nodeIds: ['n1', 'n2', 'n3'],
    positions: [
      { x: 1.5, y: yBase, z: 1.5 },
      { x: 2.5, y: yBase, z: 1.5 },
      { x: 2.0, y: yBase, z: 3.0 },
    ],
    createdAt: 0,
  });
  const trampled = findVerzilTrampledPatternIds({
    patterns: [pat],
    bootPositions: [{ x: 2.2, z: 2.1 }],
    outHitIds: hitOut,
  });
  assert.equal(trampled, hitOut);
  assert.deepEqual(hitOut, ['pat_trample_test']);
});

test('Pass 10 computeNearMissAirWake scales wake cleanly, suppresses trauma in reducedEffects, and reuses out struct', () => {
  const out: NearMissAirWakeResult = { clothWake: -1, cameraTraumaFloor: -1 };
  const calm = computeNearMissAirWake(
    {
      spiderPos: { x: 0, y: 0, z: 0 },
      waspPos: { x: 10, y: 3, z: 0 },
      waspActive: true,
      mowerPos: { x: -12, y: 0, z: 0 },
      mowerActive: false,
      bootPositions: [{ x: 12, z: 12 }],
      bootActive: false,
      reducedEffects: false,
    },
    out,
  );
  assert.equal(calm, out);
  assert.equal(calm.clothWake, 0);
  assert.equal(calm.cameraTraumaFloor, 0);

  const waspNear = computeNearMissAirWake(
    {
      spiderPos: { x: 0, y: 0, z: 0 },
      waspPos: { x: 2.1, y: 0, z: 0 },
      waspActive: true,
      mowerPos: { x: -12, y: 0, z: 0 },
      mowerActive: false,
      bootPositions: [],
      bootActive: false,
      reducedEffects: false,
    },
    out,
  );
  assert.ok(waspNear.clothWake > 0.4 && waspNear.clothWake <= 1);
  assert.ok(waspNear.cameraTraumaFloor > 0 && waspNear.cameraTraumaFloor <= 0.16);

  const reduced = computeNearMissAirWake(
    {
      spiderPos: { x: 0, y: 0, z: 0 },
      waspPos: { x: 0, y: 0, z: 0 },
      waspActive: false,
      mowerPos: { x: 1.2, y: 0, z: 0 },
      mowerActive: true,
      bootPositions: [{ x: 1.0, z: 0 }],
      bootActive: true,
      reducedEffects: true,
    },
    out,
  );
  assert.ok(reduced.clothWake > 0.5);
  assert.equal(reduced.cameraTraumaFloor, 0);
});

test('Pass 16 computeEnvironmentLightEnvelope drives storm flash, dew shimmer, and reducedEffects cap', () => {
  const out = { moonKeyBoost: 0, dewShimmerBoost: 0, beamOpacity: 0 };
  const calm = computeEnvironmentLightEnvelope(
    {
      lightningFlashSec: 0,
      moonRestored: 0.25,
      windStrength: 0.2,
      elapsed: 1.5,
      reducedEffects: false,
    },
    out,
  );
  assert.equal(calm, out);
  assert.ok(calm.moonKeyBoost >= 0.08 && calm.moonKeyBoost < 0.2);
  assert.ok(calm.beamOpacity > 0.02 && calm.beamOpacity < 0.07);

  const strike = computeEnvironmentLightEnvelope(
    {
      lightningFlashSec: 0.6,
      moonRestored: 0.5,
      windStrength: 0.9,
      elapsed: 2.0,
      reducedEffects: false,
    },
    out,
  );
  assert.ok(strike.moonKeyBoost > 1.2);
  assert.ok(strike.dewShimmerBoost > 0.3);

  const damped = computeEnvironmentLightEnvelope(
    {
      lightningFlashSec: 0.6,
      moonRestored: 0.5,
      windStrength: 0.9,
      elapsed: 2.0,
      reducedEffects: true,
    },
    out,
  );
  assert.ok(damped.moonKeyBoost < 0.6);
});

test('computeWheelZoomDistance scales smoothly with deltaY/deltaMode and clamps to macro-closeup..wide bounds', () => {
  assert.equal(MIN_CAMERA_ZOOM_DIST, 1.25);
  assert.equal(MAX_CAMERA_ZOOM_DIST, 11.5);

  // Wheel up (negative deltaY) zooms closer smoothly; wheel down zooms out
  const zoomedIn = computeWheelZoomDistance(5.4, -120, 0);
  assert.ok(zoomedIn < 5.4 && zoomedIn > MIN_CAMERA_ZOOM_DIST);
  const zoomedOut = computeWheelZoomDistance(5.4, 120, 0);
  assert.ok(zoomedOut > 5.4 && zoomedOut < MAX_CAMERA_ZOOM_DIST);

  // Line mode (deltaMode=1) & page mode (deltaMode=2) normalize sensibly
  const lineZoom = computeWheelZoomDistance(5.4, -3, 1);
  assert.ok(lineZoom < 5.4 && lineZoom >= MIN_CAMERA_ZOOM_DIST);
  const pageZoom = computeWheelZoomDistance(5.4, 1, 2);
  assert.ok(pageZoom > 5.4 && pageZoom <= MAX_CAMERA_ZOOM_DIST);

  // Clamps strictly to [1.25, 11.5]
  assert.equal(computeWheelZoomDistance(1.3, -9999, 0), MIN_CAMERA_ZOOM_DIST);
  assert.equal(computeWheelZoomDistance(11.4, 9999, 0), MAX_CAMERA_ZOOM_DIST);
  assert.equal(computeWheelZoomDistance(5.4, 0, 0), 5.4);
});

test('Guide Mode defaults ON, persists false cleanly, and provides localized labels across all 16 languages', () => {
  assert.equal(DEFAULT_SETTINGS.guideMode, true);

  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (key: string) =>
        key === 'orb_weaver_settings_v2' ? JSON.stringify({ guideMode: false }) : null,
    },
  };
  try {
    const loadedOff = loadUserSettings();
    assert.equal(loadedOff.guideMode, false);
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }

  for (const opt of LANGUAGE_OPTIONS) {
    const t = getTranslations(opt.code);
    assert.ok(t.guideModeBtn.length > 0);
    assert.ok(t.guideModeOnTag.length > 0);
    assert.ok(t.guideModeOffTag.length > 0);
    assert.ok(t.guideModeLabel.length > 0);
    assert.ok(t.guideModeDesc.length > 0);
  }
});

test('Cycle 2 Pass 4 computeSpiderBiomechanics computes clamped inertial abdomenYawLag & abdomenRollLag', () => {
  const out = {
    gaitFreq: 0,
    strideAmp: 0,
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
  };
  const glidingTurn = computeSpiderBiomechanics(
    {
      elapsed: 1.0,
      isMoving: true,
      isSprinting: false,
      isGrounded: false,
      velY: -1.5,
      yawRate: 2.0,
      terrainPitch: 0,
      terrainRoll: 0,
      isSwimming: false,
      isSailGliding: true,
      isFencing: false,
      combatBlend: 0,
      shootRecoil: 0,
      fearIntensity: 0,
      isSpeaking: false,
      nearAnchor: false,
      gazeYawDelta: 0,
      gazePitchDelta: 0,
    },
    out,
  );
  assert.equal(glidingTurn, out);
  assert.ok(glidingTurn.abdomenYawLag < -0.15 && glidingTurn.abdomenYawLag >= -0.26);
  assert.ok(glidingTurn.abdomenRollLag > 0.05 && glidingTurn.abdomenRollLag <= 0.18);

  const extremeTurn = computeSpiderBiomechanics(
    {
      elapsed: 1.0,
      isMoving: true,
      isSprinting: true,
      isGrounded: true,
      velY: 0,
      yawRate: -15.0,
      terrainPitch: 0,
      terrainRoll: 0,
      isSwimming: false,
      isSailGliding: false,
      isFencing: false,
      combatBlend: 0,
      shootRecoil: 0,
      fearIntensity: 0,
      isSpeaking: false,
      nearAnchor: false,
      gazeYawDelta: 0,
      gazePitchDelta: 0,
    },
    out,
  );
  assert.equal(extremeTurn.abdomenYawLag, 0.26);
  assert.equal(extremeTurn.abdomenRollLag, -0.18);
});

test('Expansion 1 (Greenhouse): prism alignment is idempotent and completes when Verzil clue is found', () => {
  assert.equal(GREENHOUSE_PRISM_SPOTS.length, 3);
  assert.equal(GREENHOUSE_VERZIL_CLUE_POS.x, -3.2);

  let state = INITIAL_GREENHOUSE_STATE;
  const first = stepGreenhousePrism(state, 0);
  assert.equal(first.newlyAligned, true);
  assert.equal(first.allDone, false);
  assert.equal(first.next.completed, false);

  const dup = stepGreenhousePrism(first.next, 0);
  assert.equal(dup.newlyAligned, false);
  assert.equal(dup.next, first.next);

  state = { ...first.next, verzilClueFound: true };
  const second = stepGreenhousePrism(state, 1);
  assert.equal(second.newlyAligned, true);
  assert.equal(second.allDone, false);
  assert.equal(second.next.completed, false);

  const third = stepGreenhousePrism(second.next, 2);
  assert.equal(third.newlyAligned, true);
  assert.equal(third.allDone, true);
  assert.equal(third.next.completed, true);
});

test('Expansion 2 (Underhive): muffling 3 vents unlocks throne, rebellion calms Queen, and Pact/Seal resolves ending', () => {
  assert.equal(UNDERHIVE_VENT_SPOTS.length, 3);
  assert.equal(UNDERHIVE_SHRINE_POS.z, -10.4);
  assert.equal(UNDERHIVE_QUEEN_POS.z, -13.6);

  let st = INITIAL_UNDERHIVE_STATE;
  const v0 = stepUnderhiveVent(st, 0);
  assert.equal(v0.newlyMuffled, true);
  assert.equal(v0.allVentsMuffled, false);
  assert.equal(v0.next.rebellionPhase, 'catacombs');

  const v0Dup = stepUnderhiveVent(v0.next, 0);
  assert.equal(v0Dup.newlyMuffled, false);

  const v1 = stepUnderhiveVent(v0.next, 1);
  const v2 = stepUnderhiveVent(v1.next, 2);
  assert.equal(v2.allVentsMuffled, true);
  assert.equal(v2.next.rebellionPhase, 'throne');

  // Loud move raises hiveAlert, calm decays it
  const alertStep = stepQueenRebellion({
    state: v2.next,
    snareCastNearQueen: false,
    araneaAssisted: false,
    dt: 1.0,
    loudMoveNearQueen: true,
  });
  assert.ok(alertStep.next.hiveAlert > 0.25);

  const unassisted = stepQueenRebellion({
    state: alertStep.next,
    snareCastNearQueen: true,
    araneaAssisted: false,
    dt: 0.1,
    loudMoveNearQueen: false,
  });
  assert.equal(unassisted.next.queenCalmProgress, 0.34);
  assert.equal(unassisted.justCalmed, false);

  const assisted1 = stepQueenRebellion({
    state: unassisted.next,
    snareCastNearQueen: true,
    araneaAssisted: true,
    dt: 0.1,
    loudMoveNearQueen: false,
  });
  assert.equal(assisted1.next.araneaSnareCharged, true);
  assert.equal(assisted1.next.queenCalmProgress, 0.86);
  assert.equal(assisted1.justCalmed, false);

  const assisted2 = stepQueenRebellion({
    state: assisted1.next,
    snareCastNearQueen: true,
    araneaAssisted: true,
    dt: 0.1,
    loudMoveNearQueen: false,
  });
  assert.equal(assisted2.next.queenCalmProgress, 1);
  assert.equal(assisted2.justCalmed, true);

  const pactEnding = applyUnderhiveEnding(assisted2.next, 'pact');
  assert.equal(pactEnding.endingChoice, 'pact');
  assert.equal(pactEnding.rebellionPhase, 'resolved');
  assert.equal(pactEnding.completed, true);

  const sealEnding = applyUnderhiveEnding(assisted2.next, 'seal');
  assert.equal(sealEnding.endingChoice, 'seal');
  assert.equal(sealEnding.rebellionPhase, 'resolved');
  assert.equal(sealEnding.completed, true);
});

test('Expansion 3 (Memory Hollow): 4 elemental trials stack Dual-Anchor Echo bonuses cleanly', () => {
  assert.ok(MEMORY_TRIAL_SPOTS.wind && MEMORY_TRIAL_SPOTS.mirror && MEMORY_TRIAL_SPOTS.violin && MEMORY_TRIAL_SPOTS.air);
  let mem = INITIAL_MEMORY_STATE;
  assert.deepEqual(computeDualAnchorEchoBonus(mem), {
    echoSilkRefund: 0,
    cooldownReductionScale: 1,
  });

  const t1 = stepMemoryTrial(mem, 'vortex');
  assert.equal(t1.newlyCompletedTrial, true);
  assert.equal(t1.allTrialsDone, false);
  assert.equal(t1.next.dualEchoStacks, 1);

  const t1Dup = stepMemoryTrial(t1.next, 'vortex');
  assert.equal(t1Dup.newlyCompletedTrial, false);
  assert.equal(t1Dup.next.dualEchoStacks, 1);

  const t2 = stepMemoryTrial(t1.next, 'mirror');
  const t3 = stepMemoryTrial(t2.next, 'violin');
  const t4 = stepMemoryTrial(t3.next, 'airborne');
  assert.equal(t4.allTrialsDone, true);
  assert.equal(t4.next.dualEchoStacks, 4);
  assert.equal(t4.next.uspokhMemoryUnlocked, true);
  assert.equal(t4.next.completed, true);

  const bonus = computeDualAnchorEchoBonus(t4.next);
  assert.equal(bonus.echoSilkRefund, 8);
  assert.ok(Math.abs(bonus.cooldownReductionScale - 0.6) < 1e-6);
});

test('Expansion 4 (Winter Canopy): thermal frost, move scale, updraft lift, and 4-star Winter Crown work as specified', () => {
  assert.equal(WINTER_BRAZIER_SPOTS.length, 3);
  assert.equal(WINTER_CROWN_STAR_SPOTS.length, 4);

  const out: WinterFrostStepResult = { next: { ...INITIAL_WINTER_STATE }, frostWarningTriggered: false };
  const working: typeof INITIAL_WINTER_STATE = { ...INITIAL_WINTER_STATE, frostLevel: 0.7 };
  stepWinterFrostThermal(
    {
      state: working,
      nearBrazier: false,
      weather: 'stormy',
      windStrength: 1.0,
      dt: 0.5,
    },
    out,
  );
  assert.ok(out.next.frostLevel >= 0.72);
  assert.equal(out.frostWarningTriggered, true);

  // Near brazier thaws smoothly
  const beforeThaw = out.next.frostLevel;
  stepWinterFrostThermal(
    {
      state: working,
      nearBrazier: true,
      weather: 'stormy',
      windStrength: 1.0,
      dt: 1.0,
    },
    out,
  );
  assert.ok(out.next.frostLevel < beforeThaw);
  assert.equal(out.next.nearAmberBrazier, true);

  // Frost move scale stays 1.0 up to 0.35 frost and floors at 0.68 at max frost
  assert.equal(computeFrostMoveScale(0.2), 1.0);
  assert.equal(computeFrostMoveScale(0.35), 1.0);
  assert.ok(Math.abs(computeFrostMoveScale(1.0) - 0.68) < 1e-6);

  // Updraft lift only engages during Winter + nearUpdraft + isSailGliding
  assert.equal(
    computeWinterSailUpdraft({ isWinter: false, nearUpdraft: true, isSailGliding: true, windStrength: 0.5, dt: 0.2 }),
    0,
  );
  assert.equal(
    computeWinterSailUpdraft({ isWinter: true, nearUpdraft: true, isSailGliding: false, windStrength: 0.5, dt: 0.2 }),
    0,
  );
  assert.ok(
    computeWinterSailUpdraft({ isWinter: true, nearUpdraft: true, isSailGliding: true, windStrength: 0.5, dt: 0.2 }) > 1.0,
  );

  // Weaving all 4 Winter Crown stars restores comet beam, unlocks peace, and clears frost
  let win = { ...INITIAL_WINTER_STATE, frostLevel: 0.8 };
  const s0 = stepWinterCrownStar(win, 0);
  const s1 = stepWinterCrownStar(s0.next, 1);
  const s2 = stepWinterCrownStar(s1.next, 2);
  const s3 = stepWinterCrownStar(s2.next, 3);
  assert.equal(s3.newlyWoven, true);
  assert.equal(s3.allCrownComplete, true);
  assert.equal(s3.next.cometBeamRestored, true);
  assert.equal(s3.next.winterPeaceUnlocked, true);
  assert.equal(s3.next.frostLevel, 0);
});

test('computeExpansionChronicles tracks all 6 expansion milestones and i18n covers expansion acts in all 16 languages', () => {
  assert.equal(EXPANSION_CHRONICLE_IDS.length, 6);
  const empty = computeExpansionChronicles({
    greenhouseState: INITIAL_GREENHOUSE_STATE,
    underhiveState: INITIAL_UNDERHIVE_STATE,
    memoryState: INITIAL_MEMORY_STATE,
    winterState: INITIAL_WINTER_STATE,
  });
  assert.deepEqual(empty, []);

  const all = computeExpansionChronicles({
    greenhouseState: { ...INITIAL_GREENHOUSE_STATE, prismsAligned: [true, true, true], verzilClueFound: true, completed: true },
    underhiveState: { ...INITIAL_UNDERHIVE_STATE, ventsMuffled: [true, false, false], endingChoice: 'pact', completed: true },
    memoryState: { ...INITIAL_MEMORY_STATE, dualEchoStacks: 2 },
    winterState: { ...INITIAL_WINTER_STATE, braziersLit: [true, false, false], winterPeaceUnlocked: true },
  });
  assert.deepEqual(all, [...EXPANSION_CHRONICLE_IDS]);

  for (const opt of LANGUAGE_OPTIONS) {
    const t = getTranslations(opt.code);
    for (const act of ['act1', 'act2', 'act3', 'act4', 'epilogue', 'greenhouse', 'underhive', 'memory', 'winter'] as const) {
      assert.ok(t.actButtons[act]?.length > 0, `Missing actButtons.${act} in ${opt.code}`);
    }
    for (const id of EXPANSION_CHRONICLE_IDS) {
      assert.ok(t.chronicleEntries[id]?.title?.length > 0, `Missing chronicle ${id} title in ${opt.code}`);
    }
    assert.ok(t.ghPrismsLabel.length > 0);
    assert.ok(t.uhPactBtn.length > 0);
    assert.ok(t.uhSealBtn.length > 0);
    assert.ok(t.memTrialsLabel.length > 0);
    assert.ok(t.winFrostLabel.length > 0);
    assert.ok(t.continueActVCta.length > 0);
  }
});

test('Cycle 2 Pass 11 computeSpiderBiomechanics tightens stride and boosts cadence on steep grounded slopes', () => {
  const flatOut = computeSpiderBiomechanics({
    elapsed: 1.5,
    isMoving: true,
    isSprinting: false,
    isGrounded: true,
    velY: 0,
    yawRate: 0,
    terrainPitch: 0,
    terrainRoll: 0,
    isSwimming: false,
    isSailGliding: false,
    isFencing: false,
    combatBlend: 0,
    shootRecoil: 0,
    fearIntensity: 0,
    isSpeaking: false,
    nearAnchor: false,
    gazeYawDelta: 0,
    gazePitchDelta: 0,
  });
  const steepOut = computeSpiderBiomechanics({
    elapsed: 1.5,
    isMoving: true,
    isSprinting: false,
    isGrounded: true,
    velY: 0,
    yawRate: 0,
    terrainPitch: 0.45,
    terrainRoll: 0,
    isSwimming: false,
    isSailGliding: false,
    isFencing: false,
    combatBlend: 0,
    shootRecoil: 0,
    fearIntensity: 0,
    isSpeaking: false,
    nearAnchor: false,
    gazeYawDelta: 0,
    gazePitchDelta: 0,
  });
  assert.ok(steepOut.gaitFreq > flatOut.gaitFreq * 1.1, 'Steep slope should elevate gait cadence');
  assert.ok(steepOut.strideAmp < flatOut.strideAmp * 0.86, 'Steep slope should shorten stride amplitude');

  const swimOut = computeSpiderBiomechanics({
    elapsed: 1.5,
    isMoving: true,
    isSprinting: false,
    isGrounded: true,
    velY: 0,
    yawRate: 0,
    terrainPitch: 0.45,
    terrainRoll: 0,
    isSwimming: true,
    isSailGliding: false,
    isFencing: false,
    combatBlend: 0,
    shootRecoil: 0,
    fearIntensity: 0,
    isSpeaking: false,
    nearAnchor: false,
    gazeYawDelta: 0,
    gazePitchDelta: 0,
  });
  assert.equal(swimOut.gaitFreq, 6.4, 'Swimming cadence ignores terrain slope');
});

test('Cycle 3 Pass 18 computeSpiderBiomechanics stabilizes gaze while sprinting and curls pedipalps under fear', () => {
  const calmIdle = computeSpiderBiomechanics({
    elapsed: 1.0,
    isMoving: false,
    isSprinting: false,
    isGrounded: true,
    velY: 0,
    yawRate: 0,
    terrainPitch: 0,
    terrainRoll: 0,
    isSwimming: false,
    isSailGliding: false,
    isFencing: false,
    combatBlend: 0,
    shootRecoil: 0,
    fearIntensity: 0,
    isSpeaking: false,
    nearAnchor: false,
    gazeYawDelta: 0.24,
    gazePitchDelta: 0.2,
  });
  const sprintLook = computeSpiderBiomechanics({
    elapsed: 1.0,
    isMoving: true,
    isSprinting: true,
    isGrounded: true,
    velY: 0,
    yawRate: 0,
    terrainPitch: 0,
    terrainRoll: 0,
    isSwimming: false,
    isSailGliding: false,
    isFencing: false,
    combatBlend: 0,
    shootRecoil: 0,
    fearIntensity: 0,
    isSpeaking: false,
    nearAnchor: false,
    gazeYawDelta: 0.24,
    gazePitchDelta: 0.2,
  });
  const fearfulIdle = computeSpiderBiomechanics({
    elapsed: 1.0,
    isMoving: false,
    isSprinting: false,
    isGrounded: true,
    velY: 0,
    yawRate: 0,
    terrainPitch: 0,
    terrainRoll: 0,
    isSwimming: false,
    isSailGliding: false,
    isFencing: false,
    combatBlend: 0,
    shootRecoil: 0,
    fearIntensity: 0.9,
    isSpeaking: false,
    nearAnchor: false,
    gazeYawDelta: 0.24,
    gazePitchDelta: 0.2,
  });
  assert.ok(Math.abs(sprintLook.gazeYaw - calmIdle.gazeYaw * 0.75) < 1e-6);
  assert.ok(Math.abs(sprintLook.gazePitch - calmIdle.gazePitch * 0.75) < 1e-6);
  assert.equal(calmIdle.fingerCurl, 0);
  assert.ok(fearfulIdle.fingerCurl > 0.15 && fearfulIdle.fingerCurl <= 1);
});

















