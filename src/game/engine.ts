import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import type { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import type { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import type { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import type { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import type { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { SoundEngine } from './audio';
import type { SilkClothSim, SilkClothStepInput } from './clothPhysics';
import {
  createFlyModel,
  type FlyResourcePool,
  type FlyRig,
  type ForestWorldHandle,
  type PavutinRig,
  type SilkEchoRig,
  type WaspRig,
} from './models';
import {
  acquireThreeRenderer,
  releaseThreeRenderer,
  scheduleGpuAfterDraw,
  scheduleInitialFrame,
  type SharedThreeContext,
  type WebMaterialPool,
} from './rendererPool';
import {
  ALL_FLY_SPECIES,
  ANCHOR_INTERACT_RADIUS,
  applyUnderhiveEnding,
  BASE_MAX_SILK,
  CAMPAIGN_CHRONICLE_IDS,
  canBearingStrandHold,
  CH2_DEPART_CONFIRM_SEC,
  checkGreatPatternComplete,
  classifyPattern,
  computeAerialCatchReward,
  computeCampaignChronicles,
  computeCh3CompassTarget,
  computeCh3StepState,
  computeCameraShakeOffset,
  computeCombatStanceBlend,
  computeDualAnchorEchoBonus,
  computeDynamicCameraFov,
  computeEffectiveMaxSilk,
  computeEnvironmentLightEnvelope,
  computeExpansionChronicles,
  computeFearState,
  computeFrostMoveScale,
  computeIdleTapPulse,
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
  computeSpiderBiomechanics,
  computeSurfaceHeight,
  computeTerrainSlopeAngles,
  computeUnlockedLoreIds,
  computeWaspRelativeBearingDeg,
  computeWinterSailUpdraft,
  createInitialCaughtSpecies,
  createPatternRecord,
  detectLocationZone,
  DIFFICULTY_CONFIGS,
  distance3D,
  EXPANSION_CHRONICLE_IDS,
  FIELD_DITCH_POS,
  FIELD_SHARD_IDS,
  findVerzilTrampledPatternIds,
  getActForChapter,
  getRealmForChapter,
  getUnlockedPatterns,
  GREENHOUSE_PRISM_SPOTS,
  GREENHOUSE_VERZIL_CLUE_POS,
  groundHeightAt,
  INITIAL_ACOUSTIC_TRIAL,
  INITIAL_ACT2_STATE,
  INITIAL_ACT3_STATE,
  INITIAL_ACT4_STATE,
  INITIAL_ARCHIVE_QUEST,
  INITIAL_DEW_QUEST,
  INITIAL_ECHO_QUEST,
  INITIAL_GREENHOUSE_STATE,
  INITIAL_GUARDIAN_QUEST,
  INITIAL_MEMORY_STATE,
  INITIAL_MOON_BUDS_STATE,
  INITIAL_MOTH_MEMORY,
  INITIAL_PATTERN_MEMORY,
  INITIAL_ROOT_CACHE_QUEST,
  INITIAL_SILK_ECHO,
  INITIAL_SILK_RESONANCE,
  INITIAL_UNDERHIVE_STATE,
  INITIAL_WINTER_STATE,
  isOverPondWater,
  isWaspSnaredInWeb,
  MEMORY_TRIAL_SPOTS,
  MOON_BUD_SPOTS,
  MOTH_COCOON_SPOTS,
  PATTERN_SPECS,
  POND_WATER_Y,
  projectToRadarCoords,
  recordPatternInMemory,
  releaseSnaredWasp,
  resolveObstacleCollisions,
  resolveOutcome,
  ROOT_CACHE_SPOTS,
  shouldTriggerCh2Completion,
  SILK_COST_BY_SHAPE,
  SILK_ECHO_DURATION_SEC,
  SILK_REWARD_BY_SPECIES,
  SPECIES_BY_REALM,
  stepAcousticTrial,
  stepArchiveQuest,
  stepDewQuest,
  stepEchoQuestOnLure,
  stepFalseFlyUnmask,
  stepGreenhousePrism,
  stepGuardianResonanceQuest,
  stepHitstopTimeScale,
  stepLastStitchRelease,
  stepMemoryTrial,
  stepMoonBuds,
  stepMothMemoryQuest,
  stepMowerBoss,
  stepPatternDurability,
  stepQueenRebellion,
  stepQueenSleepNoise,
  stepQueenSleepRitual,
  stepRainAndWetness,
  stepRootCacheQuest,
  stepShadowZereshekCounter,
  stepSilkEcho,
  stepSilkResonance,
  stepStormSkyHazard,
  stepUnderhiveVent,
  stepWaspAI,
  stepWebDewRegeneration,
  stepWinterCrownStar,
  stepWinterFrostThermal,
  triggerSilkResonance,
  UNDERHIVE_QUEEN_POS,
  UNDERHIVE_SHRINE_POS,
  UNDERHIVE_VENT_SPOTS,
  WINTER_BRAZIER_SPOTS,
  WINTER_CROWN_STAR_SPOTS,
  ZERESHKI_ANCHORS,
  type AcousticTrialStepResult,
  type CameraShakeOffset,
  type GuardianResonanceStepResult,
  type HitstopStepResult,
  type MoonBudsStepResult,
  type MothMemoryStepResult,
  type MowerBossStepResult,
  type NearMissAirWakeResult,
  type NpcKinematicsInput,
  type NpcKinematicsOutput,
  type QueenSleepStepResult,
  type RadarCoordResult,
  type RootCacheStepResult,
  type SailGlideResult,
  type SilkBridgeHeightResult,
  type SilkEchoStepResult,
  type SpiderBiomechanicsInput,
  type SpiderBiomechanicsOutput,
  type StormSkyHazardStepResult,
  type TerrainSlopeAngles,
  type WaspAIStepResult,
  type WebDewRegenResult,
  type WinterFrostStepResult,
} from './rules';
import { REALM_TERRAIN_CONFIGS } from './terrain';
import { formatPromptText, getTranslations } from './i18n';
import {
  formatInputCode,
  isAnyBindingHeld,
  matchesBinding,
  mouseButtonToCode,
} from './settings';
import type { ProceduralTextureSet } from './textures';
import {
  computeWheelZoomDistance,
  computeWowCameraAndMovementStep,
  MAX_CAMERA_ZOOM_DIST,
  MIN_CAMERA_ZOOM_DIST,
  normalizeAngle,
  projectNdcToViewport,
  type WowLocomotionInput,
  type WowLocomotionOutput,
} from './uiMath';
import type {
  AcousticTrialState,
  ActionToastData,
  ActionToastId,
  Act2FieldState,
  Act3NestState,
  Act4SkyState,
  ActId,
  ActRealm,
  AnchorNode,
  ArchiveQuestState,
  ChapterPhase,
  ChapterTransitionBanner,
  DewQuestState,
  DifficultyLevel,
  EchoQuestState,
  ExternalEngineState,
  FearState,
  FlySpecies,
  GameOutcome,
  GameScreenState,
  GlossaryTermId,
  GraphicsQuality,
  GreenhouseState,
  GuardianResonanceQuestState,
  HudSnapshot,
  LocationZone,
  MemoryTrialState,
  MoonBudsState,
  MothMemoryState,
  ObstacleCollider,
  PatternMemoryState,
  PatternShape,
  RadarBlip,
  RootCacheQuestState,
  SilkEchoState,
  SilkResonanceState,
  SilkStrand,
  SuspendedBattleState,
  TutorialOverlayData,
  TutorialOverlayId,
  UnderhiveState,
  UserSettings,
  Vec3,
  WaspState,
  WeatherState,
  WhisperId,
  WhisperKind,
  WhisperParams,
  WinterCanopyState,
  WorldPromptData,
  WovenPattern,
} from './types';

const _gazeLookDir = new THREE.Vector3();
const _gazeToWeb = new THREE.Vector3();

interface LiveFly {
  id: string;
  species: FlySpecies;
  rig: FlyRig;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  caughtPatternId: string | null;
  escapeTimer: number;
  phase: number;
  cachedGroundY: number;
  cachedGroundX: number;
  cachedGroundZ: number;
  cachedGroundRealm: ActRealm | '';
}

interface PooledMote {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  scale: number;
  ambient: boolean;
}

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _camDesired = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _windBasisEls = new THREE.Matrix4()
  .makeRotationFromEuler(new THREE.Euler(0.18, -0.26, 0.04))
  .elements;
const _upAxis = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();
const _targetWorldPos = new THREE.Vector3();
const _targetQuat = new THREE.Quaternion();
const _currentQuat = new THREE.Quaternion();
const _slerpEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const _wowForwardVec = new THREE.Vector3();
const _wowRightVec = new THREE.Vector3();
const _lastLodCamPos = new THREE.Vector3(999, 999, 999);
const _tapetumCoolColor = new THREE.Color(0x62d0ff);
const _tapetumPredatorColor = new THREE.Color(0xffb84d);
const _dewTint = new THREE.Color();
const _budDormantCol = new THREE.Color(0x285c68);
const _budBloomCol = new THREE.Color(0x6affdb);
const _cacheOpenCol = new THREE.Color(0xffc966);
const _cacheDoneCol = new THREE.Color(0x3a3228);
const _reflectCamLook = new THREE.Vector3();
const _reflectBias = new THREE.Matrix4().set(
  0.5, 0, 0, 0.5,
  0, 0.5, 0, 0.5,
  0, 0, 0.5, 0.5,
  0, 0, 0, 1,
);
const _reflectProjMat = new THREE.Matrix4();
const _slopeAngles: TerrainSlopeAngles = { pitch: 0, roll: 0 };
const _biomechInput: SpiderBiomechanicsInput = {
  elapsed: 0,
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
  gazeYawDelta: 0,
  gazePitchDelta: 0,
  squashY: 1,
};
const _biomechOut: SpiderBiomechanicsOutput = {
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
};
const _npcKinInput: NpcKinematicsInput = {
  elapsed: 0,
  state: 'absent',
  headTargetRelYaw: 0,
  headTargetRelPitch: 0,
  verzilStridePhase: 0,
  windStrength: 0,
};
const _npcKinOut: NpcKinematicsOutput = {
  waspHeadYaw: 0,
  waspHeadPitch: 0,
  waspLegCurl: 0,
  waspBankRoll: 0,
  verzilArmSwingL: 0,
  verzilArmSwingR: 0,
  verzilStrideLift: 0,
};
const _cocoonOpenCol = new THREE.Color(0xd2f5ff);
const _cocoonDoneCol = new THREE.Color(0x40546b);
const _bootPositionsScratch: [{ x: number; z: number }, { x: number; z: number }] = [
  { x: 0, z: 0 },
  { x: 0, z: 0 },
];
const _vBurst = new THREE.Vector3();
const _vSpawn = new THREE.Vector3();
const _vSegA = new THREE.Vector3();
const _vSegB = new THREE.Vector3();
const _radarPlayerPos: Vec3 = { x: 0, y: 0, z: 0 };
const _radarTargetPos: Vec3 = { x: 0, y: 0, z: 0 };
const _radarCoordOut: RadarCoordResult = { x: 0, z: 0, clamped: false };
const _shakeOut: CameraShakeOffset = { posX: 0, posY: 0, posZ: 0, rotZ: 0, rotX: 0 };
const _hitstopOut: HitstopStepResult = { nextTimer: 0, timeScale: 1 };
const _wowSpiderPos2D = { x: 0, z: 0 };
const _wowTargetPos2D = { x: 0, z: 0 };
const _wowTouchVec = { x: 0, y: 0 };
const _wowInput: WowLocomotionInput = {
  camYaw: 0,
  spiderYaw: 0,
  spiderPos: _wowSpiderPos2D,
  targetPos: null,
  isLeftMouseDown: false,
  isRightMouseDown: false,
  moveForwardHeld: false,
  moveBackwardHeld: false,
  moveLeftHeld: false,
  moveRightHeld: false,
  touchMoveVec: _wowTouchVec,
  dt: 0,
};
const _wowOut: WowLocomotionOutput = {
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
const _sailParams = {
  canSail: false,
  isGrounded: true,
  jumpHeld: false,
  velY: 0,
  weather: 'calm' as WeatherState,
  windStrength: 0,
  dt: 0,
};
const _sailOut: SailGlideResult = { gliding: false, nextVelY: 0, windDriftX: 0, windDriftZ: 0 };
const _bridgeOut: SilkBridgeHeightResult = { height: null, strandId: null };
const _fearParams = {
  spiderPos: _radarPlayerPos,
  waspPos: _radarTargetPos,
  waspState: 'absent' as WaspState,
  isHiddenInNettle: false,
  isMoving: false,
  windStrength: 0,
};
const _fearOut: FearState = {
  intensity: 0,
  aimScatterRad: 0,
  hearingMultiplier: 1,
  leafRippleRisk: 0,
  blocksPrecision: false,
};
const _waspAiParams = {
  state: 'absent' as WaspState,
  stateTimer: 0,
  dt: 0,
  spiderPos: _radarPlayerPos,
  waspPos: _radarTargetPos,
  isHiddenInNettle: false,
  isMoving: false,
  isDodging: false,
  leafRippleRisk: 0,
  nearestDecoyPos: null as Vec3 | null,
  chapter: 'prologue' as ChapterPhase,
  detectionScale: 1,
  diveHitCommitted: false,
  postDiveCooldown: 0,
  diveTargetPos: null as Vec3 | null,
  ch2ChaseElapsed: 0,
};
const _waspAiOut: WaspAIStepResult = {
  nextState: 'absent',
  nextTimer: 0,
  triggeredDiveHit: false,
  dodgedDive: false,
};
const _dewRegenParams = {
  patterns: [] as WovenPattern[],
  dt: 0,
  isCalm: true,
  dewTempered: false,
  accumulator: 0,
  silk: 0,
  maxSilk: 100,
};
const _dewRegenOut: WebDewRegenResult = {
  nextAccumulator: 0,
  silkGained: 0,
  repairedCount: 0,
};
const _echoStepOut: SilkEchoStepResult = {
  next: INITIAL_SILK_ECHO,
  justExpired: false,
};
const _moonBudParams = {
  current: INITIAL_MOON_BUDS_STATE,
  spiderPos: _radarPlayerPos,
};
const _moonBudOut: MoonBudsStepResult = {
  next: INITIAL_MOON_BUDS_STATE,
  newlyBloomedSpots: [],
  silkReward: 0,
};
const _mothMemParams = {
  current: INITIAL_MOTH_MEMORY,
  spiderPos: _radarPlayerPos,
};
const _mothMemOut: MothMemoryStepResult = {
  next: INITIAL_MOTH_MEMORY,
  newlyFoundSpots: [],
  justCompleted: false,
  silkReward: 0,
  composureReward: 0,
};
const _rootCacheParams = {
  current: INITIAL_ROOT_CACHE_QUEST,
  spiderPos: _radarPlayerPos,
};
const _rootCacheOut: RootCacheStepResult = {
  next: INITIAL_ROOT_CACHE_QUEST,
  newlyFoundSpots: [],
  justCompleted: false,
  silkReward: 0,
  composureReward: 0,
};
const _guardQuestParams = {
  current: INITIAL_GUARDIAN_QUEST,
  wovenShape: null as PatternShape | null,
  totalPatterns: 0,
  moonBudsCount: 0,
};
const _guardQuestOut: GuardianResonanceStepResult = {
  next: INITIAL_GUARDIAN_QUEST,
  progressed: false,
  justCompleted: false,
  silkReward: 0,
};
const _rainWetnessParams = {
  wetness: 0,
  weather: 'calm' as WeatherState,
  underShelterLeaf: false,
  dt: 0,
};
const _mowerBossParams = {
  state: INITIAL_ACT2_STATE,
  dt: 0,
  lurePos: null as Vec3 | null,
  spiderPos: _radarPlayerPos,
};
const _mowerBossOut: MowerBossStepResult = {
  next: INITIAL_ACT2_STATE,
  scaredSpider: false,
  justStalled: false,
};
const _queenNoiseParams = {
  state: INITIAL_ACT3_STATE,
  dt: 0,
  nearThrone: false,
  isMovingFast: false,
  hasSoundDampener: false,
};
const _queenNoiseOut: QueenSleepStepResult = {
  next: INITIAL_ACT3_STATE,
  justWoke: false,
};
const _stormHazardParams = {
  state: INITIAL_ACT4_STATE,
  wetness: 0,
  lightningPulse: false,
  underShelterLeaf: false,
};
const _stormHazardOut: StormSkyHazardStepResult = {
  next: INITIAL_ACT4_STATE,
  tornByLightning: false,
};
const _verzilTrampledIdsScratch: string[] = [];
const _verzilTrampledSetScratch = new Set<string>();
const _verzilTrampleParams = {
  patterns: [] as WovenPattern[],
  bootPositions: _bootPositionsScratch,
  outHitIds: _verzilTrampledIdsScratch,
};
const _acousticParams = {
  current: INITIAL_ACOUSTIC_TRIAL,
  dt: 0,
  zone: 'log' as LocationZone,
  isMoving: false,
  isGrounded: true,
  windWarning: false,
  fearIntensity: 0,
};
const _acousticOut: AcousticTrialStepResult = {
  next: INITIAL_ACOUSTIC_TRIAL,
  justAttuned: false,
};
const _clothStepInput: SilkClothStepInput = {
  dt: 0.016,
  elapsed: 0,
  forwardSpeed: 0,
  verticalVel: 0,
  yawRate: 0,
  windStrength: 0.18,
  windAngle: 0.4,
  glideLift: 0,
  airBurst: 0,
  wetness: 0,
  frostStiffness: 0,
};
const _setaeInput = {
  breathPulse: 0,
  combatBlend: 0,
  fearIntensity: 0,
  windStrength: 0,
  isGrounded: true,
};
const _airWakeParams = {
  spiderPos: { x: 0, y: 0, z: 0 },
  waspPos: { x: 0, y: 0, z: 0 },
  waspActive: false,
  mowerPos: { x: 0, y: 0, z: 0 },
  mowerActive: false,
  bootPositions: _bootPositionsScratch,
  bootActive: false,
  reducedEffects: false,
};
const _envLightInput = {
  lightningFlashSec: 0,
  moonRestored: 0.35,
  windStrength: 0.14,
  elapsed: 0,
  reducedEffects: false,
};
const _envLightOut = {
  moonKeyBoost: 0,
  dewShimmerBoost: 0,
  beamOpacity: 0.036,
};
const _airWakeOut: NearMissAirWakeResult = {
  clothWake: 0,
  cameraTraumaFloor: 0,
};
const _camBounds = {
  minX: -42,
  maxX: 42,
  minZ: -42,
  maxZ: 28,
};
const _dynFovInput = {
  baseFov: 50,
  isSprinting: false,
  isDashing: false,
  isSailGliding: false,
  reducedEffects: false,
};
const _ch2CompleteInput = {
  chapter: 'prologue' as ChapterPhase,
  hasGrapple: false,
  waspState: 'absent' as WaspState,
  departedElapsedSec: 0,
};
const MOON_BUD_Y = MOON_BUD_SPOTS.map((s) => groundHeightAt(s.x, s.z));
const ROOT_CACHE_Y = ROOT_CACHE_SPOTS.map((s) => groundHeightAt(s.x, s.z));
const MOTH_COCOON_Y = MOTH_COCOON_SPOTS.map((s) => groundHeightAt(s.x, s.z));
const FIELD_SHARD_SPOTS = [
  { id: FIELD_SHARD_IDS[0], x: -6.5, z: -9.5 },
  { id: FIELD_SHARD_IDS[1], x: 3.4, z: -15.2 },
  { id: FIELD_SHARD_IDS[2], x: 11.2, z: -2.0 },
  { id: FIELD_SHARD_IDS[3], x: -9.5, z: 3.8 },
] as const;
const FIELD_SHARD_Y = FIELD_SHARD_SPOTS.map((s) => groundHeightAt(s.x, s.z, 'fields'));
const WASP_PERCH_Y = groundHeightAt(3.8, -5.5);
const WASP_PATROL_CENTER_CH2_Y = groundHeightAt(3.5, -4.5);
const WASP_PATROL_CENTER_CH3_Y = groundHeightAt(6.5, -8.5);
const CAMPAIGN_CHRONICLE_SET = new Set<string>(CAMPAIGN_CHRONICLE_IDS);
const EXPANSION_CHRONICLE_SET = new Set<string>(EXPANSION_CHRONICLE_IDS);
const FALLBACK_FLY_POOL = ALL_FLY_SPECIES.slice(0, 4);
const EMPTY_RADAR_BLIPS: RadarBlip[] = [];
const EMPTY_COLLIDERS: ObstacleCollider[] = [];
const NETTLE_RADAR_IDS = Array.from({ length: 16 }, (_, i) => `nettle-${i}`);
const ZERESH_RADAR_IDS = Array.from({ length: 5 }, (_, i) => `zeresh_${i}`);
const GREENHOUSE_PRISM_Y = GREENHOUSE_PRISM_SPOTS.map((s) =>
  groundHeightAt(s.x, s.z, 'greenhouse'),
);
const WINTER_UPDRAFT_SPOTS = [
  { x: -3.4, z: -5.4 },
  { x: 3.4, z: -5.4 },
] as const;
const WINTER_UPDRAFT_Y = WINTER_UPDRAFT_SPOTS.map((s) => groundHeightAt(s.x, s.z, 'winter'));
const _winterFrostParams = {
  state: { ...INITIAL_WINTER_STATE, braziersLit: [false, false, false] as [boolean, boolean, boolean], crownStarsWoven: [false, false, false, false] as [boolean, boolean, boolean, boolean] },
  nearBrazier: false,
  weather: 'calm' as WeatherState,
  windStrength: 0.2,
  dt: 0,
};
const _winterFrostOut: WinterFrostStepResult = {
  next: { ...INITIAL_WINTER_STATE, braziersLit: [false, false, false], crownStarsWoven: [false, false, false, false] },
  frostWarningTriggered: false,
};

export class OrbWeaverEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private onWorldPromptUpdate?: (prompt: WorldPromptData | null) => void;
  private onToggleFullscreen?: () => void;
  private settings: UserSettings;
  private lastEmittedPrompt: WorldPromptData | null = null;
  private lastPromptEmitTime = -1;
  private radialMenuActive = false;

  private poolCtx: SharedThreeContext | null = null;
  private cancelFrameSchedule: (() => void) | null = null;
  private shadersCompiled = false;
  private suspendedBattle: SuspendedBattleState | null = null;
  private bannerLastHudPush = -1;
  private prevMotesVisibleCount = 0;
  private pausedNeedsRender = false;
  private hasActivePondRipples = false;

  private renderer!: THREE.WebGLRenderer;
  private composer!: EffectComposer;
  private ssaoPass: SSAOPass | null = null;
  private bloomPass!: UnrealBloomPass;
  private bokehPass: BokehPass | null = null;
  private gradePass!: ShaderPass;
  private outputPass!: OutputPass;
  private envTarget: THREE.WebGLRenderTarget | null = null;
  private reflectTarget: THREE.WebGLRenderTarget | null = null;
  private reflectCam: THREE.PerspectiveCamera | null = null;
  private reflectFrameParity = 0;
  private visitedPondMirror = false;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private moonKeyLight!: THREE.DirectionalLight;
  private heroRimLight!: THREE.SpotLight;
  private heroBounceLight!: THREE.PointLight;
  private isSoftwareGl = false;
  private textures!: ProceduralTextureSet;
  private flyPool!: FlyResourcePool;
  private sharedWebStrandGeo!: THREE.BufferGeometry;
  private sharedWebDewGeo!: THREE.BufferGeometry;
  private webMaterials!: WebMaterialPool;
  private shadowFrameParity = 0;
  private vfxFrameParity = 0;
  private world!: ForestWorldHandle;
  private pavutin!: PavutinRig;
  private echoRig!: SilkEchoRig;
  private wasp!: WaspRig;
  private sound = new SoundEngine(() => {
    if (!this.disposed) this.pushHud(true);
  });

  private screen: GameScreenState = 'title';
  private outcome: GameOutcome = null;
  private chapter: ChapterPhase = 'prologue';
  private currentZone: LocationZone = 'log';

  private silk = 44;
  private maxSilk = BASE_MAX_SILK;
  private composure = 3;
  private maxComposure = 3;
  private fear = 0;
  private hiddenInNettle = false;
  private selectedMode: PatternShape = 'triangle';
  private hasGrapple = false;
  private moonRestored = 0.35;

  private spiderPos = new THREE.Vector3(0.4, 0, 3.2);
  private spiderVelY = 0;
  private isGrounded = true;
  private onSilkBridge = false;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private spiderSquashY = 1;
  private spiderYaw = Math.PI;
  private walkDistance = 0;
  private lastStepPhase = 0;
  private lastIdleTapPulses: [number, number] = [0, 0];
  private idleTapSoundCooldown = 0;
  private combatStanceBlend = 0;
  private nearestFlyDist = Infinity;
  private nearestFlyCamDist: number | null = null;
  private nearestFlyCaught = false;
  private hitstopTimer = 0;
  private trauma = 0;
  private nearMissAirWake = 0;
  private knockbackVel = new THREE.Vector3();
  private grappleActive = false;
  private grappleStart = new THREE.Vector3();
  private grappleEnd = new THREE.Vector3();
  private grappleAnchorPos = new THREE.Vector3();
  private grappleProgress = 0;
  private isSailGliding = false;
  private hasGlided = false;
  private shownSailHint = false;
  private shownGustLiftWhisper = false;
  private snareDropCooldown = 0;
  private dashCooldown = 0;
  private dashTimer = 0;
  private dashIFrameTimer = 0;
  private dashDir = new THREE.Vector2(0, -1);
  private isSprinting = false;
  private isSwimming = false;
  private swimRippleTimer = 0;
  private shootRecoilTimer = 0;
  private fencingTimer = 0;
  private parryDeflectCooldown = 0;
  private currentMoveSpeed = 0;
  private prevSpiderYaw = Math.PI;
  private smoothedYawRate = 0;
  private smoothedAbdomenYawLag = 0;
  private smoothedAbdomenRollLag = 0;
  private smoothedTerrainPitch = 0;
  private smoothedTerrainRoll = 0;
  private breathPhaseAcc = 0;
  private lastSprintDustStep = -1;

  private controls: OrbitControls | null = null;
  private currentTarget: THREE.Object3D | null = null;
  private camYaw = 0;
  private camPitch = 0.22;
  private camDist = 5.4;
  private camDistTarget = 5.4;
  private camAnchor = new THREE.Vector3(0.4, 0, 3.2);
  private camPos = new THREE.Vector3(0.4, 2.2, 7.6);
  private camLook = new THREE.Vector3(0.2, 1.4, -4.5);
  private draggingCam = false;
  private isLeftMouseDown = false;
  private isRightMouseDown = false;
  private suppressedLmbClick = false;
  private pointerDragDistance = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private pointerDownX = 0;
  private pointerDownY = 0;
  private touchMoveVec = new THREE.Vector2(0, 0);

  private waspState: WaspState = 'absent';
  private waspTimer = 0;
  private waspPos = new THREE.Vector3(16, 4.5, -14);
  private waspAngle = 0;
  private waspDiveTarget = new THREE.Vector3();
  private waspDiveHitCommitted = false;
  private waspPostDiveCooldown = 0;
  private waspHitInvulnTimer = 0;
  private waspWebSlowTimer = 0;
  private lastWaspWingEmissiveHex = -1;
  private lastWaspShadowHex = -1;
  private calmRegenTimer = 0;
  private dewRegenAccumulator = 0;
  private shownStillStealthHint = false;

  private weather: WeatherState = 'calm';
  private windWarning = false;
  private weatherTimer = 0;
  private windStrength = 0.14;

  private activeThreadFrom: AnchorNode | null = null;
  private prevActiveDewIdx = -1;
  private trailingFilamentMesh!: THREE.Mesh;
  private targetSporesInst!: THREE.InstancedMesh;
  private targetSporeGeo!: THREE.BufferGeometry;
  private targetSporeMat!: THREE.MeshStandardMaterial;
  private lastTargetSporeHex = -1;
  private lastBeaconVisualStates: number[] = [-1, -1, -1, -1];
  private lastCh3BeaconsVisible: boolean | null = null;
  private lastLunarTearEmissive = -1;
  private lastUspokhSilkEmissive = -1;
  private lastAnchorDewEmissive = -1;
  private overlayShadersWarmed = false;

  private strands: SilkStrand[] = [];
  private patterns: WovenPattern[] = [];
  private patternById = new Map<string, WovenPattern>();
  private webMeshes: THREE.Object3D[] = [];
  private flies: LiveFly[] = [];
  private flyRigPool = new Map<FlySpecies, FlyRig[]>();
  private flySpawnTimer = 0;
  private fliesCaught = 0;
  private aerialCatches = 0;
  private shownBridgeHint = false;
  private caughtSpecies: Record<FlySpecies, number> = createInitialCaughtSpecies();
  private dewQuest: DewQuestState = { ...INITIAL_DEW_QUEST };
  private archiveQuest: ArchiveQuestState = { ...INITIAL_ARCHIVE_QUEST };
  private acousticTrial: AcousticTrialState = { ...INITIAL_ACOUSTIC_TRIAL };
  private echoState: SilkEchoState = { ...INITIAL_SILK_ECHO };
  private echoQuest: EchoQuestState = { ...INITIAL_ECHO_QUEST };
  private echoDeployedEver = false;
  private echoLureCountedForCurrent = false;
  private shownAraneaEcho = false;
  private moonBudsState: MoonBudsState = { ...INITIAL_MOON_BUDS_STATE };
  private rootCacheQuest: RootCacheQuestState = { ...INITIAL_ROOT_CACHE_QUEST };
  private guardianQuest: GuardianResonanceQuestState = {
    ...INITIAL_GUARDIAN_QUEST,
    distinctShapesDone: [],
  };
  private mothMemory: MothMemoryState = {
    ...INITIAL_MOTH_MEMORY,
    foundIds: [],
  };
  private resonanceState: SilkResonanceState = { ...INITIAL_SILK_RESONANCE };
  private pondRipples = Array.from({ length: 16 }, () => ({
    active: false,
    x: 0,
    z: 0,
    age: 0,
  }));
  private rippleCursor = 0;
  private currentAct: ActId = 'act1';
  private currentRealm: ActRealm = 'hollow';
  private patternMemory: PatternMemoryState = {
    ...INITIAL_PATTERN_MEMORY,
    shapesWoven: { ...INITIAL_PATTERN_MEMORY.shapesWoven },
    greatPatterns: [...INITIAL_PATTERN_MEMORY.greatPatterns] as [
      boolean,
      boolean,
      boolean,
      boolean,
      boolean,
    ],
  };
  private act2State: Act2FieldState = {
    ...INITIAL_ACT2_STATE,
    mowerPos: { ...INITIAL_ACT2_STATE.mowerPos },
    fieldShardsFound: [],
  };
  private act3State: Act3NestState = {
    ...INITIAL_ACT3_STATE,
    sleepParts: { ...INITIAL_ACT3_STATE.sleepParts },
  };
  private act4State: Act4SkyState = {
    ...INITIAL_ACT4_STATE,
    zereshkiUnwoven: [...INITIAL_ACT4_STATE.zereshkiUnwoven] as [
      boolean,
      boolean,
      boolean,
      boolean,
      boolean,
    ],
  };
  private greenhouseState: GreenhouseState = {
    ...INITIAL_GREENHOUSE_STATE,
    prismsAligned: [...INITIAL_GREENHOUSE_STATE.prismsAligned] as [boolean, boolean, boolean],
  };
  private underhiveState: UnderhiveState = {
    ...INITIAL_UNDERHIVE_STATE,
    ventsMuffled: [...INITIAL_UNDERHIVE_STATE.ventsMuffled] as [boolean, boolean, boolean],
  };
  private memoryState: MemoryTrialState = { ...INITIAL_MEMORY_STATE };
  private winterState: WinterCanopyState = {
    ...INITIAL_WINTER_STATE,
    braziersLit: [...INITIAL_WINTER_STATE.braziersLit] as [boolean, boolean, boolean],
    crownStarsWoven: [...INITIAL_WINTER_STATE.crownStarsWoven] as [boolean, boolean, boolean, boolean],
  };
  private winterUpdraftHintShown = false;
  private frostWarningShown = false;
  private moonBudBloomVisuals: number[] = MOON_BUD_SPOTS.map(() => 0);
  private nearMoonBudCalm = false;
  private lastFloraCounts: [number, number, number] = [-1, -1, -1];
  private bloomedBudSet = new Set<string>();
  private foundCacheSet = new Set<string>();
  private foundMothSet = new Set<string>();
  private moonBudsWasSettled = false;
  private act2WindAngleDeg = 0;
  private perfFrameAccum = 0;
  private perfFrameCount = 0;
  private perfLevel: 0 | 1 | 2 | 3 = 0;

  private loopCache = new Map<string, string[] | null>();
  private boundGreatAnchorIds = new Set<string>();
  private boundGreatAnchorIdsArr: string[] = [];
  private boundGreatAnchorIdsDirty = true;
  private seenTutorials = new Set<TutorialOverlayId>();
  private unlockedGlossaryTerms = new Set<GlossaryTermId>();
  private unlockedGlossaryTermsArr: GlossaryTermId[] = [];
  private unlockedGlossaryTermsDirty = true;
  private lastLoreChapter: ChapterPhase | '' = '';
  private lastLorePackedA = -1;
  private lastLorePackedB = -1;
  private lastLoreFlags = -1;
  private cachedUnlockedLoreIds: string[] = [];
  private lastPromptKind = '';
  private lastPromptTargetId = '';
  private lastPromptLang = '';
  private lastPromptBindPrimary = '';
  private lastPromptBindSecondary = '';
  private lastPromptFormattedText = '';
  private lastPromptFormattedAccent: WorldPromptData['accent'] = 'default';
  private lastDatasetVals = {
    camYaw: NaN,
    camPitch: NaN,
    camDist: NaN,
    spiderYaw: NaN,
    spiderX: NaN,
    spiderZ: NaN,
    grounded: '',
    controlsActive: '',
  };
  private lastDatasetStrings = {
    camYaw: '',
    camPitch: '',
    camDist: '',
    spiderYaw: '',
    spiderX: '',
    spiderZ: '',
  };
  private lastSlopeX = Number.NaN;
  private lastSlopeZ = Number.NaN;
  private lastSlopeYaw = Number.NaN;
  private lastSlopeRealm: ActRealm | '' = '';
  private lastGroundSampleX = Number.NaN;
  private lastGroundSampleZ = Number.NaN;
  private lastGroundSampleRealm: ActRealm | '' = '';
  private cachedPavutinGroundY = 0;
  private lastCamAnchorGroundX = Number.NaN;
  private lastCamAnchorGroundZ = Number.NaN;
  private lastCamAnchorGroundRealm: ActRealm | '' = '';
  private cachedCamAnchorGroundY = 0;
  private shownNonBearingHint = false;
  private prevNearAnchorId: string | null = null;
  private tutorialOverlay: TutorialOverlayData | null = null;
  private tutorialGraceTimer = 0;
  private actionToast: ActionToastData | null = null;

  private motesMesh!: THREE.InstancedMesh;
  private motes: PooledMote[] = [];
  private moteCursor = 0;
  private activeAmbientMotesLimit = 50;

  private whisperId: WhisperId = 'prologue_intro';
  private whisperParams: WhisperParams | undefined;
  private whisperSpeaker: 'pavutin' | 'uspokh' | 'moon' | 'aranea' | 'queen' = 'pavutin';
  private whisperKind: WhisperKind = 'default';
  private whisperTimer = 0;
  private ch2ChaseElapsed = 0;
  private ch2DepartedConfirmTimer = 0;
  private ch2TransitionBannerTimer = 0;
  private readonly ch2TransitionBannerTotal = 3.8;
  private prologueShattered = false;
  private tearbearerSpawned = false;
  private victoryDelayTimer = -1;
  private pendingChapterTransition: { chapter: ChapterPhase; timer: number } | null = null;
  private stormLightningTimer = 7.5;
  private stormFlashTimer = 0;
  private verzilBootTimer = 0;
  private fieldFalseFlyPos = new THREE.Vector3(-4.2, 1.5, -9.2);
  private epilogueTimer = -1;
  private queenAwakeCooldown = 0;

  private keys = new Set<string>();
  private inputSuspended = false;
  private externalIsMobile = false;
  private externalInputMode: 'touch' | 'keyboard' = 'keyboard';
  private elapsedSeconds = 0;
  private lastHudPush = 0;
  private startTimeMs = performance.now();
  private lastFrameMs = performance.now();
  private simElapsed = 0;
  private frameId = 0;
  private disposed = false;
  private resizeObserver: ResizeObserver | null = null;
  private anchorPosMap = new Map<string, Vec3>();
  private cachedNearAnchor: AnchorNode | null = null;
  private windStreaks: {
    x: number;
    y: number;
    z: number;
    speed: number;
    len: number;
    phase: number;
  }[] = [];
  private rainDrops: {
    x: number;
    y: number;
    z: number;
    speed: number;
    tilt: number;
  }[] = [];
  private disposableWebGeos: THREE.BufferGeometry[] = [];
  private disposableWebMats: THREE.Material[] = [];
  private webPulseEntries: {
    mat: THREE.MeshStandardMaterial;
    baseEmissive: number;
    baseOpacity: number;
    phase: number;
    patternId?: string;
    group?: THREE.Object3D;
    centerX?: number;
    centerZ?: number;
    lastDurFactor?: number;
    lastVisible?: boolean;
    wovenAt?: number;
  }[] = [];

  constructor(
    container: HTMLElement,
    onHudUpdate: (snapshot: HudSnapshot) => void,
    autostart: boolean,
    initialSettings: UserSettings,
    onToggleFullscreen?: () => void,
    onWorldPromptUpdate?: (prompt: WorldPromptData | null) => void,
    onLoadProgress?: (progress: number) => void,
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.onToggleFullscreen = onToggleFullscreen;
    this.onWorldPromptUpdate = onWorldPromptUpdate;
    this.settings = initialSettings;

    this.attachToMount(container, this.settings.graphics, onLoadProgress);
    this.resetWorldState(autostart ? 'playing' : 'title');

    this.startTimeMs = performance.now();
    this.lastFrameMs = this.startTimeMs;
    this.cancelFrameSchedule = scheduleInitialFrame(this.isSoftwareGl, this.tick);
  }

  /**
   * Binds this engine instance to `mountEl` using the persistent shared WebGLRenderer pool
   * (zero WebGL context/PMREM/shader churn across battle <-> menu transitions).
   */
  public attachToMount(
    mountEl: HTMLElement,
    quality: GraphicsQuality,
    onLoadProgress?: (progress: number) => void,
  ): void {
    if (this.poolCtx && this.container === mountEl && !this.disposed) {
      return;
    }
    this.disposed = false;
    this.container = mountEl;
    const ctx = acquireThreeRenderer(mountEl, { onLoadProgress });
    this.poolCtx = ctx;

    this.renderer = ctx.renderer;
    this.isSoftwareGl = ctx.isSoftwareGl;
    this.scene = ctx.scene;
    this.camera = ctx.camera;

    this.controls?.dispose();
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableRotate = false;
    this.controls.enablePan = false;
    this.controls.enableZoom = false;
    this.controls.enableDamping = false;
    this.controls.minDistance = MIN_CAMERA_ZOOM_DIST;
    this.controls.maxDistance = MAX_CAMERA_ZOOM_DIST;
    this.controls.target.copy(this.spiderPos);
    this.controls.enabled = this.screen === 'playing' && !this.inputSuspended;
    this.moonKeyLight = ctx.moonKeyLight;
    this.heroRimLight = ctx.heroRimLight;
    this.heroBounceLight = ctx.heroBounceLight;
    this.envTarget = ctx.envTarget;
    this.composer = ctx.composer;
    this.ssaoPass = ctx.ssaoPass;
    this.bloomPass = ctx.bloomPass;
    this.bokehPass = ctx.bokehPass;
    this.gradePass = ctx.gradePass;
    this.outputPass = ctx.outputPass;
    this.textures = ctx.textures;
    this.flyPool = ctx.flyPool;
    this.sharedWebStrandGeo = ctx.sharedWebStrandGeo;
    this.sharedWebDewGeo = ctx.sharedWebDewGeo;
    this.webMaterials = ctx.webMaterials;
    this.world = ctx.world;
    this.pavutin = ctx.pavutin;
    this.echoRig = ctx.echoRig;
    this.wasp = ctx.wasp;
    this.reflectTarget = ctx.reflectTarget;
    this.reflectCam = ctx.reflectCam;
    this.anchorPosMap = ctx.anchorPosMap;
    this.shadersCompiled = ctx.shadersCompiled;

    this.windStreaks = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 11.7) % 66) - 33,
      y: 0.7 + (i % 6) * 0.65,
      z: ((i * 9.3) % 52) - 33,
      speed: 3.4 + (i % 5) * 0.95,
      len: 0.7 + (i % 4) * 0.38,
      phase: i * 0.8,
    }));
    this.rainDrops = Array.from({ length: 200 }, (_, i) => ({
      x: ((i * 3.7) % 28) - 14,
      y: (i * 0.43) % 12,
      z: ((i * 5.3) % 28) - 14,
      speed: 13.5 + (i % 6) * 1.4,
      tilt: 0.14 + (i % 3) * 0.04,
    }));

    this.trailingFilamentMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0075, 0.0055, 1, 6),
      this.webMaterials.strandNormal,
    );
    this.trailingFilamentMesh.visible = true;
    this.scene.add(this.trailingFilamentMesh);

    this.targetSporeGeo = new THREE.SphereGeometry(0.022, 6, 6);
    this.targetSporeMat = new THREE.MeshStandardMaterial({
      color: 0xf4fff9,
      emissive: 0x9effdb,
      emissiveIntensity: 1.05,
      transparent: true,
      opacity: 0.85,
      roughness: 0.2,
    });
    this.targetSporesInst = new THREE.InstancedMesh(this.targetSporeGeo, this.targetSporeMat, 3);
    const sporeInitArr = this.targetSporesInst.instanceMatrix.array as Float32Array;
    for (let idx = 0; idx < 3; idx++) {
      const base = idx * 16;
      sporeInitArr[base] = 1;
      sporeInitArr[base + 5] = 1;
      sporeInitArr[base + 10] = 1;
      sporeInitArr[base + 15] = 1;
    }
    this.targetSporesInst.frustumCulled = false;
    this.targetSporesInst.visible = true;
    this.scene.add(this.targetSporesInst);

    const moteCount = 156;
    const moteGeo = new THREE.SphereGeometry(0.052, 6, 6);
    const moteMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x45e8be,
      emissiveIntensity: 1.55,
      roughness: 0.25,
      metalness: 0.05,
      transparent: true,
      opacity: 0.82,
    });
    this.motesMesh = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    this.motesMesh.frustumCulled = false;
    this.motes = [];
    const moteTint = new THREE.Color();
    for (let i = 0; i < moteCount; i++) {
      const ambient = i < 80;
      const isPondFirefly = i < 16;
      this.motes.push({
        active: ambient,
        pos: isPondFirefly
          ? new THREE.Vector3(
              -10.2 + (Math.random() - 0.5) * 5.2,
              POND_WATER_Y + 0.25 + Math.random() * 0.95,
              -0.6 + (Math.random() - 0.5) * 6.8,
            )
          : new THREE.Vector3(
              (Math.random() - 0.5) * 62,
              0.6 + Math.random() * 5.5,
              (Math.random() - 0.5) * 52 - 7,
            ),
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.25,
          0.08 + Math.random() * 0.18,
          (Math.random() - 0.5) * 0.25,
        ),
        life: Math.random() * 6,
        maxLife: 6 + Math.random() * 4,
        scale: isPondFirefly ? 0.8 + Math.random() * 0.55 : ambient ? 0.55 + Math.random() * 0.55 : 1,
        ambient,
      });
      if (isPondFirefly) {
        moteTint.setHSL(0.35 + (i % 4) * 0.02, 0.94, 0.58);
      } else {
        moteTint.setHSL(0.43 + (i % 5) * 0.025, 0.82, 0.62);
      }
      this.motesMesh.setColorAt(i, moteTint);
    }
    if (this.motesMesh.instanceColor) this.motesMesh.instanceColor.needsUpdate = true;
    this.prevMotesVisibleCount = 0;
    this.scene.add(this.motesMesh);

    if (!this.isSoftwareGl && !this.shadersCompiled) {
      this.renderer.compile(this.scene, this.camera);
      this.shadersCompiled = true;
      ctx.shadersCompiled = true;
    }
    this.overlayShadersWarmed = true;

    this.trailingFilamentMesh.visible = false;
    this.targetSporesInst.visible = false;

    this.applyGraphicsQuality(quality);
    this.resizeObserver?.disconnect();
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
    this.bindInput();
  }

  public updateSettings(next: UserSettings): void {
    const prevDiff = this.settings.difficulty;
    const prevGfx = this.settings.graphics;
    const prevLang = this.settings.language;
    this.settings = next;

    if (prevGfx !== next.graphics) {
      this.applyGraphicsQuality(next.graphics);
    }
    if (prevDiff !== next.difficulty) {
      this.applyDifficultyLive(next.difficulty);
    }
    if (prevLang !== next.language) {
      this.lastEmittedPrompt = null;
    }
    this.pushHud(true);
    if (this.screen === 'playing') {
      this.emitWorldPromptIfChanged();
    }
  }

  public setInputState(inputState: Record<string, boolean> | Iterable<string>): void {
    if (Symbol.iterator in Object(inputState)) {
      this.keys.clear();
      this.isLeftMouseDown = false;
      this.isRightMouseDown = false;
      for (const code of inputState as Iterable<string>) {
        if (code === 'MouseLeft') this.isLeftMouseDown = true;
        else if (code === 'MouseRight') this.isRightMouseDown = true;
        else this.keys.add(code);
      }
      return;
    }
    const map = inputState as Record<string, boolean>;
    for (const [code, pressed] of Object.entries(map)) {
      if (code === 'MouseLeft') {
        this.isLeftMouseDown = Boolean(pressed);
      } else if (code === 'MouseRight') {
        this.isRightMouseDown = Boolean(pressed);
      } else if (pressed) {
        this.keys.add(code);
      } else {
        this.keys.delete(code);
      }
    }
  }

  public setTarget(target: THREE.Object3D | null): void {
    this.currentTarget = target;
  }

  public getTarget(): THREE.Object3D | null {
    return this.currentTarget;
  }

  public setControlsActive(active: boolean): void {
    this.inputSuspended = !active;
    if (this.controls) {
      this.controls.enabled = active && this.screen === 'playing';
    }
    if (!active) {
      this.keys.clear();
      this.draggingCam = false;
      this.isLeftMouseDown = false;
      this.isRightMouseDown = false;
      this.pointerDragDistance = 0;
      this.touchMoveVec.set(0, 0);
    }
  }

  public setInputSuspended(suspended: boolean): void {
    this.setControlsActive(!suspended);
  }

  public setTouchMove(x: number, y: number): void {
    this.touchMoveVec.set(
      THREE.MathUtils.clamp(x, -1, 1),
      THREE.MathUtils.clamp(y, -1, 1),
    );
  }

  public syncExternalState(state: ExternalEngineState): void {
    this.externalIsMobile = state.isMobile;
    this.externalInputMode = state.inputMode;
    if (state.inputMode === 'keyboard') {
      this.touchMoveVec.set(0, 0);
    }
  }

  public getExternalState(): ExternalEngineState {
    return {
      isMobile: this.externalIsMobile,
      inputMode: this.externalInputMode,
    };
  }

  private applyDifficultyLive(diff: DifficultyLevel): void {
    const cfg = DIFFICULTY_CONFIGS[diff];
    this.maxComposure = cfg.maxComposure;
    this.composure = Math.min(this.composure, this.maxComposure);
    if (this.chapter === 'prologue' && this.patterns.length === 0) {
      this.silk = cfg.initialSilk;
    }
  }

  private applyGraphicsQuality(quality: GraphicsQuality): void {
    if (!this.renderer || !this.world) return;
    const isMinimal = quality === 'lowest';
    const isLowTier = quality === 'lowest' || quality === 'low';
    const isHighOrAbove =
      quality === 'high' || quality === 'ultra' || quality === 'cinematic';
    const isUltraOrAbove = quality === 'ultra' || quality === 'cinematic';

    if (!this.isSoftwareGl) {
      this.perfLevel = 0;
      this.perfFrameAccum = 0;
      this.perfFrameCount = 0;
      const dprCap =
        quality === 'lowest'
          ? 0.75
          : quality === 'low'
            ? 0.85
            : quality === 'medium'
              ? 1.0
              : quality === 'high'
                ? 1.0
                : quality === 'ultra'
                  ? 1.25
                  : 1.6;
      const pr = Math.min(window.devicePixelRatio, dprCap);
      this.renderer.setPixelRatio(pr);
      this.renderer.shadowMap.enabled = !isLowTier;
      this.renderer.shadowMap.autoUpdate = isUltraOrAbove;
      const targetShadowType = isUltraOrAbove ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
      if (this.renderer.shadowMap.type !== targetShadowType) {
        this.renderer.shadowMap.type = targetShadowType;
        this.renderer.shadowMap.needsUpdate = true;
      } else if (!isUltraOrAbove && !isLowTier) {
        this.renderer.shadowMap.needsUpdate = true;
      }
      this.moonKeyLight.castShadow = !isLowTier;
      const targetShadowSize = isUltraOrAbove ? 2048 : 1024;
      if (this.moonKeyLight.shadow.mapSize.x !== targetShadowSize) {
        this.moonKeyLight.shadow.mapSize.set(targetShadowSize, targetShadowSize);
        this.moonKeyLight.shadow.map?.dispose();
        this.moonKeyLight.shadow.map = null;
      }
      if (this.composer && this.bloomPass) {
        this.composer.setPixelRatio(pr);
        if (isUltraOrAbove && this.poolCtx) {
          const passes = this.poolCtx.ensureUltraPasses();
          this.ssaoPass = passes.ssaoPass;
          this.bokehPass = passes.bokehPass;
        }
        if (this.ssaoPass) this.ssaoPass.enabled = isUltraOrAbove;
        this.bloomPass.enabled = !isLowTier;
        this.bloomPass.strength =
          quality === 'medium'
            ? 0.22
            : quality === 'high'
              ? 0.36
              : quality === 'ultra'
                ? 0.46
                : 0.56;
        this.bloomPass.radius = quality === 'cinematic' ? 0.62 : 0.56;
        if (this.bokehPass) {
          this.bokehPass.enabled = isUltraOrAbove;
          const bokehUniforms = this.bokehPass.uniforms as Record<string, THREE.IUniform>;
          if (bokehUniforms['aperture']) {
            bokehUniforms['aperture'].value = quality === 'cinematic' ? 0.0005 : 0.00038;
          }
          if (bokehUniforms['maxblur']) {
            bokehUniforms['maxblur'].value = quality === 'cinematic' ? 0.0068 : 0.0054;
          }
        }
        this.gradePass.enabled = !isLowTier;
        (this.gradePass.uniforms.uVignetteStrength as { value: number }).value =
          quality === 'cinematic' ? 0.44 : quality === 'ultra' ? 0.39 : 0.33;
      }
      const w = Math.max(1, this.container.clientWidth);
      const h = Math.max(1, this.container.clientHeight);
      this.world.pondWaterUniforms.uResolution.value.set(w * pr, h * pr);
    } else if (this.bloomPass) {
      if (this.ssaoPass) this.ssaoPass.enabled = false;
      this.bloomPass.enabled = false;
      if (this.bokehPass) this.bokehPass.enabled = false;
      this.gradePass.enabled = false;
    }

    if (this.isSoftwareGl || isLowTier) {
      this.world.pondWaterUniforms.uHasPlanarReflect.value = 0.0;
    }

    // Tier 'lowest' freezes all grass/foliage wind sway completely and scales instanced counts
    this.world.windEnabledUniform.value = isMinimal ? 0.0 : 1.0;
    this.world.applyQualityBudget(this.isSoftwareGl ? 'low' : quality);
    this.world.moonBeamsGroup.visible = isHighOrAbove && !this.isSoftwareGl;
    this.world.fernInstances.visible = !isLowTier && !this.isSoftwareGl;
    this.world.cloverInstances.visible = !isLowTier && !this.isSoftwareGl;
    this.world.fallenLeafInstances.visible = !isLowTier && !this.isSoftwareGl;
    this.world.mistInstances.visible = !isLowTier && !this.isSoftwareGl;
    this.world.windStreaksInst.visible = !isMinimal;
    this.world.terrainManager.setGrassVisible(true);

    this.activeAmbientMotesLimit =
      quality === 'lowest'
        ? 8
        : quality === 'low'
          ? 18
          : quality === 'medium'
            ? 34
            : quality === 'high'
              ? 50
              : quality === 'ultra'
                ? 64
                : 80;
    this.renderer.toneMappingExposure =
      quality === 'lowest'
        ? 1.02
        : quality === 'low'
          ? 1.06
          : quality === 'medium'
            ? 1.1
            : quality === 'high'
              ? 1.14
              : quality === 'ultra'
                ? 1.19
                : 1.24;
    if (this.scene.fog instanceof THREE.FogExp2) {
      const fogDensity = isMinimal
        ? 0.011
        : quality === 'low'
          ? 0.014
          : isUltraOrAbove
            ? 0.0185
            : 0.0165;
      this.scene.fog.density = fogDensity;
      this.world.pondWaterUniforms.uFogDensity.value = fogDensity;
      this.world.pondMistUniforms.uFogDensity.value = fogDensity;
    }
    if (this.screen === 'paused' || this.screen === 'gameover') {
      this.pausedNeedsRender = true;
      this.wakeRenderLoop();
    }
  }

  private handleResize(): void {
    if (this.disposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    const pr = this.renderer.getPixelRatio();
    if (this.world?.pondWaterUniforms) {
      this.world.pondWaterUniforms.uResolution.value.set(w * pr, h * pr);
    }
    if (this.composer) {
      this.composer.setSize(w, h);
    }
    if (this.bloomPass) {
      this.bloomPass.resolution.set(w, h);
    }
    if (this.scene && this.camera) {
      if (this.isSoftwareGl || !this.bloomPass?.enabled) {
        this.renderer.render(this.scene, this.camera);
      } else {
        this.composer?.render();
      }
    }
  }

  private bindInput(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    window.addEventListener('wheel', this.onWheel, { passive: false });
    dom.addEventListener('contextmenu', this.onContextMenu);
  }

  private unbindInput(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    const dom = this.renderer?.domElement;
    if (dom) {
      dom.removeEventListener('pointerdown', this.onPointerDown);
      dom.removeEventListener('contextmenu', this.onContextMenu);
    }
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    window.removeEventListener('wheel', this.onWheel);
  }

  private onWheel = (e: WheelEvent) => {
    if (this.screen !== 'playing' || this.inputSuspended) return;
    if (
      e.target instanceof Element &&
      e.target.closest('[data-testid="hud-journal-drawer"], [role="dialog"]')
    ) {
      return;
    }
    if (Math.abs(e.deltaY) < 1e-4) return;
    e.preventDefault();
    this.camDistTarget = computeWheelZoomDistance(
      this.camDistTarget,
      e.deltaY,
      e.deltaMode,
    );
  };

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private onWindowBlur = () => {
    this.keys.clear();
    this.draggingCam = false;
    this.isLeftMouseDown = false;
    this.isRightMouseDown = false;
    this.suppressedLmbClick = false;
    this.pointerDragDistance = 0;
  };

  private onVisibilityChange = () => {
    if (document.hidden) {
      this.keys.clear();
      this.draggingCam = false;
      this.isLeftMouseDown = false;
      this.isRightMouseDown = false;
      this.suppressedLmbClick = false;
      this.pointerDragDistance = 0;
    }
  };

  private handleActionEdge(code: string): boolean {
    const b = this.settings.bindings;
    if (matchesBinding(code, b, 'pause')) {
      if (this.screen === 'playing') {
        this.pauseGame();
        return true;
      }
      if (this.screen === 'paused') {
        this.resumeGame();
        return true;
      }
    }
    if (matchesBinding(code, b, 'mute')) {
      this.toggleMute();
      return true;
    }
    if (matchesBinding(code, b, 'fullscreen')) {
      this.onToggleFullscreen?.();
      return true;
    }
    if (this.screen !== 'playing') return false;

    if (matchesBinding(code, b, 'jump')) {
      this.triggerJump();
      return true;
    }
    if (matchesBinding(code, b, 'dash')) {
      this.triggerDash();
      return true;
    }
    if (matchesBinding(code, b, 'interact')) {
      this.triggerPrimaryInteract();
      return true;
    }
    if (matchesBinding(code, b, 'harvest')) {
      this.tryHarvestNearbyFly();
      return true;
    }
    if (matchesBinding(code, b, 'grapple') && !this.radialMenuActive) {
      this.triggerGrapple();
      return true;
    }
    if (matchesBinding(code, b, 'echo')) {
      this.triggerSilkEcho();
      return true;
    }
    return false;
  }

  private onPointerDown = (e: PointerEvent) => {
    this.sound.ensureStarted();
    if (this.inputSuspended || this.screen !== 'playing') return;
    this.dismissTutorialIfReady();

    if (e.pointerType !== 'touch') {
      if (e.button === 0) this.isLeftMouseDown = true;
      else if (e.button === 2) this.isRightMouseDown = true;
      if ((e.buttons & 1) !== 0) this.isLeftMouseDown = true;
      if ((e.buttons & 2) !== 0) this.isRightMouseDown = true;

      const mCode = mouseButtonToCode(e.button);
      // Auxiliary mouse buttons (MMB/MB4/MB5) can still trigger bound actions,
      // while LMB & RMB are dedicated to strict WoW camera/character control.
      if (mCode && mCode !== 'MouseLeft' && mCode !== 'MouseRight') {
        if (this.handleActionEdge(mCode)) {
          this.keys.add(mCode);
          return;
        }
      }

      if (this.isLeftMouseDown && this.isRightMouseDown) {
        this.suppressedLmbClick = true;
      }

      if (this.isRightMouseDown && !this.currentTarget) {
        this.spiderYaw = Math.atan2(-Math.sin(this.camYaw), -Math.cos(this.camYaw));
      }

      if (!this.draggingCam) {
        this.pointerDownX = e.clientX;
        this.pointerDownY = e.clientY;
        this.pointerDragDistance = 0;
      }
      this.draggingCam = this.isLeftMouseDown || this.isRightMouseDown;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.syncContainerDataset();
      return;
    }

    this.draggingCam = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.pointerDownX = e.clientX;
    this.pointerDownY = e.clientY;
    this.pointerDragDistance = 0;
    this.syncContainerDataset();
  };

  private onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') {
      if ((e.buttons & 1) === 0) this.isLeftMouseDown = false;
      if ((e.buttons & 2) === 0) this.isRightMouseDown = false;
      if ((e.buttons & 1) !== 0) this.isLeftMouseDown = true;
      if ((e.buttons & 2) !== 0) this.isRightMouseDown = true;
      if (this.isLeftMouseDown && this.isRightMouseDown) {
        this.suppressedLmbClick = true;
      }
      this.draggingCam = this.isLeftMouseDown || this.isRightMouseDown;
    }

    if (!this.draggingCam || this.inputSuspended || this.screen !== 'playing') return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.pointerDragDistance += Math.hypot(dx, dy);

    const lookSensitivity = this.externalInputMode === 'touch' ? 0.0072 : 0.0055;
    this.camYaw -= dx * lookSensitivity;
    this.camPitch = THREE.MathUtils.clamp(
      this.camPitch + dy * 0.004,
      0.05,
      1.15,
    );

    // RMB (or LMB+RMB) rotates Pavutin along horizontal camera forward unless target-locked
    if (this.isRightMouseDown && !this.currentTarget) {
      this.spiderYaw = Math.atan2(-Math.sin(this.camYaw), -Math.cos(this.camYaw));
    }
    this.syncContainerDataset();
  };

  private onPointerUp = (e: PointerEvent) => {
    const wasBothHeld =
      (this.isLeftMouseDown && this.isRightMouseDown) || this.suppressedLmbClick;
    const isTouch = e.pointerType === 'touch';

    if (!isTouch) {
      if (e.button === 0 || (e.buttons & 1) === 0) this.isLeftMouseDown = false;
      if (e.button === 2 || (e.buttons & 2) === 0) this.isRightMouseDown = false;
      this.draggingCam = this.isLeftMouseDown || this.isRightMouseDown;
      if (!this.isLeftMouseDown && !this.isRightMouseDown) {
        this.suppressedLmbClick = false;
      }
    } else {
      this.draggingCam = false;
    }

    const mCode = mouseButtonToCode(e.button);
    if (mCode) {
      this.keys.delete(mCode);
    }

    // Stationary LMB click (<5px drag, without RMB) triggers interact/weave; RMB never jumps/interacts.
    if (
      !this.inputSuspended &&
      this.screen === 'playing' &&
      !wasBothHeld &&
      (e.button === 0 || isTouch) &&
      this.pointerDragDistance < 6 &&
      Math.abs(e.clientX - this.pointerDownX) < 5 &&
      Math.abs(e.clientY - this.pointerDownY) < 5
    ) {
      if (mCode && mCode !== 'MouseRight' && !this.handleActionEdge(mCode)) {
        this.triggerPrimaryInteract();
      } else if (isTouch) {
        this.triggerPrimaryInteract();
      }
    }
    this.syncContainerDataset();
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.inputSuspended) return;
    const code = e.code;

    if (this.screen === 'title') {
      if (code === 'Enter' || code === 'Space') {
        e.preventDefault();
        this.startGame();
      }
      return;
    }

    if (code === 'KeyR' && (this.screen === 'playing' || this.screen === 'paused')) {
      this.restartGame();
      return;
    }

    if (!this.keys.has(code)) {
      if (this.screen === 'playing') {
        this.dismissTutorialIfReady();
      }
      if (this.handleActionEdge(code)) {
        if (code === 'Space' || code === 'Escape') e.preventDefault();
        this.keys.add(code);
        return;
      }

      if (this.screen === 'playing') {
        const unlocked = getUnlockedPatterns(this.chapter, this.act3State.snareUnlocked);
        if (code === 'Digit1') this.setPatternMode('triangle');
        else if (code === 'Digit2') this.setPatternMode('star');
        else if (code === 'Digit3') this.setPatternMode('circle');
        else if (code === 'Digit4') this.setPatternMode('decoy');
        else if (code === 'Digit5' && unlocked.includes('fan')) this.setPatternMode('fan');
        else if (code === 'Digit6') {
          if (unlocked.includes('snare')) this.setPatternMode('snare');
          else this.triggerSilkEcho();
        } else if (code === 'Backspace' && this.activeThreadFrom) {
          this.activeThreadFrom = null;
          this.trailingFilamentMesh.visible = false;
          this.pushHud(true);
        }
      }
    }

    if (code === 'Space') e.preventDefault();
    this.keys.add(code);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    const code = e.code;
    if (
      this.keys.has(code) &&
      matchesBinding(code, this.settings.bindings, 'jump') &&
      this.spiderVelY > 0
    ) {
      // Variable jump height cut when releasing early
      this.spiderVelY *= 0.78;
    }
    this.keys.delete(code);
  };

  public triggerJump(): void {
    if (this.screen !== 'playing' || this.grappleActive) return;
    this.sound.ensureStarted();
    this.jumpBufferTimer = 0.14;
    this.tryExecuteJump();
  }

  private tryExecuteJump(): void {
    if (this.jumpBufferTimer <= 0) return;
    if (this.isGrounded || this.coyoteTimer > 0) {
      this.jumpBufferTimer = 0;
      this.coyoteTimer = 0;
      this.isGrounded = false;
      this.spiderVelY = 7.4;
      this.spiderSquashY = 1.24;
      this.sound.playJump();
      this.burstMotes(this.spiderPos, 5, 0.14);
      if (this.hasGrapple && !this.shownSailHint) {
        this.shownSailHint = true;
        this.setWhisper('pavutin', 'sail_unlocked', undefined, 6.2, 'unlock');
      }
      this.pushHud(true);
    }
  }

  public triggerDash(): void {
    if (this.screen !== 'playing' || this.grappleActive || this.dashCooldown > 0) {
      return;
    }
    this.sound.ensureStarted();
    let moveFwd = this.touchMoveVec.y;
    let moveRight = this.touchMoveVec.x;
    const b = this.settings.bindings;
    const fwdHeld = isAnyBindingHeld(this.keys, b, 'moveForward');
    const bwdHeld = isAnyBindingHeld(this.keys, b, 'moveBackward');
    const leftHeld = isAnyBindingHeld(this.keys, b, 'moveLeft');
    const rightHeld = isAnyBindingHeld(this.keys, b, 'moveRight');

    let hasDashTarget = false;
    if (this.currentTarget) {
      this.currentTarget.getWorldPosition(_targetWorldPos);
      _wowTargetPos2D.x = _targetWorldPos.x;
      _wowTargetPos2D.z = _targetWorldPos.z;
      hasDashTarget = true;
    }
    _wowSpiderPos2D.x = this.spiderPos.x;
    _wowSpiderPos2D.z = this.spiderPos.z;
    _wowTouchVec.x = this.touchMoveVec.x;
    _wowTouchVec.y = this.touchMoveVec.y;
    _wowInput.camYaw = this.camYaw;
    _wowInput.spiderYaw = this.spiderYaw;
    _wowInput.targetPos = hasDashTarget ? _wowTargetPos2D : null;
    _wowInput.isLeftMouseDown = this.isLeftMouseDown;
    _wowInput.isRightMouseDown = this.isRightMouseDown;
    _wowInput.moveForwardHeld = fwdHeld;
    _wowInput.moveBackwardHeld = bwdHeld;
    _wowInput.moveLeftHeld = leftHeld;
    _wowInput.moveRightHeld = rightHeld;
    _wowInput.dt = 0.016;
    const dashLoc = computeWowCameraAndMovementStep(_wowInput, _wowOut);

    if (dashLoc.moveScale > 0.05) {
      this.dashDir.set(dashLoc.moveDirX, dashLoc.moveDirZ);
    } else if (this.waspState === 'dive' || this.waspState === 'investigate') {
      // Sidestep perpendicular + slightly away from the diving wasp when standing still
      const awayX = this.spiderPos.x - this.waspPos.x;
      const awayZ = this.spiderPos.z - this.waspPos.z;
      const sideX = -awayZ + awayX * 0.45;
      const sideZ = awayX + awayZ * 0.45;
      const norm = Math.sqrt(sideX * sideX + sideZ * sideZ) || 1;
      this.dashDir.set(sideX / norm, sideZ / norm);
    } else {
      this.dashDir.set(Math.sin(this.spiderYaw), Math.cos(this.spiderYaw));
    }

    if (!this.currentTarget) {
      this.spiderYaw = Math.atan2(this.dashDir.x, this.dashDir.y);
    }
    this.dashCooldown = 1.6;
    this.dashTimer = 0.22;
    this.dashIFrameTimer = 0.36;
    this.fencingTimer = 0.56;
    this.applyActionFeedback(0.84, 0.14);
    this.sound.playDash();
    this.burstMotes(this.spiderPos, 10, 0.24);
    this.pushHud(true);
  }

  private snapCameraAndRenderNow(): void {
    this.pavutin.root.position.copy(this.spiderPos);
    this.pavutin.root.rotation.y = this.spiderYaw;
    this.camAnchor.copy(this.spiderPos);
    const horiz = Math.cos(this.camPitch) * this.camDist;
    const vert = Math.sin(this.camPitch) * this.camDist + 0.72;
    this.camPos.set(
      this.spiderPos.x + Math.sin(this.camYaw) * horiz,
      Math.max(
        groundHeightAt(this.spiderPos.x, this.spiderPos.z, this.currentRealm) + 0.85,
        this.spiderPos.y + vert,
      ),
      this.spiderPos.z + Math.cos(this.camYaw) * horiz,
    );
    resolveObstacleCollisions(this.camPos, 0.46, this.getActiveColliders(), {
      minX: -42,
      maxX: 42,
      minZ: -42,
      maxZ: 28,
    });
    this.camLook.set(
      this.spiderPos.x - Math.sin(this.camYaw) * 2.4,
      this.spiderPos.y + 0.92,
      this.spiderPos.z - Math.cos(this.camYaw) * 2.4,
    );
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
    this.animateRealmVistas(0.016, this.simElapsed);
    this.emitWorldPromptIfChanged();
    if (this.isSoftwareGl || !this.bloomPass.enabled) {
      this.renderer.render(this.scene, this.camera);
    } else {
      this.composer.render();
    }
  }

  public startGame(): void {
    this.sound.ensureStarted();
    this.keys.clear();
    if (this.suspendedBattle) {
      this.suspendedBattle = null;
      this.resetWorldState('playing');
      this.snapCameraAndRenderNow();
      this.pausedNeedsRender = false;
      this.wakeRenderLoop();
      return;
    }
    this.spiderYaw = Math.PI;
    this.screen = 'playing';
    this.pausedNeedsRender = false;
    document.body.dataset.state = 'playing';
    this.snapCameraAndRenderNow();
    this.pushHud(true);
    this.wakeRenderLoop();
  }

  public resumeSuspendedBattle(): void {
    if (!this.suspendedBattle) {
      this.startGame();
      return;
    }
    this.sound.ensureStarted();
    this.keys.clear();
    const snapshot = this.suspendedBattle;
    this.suspendedBattle = null;
    this.restoreBattleSnapshot(snapshot);
    this.pausedNeedsRender = false;
    this.wakeRenderLoop();
  }

  public pauseGame(): void {
    if (this.screen !== 'playing') return;
    this.keys.clear();
    this.draggingCam = false;
    this.isLeftMouseDown = false;
    this.isRightMouseDown = false;
    this.suppressedLmbClick = false;
    this.pointerDragDistance = 0;
    this.screen = 'paused';
    this.pausedNeedsRender = true;
    document.body.dataset.state = 'paused';
    this.sound.silenceLoops();
    this.pushHud(true);
    this.wakeRenderLoop();
  }

  public resumeGame(): void {
    if (this.screen !== 'paused') return;
    this.keys.clear();
    this.screen = 'playing';
    this.pausedNeedsRender = false;
    document.body.dataset.state = 'playing';
    this.pushHud(true);
    this.wakeRenderLoop();
  }

  public restartGame(): void {
    this.keys.clear();
    this.suspendedBattle = null;
    this.pausedNeedsRender = false;
    this.resetWorldState('playing');
    this.wakeRenderLoop();
  }

  public returnToTitle(): void {
    this.keys.clear();
    this.draggingCam = false;
    this.isLeftMouseDown = false;
    this.isRightMouseDown = false;
    this.suppressedLmbClick = false;
    this.pointerDragDistance = 0;
    this.sound.silenceLoops();
    this.clearWorldPromptIfActive();
    this.pausedNeedsRender = false;

    if ((this.screen === 'playing' || this.screen === 'paused') && this.outcome === null) {
      this.suspendedBattle = this.captureBattleSnapshot();
      this.screen = 'title';
      document.body.dataset.state = 'title';
      this.pushHud(true);
      this.wakeRenderLoop();
      return;
    }

    this.suspendedBattle = null;
    this.resetWorldState('title');
    this.wakeRenderLoop();
  }

  private captureBattleSnapshot(): SuspendedBattleState {
    return {
      chapter: this.chapter,
      silk: this.silk,
      maxSilk: this.maxSilk,
      composure: this.composure,
      maxComposure: this.maxComposure,
      fear: this.fear,
      hiddenInNettle: this.hiddenInNettle,
      selectedMode: this.selectedMode,
      hasGrapple: this.hasGrapple,
      moonRestored: this.moonRestored,
      spiderPos: { x: this.spiderPos.x, y: this.spiderPos.y, z: this.spiderPos.z },
      spiderVelY: this.spiderVelY,
      isGrounded: this.isGrounded,
      spiderYaw: this.spiderYaw,
      camYaw: this.camYaw,
      camPitch: this.camPitch,
      camDist: this.camDist,
      camDistTarget: this.camDistTarget,
      waspState: this.waspState,
      waspTimer: this.waspTimer,
      waspPos: { x: this.waspPos.x, y: this.waspPos.y, z: this.waspPos.z },
      waspAngle: this.waspAngle,
      waspPostDiveCooldown: this.waspPostDiveCooldown,
      waspWebSlowTimer: this.waspWebSlowTimer,
      ch2ChaseElapsed: this.ch2ChaseElapsed,
      ch2DepartedConfirmTimer: this.ch2DepartedConfirmTimer,
      weather: this.weather,
      windWarning: this.windWarning,
      weatherTimer: this.weatherTimer,
      windStrength: this.windStrength,
      strands: this.strands.map((s) => ({ ...s })),
      patterns: this.patterns.map((p) => ({
        ...p,
        nodeIds: [...p.nodeIds],
        center: { ...p.center },
      })),
      fliesCaught: this.fliesCaught,
      aerialCatches: this.aerialCatches,
      caughtSpecies: { ...this.caughtSpecies },
      dewQuest: { ...this.dewQuest },
      archiveQuest: { ...this.archiveQuest },
      acousticTrial: { ...this.acousticTrial },
      echoState: {
        ...this.echoState,
        pos: this.echoState.pos ? { ...this.echoState.pos } : null,
      },
      echoQuest: { ...this.echoQuest },
      echoDeployedEver: this.echoDeployedEver,
      moonBudsState: {
        bloomedIds: [...this.moonBudsState.bloomedIds],
        totalCount: this.moonBudsState.totalCount,
      },
      rootCacheQuest: {
        foundIds: [...this.rootCacheQuest.foundIds],
        totalCount: this.rootCacheQuest.totalCount,
        completed: this.rootCacheQuest.completed,
      },
      guardianQuest: {
        ...this.guardianQuest,
        distinctShapesDone: [...this.guardianQuest.distinctShapesDone],
      },
      mothMemory: {
        foundIds: [...this.mothMemory.foundIds],
        totalCount: this.mothMemory.totalCount,
        completed: this.mothMemory.completed,
      },
      resonanceState: { ...this.resonanceState },
      patternMemory: {
        totalWoven: this.patternMemory.totalWoven,
        shapesWoven: { ...this.patternMemory.shapesWoven },
        greatPatterns: [...this.patternMemory.greatPatterns] as [
          boolean,
          boolean,
          boolean,
          boolean,
          boolean,
        ],
      },
      act2State: {
        ...this.act2State,
        mowerPos: { ...this.act2State.mowerPos },
        fieldShardsFound: [...this.act2State.fieldShardsFound],
      },
      act3State: {
        ...this.act3State,
        sleepParts: { ...this.act3State.sleepParts },
      },
      act4State: {
        ...this.act4State,
        zereshkiUnwoven: [...this.act4State.zereshkiUnwoven] as [
          boolean,
          boolean,
          boolean,
          boolean,
          boolean,
        ],
      },
      greenhouseState: {
        ...this.greenhouseState,
        prismsAligned: [...this.greenhouseState.prismsAligned] as [boolean, boolean, boolean],
      },
      underhiveState: {
        ...this.underhiveState,
        ventsMuffled: [...this.underhiveState.ventsMuffled] as [boolean, boolean, boolean],
      },
      memoryState: { ...this.memoryState },
      winterState: {
        ...this.winterState,
        braziersLit: [...this.winterState.braziersLit] as [boolean, boolean, boolean],
        crownStarsWoven: [...this.winterState.crownStarsWoven] as [
          boolean,
          boolean,
          boolean,
          boolean,
        ],
      },
      elapsedSeconds: this.elapsedSeconds,
      prologueShattered: this.prologueShattered,
      tearbearerSpawned: this.tearbearerSpawned,
      shownSailHint: this.shownSailHint,
      shownBridgeHint: this.shownBridgeHint,
      shownGustLiftWhisper: this.shownGustLiftWhisper,
      shownStillStealthHint: this.shownStillStealthHint,
      shownAraneaEcho: this.shownAraneaEcho,
      visitedPondMirror: this.visitedPondMirror,
      whisperId: this.whisperId,
      whisperParams: this.whisperParams ? { ...this.whisperParams } : undefined,
      whisperSpeaker: this.whisperSpeaker,
      whisperKind: this.whisperKind,
      whisperTimer: this.whisperTimer,
      boundGreatAnchorIds: Array.from(this.boundGreatAnchorIds),
      seenTutorials: Array.from(this.seenTutorials),
      unlockedGlossaryTerms: Array.from(this.unlockedGlossaryTerms),
      shownNonBearingHint: this.shownNonBearingHint,
    };
  }

  private clearDynamicWebMeshes(): void {
    for (let i = 0; i < this.webMeshes.length; i++) {
      const obj = this.webMeshes[i];
      this.scene?.remove(obj);
      obj.traverse((child) => {
        if (child instanceof THREE.InstancedMesh) {
          child.dispose();
        }
      });
    }
    this.webMeshes = [];
    this.disposableWebGeos.forEach((g) => g.dispose());
    this.disposableWebMats.forEach((m) => m.dispose());
    this.disposableWebGeos = [];
    this.disposableWebMats = [];
    this.webPulseEntries = [];
    this.loopCache.clear();
  }

  private restoreBattleSnapshot(s: SuspendedBattleState): void {
    this.clearDynamicWebMeshes();

    this.activeThreadFrom = null;
    this.cachedNearAnchor = null;
    this.trailingFilamentMesh.visible = false;
    this.targetSporesInst.visible = false;
    this.hitstopTimer = 0;
    this.nearMissAirWake = 0;
    this.grappleActive = false;
    this.knockbackVel.set(0, 0, 0);
    this.ch2TransitionBannerTimer = 0;
    this.bannerLastHudPush = -1;

    this.screen = 'playing';
    this.outcome = null;
    this.chapter = s.chapter;
    this.silk = s.silk;
    this.maxSilk = s.maxSilk;
    this.composure = s.composure;
    this.maxComposure = s.maxComposure;
    this.fear = s.fear;
    this.hiddenInNettle = s.hiddenInNettle;
    this.selectedMode = s.selectedMode;
    this.hasGrapple = s.hasGrapple;
    this.moonRestored = s.moonRestored;
    this.textures.updateMoonStitch(this.moonRestored);

    this.spiderPos.set(s.spiderPos.x, s.spiderPos.y, s.spiderPos.z);
    this.spiderVelY = s.spiderVelY;
    this.isGrounded = s.isGrounded;
    this.spiderYaw = s.spiderYaw;
    this.prevSpiderYaw = s.spiderYaw;
    this.camYaw = s.camYaw;
    this.camPitch = s.camPitch;
    this.camDist = s.camDist;
    this.camDistTarget = s.camDistTarget;

    this.waspState = s.waspState;
    this.waspTimer = s.waspTimer;
    this.waspPos.set(s.waspPos.x, s.waspPos.y, s.waspPos.z);
    this.waspAngle = s.waspAngle;
    this.waspPostDiveCooldown = s.waspPostDiveCooldown;
    this.waspWebSlowTimer = s.waspWebSlowTimer;
    this.ch2ChaseElapsed = s.ch2ChaseElapsed;
    this.ch2DepartedConfirmTimer = s.ch2DepartedConfirmTimer;
    this.wasp.root.position.copy(this.waspPos);
    this.wasp.root.visible =
      s.waspState !== 'absent' && (s.waspState !== 'departed' || s.chapter === 'ch2_wasp');

    this.weather = s.weather;
    this.windWarning = s.windWarning;
    this.weatherTimer = s.weatherTimer;
    this.windStrength = s.windStrength;

    this.strands = s.strands.map((st) => ({ ...st }));
    this.loopCache.clear();
    this.patterns = s.patterns.map((p) => ({
      ...p,
      nodeIds: [...p.nodeIds],
      center: { ...p.center },
    }));
    this.patternById.clear();
    for (const pat of this.patterns) {
      this.patternById.set(pat.id, pat);
    }

    for (const st of this.strands) {
      const a = this.anchorPosMap.get(st.fromId);
      const b = this.anchorPosMap.get(st.toId);
      if (a && b) {
        this.createStrandMesh(a, b, st.isBearing, st.isDecoy);
      }
    }
    for (const pat of this.patterns) {
      const positions = pat.nodeIds
        .map((id) => this.anchorPosMap.get(id))
        .filter((pos): pos is Vec3 => Boolean(pos));
      if (positions.length >= 3) {
        this.createClosedWebMesh(positions, pat.shape, pat.id);
      }
    }

    this.fliesCaught = s.fliesCaught;
    this.aerialCatches = s.aerialCatches;
    this.caughtSpecies = { ...s.caughtSpecies };
    this.dewQuest = { ...s.dewQuest };
    this.archiveQuest = { ...s.archiveQuest };
    this.acousticTrial = { ...s.acousticTrial };
    this.echoState = {
      ...s.echoState,
      pos: s.echoState.pos ? { ...s.echoState.pos } : null,
    };
    this.echoQuest = { ...s.echoQuest };
    this.echoDeployedEver = s.echoDeployedEver;
    if (this.echoRig) {
      this.echoRig.root.visible = Boolean(this.echoState.active && this.echoState.pos);
      if (this.echoState.pos) {
        this.echoRig.root.position.set(
          this.echoState.pos.x,
          this.echoState.pos.y,
          this.echoState.pos.z,
        );
      }
    }

    this.moonBudsState = {
      bloomedIds: [...s.moonBudsState.bloomedIds],
      totalCount: s.moonBudsState.totalCount,
    };
    this.rootCacheQuest = {
      foundIds: [...s.rootCacheQuest.foundIds],
      totalCount: s.rootCacheQuest.totalCount,
      completed: s.rootCacheQuest.completed,
    };
    this.guardianQuest = {
      ...s.guardianQuest,
      distinctShapesDone: [...s.guardianQuest.distinctShapesDone],
    };
    this.mothMemory = {
      foundIds: [...s.mothMemory.foundIds],
      totalCount: s.mothMemory.totalCount,
      completed: s.mothMemory.completed,
    };
    this.resonanceState = { ...s.resonanceState };
    this.patternMemory = {
      totalWoven: s.patternMemory.totalWoven,
      shapesWoven: { ...s.patternMemory.shapesWoven },
      greatPatterns: [...s.patternMemory.greatPatterns] as [
        boolean,
        boolean,
        boolean,
        boolean,
        boolean,
      ],
    };
    this.act2State = {
      ...s.act2State,
      mowerPos: { ...s.act2State.mowerPos },
      fieldShardsFound: [...s.act2State.fieldShardsFound],
    };
    this.act3State = {
      ...s.act3State,
      sleepParts: { ...s.act3State.sleepParts },
    };
    this.act4State = {
      ...s.act4State,
      zereshkiUnwoven: [...s.act4State.zereshkiUnwoven] as [
        boolean,
        boolean,
        boolean,
        boolean,
        boolean,
      ],
    };
    this.greenhouseState = s.greenhouseState
      ? {
          ...s.greenhouseState,
          prismsAligned: [...s.greenhouseState.prismsAligned] as [boolean, boolean, boolean],
        }
      : {
          ...INITIAL_GREENHOUSE_STATE,
          prismsAligned: [...INITIAL_GREENHOUSE_STATE.prismsAligned] as [boolean, boolean, boolean],
        };
    this.underhiveState = s.underhiveState
      ? {
          ...s.underhiveState,
          ventsMuffled: [...s.underhiveState.ventsMuffled] as [boolean, boolean, boolean],
        }
      : {
          ...INITIAL_UNDERHIVE_STATE,
          ventsMuffled: [...INITIAL_UNDERHIVE_STATE.ventsMuffled] as [boolean, boolean, boolean],
        };
    this.memoryState = s.memoryState ? { ...s.memoryState } : { ...INITIAL_MEMORY_STATE };
    this.winterState = s.winterState
      ? {
          ...s.winterState,
          braziersLit: [...s.winterState.braziersLit] as [boolean, boolean, boolean],
          crownStarsWoven: [...s.winterState.crownStarsWoven] as [
            boolean,
            boolean,
            boolean,
            boolean,
          ],
        }
      : {
          ...INITIAL_WINTER_STATE,
          braziersLit: [...INITIAL_WINTER_STATE.braziersLit] as [boolean, boolean, boolean],
          crownStarsWoven: [...INITIAL_WINTER_STATE.crownStarsWoven] as [
            boolean,
            boolean,
            boolean,
            boolean,
          ],
        };

    this.elapsedSeconds = s.elapsedSeconds;
    this.prologueShattered = s.prologueShattered;
    this.tearbearerSpawned = s.tearbearerSpawned;
    this.shownSailHint = s.shownSailHint;
    this.shownBridgeHint = s.shownBridgeHint;
    this.shownGustLiftWhisper = s.shownGustLiftWhisper;
    this.shownStillStealthHint = s.shownStillStealthHint;
    this.shownAraneaEcho = s.shownAraneaEcho;
    this.visitedPondMirror = s.visitedPondMirror;

    this.whisperId = s.whisperId;
    this.whisperParams = s.whisperParams ? { ...s.whisperParams } : undefined;
    this.whisperSpeaker = s.whisperSpeaker;
    this.whisperKind = s.whisperKind;
    this.whisperTimer = s.whisperTimer;

    this.boundGreatAnchorIds = new Set(s.boundGreatAnchorIds ?? []);
    this.seenTutorials = new Set(s.seenTutorials ?? []);
    this.unlockedGlossaryTerms = new Set(s.unlockedGlossaryTerms ?? []);
    this.shownNonBearingHint = Boolean(s.shownNonBearingHint);
    this.resetTransientUiAndSampleCaches();

    this.syncRealmEnvironment(true);
    if (this.flies.length === 0) {
      const pool = SPECIES_BY_REALM[this.currentRealm];
      this.spawnAmbientFly(pool[0], _vSpawn.set(-1.4, 1.5, 0.4));
      if (pool[1]) this.spawnAmbientFly(pool[1], _vSpawn.set(1.8, 1.7, -1.6));
    }
    document.body.dataset.state = 'playing';
    this.snapCameraAndRenderNow();
    this.pushHud(true);
  }

  public startAct(actId: ActId): void {
    this.sound.ensureStarted();
    this.keys.clear();
    this.suspendedBattle = null;
    this.resetWorldState('playing');
    if (actId === 'act1') {
      this.snapCameraAndRenderNow();
      return;
    }

    const diffCfg = DIFFICULTY_CONFIGS[this.settings.difficulty];
    if (actId === 'act2') {
      this.chapter = 'ch4_winds';
      this.hasGrapple = true;
      this.prologueShattered = true;
      this.silk = Math.max(diffCfg.initialSilk, 62);
      this.patternMemory = {
        totalWoven: 4,
        shapesWoven: { triangle: 2, star: 1, circle: 1, decoy: 0, fan: 0, snare: 0 },
        greatPatterns: [true, false, false, false, false],
      };
      this.moonRestored = 0.45;
      this.spiderPos.set(0.6, groundHeightAt(0.6, -9.2, 'fields'), -9.2);
      this.camYaw = 0;
      this.camPitch = 0.18;
      this.syncRealmEnvironment(true);
      this.spawnAmbientFly('wind_skipper', _vSpawn.set(2.4, 1.8, -13.5));
      this.spawnAmbientFly('false_fly', this.fieldFalseFlyPos);
      this.setWhisper('pavutin', 'act2_fields_enter', undefined, 8.5);
    } else if (actId === 'act3') {
      this.chapter = 'ch7_dark_thicket';
      this.hasGrapple = true;
      this.prologueShattered = true;
      this.silk = Math.max(diffCfg.initialSilk, 72);
      this.patternMemory = {
        totalWoven: 8,
        shapesWoven: { triangle: 3, star: 2, circle: 2, decoy: 0, fan: 1, snare: 0 },
        greatPatterns: [true, true, false, false, false],
      };
      this.moonRestored = 0.6;
      this.spiderPos.set(0.4, groundHeightAt(0.4, -9.2, 'thicket'), -9.2);
      this.camYaw = Math.PI * 0.88;
      this.camPitch = 0.22;
      this.syncRealmEnvironment(true);
      this.spawnAmbientFly('mist_gnat', _vSpawn.set(-2.4, 1.8, -6.2));
      this.spawnAmbientFly('amber_drone', _vSpawn.set(3.1, 2.0, -5.8));
      this.setWhisper('pavutin', 'act3_darkness_sound', undefined, 8.5);
    } else if (actId === 'act4') {
      this.chapter = 'ch10_sky_flight';
      this.hasGrapple = true;
      this.prologueShattered = true;
      this.act3State.snareUnlocked = true;
      this.act3State.araneaFreed = true;
      this.act3State.queenDormantLulled = true;
      this.silk = Math.max(diffCfg.initialSilk, 82);
      this.patternMemory = {
        totalWoven: 12,
        shapesWoven: { triangle: 4, star: 3, circle: 2, decoy: 1, fan: 1, snare: 1 },
        greatPatterns: [true, true, true, false, false],
      };
      this.moonRestored = 0.78;
      this.spiderPos.set(0.2, groundHeightAt(0.2, -7.2, 'sky'), -7.2);
      this.camYaw = 0;
      this.camPitch = 0.16;
      this.syncRealmEnvironment(true);
      this.spawnAmbientFly('storm_beetle', _vSpawn.set(-3.8, 2.4, -10.5));
      this.spawnAmbientFly('moon_midge', _vSpawn.set(3.8, 2.5, -11.0));
      this.setWhisper('pavutin', 'act4_sky_launch', undefined, 8.5);
    } else if (actId === 'epilogue') {
      this.chapter = 'epilogue';
      this.hasGrapple = true;
      this.prologueShattered = true;
      this.act3State.snareUnlocked = true;
      this.act3State.araneaFreed = true;
      this.act3State.queenDormantLulled = true;
      this.act4State.moonCaughtThread = true;
      this.act4State.shadowPhase = 'healed';
      this.patternMemory = {
        totalWoven: 16,
        shapesWoven: { triangle: 5, star: 3, circle: 3, decoy: 1, fan: 2, snare: 2 },
        greatPatterns: [true, true, true, true, true],
      };
      this.moonRestored = 1.0;
      this.textures.updateMoonStitch(1.0);
      this.spiderPos.set(0.4, groundHeightAt(0.4, 2.8, 'hollow'), 2.8);
      this.camYaw = 0;
      this.camPitch = 0.18;
      this.syncRealmEnvironment(true);
      this.setWhisper('moon', 'epilogue_peace', undefined, 9.0);
    } else if (actId === 'greenhouse') {
      this.chapter = 'ch6b_greenhouse';
      this.hasGrapple = true;
      this.prologueShattered = true;
      this.silk = Math.max(diffCfg.initialSilk, 68);
      this.patternMemory = {
        totalWoven: 6,
        shapesWoven: { triangle: 2, star: 1, circle: 1, decoy: 1, fan: 1, snare: 0 },
        greatPatterns: [true, true, false, false, false],
      };
      this.moonRestored = 0.54;
      this.spiderPos.set(0.0, groundHeightAt(0.0, 2.5, 'greenhouse'), 2.5);
      this.camYaw = 0;
      this.camPitch = 0.18;
      this.syncRealmEnvironment(true);
      this.spawnAmbientFly('false_fly', _vSpawn.set(-2.6, 1.5, -1.8));
      this.spawnAmbientFly('dew_moth', _vSpawn.set(2.8, 1.8, -5.2));
      this.setWhisper('pavutin', 'gh_enter', undefined, 8.5);
    } else if (actId === 'underhive') {
      this.chapter = 'ch13_hive_catacombs';
      this.hasGrapple = true;
      this.prologueShattered = true;
      this.act3State.snareUnlocked = true;
      this.act3State.araneaFreed = true;
      this.act3State.queenDormantLulled = true;
      this.act4State.moonCaughtThread = true;
      this.act4State.shadowPhase = 'healed';
      this.silk = Math.max(diffCfg.initialSilk, 86);
      this.patternMemory = {
        totalWoven: 16,
        shapesWoven: { triangle: 5, star: 3, circle: 3, decoy: 1, fan: 2, snare: 2 },
        greatPatterns: [true, true, true, true, true],
      };
      this.moonRestored = 1.0;
      this.spiderPos.set(0.0, groundHeightAt(0.0, 3.2, 'underhive'), 3.2);
      this.camYaw = 0;
      this.camPitch = 0.2;
      this.syncRealmEnvironment(true);
      this.spawnAmbientFly('wax_borer', _vSpawn.set(-3.2, 1.6, -2.5));
      this.spawnAmbientFly('mist_gnat', _vSpawn.set(3.4, 1.8, -4.0));
      this.setWhisper('pavutin', 'uh_enter', undefined, 8.5);
    } else if (actId === 'memory') {
      this.chapter = 'ch15_uspokh_memory';
      this.hasGrapple = true;
      this.prologueShattered = true;
      this.act3State.snareUnlocked = true;
      this.act3State.araneaFreed = true;
      this.silk = Math.max(diffCfg.initialSilk, 80);
      this.patternMemory = {
        totalWoven: 12,
        shapesWoven: { triangle: 4, star: 3, circle: 2, decoy: 1, fan: 1, snare: 1 },
        greatPatterns: [true, true, true, false, false],
      };
      this.moonRestored = 0.88;
      this.spiderPos.set(0.0, groundHeightAt(0.0, 3.0, 'memory'), 3.0);
      this.camYaw = 0;
      this.camPitch = 0.2;
      this.syncRealmEnvironment(true);
      this.spawnAmbientFly('moon_midge', _vSpawn.set(-3.6, 1.8, -3.5));
      this.spawnAmbientFly('tearbearer', _vSpawn.set(3.6, 1.9, -4.5));
      this.setWhisper('uspokh', 'mem_enter', undefined, 8.5);
    } else if (actId === 'winter') {
      this.chapter = 'ch16_white_comet';
      this.hasGrapple = true;
      this.prologueShattered = true;
      this.act3State.snareUnlocked = true;
      this.act3State.araneaFreed = true;
      this.silk = Math.max(diffCfg.initialSilk, 84);
      this.patternMemory = {
        totalWoven: 14,
        shapesWoven: { triangle: 4, star: 3, circle: 3, decoy: 1, fan: 2, snare: 1 },
        greatPatterns: [true, true, true, true, false],
      };
      this.moonRestored = 0.92;
      this.spiderPos.set(0.0, groundHeightAt(0.0, 2.8, 'winter'), 2.8);
      this.camYaw = 0;
      this.camPitch = 0.18;
      this.syncRealmEnvironment(true);
      this.spawnAmbientFly('storm_beetle', _vSpawn.set(-3.8, 1.9, -3.8));
      this.spawnAmbientFly('moon_midge', _vSpawn.set(3.8, 2.0, -4.5));
      this.setWhisper('moon', 'win_enter', undefined, 8.5);
    }
    this.textures.updateMoonStitch(this.moonRestored);
    this.snapCameraAndRenderNow();
    this.pushHud(true);
  }

  public qaInspect(opts: {
    act?: ActId;
    x?: number;
    z?: number;
    camYaw?: number;
    camDist?: number;
    camPitch?: number;
  }): void {
    if (opts.act) {
      this.startAct(opts.act);
    }
    if (opts.x !== undefined && opts.z !== undefined) {
      this.spiderPos.set(opts.x, groundHeightAt(opts.x, opts.z, this.currentRealm), opts.z);
      this.spiderVelY = 0;
      this.isGrounded = true;
    }
    if (opts.camYaw !== undefined) {
      this.camYaw = opts.camYaw;
      this.spiderYaw = opts.camYaw + Math.PI;
    }
    if (opts.camDist !== undefined) this.camDist = opts.camDist;
    if (opts.camPitch !== undefined) this.camPitch = opts.camPitch;
    this.snapCameraAndRenderNow();
  }

  public releaseNearbySnaredWasp(): void {
    if (this.screen !== 'playing') return;
    if (!this.act3State.snareUnlocked && this.currentAct !== 'act3' && this.currentAct !== 'act4') {
      return;
    }
    this.sound.ensureStarted();
    this.act3State = releaseSnaredWasp(this.act3State);
    if (!this.patternMemory.greatPatterns[3]) {
      this.patternMemory = recordPatternInMemory(this.patternMemory, 'snare', 3);
    }
    this.silk = Math.min(this.maxSilk, this.silk + 10);
    this.sound.playPatternClosed(false);
    this.burstMotes(this.spiderPos, 16, 0.3);
    this.setWhisper('pavutin', 'act3_wasp_released', undefined, 5.5);

    if (this.chapter === 'ch8_wasp_nest' && this.act3State.queenDormantLulled) {
      this.enterChapter('ch9_uspokh_confession', 'uspokh', 'act3_uspokh_confess');
    }
    this.pushHud(true);
  }

  public repairSailMidAir(): void {
    if (this.screen !== 'playing' || this.currentRealm !== 'sky') return;
    if (this.act4State.sailIntegrity >= 0.99) return;
    if (this.silk < 5) {
      this.sound.playSnapWarning();
      this.setWhisper('pavutin', 'not_enough_silk', { missing: Math.ceil(5 - this.silk) }, 3.8);
      return;
    }
    this.silk -= 5;
    this.act4State = { ...this.act4State, sailIntegrity: 1.0 };
    this.sound.playWebMend();
    this.burstMotes(this.spiderPos, 14, 0.25);
    this.setWhisper('pavutin', 'act4_sail_repaired', undefined, 4.5);
    this.pushHud(true);
  }

  public toggleMute(): void {
    this.sound.toggleMute();
    this.pushHud(true);
  }

  public selectMusicTrack(index: number): void {
    this.sound.selectTrack(index, true);
    this.pushHud(true);
  }

  public nextMusicTrack(): void {
    this.sound.nextTrack();
    this.pushHud(true);
  }

  public prevMusicTrack(): void {
    this.sound.prevTrack();
    this.pushHud(true);
  }

  public toggleMusicPlayback(): void {
    this.sound.toggleMusicPlayback();
    this.pushHud(true);
  }

  public async importCustomMusicFiles(files: FileList | File[]): Promise<number> {
    const count = await this.sound.importCustomMusicFiles(files);
    this.pushHud(true);
    return count;
  }

  private unlockGlossaryTerm(term: GlossaryTermId): void {
    if (!this.unlockedGlossaryTerms.has(term)) {
      this.unlockedGlossaryTerms.add(term);
      this.unlockedGlossaryTermsDirty = true;
    }
  }

  private showTutorialOnce(
    id: TutorialOverlayId,
    speaker: 'pavutin' | 'uspokh',
    durationSec = 5.5,
    glossaryTerm?: GlossaryTermId,
  ): void {
    if (glossaryTerm) {
      this.unlockGlossaryTerm(glossaryTerm);
    }
    if (this.seenTutorials.has(id)) return;
    this.seenTutorials.add(id);
    const echoKey = formatInputCode(this.settings.bindings.echo[0] || 'KeyG');
    this.tutorialOverlay = {
      id,
      speaker,
      remainingSec: durationSec,
      totalSec: durationSec,
      echoKey,
    };
    this.tutorialGraceTimer = 0.65;
    this.pushHud(true);
  }

  private dismissTutorialIfReady(): void {
    if (this.tutorialOverlay && this.tutorialGraceTimer <= 0) {
      this.tutorialOverlay = null;
      this.pushHud(true);
    }
  }

  private showActionToast(
    id: ActionToastId,
    count?: number,
    total?: number,
    durationSec = 3.2,
  ): void {
    this.actionToast = {
      id,
      count,
      total,
      remainingSec: durationSec,
    };
    this.pushHud(true);
  }

  private getConnectedGreatAnchorsCount(): number {
    const ids = new Set<string>(this.boundGreatAnchorIds);
    for (let i = 0; i < this.strands.length; i++) {
      const s = this.strands[i];
      if (!s.isBearing) continue;
      if (
        s.fromId === 'anchor_stump' ||
        s.fromId === 'anchor_left_birch' ||
        s.fromId === 'anchor_right_birch'
      ) {
        ids.add(s.fromId);
      }
      if (
        s.toId === 'anchor_stump' ||
        s.toId === 'anchor_left_birch' ||
        s.toId === 'anchor_right_birch'
      ) {
        ids.add(s.toId);
      }
    }
    return Math.min(
      3,
      Number(ids.has('anchor_stump')) +
        Number(ids.has('anchor_left_birch')) +
        Number(ids.has('anchor_right_birch')),
    );
  }

  public setPatternMode(mode: PatternShape): void {
    this.selectedMode = mode;
    if (mode === 'decoy' && this.screen === 'playing') {
      this.showTutorialOnce('term_decoy_web', 'pavutin', 5.0, 'decoy_web');
    }
    this.pushHud(true);
  }

  public setPattern(mode: PatternShape): void {
    this.setPatternMode(mode);
  }

  public triggerPattern(): void {
    this.triggerPrimaryInteract();
  }

  public setRadialMenuActive(active: boolean): void {
    this.radialMenuActive = active;
  }

  public triggerSilkEcho(): void {
    if (this.screen !== 'playing' || this.grappleActive) return;
    this.sound.ensureStarted();
    this.showTutorialOnce('term_echo_sense', 'pavutin', 5.0, 'echo_sense');
    if (this.echoState.cooldownSec > 0) return;
    const cost = computeSilkEchoCost(this.echoQuest.completed);
    if (this.silk < cost) {
      this.sound.playSnapWarning();
      this.setWhisper(
        'pavutin',
        'not_enough_silk',
        { missing: Math.ceil(cost - this.silk) },
        4,
      );
      return;
    }
    const echoBonus = computeDualAnchorEchoBonus(this.memoryState);
    this.silk = Math.min(this.maxSilk, this.silk - cost + echoBonus.echoSilkRefund);
    const cd =
      computeSilkEchoCooldown(this.echoQuest.completed) * echoBonus.cooldownReductionScale;
    this.echoState = {
      active: true,
      pos: { x: this.spiderPos.x, y: this.spiderPos.y, z: this.spiderPos.z },
      remainingSec: SILK_ECHO_DURATION_SEC,
      cooldownSec: cd,
    };
    this.echoDeployedEver = true;
    this.echoLureCountedForCurrent = false;
    this.echoRig.root.position.copy(this.spiderPos);
    this.echoRig.root.rotation.y = this.spiderYaw;
    this.echoRig.root.visible = true;
    this.sound.playSilkEcho();
    this.burstMotes(this.spiderPos, 12, 0.25);
    this.setWhisper('pavutin', 'silk_echo_cast', undefined, 4.2);
    this.pushHud(true);
  }

  private resetWorldState(targetScreen: GameScreenState): void {
    this.clearDynamicWebMeshes();

    for (let i = 0; i < this.flies.length; i++) {
      this.releaseFlyRig(this.flies[i].species, this.flies[i].rig);
    }
    this.flies = [];

    this.strands = [];
    this.loopCache.clear();
    this.patterns = [];
    this.patternById.clear();
    this.activeThreadFrom = null;
    this.cachedNearAnchor = null;
    this.currentTarget = null;
    this.clearWorldPromptIfActive();
    this.trailingFilamentMesh.visible = false;
    this.targetSporesInst.visible = false;

    const diffCfg = DIFFICULTY_CONFIGS[this.settings.difficulty];
    this.screen = targetScreen;
    this.outcome = null;
    this.chapter = 'prologue';
    this.silk = diffCfg.initialSilk;
    this.maxComposure = diffCfg.maxComposure;
    this.composure = this.maxComposure;
    this.fear = 0;
    this.hiddenInNettle = false;
    this.selectedMode = 'triangle';
    this.hasGrapple = false;
    this.moonRestored = 0.35;
    this.textures.updateMoonStitch(this.moonRestored);

    this.spiderPos.set(0.4, groundHeightAt(0.4, 3.2), 3.2);
    this.spiderVelY = 0;
    this.isGrounded = true;
    this.onSilkBridge = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.spiderSquashY = 1;
    this.spiderYaw = targetScreen === 'title' ? Math.PI * 0.72 : Math.PI;
    this.walkDistance = 0;
    this.lastStepPhase = 0;
    this.combatStanceBlend = 0;
    this.nearestFlyDist = Infinity;
    this.nearestFlyCamDist = null;
    this.nearestFlyCaught = false;
    this.camYaw = 0;
    this.camPitch = 0.22;
    this.camDist = 5.4;
    this.camDistTarget = 5.4;
    this.camAnchor.copy(this.spiderPos);
    this.camPos.set(0.4, 2.15, 7.6);
    this.camLook.set(0.2, 1.4, -4.5);
    this.knockbackVel.set(0, 0, 0);
    this.grappleActive = false;
    this.isSailGliding = false;
    this.hasGlided = false;
    this.shownSailHint = false;
    this.shownGustLiftWhisper = false;
    this.snareDropCooldown = 0;
    this.pavutin.sailGroup.visible = false;
    this.pavutin.sailGroup.scale.set(0.01, 0.01, 0.01);
    this.dashCooldown = 0;
    this.dashTimer = 0;
    this.dashIFrameTimer = 0;
    this.isSprinting = false;
    this.isSwimming = false;
    this.swimRippleTimer = 0;
    this.shootRecoilTimer = 0;
    this.fencingTimer = 0;
    this.parryDeflectCooldown = 0;
    this.currentMoveSpeed = 0;
    this.pavutin.mantleClothSim?.reset();
    this.pavutin.sailClothSim?.reset();
    this.prevSpiderYaw = this.spiderYaw;
    this.smoothedYawRate = 0;
    this.smoothedTerrainPitch = 0;
    this.smoothedTerrainRoll = 0;
    this.currentZone = 'log';

    this.waspState = 'absent';
    this.waspTimer = 0;
    this.waspDiveHitCommitted = false;
    this.waspPostDiveCooldown = 0;
    this.waspHitInvulnTimer = 0;
    this.waspWebSlowTimer = 0;
    this.ch2ChaseElapsed = 0;
    this.ch2DepartedConfirmTimer = 0;
    this.ch2TransitionBannerTimer = 0;
    this.whisperKind = 'default';
    this.calmRegenTimer = 0;
    this.dewRegenAccumulator = 0;
    this.shownStillStealthHint = false;
    this.wasp.root.visible = false;
    this.weather = 'calm';
    this.windWarning = false;
    this.weatherTimer = 0;
    this.windStrength = 0.14;

    this.maxSilk = BASE_MAX_SILK;
    this.fliesCaught = 0;
    this.aerialCatches = 0;
    this.shownBridgeHint = false;
    this.caughtSpecies = createInitialCaughtSpecies();
    this.dewQuest = { ...INITIAL_DEW_QUEST };
    this.archiveQuest = { ...INITIAL_ARCHIVE_QUEST };
    this.acousticTrial = { ...INITIAL_ACOUSTIC_TRIAL };
    this.echoState = { ...INITIAL_SILK_ECHO };
    this.echoQuest = { ...INITIAL_ECHO_QUEST };
    this.echoDeployedEver = false;
    this.echoLureCountedForCurrent = false;
    this.visitedPondMirror = false;
    this.moonBudsState = { ...INITIAL_MOON_BUDS_STATE };
    this.rootCacheQuest = { ...INITIAL_ROOT_CACHE_QUEST };
    this.guardianQuest = { ...INITIAL_GUARDIAN_QUEST, distinctShapesDone: [] };
    this.mothMemory = { ...INITIAL_MOTH_MEMORY, foundIds: [] };
    for (let i = 0; i < this.pondRipples.length; i++) {
      this.pondRipples[i].active = false;
      this.pondRipples[i].age = 0;
    }
    this.rippleCursor = 0;
    this.resonanceState = { ...INITIAL_SILK_RESONANCE };
    this.currentAct = 'act1';
    this.currentRealm = 'hollow';
    this.patternMemory = {
      ...INITIAL_PATTERN_MEMORY,
      shapesWoven: { ...INITIAL_PATTERN_MEMORY.shapesWoven },
      greatPatterns: [...INITIAL_PATTERN_MEMORY.greatPatterns] as [
        boolean,
        boolean,
        boolean,
        boolean,
        boolean,
      ],
    };
    this.act2State = {
      ...INITIAL_ACT2_STATE,
      mowerPos: { ...INITIAL_ACT2_STATE.mowerPos },
      fieldShardsFound: [],
    };
    this.act2WindAngleDeg = INITIAL_ACT2_STATE.windDirDeg;
    this.boundGreatAnchorIds.clear();
    this.seenTutorials.clear();
    this.unlockedGlossaryTerms.clear();
    this.shownNonBearingHint = false;
    this.resetTransientUiAndSampleCaches();
    this.act3State = {
      ...INITIAL_ACT3_STATE,
      sleepParts: { ...INITIAL_ACT3_STATE.sleepParts },
    };
    this.act4State = {
      ...INITIAL_ACT4_STATE,
      zereshkiUnwoven: [...INITIAL_ACT4_STATE.zereshkiUnwoven] as [
        boolean,
        boolean,
        boolean,
        boolean,
        boolean,
      ],
    };
    this.greenhouseState = {
      ...INITIAL_GREENHOUSE_STATE,
      prismsAligned: [...INITIAL_GREENHOUSE_STATE.prismsAligned] as [boolean, boolean, boolean],
    };
    this.underhiveState = {
      ...INITIAL_UNDERHIVE_STATE,
      ventsMuffled: [...INITIAL_UNDERHIVE_STATE.ventsMuffled] as [boolean, boolean, boolean],
    };
    this.memoryState = { ...INITIAL_MEMORY_STATE };
    this.winterState = {
      ...INITIAL_WINTER_STATE,
      braziersLit: [...INITIAL_WINTER_STATE.braziersLit] as [boolean, boolean, boolean],
      crownStarsWoven: [...INITIAL_WINTER_STATE.crownStarsWoven] as [
        boolean,
        boolean,
        boolean,
        boolean,
      ],
    };
    this.winterUpdraftHintShown = false;
    this.frostWarningShown = false;
    this.pendingChapterTransition = null;
    this.stormLightningTimer = 7.5;
    this.verzilBootTimer = 0;
    this.epilogueTimer = -1;
    this.queenAwakeCooldown = 0;
    this.moonBudBloomVisuals.fill(0);
    this.nearMoonBudCalm = false;
    if (this.echoRig) this.echoRig.root.visible = false;
    this.shownAraneaEcho = false;
    this.prevActiveDewIdx = -1;
    this.prologueShattered = false;
    this.tearbearerSpawned = false;
    this.victoryDelayTimer = -1;
    this.elapsedSeconds = 0;

    if (this.world.realmVistas) {
      this.world.realmVistas.fieldShardMeshes.forEach((m) => {
        m.visible = true;
      });
      this.world.realmVistas.araneaCocoon.visible = true;
      this.world.realmVistas.moonStarsBurst.visible = false;
      this.world.realmVistas.zereshkiMeshes.forEach((zm) => {
        zm.visible = true;
        zm.scale.setScalar(1);
      });
    }
    this.syncRealmEnvironment(true);

    this.world.sacredFrameLight.intensity = 0.85;
    (this.world.greatFrameGlade.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.08;
    (this.world.uspokhLeafShadow.material as THREE.MeshStandardMaterial).opacity = 0;

    this.setWhisper('pavutin', 'prologue_intro', undefined, 8);

    this.spawnAmbientFly('greenie', _vSpawn.set(0.2, 1.4, 1.0));
    this.spawnAmbientFly('fatbelly', _vSpawn.set(-1.4, 1.6, 0.4));

    document.body.dataset.state = targetScreen;
    this.pushHud(true);
  }

  private resetTransientUiAndSampleCaches(): void {
    this.boundGreatAnchorIdsDirty = true;
    this.unlockedGlossaryTermsDirty = true;
    this.lastLoreChapter = '';
    this.lastLorePackedA = -1;
    this.lastPromptEmitTime = -1;
    this.lastPromptKind = '';
    this.lastPromptTargetId = '';
    this.lastPromptLang = '';
    this.lastPromptBindPrimary = '';
    this.lastPromptBindSecondary = '';
    this.prevNearAnchorId = null;
    this.tutorialOverlay = null;
    this.tutorialGraceTimer = 0;
    this.actionToast = null;
    this.lastFloraCounts = [-1, -1, -1];
    this.moonBudsWasSettled = false;
    this.stormFlashTimer = 0;
    this.nearMissAirWake = 0;
    this.smoothedAbdomenYawLag = 0;
    this.smoothedAbdomenRollLag = 0;
    this.lastSlopeRealm = '';
    this.lastGroundSampleRealm = '';
    this.lastCamAnchorGroundRealm = '';
    this.lastWaspWingEmissiveHex = -1;
    this.lastWaspShadowHex = -1;
    this.lastTargetSporeHex = -1;
    this.lastBeaconVisualStates.fill(-1);
    this.lastCh3BeaconsVisible = null;
    this.lastLunarTearEmissive = -1;
    this.lastUspokhSilkEmissive = -1;
    this.lastAnchorDewEmissive = -1;
  }

  private syncRealmEnvironment(force = false): void {
    this.currentAct = getActForChapter(this.chapter);
    const nextRealm = getRealmForChapter(this.chapter);
    const realmChanged = force || nextRealm !== this.currentRealm;
    this.currentRealm = nextRealm;
    if (this.world) {
      this.world.setActiveRealm(nextRealm);
      this.world.terrainManager.update(
        this.spiderPos.x,
        this.spiderPos.z,
        nextRealm,
        realmChanged ? 9 : 1,
      );
      this.currentZone = detectLocationZone(
        this.spiderPos,
        this.world.nettleZones,
        this.currentRealm,
      );
    }
    if (realmChanged) {
      this.activeThreadFrom = null;
      this.trailingFilamentMesh.visible = false;
      this.cachedNearAnchor = null;
      this.clearWorldPromptIfActive();
      const unlocked = getUnlockedPatterns(this.chapter, this.act3State.snareUnlocked);
      if (!unlocked.includes(this.selectedMode)) {
        this.selectedMode = 'triangle';
      }
      if (!force) {
        // Clear old ambient flies from previous realm when transitioning realms seamlessly
        for (let i = 0; i < this.flies.length; i++) {
          this.releaseFlyRig(this.flies[i].species, this.flies[i].rig);
        }
        this.flies = [];
        const pool = SPECIES_BY_REALM[nextRealm];
        if (pool && pool.length > 0) {
          this.spawnAmbientFly(pool[0], _vSpawn.set(-2.5, 1.8, -3.5));
          if (pool[1]) this.spawnAmbientFly(pool[1], _vSpawn.set(3.0, 2.0, -5.0));
        }
      }
    }

    const realmTerrainCfg = REALM_TERRAIN_CONFIGS[nextRealm];
    const bgHex = realmTerrainCfg.fogHex;
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.setHex(bgHex);
    }
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.setHex(bgHex);
      const baseDensity =
        nextRealm === 'thicket'
          ? realmTerrainCfg.fogDensity + this.act3State.darknessBlindness * 0.016
          : nextRealm === 'fields' && this.weather === 'rainy'
            ? 0.024
            : realmTerrainCfg.fogDensity;
      this.scene.fog.density = baseDensity;
      if (this.world) {
        this.world.pondWaterUniforms.uFogColor.value.setHex(bgHex);
        this.world.pondWaterUniforms.uFogDensity.value = baseDensity;
        this.world.pondMistUniforms.uFogColor.value.setHex(bgHex);
        this.world.pondMistUniforms.uFogDensity.value = baseDensity;
      }
    }
  }

  private enterChapter(
    nextChapter: ChapterPhase,
    speaker: 'pavutin' | 'uspokh' | 'moon' | 'aranea' | 'queen',
    whisperId: WhisperId,
    params?: WhisperParams,
  ): void {
    this.chapter = nextChapter;
    this.syncRealmEnvironment(false);
    this.setWhisper(speaker, whisperId, params, 8.2, 'chapter');
    this.pushHud(true);
  }

  private isExpansionRealm(): boolean {
    return (
      this.currentRealm === 'greenhouse' ||
      this.currentRealm === 'underhive' ||
      this.currentRealm === 'memory' ||
      this.currentRealm === 'winter'
    );
  }

  private getActiveColliders(): ObstacleCollider[] {
    return this.isExpansionRealm() ? EMPTY_COLLIDERS : this.world.colliders;
  }

  private isAnchorActiveInRealm(anchor: AnchorNode): boolean {
    const r = anchor.realm ?? 'hollow';
    if (this.isExpansionRealm()) {
      return r === this.currentRealm;
    }
    return r === 'hollow' || r === this.currentRealm;
  }

  private setWhisper(
    speaker: 'pavutin' | 'uspokh' | 'moon' | 'aranea' | 'queen',
    id: WhisperId,
    params?: WhisperParams,
    duration = 7,
    kind: WhisperKind = 'default',
  ): void {
    // Do not overwrite recent unlock/chapter announcements with routine catches or web mends
    if (
      this.whisperTimer > 2.0 &&
      (this.whisperKind === 'unlock' || this.whisperKind === 'chapter') &&
      kind === 'default'
    ) {
      return;
    }
    this.whisperSpeaker = speaker;
    this.whisperId = id;
    this.whisperParams = params;
    this.whisperKind = kind;
    this.whisperTimer = Math.max(6.0, duration);
    this.pushHud(true);
  }

  private findNearestAnchor(maxDist = ANCHOR_INTERACT_RADIUS): AnchorNode | null {
    if (!this.world) return null;
    let best: AnchorNode | null = null;
    let bestDistSq = maxDist * maxDist;
    const sx = this.spiderPos.x;
    const sz = this.spiderPos.z;
    for (let i = 0; i < this.world.anchors.length; i++) {
      const a = this.world.anchors[i];
      if (!this.isAnchorActiveInRealm(a)) continue;
      const dx = a.position.x - sx;
      const dz = a.position.z - sz;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = a;
      }
    }
    return best;
  }

  private findNearestGrappleAnchor(): AnchorNode | null {
    if (!this.hasGrapple) return null;
    let best: AnchorNode | null = null;
    let bestDistSq = 12.5 * 12.5;
    const minDistSq = 2.2 * 2.2;
    const sx = this.spiderPos.x;
    const sz = this.spiderPos.z;
    for (let i = 0; i < this.world.anchors.length; i++) {
      const a = this.world.anchors[i];
      if (!a.isGrapplePoint || !this.isAnchorActiveInRealm(a)) continue;
      const dx = a.position.x - sx;
      const dz = a.position.z - sz;
      const dSq = dx * dx + dz * dz;
      if (dSq > minDistSq && dSq < bestDistSq) {
        bestDistSq = dSq;
        best = a;
      }
    }
    return best;
  }

  public triggerGrapple(): void {
    if (!this.hasGrapple || this.grappleActive || this.screen !== 'playing') return;
    const target = this.findNearestGrappleAnchor();
    if (!target) {
      this.setWhisper('pavutin', 'grapple_search', undefined, 3.5);
      return;
    }
    this.grappleActive = true;
    this.grappleProgress = 0;
    this.shootRecoilTimer = 0.44;
    this.applyActionFeedback(1.26, 0.16);
    this.grappleStart.copy(this.spiderPos);
    this.grappleAnchorPos.set(target.position.x, target.position.y, target.position.z);
    this.grappleEnd.set(
      target.position.x,
      groundHeightAt(target.position.x, target.position.z, this.currentRealm),
      target.position.z,
    );
    this.sound.playGrappleZip();
    this.burstMotes(this.spiderPos, 10, 0.25);
  }

  private findWornPatternAtAnchor(anchorId: string): WovenPattern | null {
    for (let i = 0; i < this.patterns.length; i++) {
      const p = this.patterns[i];
      if (p.shape !== 'decoy' && p.durability < 80 && p.nodeIds.includes(anchorId)) {
        return p;
      }
    }
    return null;
  }

  public triggerPrimaryInteract(): void {
    if (this.screen !== 'playing') return;
    if (this.tryHarvestNearbyFly()) return;

    if (this.tryActSpecialInteract()) return;

    const near = this.findNearestAnchor(ANCHOR_INTERACT_RADIUS);
    if (!near) {
      this.setWhisper('pavutin', 'approach_twig', undefined, 3);
      return;
    }

    if (!this.activeThreadFrom) {
      const worn = this.findWornPatternAtAnchor(near.id);
      if (worn && this.silk >= 3) {
        this.silk -= 3;
        worn.durability = worn.maxDurability;
        this.sound.playWebMend();
        this.burstMotes(
          _v1.set(worn.center.x, worn.center.y, worn.center.z),
          14,
          0.26,
        );
        this.setWhisper('pavutin', 'web_mended', undefined, 4);
        this.pushHud(true);
        return;
      }
    }

    if (this.fear > 78 && !this.hiddenInNettle) {
      this.sound.playSnapWarning();
      this.trauma = Math.min(1, this.trauma + 0.28);
      this.setWhisper('pavutin', 'fear_tremor', undefined, 4);
      return;
    }

    if (!this.activeThreadFrom) {
      this.activeThreadFrom = near;
      this.shootRecoilTimer = 0.28;
      if (near.isGreatAnchor) {
        this.boundGreatAnchorIds.add(near.id);
        const lockedCount = this.getConnectedGreatAnchorsCount();
        this.sound.playAnchorLockChime(lockedCount);
        this.burstMotes(
          _v1.set(near.position.x, near.position.y, near.position.z),
          16,
          0.28,
        );
        this.unlockGlossaryTerm('anchor');
        this.showActionToast('anchor_locked', lockedCount, 3, 3.2);
        this.showTutorialOnce('first_anchor_thread', 'uspokh', 6.0, 'bearing_strand');
      } else {
        this.sound.playSilkPluck(1.2);
        this.burstMotes(
          _v1.set(near.position.x, near.position.y, near.position.z),
          6,
          0.15,
        );
        if (near.isFrameNode && this.chapter === 'ch3_great_pattern') {
          this.showTutorialOnce('term_stov', 'uspokh', 5.2, 'stov');
        }
      }
      this.pushHud(true);
      return;
    }

    if (this.activeThreadFrom.id === near.id) {
      this.activeThreadFrom = null;
      this.trailingFilamentMesh.visible = false;
      this.pushHud(true);
      return;
    }

    const from = this.activeThreadFrom;
    const to = near;
    const len = distance3D(from.position, to.position);
    if (len > 16.5) {
      this.sound.playSnapWarning();
      this.setWhisper('pavutin', 'too_far', undefined, 3.5);
      return;
    }

    const isBearing = Boolean(
      (from.isGreatAnchor && to.isFrameNode) ||
        (to.isGreatAnchor && from.isFrameNode),
    );

    if (isBearing) {
      const greatNode = from.isGreatAnchor ? from : to;
      const zone = greatNode.zone as 'stump' | 'left_birch' | 'right_birch';
      const hasBrace = this.patterns.some(
        (p) =>
          p.shape === 'triangle' &&
          p.nodeIds.includes('anchor_left_birch') &&
          (p.nodeIds.includes('left_birch_brace_b') ||
            p.nodeIds.includes('left_birch_brace_c')),
      );
      const check = canBearingStrandHold({
        anchorZone: zone,
        weather: this.weather,
        hasLeftBirchTriangleBrace: hasBrace,
        hasGrapple: this.hasGrapple,
      });
      if (!check.holds) {
        this.sound.playSnapWarning();
        this.trauma = Math.min(1, this.trauma + 0.35);
        this.activeThreadFrom = null;
        this.trailingFilamentMesh.visible = false;
        this.setWhisper(
          'uspokh',
          zone === 'stump' ? 'hollow_need_grapple' : 'birch_wind_snap',
          undefined,
          5,
        );
        return;
      }
    }

    const exists = this.strands.some(
      (s) =>
        (s.fromId === from.id && s.toId === to.id) ||
        (s.fromId === to.id && s.toId === from.id),
    );

    if (!exists) {
      const strandCost = isBearing ? 0 : 4;
      if (this.silk < strandCost) {
        this.sound.playSnapWarning();
        this.setWhisper('pavutin', 'not_enough_silk', undefined, 4);
        return;
      }
      this.silk = Math.max(0, this.silk - strandCost);

      const strand: SilkStrand = {
        id: `s_${Date.now()}_${Math.random()}`,
        fromId: from.id,
        toId: to.id,
        isBearing,
        isDecoy: this.selectedMode === 'decoy',
        durability: 100,
        maxDurability: 100,
        createdAt: this.elapsedSeconds,
      };
      this.strands.push(strand);
      this.loopCache.clear();
      this.createStrandMesh(from.position, to.position, isBearing, strand.isDecoy);
      this.shootRecoilTimer = 0.36;
      this.sound.playSilkPluck(len);
      this.burstMotes(
        _vBurst.set(to.position.x, to.position.y, to.position.z),
        isBearing ? 16 : 8,
        isBearing ? 0.3 : 0.2,
      );

      if (to.isGreatAnchor) {
        const wasBound = this.boundGreatAnchorIds.has(to.id);
        if (!wasBound) {
          this.boundGreatAnchorIds.add(to.id);
          this.boundGreatAnchorIdsDirty = true;
          const lockedCount = this.getConnectedGreatAnchorsCount();
          this.sound.playAnchorLockChime(lockedCount);
          if (!isBearing) {
            this.showActionToast('anchor_locked', lockedCount, 3, 3.2);
          }
        }
      }

      if (isBearing) {
        this.onBearingStrandAdded();
      } else if (this.chapter === 'ch3_great_pattern' && !this.shownNonBearingHint) {
        this.shownNonBearingHint = true;
        this.showActionToast('non_bearing_hint', undefined, undefined, 4.4);
      }
    }

    const loopNodes = this.findClosedLoop(to.id, from.id);
    if (loopNodes && loopNodes.length >= 3) {
      this.completePatternFromLoop([...loopNodes]);
      this.activeThreadFrom = null;
      this.trailingFilamentMesh.visible = false;
    } else {
      this.activeThreadFrom = to;
    }

    this.pushHud(true);
  }

  private findClosedLoop(startId: string, targetId: string): string[] | null {
    const cacheKey = `${startId}\0${targetId}`;
    if (this.loopCache.has(cacheKey)) {
      return this.loopCache.get(cacheKey)!;
    }

    const adj = new Map<string, string[]>();
    for (let i = 0; i < this.strands.length; i++) {
      const s = this.strands[i];
      if (
        (s.fromId === startId && s.toId === targetId) ||
        (s.fromId === targetId && s.toId === startId)
      ) {
        continue;
      }
      let fromList = adj.get(s.fromId);
      if (!fromList) {
        fromList = [];
        adj.set(s.fromId, fromList);
      }
      let toList = adj.get(s.toId);
      if (!toList) {
        toList = [];
        adj.set(s.toId, toList);
      }
      fromList.push(s.toId);
      toList.push(s.fromId);
    }

    const queue: string[][] = [[startId]];
    let qHead = 0;
    const visited = new Set<string>([startId]);
    let found: string[] | null = null;
    while (qHead < queue.length) {
      const path = queue[qHead++];
      const curr = path[path.length - 1];
      const neighbors = adj.get(curr);
      if (!neighbors) continue;
      for (let ni = 0; ni < neighbors.length; ni++) {
        const nxt = neighbors[ni];
        if (nxt === targetId && path.length >= 2) {
          found = [...path, nxt];
          this.loopCache.set(cacheKey, found);
          return found;
        }
        if (!visited.has(nxt) && path.length < 6) {
          visited.add(nxt);
          queue.push([...path, nxt]);
        }
      }
    }
    this.loopCache.set(cacheKey, found);
    return found;
  }

  private completePatternFromLoop(nodeIds: string[]): void {
    const shape = classifyPattern(nodeIds, this.selectedMode);
    const positions: Vec3[] = [];
    for (let i = 0; i < nodeIds.length; i++) {
      const p = this.anchorPosMap.get(nodeIds[i]);
      if (p) positions.push(p);
    }

    if (positions.length < 3) return;

    const cost = Math.max(0, SILK_COST_BY_SHAPE[shape] - 6);
    this.silk = Math.max(0, this.silk - cost);

    const pattern = createPatternRecord({
      id: `pat_${Date.now()}_${Math.random()}`,
      shape,
      nodeIds,
      positions,
      createdAt: this.elapsedSeconds,
    });
    this.patterns.push(pattern);
    this.patternById.set(pattern.id, pattern);
    this.createClosedWebMesh(positions, shape, pattern.id);
    this.sound.playPatternClosed(shape === 'decoy');
    this.burstMotes(
      _v1.set(pattern.center.x, pattern.center.y, pattern.center.z),
      18,
      0.32,
    );

    this.resonanceState = triggerSilkResonance(this.resonanceState);
    const budRes = stepMoonBuds({
      current: this.moonBudsState,
      spiderPos: this.spiderPos,
      recentWebCenter: pattern.center,
    });
    if (budRes.newlyBloomedSpots.length > 0) {
      this.moonBudsState = budRes.next;
      this.silk = Math.min(this.maxSilk, this.silk + budRes.silkReward);
      this.sound.playBloomChime();
      for (const bSpot of budRes.newlyBloomedSpots) {
        this.burstMotes(_v1.set(bSpot.x, groundHeightAt(bSpot.x, bSpot.z) + 0.35, bSpot.z), 12, 0.25);
      }
      if (this.chapter !== 'prologue' || this.prologueShattered) {
        this.setWhisper(
          'pavutin',
          'moon_bud_bloom',
          {
            count: this.moonBudsState.bloomedIds.length,
            total: this.moonBudsState.totalCount,
            amount: budRes.silkReward,
          },
          4.4,
        );
      }
    }

    this.patternMemory = recordPatternInMemory(this.patternMemory, shape);

    _guardQuestParams.current = this.guardianQuest;
    _guardQuestParams.wovenShape = shape;
    _guardQuestParams.totalPatterns = this.patterns.length;
    _guardQuestParams.moonBudsCount = this.moonBudsState.bloomedIds.length;
    const guardStep = stepGuardianResonanceQuest(_guardQuestParams, _guardQuestOut);
    if (guardStep.progressed || guardStep.justCompleted) {
      this.guardianQuest = guardStep.next;
      if (guardStep.justCompleted) {
        this.silk = Math.min(this.maxSilk, this.silk + guardStep.silkReward);
        this.sound.playLunarTriumph();
        this.burstMotes(this.spiderPos, 28, 0.36);
        this.setWhisper(
          'moon',
          'guardian_resonance_complete',
          { amount: guardStep.silkReward },
          6.8,
        );
      } else if (this.guardianQuest.distinctShapesDone.length >= 2 && this.chapter !== 'prologue') {
        this.setWhisper(
          'uspokh',
          'guardian_resonance_progress',
          {
            count: this.guardianQuest.distinctShapesDone.length,
            total: this.guardianQuest.distinctShapesGoal,
          },
          4.2,
        );
      }
    }

    if (shape !== 'decoy') {
      this.spawnAmbientFly(
        pattern.targetSpecies,
        _vSpawn.set(
          pattern.center.x + (Math.random() - 0.5) * 4.5,
          pattern.center.y + 1.8,
          pattern.center.z + (Math.random() - 0.5) * 4.5,
        ),
      );
    }

    if (this.chapter === 'prologue' && !this.prologueShattered) {
      this.triggerPrologueShatter();
    } else if (
      this.chapter === 'ch1_threads' &&
      !this.tearbearerSpawned &&
      this.patterns.length >= 2
    ) {
      this.tearbearerSpawned = true;
      this.spawnAmbientFly(
        'tearbearer',
        _vSpawn.set(
          pattern.center.x + 1.2,
          pattern.center.y + 1.1,
          pattern.center.z - 1.5,
        ),
      );
      this.setWhisper('pavutin', 'tearbearer_spotted', undefined, 7);
    } else if (shape === 'decoy' && this.chapter === 'ch2_wasp') {
      this.setWhisper('pavutin', 'decoy_glowing', undefined, 5);
    }

    // Act II-IV & Epilogue pattern hooks
    this.handleCampaignPatternClosed(shape, nodeIds, pattern.center);
  }

  private tryActSpecialInteract(): boolean {
    const sx = this.spiderPos.x;
    const sz = this.spiderPos.z;
    if (this.currentRealm === 'thicket' && this.chapter === 'ch7_dark_thicket') {
      const stringPts = [
        { x: -5.8, z: -5.5 },
        { x: 0.4, z: -6.5 },
        { x: 5.6, z: -5.2 },
      ];
      for (let i = 0; i < stringPts.length; i++) {
        const sp = stringPts[i];
        const dx = sx - sp.x;
        const dz = sz - sp.z;
        if (dx * dx + dz * dz < 2.65 * 2.65) {
          this.pluckThicketString(i);
          return true;
        }
      }
    }

    if (this.currentRealm === 'fortress' && this.chapter === 'ch8_wasp_nest') {
      if (!this.act3State.araneaFreed) {
        const dx = sx - 5.2;
        const dz = sz - 2.4;
        if (dx * dx + dz * dz < 2.85 * 2.85) {
          this.rescueAraneaInNest();
          return true;
        }
      }
      if (this.act3State.snareUnlocked) {
        const dx = sx - 0.2;
        const dz = sz + 13.2;
        if (dx * dx + dz * dz < 3.4 * 3.4) {
          this.releaseNearbySnaredWasp();
          return true;
        }
      }
    }

    if (this.currentRealm === 'sky' && this.chapter === 'ch12_shadow_finale') {
      if (
        this.act4State.lastStitchReady &&
        !this.act4State.moonCaughtThread &&
        sx * sx + (sz + 11.5) * (sz + 11.5) < 3.6 * 3.6
      ) {
        this.performLastStitchMoonCatch();
        return true;
      }
      if (this.selectedMode === 'snare') {
        for (let zi = 0; zi < ZERESHKI_ANCHORS.length; zi++) {
          if (this.act4State.zereshkiUnwoven[zi]) continue;
          const zp = ZERESHKI_ANCHORS[zi];
          const dx = sx - zp.x;
          const dz = sz - zp.z;
          if (dx * dx + dz * dz < 3.2 * 3.2) {
            this.unweaveZereshekAt(zi as 0 | 1 | 2 | 3 | 4);
            return true;
          }
        }
      }
    }

    if (this.currentRealm === 'greenhouse') {
      if (!this.greenhouseState.verzilClueFound) {
        const dx = sx - GREENHOUSE_VERZIL_CLUE_POS.x;
        const dz = sz - GREENHOUSE_VERZIL_CLUE_POS.z;
        if (dx * dx + dz * dz < 2.8 * 2.8) {
          this.inspectGreenhouseVerzilClue();
          return true;
        }
      }
      if (!this.activeThreadFrom) {
        for (let pi = 0; pi < GREENHOUSE_PRISM_SPOTS.length; pi++) {
          if (this.greenhouseState.prismsAligned[pi]) continue;
          const sp = GREENHOUSE_PRISM_SPOTS[pi];
          const dx = sx - sp.x;
          const dz = sz - sp.z;
          if (dx * dx + dz * dz < 2.85 * 2.85) {
            this.alignGreenhousePrism(pi as 0 | 1 | 2);
            return true;
          }
        }
      }
    }

    if (this.currentRealm === 'underhive') {
      if (!this.underhiveState.araneaSnareCharged) {
        const dx = sx - UNDERHIVE_SHRINE_POS.x;
        const dz = sz - UNDERHIVE_SHRINE_POS.z;
        if (dx * dx + dz * dz < 3.1 * 3.1) {
          this.chargeUnderhiveAraneaSnare();
          return true;
        }
      }
      if (!this.activeThreadFrom) {
        for (let vi = 0; vi < UNDERHIVE_VENT_SPOTS.length; vi++) {
          if (this.underhiveState.ventsMuffled[vi]) continue;
          const vp = UNDERHIVE_VENT_SPOTS[vi];
          const dx = sx - vp.x;
          const dz = sz - vp.z;
          if (dx * dx + dz * dz < 2.85 * 2.85) {
            this.muffleUnderhiveVent(vi as 0 | 1 | 2);
            return true;
          }
        }
        if (this.underhiveState.queenCalmProgress < 1) {
          const dx = sx - UNDERHIVE_QUEEN_POS.x;
          const dz = sz - UNDERHIVE_QUEEN_POS.z;
          if (dx * dx + dz * dz < 3.8 * 3.8) {
            this.calmUnderhiveQueenWithSnare();
            return true;
          }
        }
      }
    }

    if (this.currentRealm === 'memory' && !this.activeThreadFrom) {
      const trialEntries: Array<{
        key: 'vortex' | 'mirror' | 'violin' | 'airborne';
        done: boolean;
        pos: Vec3;
      }> = [
        { key: 'vortex', done: this.memoryState.vortexTrialDone, pos: MEMORY_TRIAL_SPOTS.wind },
        { key: 'mirror', done: this.memoryState.mirrorTrialDone, pos: MEMORY_TRIAL_SPOTS.mirror },
        { key: 'violin', done: this.memoryState.violinTrialDone, pos: MEMORY_TRIAL_SPOTS.violin },
        { key: 'airborne', done: this.memoryState.airborneTrialDone, pos: MEMORY_TRIAL_SPOTS.air },
      ];
      for (let ti = 0; ti < trialEntries.length; ti++) {
        const tr = trialEntries[ti];
        if (tr.done) continue;
        const dx = sx - tr.pos.x;
        const dz = sz - tr.pos.z;
        if (dx * dx + dz * dz < 3.0 * 3.0) {
          this.completeMemoryTrial(tr.key);
          return true;
        }
      }
    }

    if (this.currentRealm === 'winter' && !this.activeThreadFrom) {
      for (let bi = 0; bi < WINTER_BRAZIER_SPOTS.length; bi++) {
        if (this.winterState.braziersLit[bi]) continue;
        const bp = WINTER_BRAZIER_SPOTS[bi];
        const dx = sx - bp.x;
        const dz = sz - bp.z;
        if (dx * dx + dz * dz < 3.0 * 3.0) {
          this.lightWinterBrazier(bi as 0 | 1 | 2);
          return true;
        }
      }
      for (let ci = 0; ci < WINTER_CROWN_STAR_SPOTS.length; ci++) {
        if (this.winterState.crownStarsWoven[ci]) continue;
        const cp = WINTER_CROWN_STAR_SPOTS[ci];
        const dx = sx - cp.x;
        const dz = sz - cp.z;
        if (dx * dx + dz * dz < 3.1 * 3.1) {
          this.weaveWinterCrownStar(ci as 0 | 1 | 2 | 3);
          return true;
        }
      }
    }

    return false;
  }

  private applyActionFeedback(squashY: number, traumaBoost = 0, hitstopSec = 0): void {
    this.spiderSquashY = squashY;
    if (!this.settings.reducedEffects) {
      if (traumaBoost > 0) {
        this.trauma = Math.min(1, this.trauma + traumaBoost);
      }
      if (hitstopSec > 0) {
        this.hitstopTimer = Math.max(this.hitstopTimer, hitstopSec);
      }
    }
  }

  private alignGreenhousePrism(index: 0 | 1 | 2): void {
    const res = stepGreenhousePrism(this.greenhouseState, index);
    this.greenhouseState = res.next;
    if (!res.newlyAligned) return;
    this.silk = Math.min(this.maxSilk, this.silk + 10);
    this.applyActionFeedback(1.18, res.allDone ? 0.24 : 0.14, res.allDone ? 0.055 : 0);
    this.sound.playAnchorLockChime(this.greenhouseState.prismsAligned.filter(Boolean).length);
    const sp = GREENHOUSE_PRISM_SPOTS[index];
    this.burstMotes(_vBurst.set(sp.x, sp.y + 0.8, sp.z), 18, 0.28);
    if (res.allDone) {
      this.greenhouseState = {
        ...this.greenhouseState,
        completed: true,
        mothNotesFound: Math.max(this.greenhouseState.mothNotesFound, 3),
      };
      this.sound.playLunarTriumph();
      this.setWhisper('pavutin', 'gh_all_prisms', undefined, 8.0);
    } else {
      const done = this.greenhouseState.prismsAligned.filter(Boolean).length;
      this.setWhisper('pavutin', 'gh_prism_lit', { count: done, total: 3 }, 5.5);
    }
    this.pushHud(true);
  }

  private inspectGreenhouseVerzilClue(): void {
    if (this.greenhouseState.verzilClueFound) return;
    const allPrisms = this.greenhouseState.prismsAligned.every(Boolean);
    this.greenhouseState = {
      ...this.greenhouseState,
      verzilClueFound: true,
      falseFlyTrailTracked: true,
      mothNotesFound: Math.max(this.greenhouseState.mothNotesFound, 1),
      completed: this.greenhouseState.completed || allPrisms,
    };
    this.silk = Math.min(this.maxSilk, this.silk + 12);
    this.applyActionFeedback(1.14);
    this.sound.playCacheDiscovered();
    this.burstMotes(
      _vBurst.set(GREENHOUSE_VERZIL_CLUE_POS.x, 0.7, GREENHOUSE_VERZIL_CLUE_POS.z),
      18,
      0.26,
    );
    this.setWhisper('uspokh', 'gh_verzil_clue', undefined, 7.5);
    this.pushHud(true);
  }

  private muffleUnderhiveVent(index: 0 | 1 | 2): void {
    const res = stepUnderhiveVent(this.underhiveState, index);
    this.underhiveState = res.next;
    if (!res.newlyMuffled) return;
    this.silk = Math.min(this.maxSilk, this.silk + 8);
    this.applyActionFeedback(1.15, 0.12);
    this.sound.playWebMend();
    const vp = UNDERHIVE_VENT_SPOTS[index];
    this.burstMotes(_vBurst.set(vp.x, vp.y + 0.6, vp.z), 16, 0.25);
    const done = this.underhiveState.ventsMuffled.filter(Boolean).length;
    if (res.allVentsMuffled && this.chapter === 'ch13_hive_catacombs') {
      this.enterChapter('ch14_queen_rebellion', 'aranea', 'uh_throne_enter');
    } else {
      this.setWhisper('pavutin', 'uh_vent_muffled', { count: done, total: 3 }, 5.0);
    }
    this.pushHud(true);
  }

  private chargeUnderhiveAraneaSnare(): void {
    if (this.underhiveState.araneaSnareCharged) return;
    this.underhiveState = {
      ...this.underhiveState,
      araneaSnareCharged: true,
    };
    this.silk = Math.min(this.maxSilk, this.silk + 12);
    this.applyActionFeedback(1.18, 0.16);
    this.sound.playBloomChime();
    this.burstMotes(
      _vBurst.set(UNDERHIVE_SHRINE_POS.x, UNDERHIVE_SHRINE_POS.y + 0.6, UNDERHIVE_SHRINE_POS.z),
      22,
      0.32,
    );
    this.setWhisper('aranea', 'uh_aranea_snare', undefined, 7.2);
    this.pushHud(true);
  }

  private calmUnderhiveQueenWithSnare(): void {
    const res = stepQueenRebellion({
      state: this.underhiveState,
      snareCastNearQueen: true,
      araneaAssisted: this.underhiveState.araneaSnareCharged,
      dt: 0,
      loudMoveNearQueen: false,
    });
    this.underhiveState = res.next;
    this.applyActionFeedback(1.24, 0.26, 0.062);
    this.sound.playPatternClosed(false);
    this.burstMotes(
      _vBurst.set(UNDERHIVE_QUEEN_POS.x, 1.4, UNDERHIVE_QUEEN_POS.z),
      22,
      0.34,
    );
    if (res.justCalmed || this.underhiveState.queenCalmProgress >= 1) {
      if (this.chapter === 'ch13_hive_catacombs') {
        this.chapter = 'ch14_queen_rebellion';
      }
      this.sound.playLunarTriumph();
      this.setWhisper('queen', 'uh_queen_calmed', undefined, 8.2);
    } else {
      const pct = Math.round(this.underhiveState.queenCalmProgress * 100);
      this.setWhisper('aranea', 'uh_snare_progress', { count: pct }, 4.8);
    }
    this.pushHud(true);
  }

  public chooseUnderhiveEnding(choice: 'pact' | 'seal'): void {
    if (this.currentRealm !== 'underhive' && this.currentAct !== 'underhive') return;
    this.sound.ensureStarted();
    this.underhiveState = applyUnderhiveEnding(this.underhiveState, choice);
    this.moonRestored = 1.0;
    this.textures.updateMoonStitch(1.0);
    this.applyActionFeedback(1.26, 0.28, 0.075);
    this.sound.playMoonCatchFinale();
    this.burstMotes(_vBurst.set(UNDERHIVE_QUEEN_POS.x, 1.8, UNDERHIVE_QUEEN_POS.z), 36, 0.45);
    this.setWhisper(
      choice === 'pact' ? 'queen' : 'pavutin',
      choice === 'pact' ? 'uh_ending_pact' : 'uh_ending_seal',
      undefined,
      8.8,
    );
    this.pushHud(true);
  }

  private completeMemoryTrial(trial: 'vortex' | 'mirror' | 'violin' | 'airborne'): void {
    const res = stepMemoryTrial(this.memoryState, trial);
    this.memoryState = res.next;
    if (!res.newlyCompletedTrial) return;
    this.silk = Math.min(this.maxSilk, this.silk + 10);
    this.applyActionFeedback(1.2, res.allTrialsDone ? 0.24 : 0.16, 0.05);
    this.sound.playSoundStringPluck(Math.max(0, this.memoryState.dualEchoStacks - 1));
    const spotMap = {
      vortex: MEMORY_TRIAL_SPOTS.wind,
      mirror: MEMORY_TRIAL_SPOTS.mirror,
      violin: MEMORY_TRIAL_SPOTS.violin,
      airborne: MEMORY_TRIAL_SPOTS.air,
    } as const;
    const sp = spotMap[trial];
    this.burstMotes(_vBurst.set(sp.x, sp.y + 0.9, sp.z), 20, 0.3);
    if (res.allTrialsDone) {
      this.sound.playLunarTriumph();
      this.setWhisper('uspokh', 'mem_all_done', undefined, 8.5);
    } else {
      const whisperMap = {
        vortex: 'mem_wind_done',
        mirror: 'mem_mirror_done',
        violin: 'mem_violin_done',
        airborne: 'mem_air_done',
      } as const;
      this.setWhisper('uspokh', whisperMap[trial], undefined, 6.2);
    }
    this.pushHud(true);
  }

  private lightWinterBrazier(index: 0 | 1 | 2): void {
    if (this.winterState.braziersLit[index]) return;
    const nextLit = [...this.winterState.braziersLit] as [boolean, boolean, boolean];
    nextLit[index] = true;
    this.winterState = {
      ...this.winterState,
      braziersLit: nextLit,
      frostLevel: Math.max(0, this.winterState.frostLevel - 0.35),
      nearAmberBrazier: true,
    };
    this.frostWarningShown = false;
    this.silk = Math.min(this.maxSilk, this.silk + 8);
    this.applyActionFeedback(1.16, 0.12);
    this.sound.playBloomChime();
    const bp = WINTER_BRAZIER_SPOTS[index];
    this.burstMotes(_vBurst.set(bp.x, bp.y + 0.7, bp.z), 18, 0.28);
    this.setWhisper('pavutin', 'win_brazier_warm', undefined, 5.5);
    if (nextLit.filter(Boolean).length >= 2 && this.chapter === 'ch16_white_comet') {
      this.enterChapter('ch17_winter_crown', 'moon', 'win_crown_ready');
    } else {
      this.pushHud(true);
    }
  }

  private weaveWinterCrownStar(index: 0 | 1 | 2 | 3): void {
    const res = stepWinterCrownStar(this.winterState, index);
    this.winterState = res.next;
    if (!res.newlyWoven) return;
    this.silk = Math.min(this.maxSilk, this.silk + 10);
    this.applyActionFeedback(
      1.24,
      res.allCrownComplete ? 0.28 : 0.15,
      res.allCrownComplete ? 0.072 : 0.042,
    );
    this.sound.playAnchorLockChime(this.winterState.crownStarsWoven.filter(Boolean).length);
    const cp = WINTER_CROWN_STAR_SPOTS[index];
    this.burstMotes(_vBurst.set(cp.x, cp.y + 1.0, cp.z), 20, 0.32);
    if (res.allCrownComplete) {
      if (this.chapter === 'ch16_white_comet') {
        this.chapter = 'ch17_winter_crown';
      }
      this.moonRestored = 1.0;
      this.textures.updateMoonStitch(1.0);
      this.sound.playMoonCatchFinale();
      this.setWhisper('moon', 'win_comet_peace', undefined, 9.0);
    } else {
      const done = this.winterState.crownStarsWoven.filter(Boolean).length;
      this.setWhisper('moon', 'win_crown_star', { count: done, total: 4 }, 5.5);
    }
    this.pushHud(true);
  }

  private pluckThicketString(index: number): void {
    const nextNotes = Math.min(3, this.act3State.soundNotesPlucked + 1);
    const nextBlindness = Math.max(0.08, Number((0.72 - nextNotes * 0.21).toFixed(2)));
    this.act3State = {
      ...this.act3State,
      soundNotesPlucked: nextNotes,
      darknessBlindness: nextBlindness,
      uspokhMet: this.act3State.uspokhMet || index === 2,
      uspokhFreed: this.act3State.uspokhFreed || index === 2,
    };
    this.applyActionFeedback(1.18, 0.14, 0.042);
    this.sound.playSoundStringPluck(nextNotes - 1);
    this.burstMotes(this.spiderPos, 14, 0.25);
    this.syncRealmEnvironment(false);

    if (index === 2 || nextNotes >= 3) {
      const rit = stepQueenSleepRitual(this.act3State, 'uspokhSilk');
      this.act3State = { ...rit.next, uspokhMet: true, uspokhFreed: true };
      this.setWhisper('uspokh', 'act3_uspokh_found', undefined, 7.5);
      this.pendingChapterTransition = { chapter: 'ch8_wasp_nest', timer: 3.0 };
    } else {
      this.setWhisper('pavutin', 'act3_darkness_sound', undefined, 4.5);
    }
    this.pushHud(true);
  }

  private rescueAraneaInNest(): void {
    if (this.act3State.araneaFreed) return;
    const rit = stepQueenSleepRitual({ ...this.act3State, araneaFreed: true }, 'queenWax');
    this.act3State = rit.next;
    this.applyActionFeedback(1.24, 0.24, 0.06);
    if (this.world.realmVistas) {
      this.world.realmVistas.araneaCocoon.visible = false;
    }
    this.sound.playBloomChime();
    this.burstMotes(_vBurst.set(5.2, 1.1, 2.4), 22, 0.34);
    this.setWhisper('aranea', 'act3_aranea_freed', undefined, 7.5);
    if (rit.allPartsReady) {
      if (!this.patternMemory.greatPatterns[3]) {
        this.patternMemory = recordPatternInMemory(this.patternMemory, 'snare', 3);
      }
      this.setWhisper('pavutin', 'act3_snare_unlocked', undefined, 7.0);
    }
    this.pushHud(true);
  }

  private unweaveZereshekAt(index: 0 | 1 | 2 | 3 | 4): void {
    const res = stepShadowZereshekCounter(this.act4State, index);
    this.act4State = res.next;
    this.hitstopTimer = this.settings.reducedEffects ? 0 : 0.075;
    this.trauma = this.settings.reducedEffects ? 0 : Math.min(1, this.trauma + 0.48);
    this.sound.playPatternClosed(false);
    const zp = ZERESHKI_ANCHORS[index];
    this.burstMotes(_vBurst.set(zp.x, zp.y, zp.z), 24, 0.38);
    if (this.world.realmVistas) {
      const zm = this.world.realmVistas.zereshkiMeshes[index];
      if (zm) {
        zm.scale.setScalar(0.28);
      }
    }
    const done = this.act4State.zereshkiUnwoven.filter(Boolean).length;
    if (res.allFiveDone) {
      this.setWhisper('moon', 'act4_shadow_heart', undefined, 7.5);
    } else {
      this.setWhisper('pavutin', 'act4_zeresh_unwoven', { count: done, total: 5 }, 5.0);
    }
    this.pushHud(true);
  }

  private performLastStitchMoonCatch(): void {
    const res = stepLastStitchRelease(this.act4State, Math.max(1, this.patternMemory.totalWoven));
    if (!res.justHealedMoon) return;
    this.act4State = res.next;
    this.patternMemory = recordPatternInMemory(this.patternMemory, 'snare', 4);
    this.moonRestored = 1.0;
    this.textures.updateMoonStitch(1.0);
    if (this.world.realmVistas) {
      this.world.realmVistas.moonStarsBurst.visible = true;
    }
    this.sound.playMoonCatchFinale();
    this.burstMotes(_vBurst.set(0, 2.6, -11.5), 42, 0.5);
    this.setWhisper('moon', 'act4_last_stitch_release', undefined, 8.5);
    this.pendingChapterTransition = { chapter: 'epilogue', timer: 3.4 };
    this.pushHud(true);
  }

  private handleCampaignPatternClosed(
    shape: PatternShape,
    nodeIds: string[],
    center: Vec3,
  ): void {
    if (this.currentAct === 'act2') {
      const isFanOrDecoy = shape === 'fan' || shape === 'decoy';
      const mdx = center.x - this.act2State.mowerPos.x;
      const mdz = center.z - this.act2State.mowerPos.z;
      const nearMowerOrDitch =
        nodeIds.some((id) => id === 'field_ditch_west' || id === 'field_ditch_south') ||
        mdx * mdx + mdz * mdz < 7.5 * 7.5;
      if (isFanOrDecoy && nearMowerOrDitch && !this.act2State.mowerStalledInDitch) {
        this.act2State = {
          ...this.act2State,
          mowerLureFans: this.act2State.mowerLureFans + 1,
          bridgesBuilt: this.act2State.bridgesBuilt + 1,
        };
        this.setWhisper('pavutin', 'act2_mower_lure', undefined, 5.2);
      } else {
        this.act2State = {
          ...this.act2State,
          shelteredTrapsBuilt: this.act2State.shelteredTrapsBuilt + 1,
        };
      }

      const fdx = center.x - this.fieldFalseFlyPos.x;
      const fdz = center.z - this.fieldFalseFlyPos.z;
      const falseFlyRes = stepFalseFlyUnmask(
        this.act2State,
        shape,
        fdx * fdx + fdz * fdz < 7.5 * 7.5,
      );
      if (falseFlyRes.justUnmasked) {
        this.act2State = falseFlyRes.next;
        this.caughtSpecies.false_fly++;
        this.setWhisper('uspokh', 'act2_false_fly_unmasked', undefined, 6.2);
      }

      const atMill = nodeIds.some((id) => id === 'field_mill_wheel' || id === 'field_mill_north');
      if (atMill && this.chapter === 'ch4_winds') {
        this.enterChapter('ch5_verzil', 'uspokh', 'act2_verzil_boots');
      } else if (
        (atMill || this.act2State.mowerStalledInDitch) &&
        (this.chapter === 'ch6_field_pattern' ||
          (this.chapter === 'ch5_verzil' && this.act2State.mowerStalledInDitch && atMill))
      ) {
        this.patternMemory = recordPatternInMemory(this.patternMemory, shape, 1);
        this.sound.playLunarTriumph();
        this.setWhisper('moon', 'act2_field_complete', undefined, 7.2);
        this.pendingChapterTransition = { chapter: 'ch7_dark_thicket', timer: 3.0 };
      }
      return;
    }

    if (this.currentAct === 'act3') {
      if (this.chapter === 'ch7_dark_thicket') {
        const idx = nodeIds.includes('thicket_string_c')
          ? 2
          : nodeIds.includes('thicket_string_b')
            ? 1
            : 0;
        this.pluckThicketString(idx);
      } else if (this.chapter === 'ch8_wasp_nest') {
        if (nodeIds.includes('nest_sentry_gate')) {
          this.act3State = {
            ...this.act3State,
            sentriesMuffled: this.act3State.sentriesMuffled + 1,
          };
          this.setWhisper('pavutin', 'act3_sentry_muffled', undefined, 5.0);
        }
        if (nodeIds.includes('nest_wax_cocoon') && !this.act3State.araneaFreed) {
          this.rescueAraneaInNest();
        }
        if (nodeIds.includes('nest_queen_altar')) {
          const item = !this.act3State.sleepParts.queenWax
            ? 'queenWax'
            : !this.act3State.sleepParts.uspokhSilk
              ? 'uspokhSilk'
              : 'tearbearer';
          const rit = stepQueenSleepRitual(this.act3State, item);
          this.act3State = rit.next;
          this.sound.playBloomChime();
          if (rit.allPartsReady) {
            if (!this.patternMemory.greatPatterns[3]) {
              this.patternMemory = recordPatternInMemory(this.patternMemory, shape, 3);
            }
            this.setWhisper('pavutin', 'act3_snare_unlocked', undefined, 7.0);
          } else {
            this.setWhisper('pavutin', 'act3_sleep_part', undefined, 5.5);
          }
        }
        if (this.act3State.queenDormantLulled && shape === 'snare') {
          this.releaseNearbySnaredWasp();
        }
      } else if (this.chapter === 'ch9_uspokh_confession') {
        this.patternMemory = recordPatternInMemory(this.patternMemory, shape, 2);
        this.sound.playLunarTriumph();
        this.setWhisper('uspokh', 'act3_uspokh_confess', undefined, 6.5);
        this.pendingChapterTransition = { chapter: 'ch10_sky_flight', timer: 3.2 };
      }
      return;
    }

    if (this.currentAct === 'act4') {
      if (this.chapter === 'ch10_sky_flight') {
        this.enterChapter('ch11_storm_moon', 'moon', 'act4_storm_moon');
        return;
      }
      if (this.chapter === 'ch11_storm_moon') {
        const nextSeams = Math.min(5, this.act4State.lunarSeamsDone + 1);
        this.act4State = { ...this.act4State, lunarSeamsDone: nextSeams };
        this.moonRestored = Math.min(0.92, 0.72 + nextSeams * 0.04);
        this.textures.updateMoonStitch(this.moonRestored);
        this.setWhisper('pavutin', 'act4_seam_stitched', { count: nextSeams, total: 5 }, 5.0);
        if (nextSeams >= 5 || this.patternMemory.totalWoven >= 15) {
          this.act4State = { ...this.act4State, shadowPhase: 'fear_radar' };
          this.enterChapter('ch12_shadow_finale', 'moon', 'act4_zeresh_revealed');
        }
        return;
      }
      if (this.chapter === 'ch12_shadow_finale') {
        if (this.act4State.lastStitchReady) {
          this.performLastStitchMoonCatch();
          return;
        }
        let bestZ = -1;
        let bestDistSq = Infinity;
        for (let zi = 0; zi < ZERESHKI_ANCHORS.length; zi++) {
          if (this.act4State.zereshkiUnwoven[zi]) continue;
          const dx = center.x - ZERESHKI_ANCHORS[zi].x;
          const dz = center.z - ZERESHKI_ANCHORS[zi].z;
          const dSq = dx * dx + dz * dz;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            bestZ = zi;
          }
        }
        if (bestZ !== -1) {
          this.unweaveZereshekAt(bestZ as 0 | 1 | 2 | 3 | 4);
        }
        return;
      }
    }

    if (this.currentAct === 'greenhouse') {
      if (shape === 'fan' || shape === 'decoy') {
        this.greenhouseState = {
          ...this.greenhouseState,
          falseFlyTrailTracked: true,
        };
      }
      let bestP = 0;
      let bestDist = Infinity;
      for (let pi = 0; pi < GREENHOUSE_PRISM_SPOTS.length; pi++) {
        if (this.greenhouseState.prismsAligned[pi]) continue;
        const dx = center.x - GREENHOUSE_PRISM_SPOTS[pi].x;
        const dz = center.z - GREENHOUSE_PRISM_SPOTS[pi].z;
        const d = dx * dx + dz * dz;
        if (d < bestDist) {
          bestDist = d;
          bestP = pi;
        }
      }
      if (!this.greenhouseState.prismsAligned[bestP]) {
        this.alignGreenhousePrism(bestP as 0 | 1 | 2);
      }
      return;
    }

    if (this.currentAct === 'underhive') {
      if (nodeIds.includes('uh_shrine') && !this.underhiveState.araneaSnareCharged) {
        this.chargeUnderhiveAraneaSnare();
      }
      if (nodeIds.includes('uh_queen_altar') || shape === 'snare') {
        const qdx = center.x - UNDERHIVE_QUEEN_POS.x;
        const qdz = center.z - UNDERHIVE_QUEEN_POS.z;
        if (qdx * qdx + qdz * qdz < 8.5 * 8.5 || nodeIds.includes('uh_queen_altar')) {
          this.calmUnderhiveQueenWithSnare();
          return;
        }
      }
      const ventIds = ['uh_vent_a', 'uh_vent_b', 'uh_vent_c'] as const;
      let matched = -1;
      for (let vi = 0; vi < ventIds.length; vi++) {
        if (nodeIds.includes(ventIds[vi]) && !this.underhiveState.ventsMuffled[vi]) {
          matched = vi;
          break;
        }
      }
      if (matched === -1) {
        let bestDist = Infinity;
        for (let vi = 0; vi < UNDERHIVE_VENT_SPOTS.length; vi++) {
          if (this.underhiveState.ventsMuffled[vi]) continue;
          const dx = center.x - UNDERHIVE_VENT_SPOTS[vi].x;
          const dz = center.z - UNDERHIVE_VENT_SPOTS[vi].z;
          const d = dx * dx + dz * dz;
          if (d < bestDist) {
            bestDist = d;
            matched = vi;
          }
        }
      }
      if (matched !== -1) {
        this.muffleUnderhiveVent(matched as 0 | 1 | 2);
      }
      return;
    }

    if (this.currentAct === 'memory') {
      if (nodeIds.includes('mem_wind') || shape === 'fan') {
        this.completeMemoryTrial('vortex');
      } else if (nodeIds.includes('mem_mirror') || shape === 'circle') {
        this.completeMemoryTrial('mirror');
      } else if (nodeIds.includes('mem_violin') || shape === 'star') {
        this.completeMemoryTrial('violin');
      } else {
        this.completeMemoryTrial('airborne');
      }
      return;
    }

    if (this.currentAct === 'winter') {
      const starIds = ['win_crown_n', 'win_crown_e', 'win_crown_s', 'win_crown_w'] as const;
      for (let ci = 0; ci < starIds.length; ci++) {
        if (nodeIds.includes(starIds[ci]) && !this.winterState.crownStarsWoven[ci]) {
          this.weaveWinterCrownStar(ci as 0 | 1 | 2 | 3);
          return;
        }
      }
      for (let bi = 0; bi < WINTER_BRAZIER_SPOTS.length; bi++) {
        const dx = center.x - WINTER_BRAZIER_SPOTS[bi].x;
        const dz = center.z - WINTER_BRAZIER_SPOTS[bi].z;
        if (!this.winterState.braziersLit[bi] && dx * dx + dz * dz < 6.0 * 6.0) {
          this.lightWinterBrazier(bi as 0 | 1 | 2);
          return;
        }
      }
      for (let ci = 0; ci < WINTER_CROWN_STAR_SPOTS.length; ci++) {
        if (!this.winterState.crownStarsWoven[ci]) {
          const dx = center.x - WINTER_CROWN_STAR_SPOTS[ci].x;
          const dz = center.z - WINTER_CROWN_STAR_SPOTS[ci].z;
          if (dx * dx + dz * dz < 7.0 * 7.0) {
            this.weaveWinterCrownStar(ci as 0 | 1 | 2 | 3);
            return;
          }
        }
      }
      return;
    }

    if (this.chapter === 'epilogue' && !this.act4State.epilogueFlyLanded) {
      this.act4State = {
        ...this.act4State,
        epilogueFlyLanded: true,
        postCreditsActive: true,
      };
      this.patternMemory = recordPatternInMemory(this.patternMemory, shape, 4);
      this.spawnAmbientFly(
        'greenie',
        _vSpawn.set(center.x, center.y + 0.35, center.z),
      );
      this.setWhisper('pavutin', 'epilogue_goofy_fly', undefined, 6.8);
      this.epilogueTimer = 3.2;
    }
  }

  private triggerPrologueShatter(): void {
    this.prologueShattered = true;
    this.hitstopTimer = this.settings.reducedEffects ? 0 : 0.085;
    this.trauma = this.settings.reducedEffects ? 0 : 0.62;
    this.moonRestored = 0.05;
    this.textures.updateMoonStitch(this.moonRestored);
    this.sound.playSnapWarning();

    (this.world.uspokhLeafShadow.material as THREE.MeshStandardMaterial).opacity = 0.62;
    this.chapter = 'ch1_threads';
    this.setWhisper('uspokh', 'prologue_shatter', undefined, 9, 'chapter');
  }

  private onBearingStrandAdded(): void {
    const bearingCount = this.strands.filter((s) => s.isBearing).length;
    this.moonRestored = Math.min(0.85, 0.12 + bearingCount * 0.12);
    this.textures.updateMoonStitch(this.moonRestored);
    this.unlockGlossaryTerm('bearing_strand');
    this.unlockGlossaryTerm('stov');
    this.sound.playAnchorLockChime(bearingCount);
    this.showActionToast('bearing_added', bearingCount, 6, 3.4);

    const greatCheck = checkGreatPatternComplete(this.strands, this.silk, 100);
    if (greatCheck.ready) {
      this.triggerChapter3Victory();
    } else if (bearingCount >= 6 && greatCheck.missingSilk > 0) {
      this.setWhisper('uspokh', 'great_need_silk', { missing: greatCheck.missingSilk }, 6.5, 'chapter');
    } else {
      this.setWhisper('pavutin', 'great_strand_progress', { count: bearingCount }, 6.0);
    }
  }

  private triggerChapter3Victory(): void {
    this.waspState = 'departed';
    this.wasp.root.visible = false;
    this.moonRestored = 0.72;
    this.textures.updateMoonStitch(this.moonRestored);
    this.world.sacredFrameLight.intensity = 3.2;
    (this.world.greatFrameGlade.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.55;
    this.patternMemory = recordPatternInMemory(this.patternMemory, 'star', 0);
    this.sound.playLunarTriumph();
    this.burstMotes(_vBurst.set(0, 2.2, -13.5), 40, 0.45);
    this.setWhisper('moon', 'great_victory', undefined, 8.0, 'chapter');
    this.pendingChapterTransition = { chapter: 'ch4_winds', timer: 2.8 };
    this.pushHud(true);
  }

  public tryHarvestNearbyFly(forcedAerial = false, specificFly?: LiveFly): boolean {
    if (this.screen !== 'playing') return false;
    const airborne = forcedAerial || !this.isGrounded;
    const reach = airborne ? 3.55 : 3.0;
    let bestIdx = -1;
    let bestDistSq = reach * reach;
    if (specificFly) {
      bestIdx = this.flies.indexOf(specificFly);
    } else {
      for (let i = 0; i < this.flies.length; i++) {
        const dSq = this.flies[i].pos.distanceToSquared(this.spiderPos);
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestIdx = i;
        }
      }
    }
    if (bestIdx === -1) {
      if (!forcedAerial && !specificFly && this.currentRealm === 'sky' && this.act4State.sailIntegrity < 0.99) {
        this.repairSailMidAir();
        return true;
      }
      return false;
    }

    const fly = this.flies[bestIdx];
    const prevResLevel = this.resonanceState.level;
    this.resonanceState = triggerSilkResonance(this.resonanceState);
    const resLeveledUp = this.resonanceState.level > prevResLevel;
    const resMult = computeResonanceBonusMultiplier(this.resonanceState.level);

    const diffCfg = DIFFICULTY_CONFIGS[this.settings.difficulty];
    const baseReward = Math.round(
      SILK_REWARD_BY_SPECIES[fly.species] * diffCfg.silkRewardMultiplier * resMult,
    );
    const isMidAirCatch = airborne || fly.pos.y - this.spiderPos.y > 0.72;
    const { totalReward, aerialBonus } = computeAerialCatchReward(
      baseReward,
      isMidAirCatch,
    );

    let caughtShape: PatternShape | null = null;
    if (fly.caughtPatternId) {
      const pat = this.patternById.get(fly.caughtPatternId);
      if (pat) {
        caughtShape = pat.shape;
        if (pat.shape !== 'decoy') {
          pat.durability = Math.max(12, pat.durability - 22);
        }
      }
    }

    const dewStep = stepDewQuest(this.dewQuest, fly.species, caughtShape);
    this.dewQuest = dewStep.next;
    if (dewStep.justCompleted) {
      this.burstMotes(this.spiderPos, 24, 0.36);
    }

    const archiveStep = stepArchiveQuest(this.archiveQuest, fly.species, caughtShape);
    this.archiveQuest = archiveStep.next;
    if (archiveStep.justCompleted) {
      this.maxSilk = computeEffectiveMaxSilk(true);
      this.burstMotes(this.spiderPos, 28, 0.4);
    }

    const acousticBonus = this.acousticTrial.attuned ? 8 : 0;
    if (acousticBonus > 0) {
      this.acousticTrial = {
        ...this.acousticTrial,
        catchesInMist: this.acousticTrial.catchesInMist + 1,
      };
    }

    const bonusSilk =
      (dewStep.justCompleted ? 20 : 0) +
      (archiveStep.justCompleted ? 25 : 0) +
      acousticBonus;
    this.silk = Math.min(this.maxSilk, this.silk + totalReward + bonusSilk);
    this.fliesCaught++;
    if (aerialBonus > 0) this.aerialCatches++;
    this.caughtSpecies[fly.species]++;
    this.composure = Math.min(this.maxComposure, this.composure + 1);

    if (fly.species === 'false_fly' && !this.act2State.falseFlyUnmasked) {
      this.act2State = {
        ...this.act2State,
        falseFlyUnmasked: true,
        falseFlyTrailSpotted: true,
      };
    }
    if (fly.species === 'tearbearer' && this.chapter === 'ch8_wasp_nest') {
      const rit = stepQueenSleepRitual(this.act3State, 'tearbearer');
      this.act3State = rit.next;
      if (rit.allPartsReady) {
        if (!this.patternMemory.greatPatterns[3]) {
          this.patternMemory = recordPatternInMemory(this.patternMemory, 'snare', 3);
        }
        this.setWhisper('pavutin', 'act3_snare_unlocked', undefined, 7.2, 'unlock');
      }
    }
    if (this.currentRealm === 'sky' && this.act4State.sailIntegrity < 1) {
      this.act4State = {
        ...this.act4State,
        sailIntegrity: Math.min(1, Number((this.act4State.sailIntegrity + 0.28).toFixed(2))),
      };
    }

    // Quick predatory lunge snap / aerial pounce toward caught fly
    _v1.subVectors(fly.pos, this.spiderPos).setY(0);
    if (_v1.lengthSq() > 0.04) {
      this.spiderYaw = Math.atan2(_v1.x, _v1.z);
      _v1.normalize().multiplyScalar(aerialBonus > 0 ? 4.1 : 2.8);
      this.knockbackVel.copy(_v1);
    }
    if (aerialBonus > 0 && this.spiderVelY < 2.4) {
      this.spiderVelY = 2.4;
    }
    this.sound.playFlyCapture(aerialBonus > 0);
    this.applyActionFeedback(
      aerialBonus > 0 ? 1.28 : 1.2,
      aerialBonus > 0 ? 0.24 : 0.12,
      aerialBonus > 0 ? 0.068 : 0.048,
    );
    this.burstMotes(fly.pos, aerialBonus > 0 ? 18 : 14, aerialBonus > 0 ? 0.34 : 0.28);

    this.releaseFlyRig(fly.species, fly.rig);
    this.flies.splice(bestIdx, 1);

    if (archiveStep.justCompleted) {
      this.setWhisper('moon', 'archive_complete', undefined, 7.2, 'unlock');
    } else if (dewStep.justCompleted) {
      this.setWhisper('moon', 'dew_quest_complete', undefined, 7.0, 'unlock');
    } else if (dewStep.progressed) {
      const doneCount =
        (this.dewQuest.fatbellyTriangle ? 1 : 0) +
        (this.dewQuest.nimbleStar ? 1 : 0) +
        (this.dewQuest.greenieCircle ? 1 : 0);
      this.setWhisper('uspokh', 'dew_quest_progress', { count: doneCount, total: 3 }, 4.8);
    } else if (fly.species === 'tearbearer') {
      this.setWhisper('pavutin', 'tearbearer_caught', { amount: totalReward + acousticBonus }, 5);
      if (this.chapter === 'ch1_threads') {
        this.advanceToChapter2();
      }
    } else if (resLeveledUp && this.resonanceState.level >= 2) {
      this.setWhisper(
        'pavutin',
        'resonance_surge',
        { count: this.resonanceState.level, amount: totalReward + acousticBonus },
        4.2,
      );
    } else if (acousticBonus > 0) {
      this.setWhisper(
        'pavutin',
        'acoustic_catch',
        { amount: totalReward + acousticBonus },
        4.5,
      );
    } else if (archiveStep.progressed && this.archiveQuest.totalCaught % 3 === 0) {
      this.setWhisper(
        'pavutin',
        'archive_progress',
        {
          count: this.archiveQuest.totalCaught,
          total: this.archiveQuest.goalTotal,
        },
        4.5,
      );
    } else if (aerialBonus > 0) {
      this.setWhisper('pavutin', 'aerial_catch', { amount: totalReward }, 4.2);
    } else {
      this.setWhisper('pavutin', 'fly_caught', { amount: totalReward }, 3.5);
    }

    if (
      !this.shownAraneaEcho &&
      this.archiveQuest.totalCaught >= 6 &&
      this.dewQuest.completed
    ) {
      this.shownAraneaEcho = true;
      this.setWhisper('uspokh', 'uspokh_aranea_echo', undefined, 7.2);
    }

    if (this.chapter === 'ch1_threads' && this.silk >= 60) {
      this.advanceToChapter2();
    } else if (this.chapter === 'ch3_great_pattern') {
      const check = checkGreatPatternComplete(this.strands, this.silk, 100);
      if (check.ready) {
        this.triggerChapter3Victory();
      }
    }

    this.pushHud(true);
    return true;
  }

  private advanceToChapter2(): void {
    if (this.chapter !== 'ch1_threads') return;
    this.chapter = 'ch2_wasp';
    this.waspState = 'patrol';
    this.waspTimer = 0;
    this.ch2ChaseElapsed = 0;
    this.ch2DepartedConfirmTimer = 0;
    this.waspPostDiveCooldown = 10.5;
    this.waspDiveHitCommitted = false;
    this.waspPos.set(14, 4.6, -8);
    this.wasp.root.visible = true;
    this.setWhisper('uspokh', 'wasp_incoming', undefined, 9.0, 'combat');
    this.pushHud(true);
  }

  private createStrandMesh(
    a: Vec3,
    b: Vec3,
    isBearing?: boolean,
    isDecoy?: boolean,
  ): void {
    _v1.set(a.x, a.y, a.z);
    _v2.set(b.x, b.y, b.z);
    _v3.copy(_v1).lerp(_v2, 0.5);
    _v3.y -= Math.min(0.55, _v1.distanceTo(_v2) * 0.055);
    const curve = new THREE.QuadraticBezierCurve3(_v1, _v3, _v2);
    const geo = new THREE.TubeGeometry(curve, 12, isBearing ? 0.038 : 0.019, 6, false);
    const mat = isBearing
      ? this.webMaterials.strandBearing
      : isDecoy
        ? this.webMaterials.strandDecoy
        : this.webMaterials.strandNormal;
    const mesh = new THREE.Mesh(geo, mat);
    this.scene.add(mesh);
    this.webMeshes.push(mesh);
    this.disposableWebGeos.push(geo);
  }

  private createClosedWebMesh(
    positions: Vec3[],
    shape: PatternShape,
    patternId?: string,
  ): void {
    _v4.set(0, 0, 0);
    for (let i = 0; i < positions.length; i++) {
      _v4.x += positions[i].x;
      _v4.y += positions[i].y;
      _v4.z += positions[i].z;
    }
    _v4.divideScalar(positions.length);

    const segCoords: number[] = [];
    const dewCoords: number[] = [];
    const ringRatios = shape === 'decoy' ? [0.25, 0.48, 0.72, 0.92] : [0.32, 0.62, 0.88];
    for (let i = 0; i < positions.length; i++) {
      const p = positions[i];
      segCoords.push(_v4.x, _v4.y, _v4.z, p.x, p.y, p.z);
      if (shape === 'star') {
        const opp = positions[(i + 2) % positions.length];
        segCoords.push(p.x, p.y, p.z, opp.x, opp.y, opp.z);
      }
    }
    for (let ri = 0; ri < ringRatios.length; ri++) {
      const r = ringRatios[ri];
      for (let i = 0; i < positions.length; i++) {
        const p1 = positions[i];
        const p2 = positions[(i + 1) % positions.length];
        const ax = _v4.x + (p1.x - _v4.x) * r;
        const ay = _v4.y + (p1.y - _v4.y) * r;
        const az = _v4.z + (p1.z - _v4.z) * r;
        const bx = _v4.x + (p2.x - _v4.x) * r;
        const by = _v4.y + (p2.y - _v4.y) * r;
        const bz = _v4.z + (p2.z - _v4.z) * r;
        segCoords.push(ax, ay, az, bx, by, bz);
        dewCoords.push(ax, ay, az);
      }
    }

    const segCount = segCoords.length / 6;
    const strandMat = this.webMaterials.shapeStrandByType[shape].clone();
    const strandInst = new THREE.InstancedMesh(this.sharedWebStrandGeo, strandMat, segCount);
    for (let idx = 0; idx < segCount; idx++) {
      const base = idx * 6;
      _vSegA.set(segCoords[base], segCoords[base + 1], segCoords[base + 2]);
      _vSegB.set(segCoords[base + 3], segCoords[base + 4], segCoords[base + 5]);
      _v1.subVectors(_vSegB, _vSegA);
      const len = Math.max(0.001, _v1.length());
      _v2.addVectors(_vSegA, _vSegB).multiplyScalar(0.5);
      _quat.setFromUnitVectors(_upAxis, _v1.divideScalar(len));
      _dummy.position.copy(_v2);
      _dummy.quaternion.copy(_quat);
      _dummy.scale.set(1, len, 1);
      _dummy.updateMatrix();
      strandInst.setMatrixAt(idx, _dummy.matrix);
    }
    strandInst.computeBoundingSphere();

    const dewCount = dewCoords.length / 3;
    const dewMat = this.webMaterials.shapeDewByType[shape].clone();
    const dewInst = new THREE.InstancedMesh(this.sharedWebDewGeo, dewMat, dewCount);
    _dummy.quaternion.identity();
    _dummy.scale.setScalar(1);
    for (let idx = 0; idx < dewCount; idx++) {
      const base = idx * 3;
      _dummy.position.set(dewCoords[base], dewCoords[base + 1], dewCoords[base + 2]);
      _dummy.updateMatrix();
      dewInst.setMatrixAt(idx, _dummy.matrix);
    }
    dewInst.computeBoundingSphere();

    const webGroup = new THREE.Group();
    webGroup.add(strandInst, dewInst);
    this.scene.add(webGroup);
    this.webMeshes.push(webGroup);
    this.disposableWebMats.push(strandMat, dewMat);
    const phase = this.webPulseEntries.length * 0.7;
    this.webPulseEntries.push(
      {
        mat: strandMat,
        baseEmissive: strandMat.emissiveIntensity,
        baseOpacity: strandMat.opacity,
        phase,
        patternId,
        group: webGroup,
        centerX: _v4.x,
        centerZ: _v4.z,
        wovenAt: this.simElapsed,
      },
      {
        mat: dewMat,
        baseEmissive: dewMat.emissiveIntensity,
        baseOpacity: dewMat.opacity,
        phase: phase + 0.5,
        patternId,
        group: webGroup,
        centerX: _v4.x,
        centerZ: _v4.z,
        wovenAt: this.simElapsed,
      },
    );
  }

  private acquireFlyRig(species: FlySpecies): FlyRig {
    const bucket = this.flyRigPool.get(species);
    if (bucket && bucket.length > 0) {
      return bucket.pop()!;
    }
    return createFlyModel(species, this.textures, this.flyPool);
  }

  private releaseFlyRig(species: FlySpecies, rig: FlyRig): void {
    this.scene?.remove(rig.root);
    const bucket = this.flyRigPool.get(species);
    if (bucket && bucket.length >= 6) return;
    rig.root.rotation.set(0, 0, 0);
    rig.body.rotation.set(0, 0, 0);
    rig.silkWrapMesh.visible = false;
    rig.silkWrapMesh.rotation.set(0, 0, 0);
    rig.headGroup.rotation.set(0, 0, 0);
    rig.proboscis.rotation.x = 0.55;
    rig.abdomen.rotation.set(0, 0, 0);
    rig.wings[0].rotation.set(-Math.PI / 2, 0, Math.PI - 0.34);
    rig.wings[1].rotation.set(-Math.PI / 2, 0, 0.34);
    rig.blurFans[0].scale.y = rig.blurFans[0].scale.x;
    rig.blurFans[1].scale.y = rig.blurFans[1].scale.x;
    rig.halteres[0].position.y = 0.04;
    rig.halteres[1].position.y = 0.04;
    rig.shadowDisc.position.y = 0;
    if (bucket) {
      bucket.push(rig);
    } else {
      this.flyRigPool.set(species, [rig]);
    }
  }

  private spawnAmbientFly(species: FlySpecies, pos: THREE.Vector3): void {
    if (this.flies.length >= 9) return;
    const rig = this.acquireFlyRig(species);
    rig.root.position.copy(pos);
    this.scene.add(rig.root);
    const diffMult = this.settings.difficulty === 'hard' ? 0.78 : this.settings.difficulty === 'eclipse' ? 0.65 : 1.0;
    this.flies.push({
      id: `fly_${Date.now()}_${Math.random()}`,
      species,
      rig,
      pos: pos.clone(),
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 1.4,
        0,
        (Math.random() - 0.5) * 1.4,
      ),
      caughtPatternId: null,
      escapeTimer: (species === 'nimble' ? 9 : 14) * diffMult,
      phase: Math.random() * Math.PI * 2,
      cachedGroundY: 0,
      cachedGroundX: Number.NaN,
      cachedGroundZ: Number.NaN,
      cachedGroundRealm: '',
    });
  }

  private burstMotes(origin: THREE.Vector3, count: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      for (let attempt = 0; attempt < this.motes.length; attempt++) {
        const idx = (this.moteCursor + attempt) % this.motes.length;
        if (!this.motes[idx].ambient) {
          const m = this.motes[idx];
          m.active = true;
          m.pos.copy(origin);
          m.vel.set(
            (Math.random() - 0.5) * speed * 6,
            0.35 + Math.random() * speed * 4,
            (Math.random() - 0.5) * speed * 6,
          );
          m.life = 0;
          m.maxLife = 0.7 + Math.random() * 0.7;
          m.scale = 0.8 + Math.random() * 0.7;
          this.moteCursor = (idx + 1) % this.motes.length;
          break;
        }
      }
    }
  }

  private tick = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = Math.max(0.001, (now - this.lastFrameMs) / 1000);
    this.lastFrameMs = now;
    const dt = Math.min(rawDt, 0.05);
    this.simElapsed = (now - this.startTimeMs) / 1000;
    const elapsed = this.simElapsed;

    if (this.screen === 'playing') {
      if (this.tutorialGraceTimer > 0) {
        this.tutorialGraceTimer = Math.max(0, this.tutorialGraceTimer - dt);
      }
      if (this.tutorialOverlay) {
        this.tutorialOverlay.remainingSec = Math.max(0, this.tutorialOverlay.remainingSec - dt);
        if (this.tutorialOverlay.remainingSec <= 0) {
          this.tutorialOverlay = null;
          this.pushHud(true);
        }
      }
      if (this.actionToast) {
        this.actionToast.remainingSec = Math.max(0, this.actionToast.remainingSec - dt);
        if (this.actionToast.remainingSec <= 0) {
          this.actionToast = null;
          this.pushHud(true);
        }
      }
      if (this.ch2TransitionBannerTimer > 0) {
        this.ch2TransitionBannerTimer = Math.max(0, this.ch2TransitionBannerTimer - dt);
        if (
          this.bannerLastHudPush < 0 ||
          elapsed - this.bannerLastHudPush >= 0.1 ||
          this.ch2TransitionBannerTimer <= 0
        ) {
          this.bannerLastHudPush = elapsed;
          this.pushHud(false);
        }
      }
      if (this.whisperTimer > 0) {
        this.whisperTimer = Math.max(0, this.whisperTimer - dt);
      }
      const hitstop = stepHitstopTimeScale(
        this.hitstopTimer,
        dt,
        this.settings.reducedEffects,
        _hitstopOut,
      );
      this.hitstopTimer = hitstop.nextTimer;
      const baseTimeScale = this.ch2TransitionBannerTimer > 0 ? 0.25 : 1.0;
      const simDt = dt * baseTimeScale * hitstop.timeScale;
      this.elapsedSeconds += dt;
      this.stepSimulation(simDt, elapsed);
      this.updateGameplayCamera(dt, elapsed);
      this.emitWorldPromptIfChanged();
      this.sound.updateAmbience({
        active: true,
        isTitle: false,
        zone: this.currentZone,
        isGusty: this.weather === 'gusty',
        hiddenInNettle: this.hiddenInNettle,
      });
    } else if (this.screen === 'title') {
      this.clearWorldPromptIfActive();
      this.stepAmbientVisuals(dt, elapsed);
      this.updateTitleCamera(elapsed);
      this.sound.updateAmbience({
        active: true,
        isTitle: true,
        zone: 'log',
        isGusty: false,
        hiddenInNettle: false,
      });
    } else {
      this.clearWorldPromptIfActive();
      this.sound.updateAmbience({
        active: false,
        isTitle: false,
        zone: this.currentZone,
        isGusty: false,
        hiddenInNettle: false,
      });
      this.sound.updateFlyBuzz({
        active: false,
        nearestDistance: Infinity,
        isCaught: false,
        elapsed,
      });
      if (this.pausedNeedsRender) {
        this.pausedNeedsRender = false;
        this.renderPondPlanarReflection();
        if (this.isSoftwareGl || !this.bloomPass.enabled) {
          this.renderer.render(this.scene, this.camera);
        } else {
          this.composer.render();
        }
      }
      this.lastFrameMs = now;
      this.syncContainerDataset();
      const timerId = window.setTimeout(this.tick, 200);
      this.cancelFrameSchedule = () => clearTimeout(timerId);
      return;
    }

    this.updateHeroRimLight(elapsed);
    // Stream at most 1 new procedural terrain chunk per frame around the player
    this.world.terrainManager.update(this.spiderPos.x, this.spiderPos.z, this.currentRealm, 1);

    this.world.windTimeUniform.value = elapsed;
    this.world.windStrengthUniform.value =
      Math.max(0.24, this.windStrength) + Math.sin(elapsed * 0.95) * 0.08;
    this.world.spiderBrushUniform.value.copy(this.spiderPos);
    if (this.currentRealm === 'hollow') {
      this.world.pondWaterUniforms.uTime.value = elapsed;
      this.world.pondWaterUniforms.uWindStrength.value = this.world.windStrengthUniform.value;
      this.world.pondWaterUniforms.uRainIntensity.value =
        this.weather === 'stormy' ? 1.0 : this.weather === 'rainy' ? 0.62 : 0.0;
      this.world.pondWaterUniforms.uSpiderPos.value.copy(this.spiderPos);
      this.world.pondMistUniforms.uTime.value = elapsed;
      this.world.pondMistUniforms.uWindStrength.value = this.world.windStrengthUniform.value;

      // Animate green firefly light cores drifting gently above the left pond mist
      this.world.pondFireflyPositions[0].set(
        -9.4 + Math.sin(elapsed * 0.75) * 1.15,
        POND_WATER_Y + 0.65 + Math.sin(elapsed * 1.45) * 0.22,
        -2.0 + Math.cos(elapsed * 0.62) * 1.35,
      );
      this.world.pondFireflyPositions[1].set(
        -11.2 + Math.cos(elapsed * 0.68) * 1.1,
        POND_WATER_Y + 0.85 + Math.cos(elapsed * 1.32) * 0.24,
        0.8 + Math.sin(elapsed * 0.8) * 1.45,
      );
      this.world.pondFireflyPositions[2].set(
        -8.6 + Math.sin(elapsed * 0.92 + 1.4) * 0.95,
        POND_WATER_Y + 0.58 + Math.sin(elapsed * 1.6 + 0.7) * 0.18,
        2.3 + Math.cos(elapsed * 0.74) * 1.1,
      );
      this.world.pondFireflyLight.position.copy(this.world.pondFireflyPositions[0]);
      this.world.pondFireflyLight.intensity =
        2.1 + Math.sin(elapsed * 2.4) * 0.42 + Math.cos(elapsed * 5.1) * 0.22;
      this.world.pantryLight.intensity =
        2.15 + Math.sin(elapsed * 3.1) * 0.14 + Math.cos(elapsed * 5.7) * 0.08;
    }

    const gustBoost = this.weather === 'gusty' ? 0.24 : 0.1;
    const camX = this.camera.position.x;
    const camZ = this.camera.position.z;
    for (let i = 0; i < this.webPulseEntries.length; i++) {
      const entry = this.webPulseEntries[i];
      let durFactor = 1.0;
      if (entry.patternId) {
        const pat = this.patternById.get(entry.patternId);
        if (!pat) {
          if (entry.group && entry.lastVisible !== false) {
            entry.group.visible = false;
            entry.lastVisible = false;
          }
          continue;
        }
        durFactor = Math.max(0.25, pat.durability / pat.maxDurability);
      }
      const durChanged = entry.lastDurFactor !== durFactor;
      if (entry.centerX !== undefined && entry.centerZ !== undefined) {
        const dx = entry.centerX - camX;
        const dz = entry.centerZ - camZ;
        const distSq = dx * dx + dz * dz;
        if (distSq > 1936) {
          if (entry.group && entry.lastVisible !== false) {
            entry.group.visible = false;
            entry.lastVisible = false;
          }
          continue;
        }
        if (entry.group && entry.lastVisible !== true) {
          entry.group.visible = true;
          entry.lastVisible = true;
        }
        if (distSq > 1156) {
          if (durChanged) {
            entry.lastDurFactor = durFactor;
            entry.mat.emissiveIntensity = entry.baseEmissive * (0.38 + 0.62 * durFactor);
            entry.mat.opacity = entry.baseOpacity * (0.42 + 0.58 * durFactor);
          }
          continue;
        }
      } else if (entry.group && entry.lastVisible !== true) {
        entry.group.visible = true;
        entry.lastVisible = true;
      }
      let pluckShimmer = 0;
      if (entry.wovenAt !== undefined) {
        const age = this.simElapsed - entry.wovenAt;
        if (age >= 0 && age < 1.35) {
          pluckShimmer = Math.exp(-age * 3.8) * (0.35 + Math.abs(Math.sin(age * 24.0)) * 0.65);
        } else if (age >= 1.35) {
          entry.wovenAt = undefined;
        }
      }
      const shimmer = Math.sin(elapsed * 2.15 + entry.phase) * gustBoost + pluckShimmer;
      entry.mat.emissiveIntensity =
        entry.baseEmissive * (0.38 + 0.62 * durFactor) + shimmer;
      if (durChanged) {
        entry.lastDurFactor = durFactor;
        entry.mat.opacity = entry.baseOpacity * (0.42 + 0.58 * durFactor);
      }
    }

    if (this.stormFlashTimer > 0) {
      this.stormFlashTimer = Math.max(0, this.stormFlashTimer - dt);
    }
    _envLightInput.lightningFlashSec = this.stormFlashTimer;
    _envLightInput.moonRestored = this.moonRestored;
    _envLightInput.windStrength = this.windStrength;
    _envLightInput.elapsed = elapsed;
    _envLightInput.reducedEffects = this.settings.reducedEffects;
    const envLight = computeEnvironmentLightEnvelope(_envLightInput, _envLightOut);
    this.moonKeyLight.intensity = 2.75 + envLight.moonKeyBoost;
    const nextDewEmissive = 0.34 + envLight.dewShimmerBoost;
    if (Math.abs(nextDewEmissive - this.lastAnchorDewEmissive) > 0.004) {
      this.lastAnchorDewEmissive = nextDewEmissive;
      this.world.anchorDewMat.emissiveIntensity = nextDewEmissive;
    }
    if (this.world.moonBeamsGroup.visible) {
      this.world.moonBeamMat.opacity = envLight.beamOpacity;
      this.world.moonBeamsGroup.rotation.z =
        Math.sin(elapsed * 0.24) * (0.008 + this.windStrength * 0.022);
    }

    if (this.world.mistInstances.visible) {
      const mistMat = this.world.mistInstances.material as THREE.MeshStandardMaterial;
      mistMat.opacity = 0.2 + Math.sin(elapsed * 0.55) * 0.035;
    }
    this.animateUspokh(elapsed);
    this.animateFloraAndCaches(rawDt, elapsed);
    this.animateRealmVistas(dt, elapsed);
    this.updateMotes(dt, elapsed);
    if (this.currentRealm === 'hollow') {
      this.updatePondRipples(dt);
    }
    this.updateWindStreaks(dt, elapsed);
    this.updateRainStreaks(dt);

    if (!this.isExpansionRealm() && this.world.lodRocks.length > 0 && _lastLodCamPos.distanceToSquared(this.camera.position) > 0.06) {
      _lastLodCamPos.copy(this.camera.position);
      for (let i = 0; i < this.world.lodRocks.length; i++) {
        this.world.lodRocks[i].update(this.camera);
      }
    }

    if (this.bokehPass?.enabled) {
      const spiderCamDist = this.camera.position.distanceTo(this.spiderPos);
      const targetFocus =
        this.screen === 'title'
          ? 7.2
          : computeMacroFocusDistance(
              spiderCamDist,
              this.nearestFlyCamDist,
              this.nearestFlyDist,
            );
      const focusUniform = (this.bokehPass.uniforms as Record<string, THREE.IUniform>)['focus'];
      if (focusUniform) {
        focusUniform.value += (targetFocus - (focusUniform.value as number)) * Math.min(1, dt * 8);
      }
    }

    if (this.screen !== 'playing') {
      this.sound.updateFlyBuzz({
        active: false,
        nearestDistance: Infinity,
        isCaught: false,
        elapsed,
      });
    }

    this.vfxFrameParity = (this.vfxFrameParity + 1) & 1023;

    if (!this.isSoftwareGl && this.renderer.shadowMap.enabled && !this.renderer.shadowMap.autoUpdate) {
      const interval = this.screen === 'title' ? 24 : 3;
      this.shadowFrameParity = (this.shadowFrameParity + 1) % interval;
      if (this.shadowFrameParity === 0) {
        this.renderer.shadowMap.needsUpdate = true;
      }
    }

    this.renderPondPlanarReflection();

    if (this.isSoftwareGl || !this.bloomPass.enabled) {
      this.renderer.render(this.scene, this.camera);
    } else {
      this.composer.render();
    }

    if (!this.isSoftwareGl && this.perfLevel < 3 && (this.screen === 'playing' || this.screen === 'title') && this.settings.graphics !== 'lowest') {
      this.perfFrameAccum += rawDt;
      this.perfFrameCount++;
      if (this.perfFrameCount >= 20) {
        const avgDt = this.perfFrameAccum / this.perfFrameCount;
        this.perfFrameAccum = 0;
        this.perfFrameCount = 0;
        if (this.perfLevel === 0 && avgDt > 0.036) {
          this.perfLevel = 1;
          this.world.pondWaterUniforms.uHasPlanarReflect.value = 0.0;
          if (this.bokehPass) this.bokehPass.enabled = false;
        } else if (this.perfLevel === 1 && avgDt > 0.044) {
          this.perfLevel = 2;
          if (this.ssaoPass) this.ssaoPass.enabled = false;
          this.world.applyQualityBudget(this.settings.graphics, 0.6);
        } else if (this.perfLevel === 2 && avgDt > 0.052) {
          this.perfLevel = 3;
          this.bloomPass.enabled = false;
          this.gradePass.enabled = false;
          this.moonKeyLight.castShadow = false;
          this.world.applyQualityBudget(this.settings.graphics, 0.45);
        }
      }
    }

    this.syncContainerDataset();

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      const rafId = requestAnimationFrame(this.tick);
      this.cancelFrameSchedule = () => cancelAnimationFrame(rafId);
    }
  };

  private wakeRenderLoop(): void {
    if (this.disposed) return;
    this.lastFrameMs = performance.now();
    this.cancelFrameSchedule?.();
    this.cancelFrameSchedule = null;
    const rafId = requestAnimationFrame(this.tick);
    this.cancelFrameSchedule = () => cancelAnimationFrame(rafId);
  }

  private afterDraw(cb: () => void): void {
    this.cancelFrameSchedule?.();
    this.cancelFrameSchedule = scheduleGpuAfterDraw(this.renderer, () => {
      this.cancelFrameSchedule = null;
      if (!this.disposed) cb();
    });
  }

  private surfaceHeightAt(x: number, z: number): number {
    return computeSurfaceHeight(x, z, this.getActiveColliders(), this.currentRealm);
  }

  private dampSpiderYawToward(targetYaw: number, speed: number, dt: number): void {
    _targetQuat.setFromAxisAngle(_upAxis, targetYaw);
    _currentQuat.setFromAxisAngle(_upAxis, this.spiderYaw);
    _currentQuat.slerp(_targetQuat, Math.min(1, dt * speed));
    _slerpEuler.setFromQuaternion(_currentQuat, 'YXZ');
    this.spiderYaw = _slerpEuler.y;
  }

  private stepSimulation(dt: number, elapsed: number): void {
    if (this.victoryDelayTimer > 0) {
      this.victoryDelayTimer -= dt;
      if (this.victoryDelayTimer <= 0) {
        this.victoryDelayTimer = -1;
        this.outcome = 'victory';
        this.screen = 'gameover';
        this.pausedNeedsRender = true;
        document.body.dataset.state = 'gameover';
        this.sound.silenceLoops();
        this.pushHud(true);
        return;
      }
    }

    if (this.epilogueTimer > 0) {
      this.epilogueTimer -= dt;
      if (this.epilogueTimer <= 0) {
        this.epilogueTimer = -1;
        this.chapter = 'victory';
        this.victoryDelayTimer = 0.8;
        this.setWhisper('queen', 'post_credits_queen', undefined, 8.0);
        this.pushHud(true);
      }
    }

    if (this.pendingChapterTransition) {
      this.pendingChapterTransition.timer -= dt;
      if (this.pendingChapterTransition.timer <= 0) {
        const nextChap = this.pendingChapterTransition.chapter;
        this.pendingChapterTransition = null;
        if (nextChap === 'ch4_winds') {
          this.spiderPos.set(0.4, groundHeightAt(0.4, -2.5, 'fields'), -2.5);
          this.enterChapter('ch4_winds', 'pavutin', 'act2_fields_enter');
        } else if (nextChap === 'ch7_dark_thicket') {
          this.spiderPos.set(-4.5, groundHeightAt(-4.5, -2.0, 'thicket'), -2.0);
          this.enterChapter('ch7_dark_thicket', 'pavutin', 'act3_darkness_sound');
        } else if (nextChap === 'ch8_wasp_nest') {
          this.spiderPos.set(-3.2, groundHeightAt(-3.2, 5.0, 'fortress'), 5.0);
          this.enterChapter('ch8_wasp_nest', 'pavutin', 'act3_queen_stirring');
        } else if (nextChap === 'ch10_sky_flight') {
          this.spiderPos.set(0.2, groundHeightAt(0.2, 2.0, 'sky'), 2.0);
          this.enterChapter('ch10_sky_flight', 'pavutin', 'act4_sky_launch');
        } else if (nextChap === 'epilogue') {
          this.spiderPos.set(0.4, groundHeightAt(0.4, 2.8, 'hollow'), 2.8);
          this.enterChapter('epilogue', 'moon', 'epilogue_peace');
        }
      }
    }

    const diffCfg = DIFFICULTY_CONFIGS[this.settings.difficulty];

    // 1. Weather cycle + Chapter 3 wind warning telegraph + Act II rain & Act IV storm
    this.weatherTimer += dt;
    if (this.chapter === 'ch3_great_pattern') {
      const period = 18;
      const cycle = this.weatherTimer % period;
      const calmThreshold = period * (1 - diffCfg.windGustDurationRatio);
      this.weather = cycle > calmThreshold ? 'gusty' : 'calm';
      this.windWarning = cycle > calmThreshold - 2.8 && cycle <= calmThreshold;
      this.windStrength =
        this.weather === 'gusty'
          ? 0.72 + Math.sin(elapsed * 3.2) * 0.18
          : this.windWarning
            ? 0.38 + Math.sin(elapsed * 2.1) * 0.08
            : 0.18 + Math.sin(elapsed * 1.1) * 0.06;
    } else if (this.currentAct === 'act2') {
      const period = 24;
      const cycle = this.weatherTimer % period;
      this.weather = cycle > 15.5 ? 'rainy' : cycle > 9.0 ? 'gusty' : 'calm';
      this.windWarning = cycle > 7.0 && cycle <= 9.0;
      this.windStrength = this.weather === 'gusty' ? 0.62 : this.weather === 'rainy' ? 0.42 : 0.2;
      this.act2WindAngleDeg = (this.act2WindAngleDeg + dt * 14) % 360;
      const nextWindDeg = Math.round(this.act2WindAngleDeg);
      if (nextWindDeg !== this.act2State.windDirDeg) {
        this.act2State.windDirDeg = nextWindDeg;
      }
    } else if (this.currentAct === 'act4' && !this.act4State.moonCaughtThread) {
      this.weather = 'stormy';
      this.windWarning = this.stormLightningTimer < 1.8;
      this.windStrength = 0.78 + Math.sin(elapsed * 2.8) * 0.14;
    } else if (this.currentAct === 'winter' && !this.winterState.winterPeaceUnlocked) {
      this.weather = 'gusty';
      this.windWarning = false;
      this.windStrength = 0.58 + Math.sin(elapsed * 2.0) * 0.14;
    } else {
      this.weather = 'calm';
      this.windWarning = false;
      this.windStrength = 0.15 + Math.sin(elapsed * 1.2) * 0.05;
    }
    this.sound.updateRainSound(
      this.screen === 'playing' && (this.weather === 'rainy' || this.weather === 'stormy'),
      this.weather === 'stormy',
    );

    // 2. Camera rotation & Locomotion (Keyboard bindings + Virtual Touch Stick)
    if (this.keys.has('KeyJ') || this.keys.has('ArrowLeft')) {
      this.camYaw += 1.9 * dt;
    }
    if (this.keys.has('KeyL') || this.keys.has('ArrowRight')) {
      this.camYaw -= 1.9 * dt;
    }

    let moveFwd = this.touchMoveVec.y;
    let moveRight = this.touchMoveVec.x;
    const b = this.settings.bindings;
    if (isAnyBindingHeld(this.keys, b, 'moveForward')) moveFwd += 1;
    if (isAnyBindingHeld(this.keys, b, 'moveBackward')) moveFwd -= 1;
    if (isAnyBindingHeld(this.keys, b, 'moveRight')) moveRight += 1;
    if (isAnyBindingHeld(this.keys, b, 'moveLeft')) moveRight -= 1;

    // Coyote & jump buffer timers
    if (this.isGrounded) {
      this.coyoteTimer = 0.11;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }
    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      this.tryExecuteJump();
    }

    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.dashTimer = Math.max(0, this.dashTimer - dt);
    this.dashIFrameTimer = Math.max(0, this.dashIFrameTimer - dt);
    this.shootRecoilTimer = Math.max(0, this.shootRecoilTimer - dt);
    this.fencingTimer = Math.max(0, this.fencingTimer - dt);
    this.parryDeflectCooldown = Math.max(0, this.parryDeflectCooldown - dt);
    this.waspPostDiveCooldown = Math.max(0, this.waspPostDiveCooldown - dt);
    this.waspHitInvulnTimer = Math.max(0, this.waspHitInvulnTimer - dt);
    this.snareDropCooldown = Math.max(0, this.snareDropCooldown - dt);

    let isMoving = false;
    this.isSprinting = false;
    this.isSwimming = false;
    this.currentMoveSpeed = 0;
    const spiderRadius = 0.42;
    this.cachedNearAnchor = this.findNearestAnchor(ANCHOR_INTERACT_RADIUS);
    const nextNearId = this.cachedNearAnchor ? this.cachedNearAnchor.id : null;
    if (nextNearId && nextNearId !== this.prevNearAnchorId) {
      this.sound.playAnchorProximityChime();
      if (this.cachedNearAnchor?.isGreatAnchor) {
        this.unlockGlossaryTerm('anchor');
        if (!this.seenTutorials.has('first_anchor')) {
          this.showTutorialOnce('first_anchor', 'uspokh', 5.8, 'anchor');
        } else {
          this.showActionToast('anchor_nearby', undefined, undefined, 2.5);
        }
      } else if (this.cachedNearAnchor?.isFrameNode && this.chapter === 'ch3_great_pattern') {
        this.showTutorialOnce('term_stov', 'uspokh', 5.4, 'stov');
      }
    }
    if (
      this.chapter === 'ch3_great_pattern' &&
      !this.seenTutorials.has('term_stov') &&
      this.spiderPos.x * this.spiderPos.x + (this.spiderPos.z + 13.5) * (this.spiderPos.z + 13.5) < 132.25
    ) {
      this.showTutorialOnce('term_stov', 'uspokh', 5.4, 'stov');
    }
    this.prevNearAnchorId = nextNearId;
    this.isSailGliding = false;
    let isTurningInPlace = false;
    if (this.grappleActive) {
      this.grappleProgress = Math.min(1, this.grappleProgress + dt * 2.4);
      const t = this.grappleProgress;
      const easedT = t * t * (3 - 2 * t);
      this.spiderPos.lerpVectors(this.grappleStart, this.grappleEnd, easedT);
      this.spiderPos.y += Math.sin(easedT * Math.PI) * 2.3;
      const gdx = this.grappleEnd.x - this.grappleStart.x;
      const gdz = this.grappleEnd.z - this.grappleStart.z;
      if (gdx * gdx + gdz * gdz > 0.01) {
        this.dampSpiderYawToward(Math.atan2(gdx, gdz), 16, dt);
      }
      this.isGrounded = false;
      this.isSprinting = true;
      this.onSilkBridge = false;
      if (t >= 1) {
        this.grappleActive = false;
        this.isSprinting = false;
        resolveObstacleCollisions(this.spiderPos, spiderRadius, this.getActiveColliders());
        this.spiderPos.y = this.surfaceHeightAt(this.spiderPos.x, this.spiderPos.z);
        this.isGrounded = true;
        this.applyActionFeedback(0.78, 0.22);
        this.sound.playLand();
        this.burstMotes(this.spiderPos, 8, 0.18);
      }
    } else {
      const prevX = this.spiderPos.x;
      const prevZ = this.spiderPos.z;
      const prevYawStep = this.spiderYaw;
      const fwdHeld = isAnyBindingHeld(this.keys, b, 'moveForward');
      const bwdHeld = isAnyBindingHeld(this.keys, b, 'moveBackward');
      const leftHeld = isAnyBindingHeld(this.keys, b, 'moveLeft');
      const rightHeld = isAnyBindingHeld(this.keys, b, 'moveRight');

      let hasWowTarget = false;
      if (this.currentTarget) {
        this.currentTarget.getWorldPosition(_targetWorldPos);
        _wowTargetPos2D.x = _targetWorldPos.x;
        _wowTargetPos2D.z = _targetWorldPos.z;
        hasWowTarget = true;
      }

      _wowSpiderPos2D.x = this.spiderPos.x;
      _wowSpiderPos2D.z = this.spiderPos.z;
      _wowTouchVec.x = this.touchMoveVec.x;
      _wowTouchVec.y = this.touchMoveVec.y;
      _wowInput.camYaw = this.camYaw;
      _wowInput.spiderYaw = this.spiderYaw;
      _wowInput.targetPos = hasWowTarget ? _wowTargetPos2D : null;
      _wowInput.isLeftMouseDown = this.isLeftMouseDown;
      _wowInput.isRightMouseDown = this.isRightMouseDown;
      _wowInput.moveForwardHeld = fwdHeld;
      _wowInput.moveBackwardHeld = bwdHeld;
      _wowInput.moveLeftHeld = leftHeld;
      _wowInput.moveRightHeld = rightHeld;
      _wowInput.dt = dt;
      const loc = computeWowCameraAndMovementStep(_wowInput, _wowOut);

      _wowForwardVec.set(loc.forwardX, 0, loc.forwardZ);
      _wowRightVec.crossVectors(_wowForwardVec, _upAxis);

      if (loc.targetFaceYaw !== null) {
        if (Math.abs(loc.targetFaceYaw - this.spiderYaw) > 0.0005) {
          this.dampSpiderYawToward(loc.targetFaceYaw, 12, dt);
        }
      } else {
        this.spiderYaw = loc.nextSpiderYaw;
      }

      if (!hasWowTarget && !this.isRightMouseDown && (leftHeld !== rightHeld)) {
        isTurningInPlace = true;
      }

      if (loc.moveScale > 0) {
        isMoving = true;
        this.isSprinting =
          this.dashTimer > 0 ||
          (this.isGrounded && isAnyBindingHeld(this.keys, b, 'dash') && !this.hiddenInNettle);
        const baseSpeed = this.hiddenInNettle
          ? 4.3
          : this.isGrounded
            ? this.isSprinting && this.dashTimer <= 0
              ? 7.35
              : 5.8
            : 6.1;
        const frostScale =
          this.currentAct === 'winter' ? computeFrostMoveScale(this.winterState.frostLevel) : 1.0;
        const speed = baseSpeed * computeSilkBridgeSpeedMult(this.onSilkBridge) * frostScale;
        this.spiderPos.x += loc.moveDirX * loc.moveScale * speed * dt;
        this.spiderPos.z += loc.moveDirZ * loc.moveScale * speed * dt;
      }

      if (this.dashTimer > 0) {
        isMoving = true;
        this.isSprinting = true;
        this.spiderPos.x += this.dashDir.x * 13.5 * dt;
        this.spiderPos.z += this.dashDir.y * 13.5 * dt;
      }

      if (this.knockbackVel.lengthSq() > 0.001) {
        this.spiderPos.x += this.knockbackVel.x * dt;
        this.spiderPos.z += this.knockbackVel.z * dt;
        this.knockbackVel.multiplyScalar(Math.exp(-6 * dt));
      }

      // Silk Sail airborne wind gliding when Jump is held in mid-air after unlocking Silk-Grapple
      if (!this.isGrounded) {
        _sailParams.canSail = !this.grappleActive && (this.hasGrapple || this.chapter === 'victory');
        _sailParams.isGrounded = this.isGrounded;
        _sailParams.jumpHeld = isAnyBindingHeld(this.keys, b, 'jump');
        _sailParams.velY = this.spiderVelY;
        _sailParams.weather = this.weather;
        _sailParams.windStrength = this.windStrength;
        _sailParams.dt = dt;
        const sailResult = computeSailGlideStep(_sailParams, _sailOut);
        if (sailResult.gliding) {
          this.isSailGliding = true;
          this.spiderVelY = sailResult.nextVelY;
          this.spiderPos.x += sailResult.windDriftX;
          this.spiderPos.z += sailResult.windDriftZ;
          if (this.currentAct === 'winter') {
            let nearUpdraft = false;
            for (let ui = 0; ui < WINTER_UPDRAFT_SPOTS.length; ui++) {
              const ux = this.spiderPos.x - WINTER_UPDRAFT_SPOTS[ui].x;
              const uz = this.spiderPos.z - WINTER_UPDRAFT_SPOTS[ui].z;
              if (ux * ux + uz * uz < 3.8 * 3.8) {
                nearUpdraft = true;
                break;
              }
            }
            const updraftLift = computeWinterSailUpdraft({
              isWinter: true,
              nearUpdraft,
              isSailGliding: true,
              windStrength: this.windStrength,
              dt,
            });
            if (updraftLift > 0) {
              this.spiderVelY = Math.min(5.2, this.spiderVelY + updraftLift * 2.4);
              if (!this.winterUpdraftHintShown) {
                this.winterUpdraftHintShown = true;
                this.setWhisper('pavutin', 'win_updraft_soar', undefined, 5.5);
              }
            }
          }
          if (!this.hasGlided) {
            this.hasGlided = true;
            this.burstMotes(this.spiderPos, 6, 0.16);
          }
          if (this.weather === 'gusty' && !this.shownGustLiftWhisper) {
            this.shownGustLiftWhisper = true;
            this.setWhisper('pavutin', 'sail_gust_lift', undefined, 5);
          }
        }
      }

      // Solid collision resolution against trees, rocks, boulders, and Old Stump
      resolveObstacleCollisions(this.spiderPos, spiderRadius, this.getActiveColliders());

      // Gravity, Grounding, Buoyant Pond Hydroplaning & Silk Tightrope Walking along elevated spun strands
      const groundY = this.surfaceHeightAt(this.spiderPos.x, this.spiderPos.z);
      const bridge = computeSilkBridgeHeight(
        this.spiderPos.x,
        this.spiderPos.z,
        this.spiderPos.y,
        this.strands,
        this.anchorPosMap,
        _bridgeOut,
      );
      this.isSwimming = isOverPondWater(
        this.spiderPos.x,
        this.spiderPos.z,
        this.currentRealm,
        bridge.height,
      );
      const waterSurfaceY = this.isSwimming ? POND_WATER_Y - 0.04 : groundY;
      const baseSurfaceY = this.isSwimming ? Math.max(groundY, waterSurfaceY) : groundY;
      const surfaceY = bridge.height !== null ? Math.max(baseSurfaceY, bridge.height) : baseSurfaceY;
      const wasGrounded = this.isGrounded;

      if (!this.isGrounded || this.spiderVelY > 0.05) {
        if (!this.isSailGliding) {
          this.spiderVelY -= 19.5 * dt;
        }
        this.spiderPos.y += this.spiderVelY * dt;
        if (this.spiderPos.y <= surfaceY) {
          this.spiderPos.y = surfaceY;
          if (!wasGrounded && this.spiderVelY < -2.2) {
            const impactSeverity = THREE.MathUtils.clamp((-this.spiderVelY - 2.2) / 11.5, 0, 1);
            this.spiderSquashY = this.isSwimming
              ? THREE.MathUtils.lerp(0.89, 0.76, impactSeverity)
              : THREE.MathUtils.lerp(0.86, 0.68, impactSeverity);
            const impactMotes = Math.round((this.isSwimming ? 5 : 3) + impactSeverity * 5);
            if (impactSeverity > 0.42 && !this.isSwimming && !this.settings.reducedEffects) {
              this.trauma = Math.max(this.trauma, 0.08 + impactSeverity * 0.14);
            }
            if (this.isSwimming) {
              this.sound.playSilkStep();
              this.burstMotes(this.spiderPos, impactMotes, 0.16);
            } else {
              this.sound.playLand();
              this.burstMotes(this.spiderPos, impactMotes, 0.11 + impactSeverity * 0.06);
            }
          }
          this.spiderVelY = 0;
          this.isGrounded = true;
          this.isSailGliding = false;
        }
      } else {
        if (this.spiderPos.y - surfaceY > 0.35) {
          this.isGrounded = false;
        } else {
          this.spiderPos.y = THREE.MathUtils.damp(this.spiderPos.y, surfaceY, 16, dt);
        }
      }

      if (this.isSwimming && this.isGrounded) {
        this.swimRippleTimer -= dt;
        const fastHydroplane = isMoving && (this.isSprinting || this.dashTimer > 0);
        if (this.swimRippleTimer <= 0 && (isMoving || Math.sin(elapsed * 2.5) > 0.85)) {
          this.swimRippleTimer = fastHydroplane ? 0.13 : isMoving ? 0.24 : 0.65;
          this.spawnPondRipple(this.spiderPos.x, this.spiderPos.z);
          const splashCount = fastHydroplane
            ? this.settings.reducedEffects
              ? 2
              : 5
            : isMoving
              ? 3
              : 1;
          this.burstMotes(this.spiderPos, splashCount, fastHydroplane ? 0.13 : 0.09);
        }
      }

      this.onSilkBridge =
        this.isGrounded && bridge.height !== null && bridge.height > baseSurfaceY + 0.12;
      if (this.onSilkBridge && !this.shownBridgeHint) {
        this.shownBridgeHint = true;
        this.setWhisper('pavutin', 'silk_bridge', undefined, 5.5);
      }

      const stepMovedDx = this.spiderPos.x - prevX;
      const stepMovedDz = this.spiderPos.z - prevZ;
      const stepMoved = Math.sqrt(stepMovedDx * stepMovedDx + stepMovedDz * stepMovedDz);
      let turnArc = this.spiderYaw - prevYawStep;
      while (turnArc > Math.PI) turnArc -= Math.PI * 2;
      while (turnArc < -Math.PI) turnArc += Math.PI * 2;
      const turnStride = isTurningInPlace && stepMoved < 0.005 ? Math.abs(turnArc) * 0.36 : 0;
      this.currentMoveSpeed = dt > 0.0005 ? stepMoved / dt : 0;

      if (this.isGrounded && (isMoving || isTurningInPlace)) {
        this.walkDistance += stepMoved + turnStride;
        const stepPhase = Math.floor(this.walkDistance * 2.75);
        if (stepPhase !== this.lastStepPhase) {
          this.lastStepPhase = stepPhase;
          if (this.onSilkBridge || this.isSwimming) {
            this.sound.playSilkStep();
            this.burstMotes(this.spiderPos, 2, 0.08);
          } else {
            this.sound.playGrassStep(this.hiddenInNettle, this.currentZone);
          }
        }
      }
    }

    // Advance pattern durability wear & calm moon-dew regeneration
    const windDecayScale = this.dewQuest.completed ? 0.65 : 1.0;
    if (stepPatternDurability(this.patterns, dt, this.weather === 'gusty', windDecayScale)) {
      this.patternById.clear();
      for (let i = 0; i < this.patterns.length; i++) {
        this.patternById.set(this.patterns[i].id, this.patterns[i]);
      }
    }
    _dewRegenParams.patterns = this.patterns;
    _dewRegenParams.dt = dt;
    _dewRegenParams.isCalm = this.weather === 'calm';
    _dewRegenParams.dewTempered = this.dewQuest.completed;
    _dewRegenParams.accumulator = this.dewRegenAccumulator;
    _dewRegenParams.silk = this.silk;
    _dewRegenParams.maxSilk = this.maxSilk;
    const dewRegen = stepWebDewRegeneration(_dewRegenParams, _dewRegenOut);
    this.dewRegenAccumulator = dewRegen.nextAccumulator;
    if (dewRegen.silkGained > 0) {
      this.silk = Math.min(this.maxSilk, this.silk + dewRegen.silkGained);
    }

    // 3. Location Zone & Nettle Stealth Cover (squared-distance check)
    let inNettle = false;
    for (let i = 0; i < this.world.nettleZones.length; i++) {
      const nz = this.world.nettleZones[i];
      const dx = this.spiderPos.x - nz.x;
      const dz = this.spiderPos.z - nz.z;
      if (dx * dx + dz * dz <= nz.radius * nz.radius) {
        inNettle = true;
        break;
      }
    }
    this.hiddenInNettle = inNettle;
    this.currentZone = detectLocationZone(
      this.spiderPos,
      this.world.nettleZones,
      this.currentRealm,
    );
    if (
      !this.visitedPondMirror &&
      this.currentZone === 'hollow'
    ) {
      const pdx = this.spiderPos.x + 10.2;
      const pdz = this.spiderPos.z + 0.6;
      if (pdx * pdx + pdz * pdz < 51.84) {
        this.visitedPondMirror = true;
      }
    }

    // 4. Chapter progression & Act II-IV Realm Simulations
    if (this.chapter === 'ch1_threads' && this.spiderPos.z < -8.5 && this.silk >= 50) {
      this.advanceToChapter2();
    }
    this.stepCampaignActs(dt, elapsed, isMoving);

    // 4b. Step Silk Echo-Silhouette decoy animation & timer
    const echoStep = stepSilkEcho(this.echoState, dt, _echoStepOut);
    this.echoState = echoStep.next;
    if (this.echoRig) {
      if (this.echoState.active && this.echoState.pos) {
        this.echoRig.root.visible = true;
        const fade = Math.min(1, this.echoState.remainingSec / 1.8);
        this.echoRig.glowMat.opacity = (0.68 + Math.sin(elapsed * 5.2) * 0.06) * fade;
        this.echoRig.glowMat.emissiveIntensity = 0.42 + Math.sin(elapsed * 6.4) * 0.1;
        this.echoRig.auraMat.opacity = (0.06 + Math.sin(elapsed * 4.5) * 0.02) * fade;
        this.echoRig.echoLight.intensity = (0.45 + Math.sin(elapsed * 5.2) * 0.1) * fade;
        const ringWave = (elapsed * 1.15) % 1;
        this.echoRig.pulseRing.scale.setScalar(0.85 + ringWave * 1.55);
        this.echoRig.pulseRing.rotation.y = elapsed * 0.65;
        this.echoRig.ringMat.opacity = (1 - ringWave) * 0.58 * fade;
        this.echoRig.body.position.y = Math.sin(elapsed * 3.4) * 0.045;
        if (this.echoRig.echoTimeUniform) {
          this.echoRig.echoTimeUniform.value = elapsed;
        }
        if (this.echoRig.orbitalFilaments) {
          this.echoRig.orbitalFilaments.rotation.y = elapsed * 1.85;
          this.echoRig.orbitalFilaments.rotation.z = Math.sin(elapsed * 1.4) * 0.14;
        }
        if (this.echoRig.crownSigil) {
          this.echoRig.crownSigil.rotation.y = -elapsed * 1.25;
          this.echoRig.crownSigil.position.y = 0.56 + Math.sin(elapsed * 4.2) * 0.025;
        }
        if (this.echoRig.legHips) {
          for (let hi = 0; hi < this.echoRig.legHips.length; hi++) {
            const pair = hi >> 1;
            const sideSign = (hi & 1) === 0 ? -1 : 1;
            this.echoRig.legHips[hi].rotation.z =
              sideSign * Math.sin(elapsed * 3.8 + pair * 0.9) * 0.065;
          }
        }
      } else {
        this.echoRig.root.visible = false;
        this.echoRig.echoLight.intensity = 0;
        this.echoLureCountedForCurrent = false;
      }
    }

    // 4c. Moon-Buds bloom, Root Caches discovery, and Silk Resonance cadence
    this.resonanceState = stepSilkResonance(this.resonanceState, dt);

    _moonBudParams.current = this.moonBudsState;
    _moonBudParams.spiderPos = this.spiderPos;
    const budProxRes = stepMoonBuds(_moonBudParams, _moonBudOut);
    if (budProxRes.newlyBloomedSpots.length > 0) {
      this.moonBudsState = budProxRes.next;
      this.silk = Math.min(this.maxSilk, this.silk + budProxRes.silkReward);
      this.sound.playBloomChime();
      for (const bSpot of budProxRes.newlyBloomedSpots) {
        this.burstMotes(_v1.set(bSpot.x, groundHeightAt(bSpot.x, bSpot.z) + 0.35, bSpot.z), 12, 0.24);
      }
      this.setWhisper(
        'pavutin',
        'moon_bud_bloom',
        {
          count: this.moonBudsState.bloomedIds.length,
          total: this.moonBudsState.totalCount,
          amount: budProxRes.silkReward,
        },
        4.4,
      );
      _guardQuestParams.current = this.guardianQuest;
      _guardQuestParams.wovenShape = null;
      _guardQuestParams.totalPatterns = this.patterns.length;
      _guardQuestParams.moonBudsCount = this.moonBudsState.bloomedIds.length;
      const guardStep = stepGuardianResonanceQuest(_guardQuestParams, _guardQuestOut);
      if (guardStep.justCompleted) {
        this.guardianQuest = guardStep.next;
        this.silk = Math.min(this.maxSilk, this.silk + guardStep.silkReward);
        this.sound.playLunarTriumph();
        this.burstMotes(this.spiderPos, 28, 0.36);
        this.setWhisper(
          'moon',
          'guardian_resonance_complete',
          { amount: guardStep.silkReward },
          7.0,
          'unlock',
        );
      }
      this.pushHud(true);
    }

    _mothMemParams.current = this.mothMemory;
    _mothMemParams.spiderPos = this.spiderPos;
    const mothRes = stepMothMemoryQuest(_mothMemParams, _mothMemOut);
    if (mothRes.newlyFoundSpots.length > 0) {
      this.mothMemory = mothRes.next;
      this.silk = Math.min(this.maxSilk, this.silk + mothRes.silkReward);
      if (mothRes.composureReward > 0) {
        this.composure = Math.min(this.maxComposure, this.composure + mothRes.composureReward);
      }
      if (mothRes.justCompleted) {
        this.sound.playLunarTriumph();
        this.burstMotes(this.spiderPos, 30, 0.4);
        this.setWhisper('moon', 'moth_quest_complete', { amount: mothRes.silkReward }, 7.0, 'unlock');
      } else {
        this.sound.playBloomChime();
        this.burstMotes(this.spiderPos, 18, 0.28);
        this.setWhisper(
          'pavutin',
          'moth_cocoon_found',
          {
            count: this.mothMemory.foundIds.length,
            total: this.mothMemory.totalCount,
            amount: mothRes.silkReward,
          },
          6.0,
        );
      }
      this.pushHud(true);
    }

    _rootCacheParams.current = this.rootCacheQuest;
    _rootCacheParams.spiderPos = this.spiderPos;
    const cacheRes = stepRootCacheQuest(_rootCacheParams, _rootCacheOut);
    if (cacheRes.newlyFoundSpots.length > 0) {
      this.rootCacheQuest = cacheRes.next;
      this.silk = Math.min(this.maxSilk, this.silk + cacheRes.silkReward);
      if (cacheRes.composureReward > 0) {
        this.composure = Math.min(this.maxComposure, this.composure + cacheRes.composureReward);
      }
      if (cacheRes.justCompleted) {
        this.sound.playLunarTriumph();
        this.burstMotes(this.spiderPos, 28, 0.38);
        this.setWhisper('uspokh', 'root_cache_complete', { amount: cacheRes.silkReward }, 7.0, 'unlock');
      } else {
        this.sound.playCacheDiscovered();
        this.burstMotes(this.spiderPos, 16, 0.28);
        this.setWhisper(
          'uspokh',
          'root_cache_found',
          {
            count: this.rootCacheQuest.foundIds.length,
            total: this.rootCacheQuest.totalCount,
            amount: cacheRes.silkReward,
          },
          5.2,
        );
      }
      this.pushHud(true);
    }

    // 5. Fear (with Moon-Bud & Guardian Resonance calm dampening) & Wasp AI
    const budCalmScale =
      computeMoonBudFearDampening(this.spiderPos, this.moonBudsState.bloomedIds) *
      (this.guardianQuest.completed ? 0.85 : 1.0);
    this.nearMoonBudCalm = budCalmScale < 0.99;
    _fearParams.spiderPos = this.spiderPos;
    _fearParams.waspPos = this.waspPos;
    _fearParams.waspState = this.waspState;
    _fearParams.isHiddenInNettle = this.hiddenInNettle;
    _fearParams.isMoving = isMoving;
    _fearParams.windStrength = this.windStrength;
    const fearState = computeFearState(_fearParams, _fearOut);
    this.fear = Math.round(fearState.intensity * budCalmScale * 100);

    // 5b. Sound-Weave in the Mist acoustic perception tuning
    _acousticParams.current = this.acousticTrial;
    _acousticParams.dt = dt;
    _acousticParams.zone = this.currentZone;
    _acousticParams.isMoving = isMoving;
    _acousticParams.isGrounded = this.isGrounded;
    _acousticParams.windWarning = this.windWarning;
    _acousticParams.fearIntensity = fearState.intensity;
    const acousticStep = stepAcousticTrial(_acousticParams, _acousticOut);
    this.acousticTrial = acousticStep.next;
    if (acousticStep.justAttuned) {
      this.sound.playAcousticPing();
      this.burstMotes(this.spiderPos, 16, 0.3);
      this.setWhisper('pavutin', 'acoustic_attuned', undefined, 5.5);
    }

    // Passive calm composure recovery while safely hidden or out of danger
    const underSnagCover =
      !isMoving &&
      Math.abs(this.spiderPos.x) < 4.3 &&
      Math.abs(this.spiderPos.z - 0.3) < 1.35 &&
      this.spiderPos.y < 1.05;
    if (
      this.waspState !== 'dive' &&
      this.fear < 14 &&
      this.composure < this.maxComposure
    ) {
      this.calmRegenTimer += dt * (inNettle || underSnagCover ? 1.5 : 1.0);
      if (this.calmRegenTimer >= 18) {
        this.composure = Math.min(this.maxComposure, this.composure + 1);
        this.calmRegenTimer = 0;
        this.pushHud(true);
      }
    } else if (this.waspState === 'dive') {
      this.calmRegenTimer = 0;
    }

    let patternDecoy: Vec3 | null = null;
    for (let i = 0; i < this.patterns.length; i++) {
      if (this.patterns[i].shape === 'decoy') {
        patternDecoy = this.patterns[i].center;
        break;
      }
    }
    const echoDecoy = this.echoState.active && this.echoState.pos ? this.echoState.pos : null;
    const nearestDecoy = patternDecoy ?? echoDecoy;
    const prevWaspState = this.waspState;
    const isDodging =
      this.dashIFrameTimer > 0 ||
      (!this.isGrounded && this.spiderPos.y > this.waspPos.y + 0.45);
    if (
      this.chapter === 'ch2_wasp' &&
      this.waspState !== 'absent' &&
      this.waspState !== 'departed'
    ) {
      this.ch2ChaseElapsed += dt;
    }
    _waspAiParams.state = this.waspState;
    _waspAiParams.stateTimer = this.waspTimer;
    _waspAiParams.dt = dt;
    _waspAiParams.spiderPos = this.spiderPos;
    _waspAiParams.waspPos = this.waspPos;
    _waspAiParams.isHiddenInNettle = this.hiddenInNettle;
    _waspAiParams.isMoving = isMoving;
    _waspAiParams.isDodging = isDodging;
    _waspAiParams.leafRippleRisk = fearState.leafRippleRisk;
    _waspAiParams.nearestDecoyPos = nearestDecoy;
    _waspAiParams.chapter = this.chapter;
    _waspAiParams.detectionScale = diffCfg.waspDetectionScale;
    _waspAiParams.diveHitCommitted = this.waspDiveHitCommitted;
    _waspAiParams.postDiveCooldown = this.waspPostDiveCooldown;
    _waspAiParams.diveTargetPos = this.waspState === 'dive' ? this.waspDiveTarget : null;
    _waspAiParams.ch2ChaseElapsed = this.ch2ChaseElapsed;
    const aiStep = stepWaspAI(_waspAiParams, _waspAiOut);
    this.waspState = aiStep.nextState;
    this.waspTimer = aiStep.nextTimer;

    if (prevWaspState !== this.waspState) {
      this.onWaspStateChanged(prevWaspState, this.waspState, isMoving);
    }
    if (this.chapter === 'ch2_wasp' && this.waspState === 'departed') {
      this.ch2DepartedConfirmTimer += dt;
    } else {
      this.ch2DepartedConfirmTimer = 0;
    }
    _ch2CompleteInput.chapter = this.chapter;
    _ch2CompleteInput.hasGrapple = this.hasGrapple;
    _ch2CompleteInput.waspState = this.waspState;
    _ch2CompleteInput.departedElapsedSec = this.ch2DepartedConfirmTimer;
    if (shouldTriggerCh2Completion(_ch2CompleteInput)) {
      this.completeChapter2Transition();
    }
    if (this.waspState === 'lured' && !patternDecoy && echoDecoy && !this.echoLureCountedForCurrent) {
      this.echoLureCountedForCurrent = true;
      const qRes = stepEchoQuestOnLure(this.echoQuest);
      this.echoQuest = qRes.next;
      if (qRes.justCompleted) {
        this.silk = Math.min(this.maxSilk, this.silk + 25);
        this.sound.playLunarTriumph();
        this.setWhisper('uspokh', 'echo_quest_complete', undefined, 7.0, 'unlock');
      } else if (qRes.progressed) {
        this.setWhisper(
          'pavutin',
          'silk_echo_lured',
          { count: this.echoQuest.luresCount, total: this.echoQuest.goalLures },
          6.0,
          'combat',
        );
      }
    }
    if (aiStep.dodgedDive) {
      this.waspPostDiveCooldown = 4.2;
      this.silk = Math.min(this.maxSilk, this.silk + 5);
      this.setWhisper('pavutin', 'wasp_dodged', undefined, 6.0, 'combat');
      this.burstMotes(this.spiderPos, 8, 0.2);
    }
    if (
      this.fencingTimer > 0 &&
      this.parryDeflectCooldown <= 0 &&
      (this.waspState === 'dive' || this.waspState === 'investigate') &&
      this.waspPos.distanceToSquared(this.spiderPos) < 2.65 * 2.65
    ) {
      this.parryDeflectCooldown = 1.4;
      this.waspHitInvulnTimer = Math.max(this.waspHitInvulnTimer, 2.0);
      this.waspPostDiveCooldown = 4.5;
      this.waspDiveHitCommitted = true;
      this.waspState = 'patrol';
      this.waspTimer = 0;
      this.onWaspStateChanged(prevWaspState, 'patrol', isMoving);
      this.hitstopTimer = this.settings.reducedEffects ? 0 : 0.085;
      if (!this.settings.reducedEffects) {
        this.trauma = Math.min(1, this.trauma + 0.65);
      }
      _v1.subVectors(this.waspPos, this.spiderPos).setY(0).normalize();
      this.waspPos.addScaledVector(_v1, 2.4);
      this.waspPos.y += 1.4;
      this.silk = Math.min(this.maxSilk, this.silk + 6);
      this.sound.playAnchorLockChime(3);
      this.burstMotes(this.waspPos, 18, 0.32);
      this.setWhisper('pavutin', 'wasp_dodged', undefined, 5.5, 'combat');
    }

    if (aiStep.triggeredDiveHit && this.waspHitInvulnTimer <= 0) {
      this.waspDiveHitCommitted = true;
      this.waspHitInvulnTimer = 2.6;
      this.waspPostDiveCooldown = 4.2;
      this.onWaspKnocksPavutin();
    }

    this.waspWebSlowTimer = Math.max(0, this.waspWebSlowTimer - dt);
    if (
      this.waspState !== 'absent' &&
      this.waspState !== 'departed' &&
      this.waspState !== 'lured' &&
      this.waspWebSlowTimer <= 0 &&
      isWaspSnaredInWeb(this.waspPos, this.patterns)
    ) {
      this.waspWebSlowTimer = 4.5;
      this.hitstopTimer = this.settings.reducedEffects ? 0 : 0.06;
      if (!this.settings.reducedEffects) {
        this.trauma = Math.min(1, this.trauma + 0.34);
      }
      this.sound.playSilkPluck(2.2);
      if (this.snareDropCooldown <= 0) {
        this.snareDropCooldown = 7.0;
        this.silk = Math.min(this.maxSilk, this.silk + 6);
        this.burstMotes(this.waspPos, 12, 0.25);
        this.setWhisper('pavutin', 'snare_silk_drop', undefined, 4.2);
      } else {
        this.burstMotes(this.waspPos, 8, 0.22);
        this.setWhisper('pavutin', 'wasp_web_snared', undefined, 3.8);
      }
    }

    const waspActive = this.waspState !== 'absent' && this.waspState !== 'departed';
    const effectiveWaspSpeed =
      diffCfg.waspSpeedScale * (this.waspWebSlowTimer > 0 ? 0.64 : 1.0);
    this.stepWaspMotion(dt, elapsed, nearestDecoy, effectiveWaspSpeed);
    this.sound.updateWaspBuzz({
      active: waspActive,
      distance: waspActive ? this.waspPos.distanceTo(this.spiderPos) : 999,
      hiddenInNettle: this.hiddenInNettle,
      hearingMultiplier: fearState.hearingMultiplier,
      isDiving: this.waspState === 'dive',
    });

    // 6. Flies AI & Flight Wings + Combat Stance / Spatial Fly Buzz
    this.stepFlies(dt, elapsed);

    let closestFlyDistSq = Infinity;
    let closestFlyCamD: number | null = null;
    let closestCaught = false;
    for (let i = 0; i < this.flies.length; i++) {
      const f = this.flies[i];
      const dSq = f.pos.distanceToSquared(this.spiderPos);
      if (dSq < closestFlyDistSq) {
        closestFlyDistSq = dSq;
        closestFlyCamD = this.camera.position.distanceTo(f.pos);
        closestCaught = Boolean(f.caughtPatternId);
      }
    }
    this.nearestFlyDist = closestFlyDistSq < Infinity ? Math.sqrt(closestFlyDistSq) : Infinity;
    this.nearestFlyCamDist = closestFlyCamD;
    this.nearestFlyCaught = closestCaught;

    const targetCombat = computeCombatStanceBlend(this.nearestFlyDist, this.isGrounded);
    this.combatStanceBlend = THREE.MathUtils.damp(this.combatStanceBlend, targetCombat, 9.5, dt);

    this.sound.updateFlyBuzz({
      active: true,
      nearestDistance: this.nearestFlyDist,
      isCaught: this.nearestFlyCaught,
      elapsed,
    });

    // 7. Aerodynamic near-miss wake + Animate Pavutin 8-leg rig + squash/stretch
    _airWakeParams.spiderPos.x = this.spiderPos.x;
    _airWakeParams.spiderPos.y = this.spiderPos.y;
    _airWakeParams.spiderPos.z = this.spiderPos.z;
    _airWakeParams.waspPos.x = this.waspPos.x;
    _airWakeParams.waspPos.y = this.waspPos.y;
    _airWakeParams.waspPos.z = this.waspPos.z;
    _airWakeParams.waspActive = this.waspState === 'dive' || this.waspState === 'investigate';
    _airWakeParams.mowerPos.x = this.act2State.mowerPos.x;
    _airWakeParams.mowerPos.y = this.act2State.mowerPos.y;
    _airWakeParams.mowerPos.z = this.act2State.mowerPos.z;
    _airWakeParams.mowerActive =
      this.currentAct === 'act2' && !this.act2State.mowerStalledInDitch;
    _airWakeParams.bootActive = this.chapter === 'ch5_verzil';
    _airWakeParams.reducedEffects = this.settings.reducedEffects;
    const airWake = computeNearMissAirWake(_airWakeParams, _airWakeOut);
    this.nearMissAirWake = THREE.MathUtils.damp(
      this.nearMissAirWake,
      airWake.clothWake,
      10,
      dt,
    );
    if (airWake.cameraTraumaFloor > this.trauma) {
      this.trauma = airWake.cameraTraumaFloor;
    }

    this.animatePavutin(dt, elapsed, isMoving || isTurningInPlace);

    // 8. Targeting spores & trailing spinneret filament
    this.updateTargetingVisuals(elapsed);
    this.trauma = Math.max(0, this.trauma - dt * 1.4);

    // 9. Gentle pulse on active twig dewdrop (instanced single draw call)
    const activeIdx = this.activeThreadFrom
      ? (this.world.anchorIndexById.get(this.activeThreadFrom.id) ?? -1)
      : -1;
    const dewMats = this.world.anchorDewInst.instanceMatrix.array as Float32Array;
    const dewCols = this.world.anchorDewInst.instanceColor
      ? (this.world.anchorDewInst.instanceColor.array as Float32Array)
      : null;
    if (this.prevActiveDewIdx !== -1 && this.prevActiveDewIdx !== activeIdx) {
      const prevA = this.world.anchors[this.prevActiveDewIdx];
      const base = this.prevActiveDewIdx * 16;
      dewMats[base] = 0.88;
      dewMats[base + 1] = 0;
      dewMats[base + 2] = 0;
      dewMats[base + 3] = 0;
      dewMats[base + 4] = 0;
      dewMats[base + 5] = 1.32;
      dewMats[base + 6] = 0;
      dewMats[base + 7] = 0;
      dewMats[base + 8] = 0;
      dewMats[base + 9] = 0;
      dewMats[base + 10] = 0.88;
      dewMats[base + 11] = 0;
      dewMats[base + 12] = prevA.position.x;
      dewMats[base + 13] = prevA.position.y - 0.015;
      dewMats[base + 14] = prevA.position.z;
      dewMats[base + 15] = 1;
      this.world.anchorDewInst.instanceMatrix.needsUpdate = true;
      if (dewCols) {
        _dewTint.setHex(prevA.isGreatAnchor ? 0xdff4ff : prevA.isFrameNode ? 0xb4dcff : 0x89bce6);
        const cBase = this.prevActiveDewIdx * 3;
        dewCols[cBase] = _dewTint.r;
        dewCols[cBase + 1] = _dewTint.g;
        dewCols[cBase + 2] = _dewTint.b;
        this.world.anchorDewInst.instanceColor!.needsUpdate = true;
      }
    }
    if (activeIdx !== -1) {
      const actA = this.world.anchors[activeIdx];
      const pulse = 1.32 + Math.sin(elapsed * 5) * 0.14;
      const base = activeIdx * 16;
      dewMats[base] = 0.88 * pulse;
      dewMats[base + 1] = 0;
      dewMats[base + 2] = 0;
      dewMats[base + 3] = 0;
      dewMats[base + 4] = 0;
      dewMats[base + 5] = 1.32 * pulse;
      dewMats[base + 6] = 0;
      dewMats[base + 7] = 0;
      dewMats[base + 8] = 0;
      dewMats[base + 9] = 0;
      dewMats[base + 10] = 0.88 * pulse;
      dewMats[base + 11] = 0;
      dewMats[base + 12] = actA.position.x;
      dewMats[base + 13] = actA.position.y - 0.015;
      dewMats[base + 14] = actA.position.z;
      dewMats[base + 15] = 1;
      this.world.anchorDewInst.instanceMatrix.needsUpdate = true;
      if (dewCols && this.prevActiveDewIdx !== activeIdx) {
        const cBase = activeIdx * 3;
        dewCols[cBase] = 1;
        dewCols[cBase + 1] = 1;
        dewCols[cBase + 2] = 1;
        this.world.anchorDewInst.instanceColor!.needsUpdate = true;
      }
    }
    this.prevActiveDewIdx = activeIdx;

    if (elapsed - this.lastHudPush > 0.28) {
      this.pushHud(false);
    }
  }

  private completeChapter2Transition(): void {
    if (this.chapter !== 'ch2_wasp') return;
    const idx = this.patterns.findIndex((p) => p.shape === 'decoy');
    if (idx !== -1) {
      const [removed] = this.patterns.splice(idx, 1);
      if (removed) this.patternById.delete(removed.id);
    }
    this.hasGrapple = true;
    this.chapter = 'ch3_great_pattern';
    this.ch2DepartedConfirmTimer = 0;
    this.ch2TransitionBannerTimer = this.ch2TransitionBannerTotal;
    this.wasp.root.visible = false;
    this.unlockGlossaryTerm('decoy_web');
    this.seenTutorials.add('wasp_departed');
    this.sound.playLunarTriumph();
    this.burstMotes(this.spiderPos, 24, 0.36);
    this.setWhisper('uspokh', 'wasp_departed_grapple', undefined, 9.5, 'unlock');
    this.pushHud(true);
  }

  private onWaspStateChanged(prev: WaspState, next: WaspState, isMoving = false): void {
    if (next === 'perch') {
      this.setWhisper('uspokh', 'wasp_perch', undefined, 6.5, 'combat');
      if (this.chapter === 'ch2_wasp') {
        this.showTutorialOnce('wasp_perched', 'uspokh', 6.0, 'decoy_web');
      }
    } else if (next === 'lured') {
      this.setWhisper('pavutin', 'wasp_lured', undefined, 6.0, 'combat');
      this.unlockGlossaryTerm('decoy_web');
      this.showActionToast('wasp_decoy_hit', undefined, undefined, 3.4);
    } else if (next === 'departed') {
      if (this.chapter === 'ch2_wasp') {
        this.ch2DepartedConfirmTimer = 0;
        this.setWhisper('pavutin', 'wasp_departed_quick', undefined, 6.0, 'combat');
      } else {
        const idx = this.patterns.findIndex((p) => p.shape === 'decoy');
        if (idx !== -1) {
          const [removed] = this.patterns.splice(idx, 1);
          if (removed) this.patternById.delete(removed.id);
        }
        this.setWhisper('pavutin', 'wasp_departed_quick', undefined, 6.0, 'combat');
      }
    } else if (next === 'investigate') {
      if (!this.shownStillStealthHint) {
        this.shownStillStealthHint = true;
        this.setWhisper('uspokh', 'still_stealth', undefined, 6.5, 'combat');
      } else {
        this.setWhisper('pavutin', 'wasp_investigate', undefined, 6.0, 'combat');
      }
    } else if (next === 'dive') {
      this.waspDiveTarget.copy(this.spiderPos);
      this.waspDiveHitCommitted = false;
      this.sound.playWaspDiveTelegraph();
    } else if (next === 'patrol' && prev === 'investigate' && (!isMoving || this.hiddenInNettle)) {
      this.setWhisper('pavutin', 'wasp_lost_sight', undefined, 6.0, 'combat');
    }
    this.wasp.root.visible =
      next !== 'absent' && (next !== 'departed' || this.chapter === 'ch2_wasp');
  }

  private onWaspKnocksPavutin(): void {
    this.hitstopTimer = this.settings.reducedEffects ? 0 : 0.09;
    this.trauma = this.settings.reducedEffects ? 0 : 0.85;
    this.composure = Math.max(0, this.composure - 1);
    this.activeThreadFrom = null;
    this.trailingFilamentMesh.visible = false;
    this.sound.playSnapWarning();

    _v1
      .subVectors(this.spiderPos, this.waspPos)
      .setY(0)
      .normalize()
      .multiplyScalar(7.5);
    this.knockbackVel.copy(_v1);

    const outcome = resolveOutcome({
      chapter: this.chapter,
      composure: this.composure,
    });
    if (outcome === 'retreat') {
      this.outcome = 'retreat';
      this.screen = 'gameover';
      this.pausedNeedsRender = true;
      document.body.dataset.state = 'gameover';
      this.sound.silenceLoops();
    } else {
      this.setWhisper('uspokh', 'wasp_knockback', undefined, 5);
    }
    this.pushHud(true);
  }

  private stepWaspMotion(
    dt: number,
    elapsed: number,
    nearestDecoy: Vec3 | null,
    speedScale: number,
  ): void {
    if (this.waspState === 'departed' && this.chapter === 'ch2_wasp' && !this.hasGrapple) {
      this.wasp.root.visible = true;
      this.waspPos.x += 1.6 * dt;
      this.waspPos.y += 4.2 * dt;
      this.waspPos.z -= 3.4 * dt;
      this.wasp.root.position.copy(this.waspPos);
      this.wasp.root.rotation.y = Math.atan2(1.6, -3.4);
      const departStroke = Math.sin(elapsed * 64) * 0.58;
      this.wasp.forewings[0].rotation.y = departStroke;
      this.wasp.forewings[1].rotation.y = -departStroke;
      this.wasp.hindwings[0].rotation.y = departStroke * 0.85;
      this.wasp.hindwings[1].rotation.y = -departStroke * 0.85;
      return;
    }
    if (this.waspState === 'absent' || this.waspState === 'departed') {
      this.wasp.root.visible = false;
      return;
    }
    this.wasp.root.visible = true;

    const target = _v1;
    if (this.waspState === 'patrol') {
      this.waspAngle += dt * 0.42 * speedScale;
      const isCh3Pattern = this.chapter === 'ch3_great_pattern';
      const centerX = isCh3Pattern ? 6.5 : 3.5;
      const centerZ = isCh3Pattern ? -8.5 : -4.5;
      const centerGroundY = isCh3Pattern ? WASP_PATROL_CENTER_CH3_Y : WASP_PATROL_CENTER_CH2_Y;
      target.set(
        centerX + Math.cos(this.waspAngle) * 7.2,
        centerGroundY + 2.8 + Math.sin(elapsed * 2.1) * 0.35,
        centerZ + Math.sin(this.waspAngle * 1.2) * 6.5,
      );
    } else if (this.waspState === 'perch') {
      target.set(3.8, WASP_PERCH_Y + 2.4, -5.5);
    } else if (this.waspState === 'lured' && nearestDecoy) {
      target.set(
        nearestDecoy.x,
        nearestDecoy.y + 1.15 + Math.sin(elapsed * 4) * 0.15,
        nearestDecoy.z,
      );
    } else if (this.waspState === 'investigate') {
      target.set(
        this.spiderPos.x + Math.sin(elapsed * 2) * 1.4,
        this.spiderPos.y + 2.1,
        this.spiderPos.z + Math.cos(elapsed * 2) * 1.4,
      );
    } else if (this.waspState === 'dive') {
      if (this.waspTimer < 0.58) {
        // Hover lock-on windup high above the committed target point
        target.set(
          this.waspDiveTarget.x,
          this.waspDiveTarget.y + 2.55,
          this.waspDiveTarget.z,
        );
      } else {
        // Committed swoop toward the telegraphed impact point
        target.set(
          this.waspDiveTarget.x,
          this.waspDiveTarget.y + 0.55,
          this.waspDiveTarget.z,
        );
      }
    }

    _v2.subVectors(target, this.waspPos);
    const dist = _v2.length();
    if (dist > 0.05) {
      _v2.normalize();
      const speed =
        (this.waspState === 'dive'
          ? this.waspTimer < 0.58
            ? 6.4
            : 12.2
          : 5.4) * speedScale;
      this.waspPos.addScaledVector(_v2, Math.min(dist, speed * dt));
      this.wasp.root.rotation.y = Math.atan2(_v2.x, _v2.z);
    }
    this.wasp.root.position.copy(this.waspPos);

    // Figure-8 wing stroke + iridescent flight blur fans + abdomen & antennae animation
    const isPerched = this.waspState === 'perch';
    const isDiving = this.waspState === 'dive';
    const strokeFreq = isDiving ? 72 : isPerched ? 12 : 56;
    const strokeAmp = isPerched ? 0.08 : isDiving ? 0.65 : 0.52;
    const stroke = Math.sin(elapsed * strokeFreq) * strokeAmp;
    const pitchTwist = Math.cos(elapsed * strokeFreq) * (isPerched ? 0.04 : 0.36);

    this.wasp.forewings[0].rotation.y = stroke;
    this.wasp.forewings[1].rotation.y = -stroke;
    this.wasp.forewings[0].rotation.x = -Math.PI / 2 + pitchTwist;
    this.wasp.forewings[1].rotation.x = -Math.PI / 2 + pitchTwist;

    this.wasp.hindwings[0].rotation.y = stroke * 0.85;
    this.wasp.hindwings[1].rotation.y = -stroke * 0.85;
    this.wasp.hindwings[0].rotation.x = -Math.PI / 2 + pitchTwist * 0.72;
    this.wasp.hindwings[1].rotation.x = -Math.PI / 2 + pitchTwist * 0.72;

    this.wasp.blurFans[0].visible = !isPerched;
    this.wasp.blurFans[1].visible = !isPerched;
    if (!isPerched) {
      this.wasp.blurMat.opacity = 0.25 + Math.abs(Math.cos(elapsed * 32)) * 0.22;
    }

    const wingEmissive = isDiving
      ? 0xc43a18
      : this.waspState === 'investigate'
        ? 0x9c5a18
        : 0x5c441c;
    if (wingEmissive !== this.lastWaspWingEmissiveHex) {
      this.lastWaspWingEmissiveHex = wingEmissive;
      this.wasp.wingMat.emissive.setHex(wingEmissive);
      this.wasp.blurMat.emissive.setHex(wingEmissive);
    }

    // Articulated head aim, leg flight-tuck, body roll & venom gaster kinematics with inertial damping
    const headDx = this.spiderPos.x - this.waspPos.x;
    const headDz = this.spiderPos.z - this.waspPos.z;
    const waspLookYaw = Math.atan2(headDx, headDz);
    let relHeadYaw = waspLookYaw - this.wasp.root.rotation.y;
    while (relHeadYaw > Math.PI) relHeadYaw -= Math.PI * 2;
    while (relHeadYaw < -Math.PI) relHeadYaw += Math.PI * 2;
    const waspHoriz = Math.max(0.4, Math.sqrt(headDx * headDx + headDz * headDz));
    const relHeadPitch = Math.atan2(this.spiderPos.y - this.waspPos.y, waspHoriz);

    _npcKinInput.elapsed = elapsed;
    _npcKinInput.state = this.waspState;
    _npcKinInput.headTargetRelYaw = relHeadYaw;
    _npcKinInput.headTargetRelPitch = relHeadPitch;
    _npcKinInput.verzilStridePhase = this.verzilBootTimer;
    _npcKinInput.windStrength = this.windStrength;
    const npcKin = computeNpcKinematics(_npcKinInput, _npcKinOut);

    this.wasp.head.rotation.y = THREE.MathUtils.damp(this.wasp.head.rotation.y, npcKin.waspHeadYaw, 11, dt);
    this.wasp.head.rotation.x = THREE.MathUtils.damp(this.wasp.head.rotation.x, npcKin.waspHeadPitch, 11, dt);
    this.wasp.body.rotation.z = THREE.MathUtils.damp(this.wasp.body.rotation.z, npcKin.waspBankRoll, 8, dt);
    const targetWaspPitch = isDiving
      ? this.waspTimer < 0.58
        ? -0.18
        : 0.34
      : this.waspState === 'investigate'
        ? 0.14
        : Math.sin(elapsed * 2.4) * 0.04;
    this.wasp.body.rotation.x = THREE.MathUtils.damp(this.wasp.body.rotation.x, targetWaspPitch, 9, dt);
    for (let li = 0; li < this.wasp.legs.length; li++) {
      this.wasp.legs[li].rotation.x =
        npcKin.waspLegCurl + Math.sin(elapsed * 4.8 + li * 0.9) * 0.08;
    }

    // Menacing gaster curve, ichneumonid ovipositor articulation & antennae twitch
    const targetGasterPitch = isDiving
      ? -0.45
      : -0.1 + Math.sin(elapsed * 4.5) * 0.06;
    this.wasp.abdomen.rotation.x = THREE.MathUtils.damp(
      this.wasp.abdomen.rotation.x,
      targetGasterPitch,
      8.5,
      dt,
    );
    this.wasp.abdomen.rotation.z = -this.wasp.body.rotation.z * 0.38;
    if (this.wasp.ovipositorGroup) {
      const targetOvi = isDiving
        ? -0.26
        : this.waspState === 'investigate'
          ? -0.1
          : 0.06 + Math.sin(elapsed * 3.8) * 0.04;
      this.wasp.ovipositorGroup.rotation.x = THREE.MathUtils.damp(
        this.wasp.ovipositorGroup.rotation.x,
        targetOvi,
        7.5,
        dt,
      );
    }
    this.wasp.stingerTipMat.emissiveIntensity = isDiving
      ? 2.1 + Math.sin(elapsed * 22) * 0.65
      : this.waspState === 'investigate'
        ? 1.25 + Math.sin(elapsed * 10) * 0.3
        : 0.55;
    this.wasp.antennae[0].rotation.x = Math.sin(elapsed * 9) * 0.14;
    this.wasp.antennae[1].rotation.x = -Math.sin(elapsed * 9) * 0.14;
    const mandSnap = isDiving
      ? 0.24 + Math.abs(Math.sin(elapsed * 24)) * 0.26
      : this.waspState === 'investigate'
        ? 0.14 + Math.abs(Math.sin(elapsed * 11)) * 0.16
        : 0.06 + Math.sin(elapsed * 3.5) * 0.04;
    this.wasp.mandibles[0].rotation.z = -mandSnap;
    this.wasp.mandibles[1].rotation.z = mandSnap;
    this.wasp.mandibles[0].rotation.x = mandSnap * 0.35;
    this.wasp.mandibles[1].rotation.x = mandSnap * 0.35;

    if (isDiving) {
      const gy = groundHeightAt(this.waspDiveTarget.x, this.waspDiveTarget.z);
      this.wasp.shadowDisc.position.set(
        this.waspDiveTarget.x - this.waspPos.x,
        -(this.waspPos.y - gy) + 0.03,
        this.waspDiveTarget.z - this.waspPos.z,
      );
      this.wasp.shadowDisc.scale.setScalar(1.75 + Math.sin(elapsed * 16) * 0.22);
      if (this.lastWaspShadowHex !== 0xff5e36) {
        this.lastWaspShadowHex = 0xff5e36;
        this.wasp.shadowDiscMat.color.setHex(0xff5e36);
      }
    } else {
      const gy = groundHeightAt(this.waspPos.x, this.waspPos.z);
      const hAbove = this.waspPos.y - gy;
      this.wasp.shadowDisc.position.set(0, -hAbove + 0.03, 0);
      const isInvestigating = this.waspState === 'investigate';
      this.wasp.shadowDisc.scale.setScalar(
        isInvestigating ? 1.42 + Math.sin(elapsed * 12) * 0.12 : 1.0,
      );
      const shadowHex = isInvestigating ? 0xffb65c : 0xffffff;
      if (this.lastWaspShadowHex !== shadowHex) {
        this.lastWaspShadowHex = shadowHex;
        this.wasp.shadowDiscMat.color.setHex(shadowHex);
      }
    }
  }

  private stepCampaignActs(dt: number, elapsed: number, isMoving: boolean): void {
    const shelterLeaves = this.world.realmVistas?.shelterLeafPositions ?? [];
    let underLeaf = this.hiddenInNettle;
    if (this.currentRealm === 'sky' || this.currentRealm === 'fields') {
      for (let li = 0; li < shelterLeaves.length; li++) {
        const leaf = shelterLeaves[li];
        const ldx = this.spiderPos.x - leaf.x;
        const ldz = this.spiderPos.z - leaf.z;
        if (ldx * ldx + ldz * ldz <= leaf.radius * leaf.radius) {
          underLeaf = true;
          break;
        }
      }
      if (Math.abs(this.spiderPos.x - 3.4) < 2.2 && Math.abs(this.spiderPos.z + 15.8) < 2.4) {
        underLeaf = true;
      }
    }

    _rainWetnessParams.wetness = this.act2State.wetness;
    _rainWetnessParams.weather = this.weather;
    _rainWetnessParams.underShelterLeaf = underLeaf;
    _rainWetnessParams.dt = dt;
    const nextWetness = stepRainAndWetness(_rainWetnessParams);
    this.act2State.wetness = nextWetness;
    this.act4State.underShelterLeaf = underLeaf;

    if (this.currentAct === 'act2') {
      // Field Shards auto-collect on close proximity
      for (let si = 0; si < FIELD_SHARD_SPOTS.length; si++) {
        const sp = FIELD_SHARD_SPOTS[si];
        if (!this.act2State.fieldShardsFound.includes(sp.id)) {
          const sdx = this.spiderPos.x - sp.x;
          const sdz = this.spiderPos.z - sp.z;
          if (sdx * sdx + sdz * sdz < 5.76) {
          this.act2State.fieldShardsFound.push(sp.id);
          if (this.world.realmVistas?.fieldShardMeshes[si]) {
            this.world.realmVistas.fieldShardMeshes[si].visible = false;
          }
          this.silk = Math.min(this.maxSilk, this.silk + 10);
          this.sound.playCacheDiscovered();
          this.burstMotes(_vBurst.set(sp.x, 1.0, sp.z), 16, 0.28);
          this.setWhisper(
            'pavutin',
            'act2_field_shard',
            { count: this.act2State.fieldShardsFound.length, total: FIELD_SHARD_IDS.length },
            5.0,
          );
          if (this.act2State.fieldShardsFound.length >= 2 && this.chapter === 'ch4_winds') {
            this.enterChapter('ch5_verzil', 'uspokh', 'act2_verzil_boots');
          }
          }
        }
      }

      // Kosoy-Otrok non-lethal mower boss pulled by Fan/Decoy patterns toward Deep Ditch
      let lurePos: Vec3 | null = null;
      for (let i = this.patterns.length - 1; i >= 0; i--) {
        const p = this.patterns[i];
        if (p.shape === 'fan' || p.shape === 'decoy') {
          lurePos = p.center;
          break;
        }
      }
      if (!lurePos && this.act2State.mowerLureFans >= 2) {
        lurePos = FIELD_DITCH_POS;
      }
      _mowerBossParams.state = this.act2State;
      _mowerBossParams.dt = dt;
      _mowerBossParams.lurePos = lurePos;
      _mowerBossParams.spiderPos = this.spiderPos;
      const mowerStep = stepMowerBoss(_mowerBossParams, _mowerBossOut);
      this.act2State = mowerStep.next;
      if (mowerStep.justStalled) {
        this.sound.playMowerStall();
        this.burstMotes(_vBurst.set(FIELD_DITCH_POS.x, 0.5, FIELD_DITCH_POS.z), 28, 0.4);
        this.enterChapter('ch6_field_pattern', 'pavutin', 'act2_mower_stalled');
      } else if (mowerStep.scaredSpider && this.waspHitInvulnTimer <= 0) {
        this.waspHitInvulnTimer = 2.0;
        this.fear = Math.min(100, this.fear + 28);
        this.trauma = Math.min(1, this.trauma + 0.35);
        _v1
          .set(this.spiderPos.x - this.act2State.mowerPos.x, 0, this.spiderPos.z - this.act2State.mowerPos.z)
          .normalize()
          .multiplyScalar(5.4);
        this.knockbackVel.copy(_v1);
        this.setWhisper('pavutin', 'act2_rain_wet', undefined, 3.8);
      }

      // Giant two-armed Verzil boots & silhouettes patrol + trample low exposed webs
      this.verzilBootTimer += dt * 0.72;
      if (this.world.realmVistas) {
        const showVerzil = this.chapter === 'ch5_verzil';
        const giants = this.world.realmVistas.verzilGiants;
        for (let gi = 0; gi < giants.length; gi++) {
          giants[gi].root.visible = showVerzil;
        }
        const discs = this.world.realmVistas.bootShadowDiscs;
        for (let di = 0; di < discs.length; di++) {
          discs[di].visible = showVerzil;
        }
        if (showVerzil) {
          _npcKinInput.elapsed = elapsed;
          _npcKinInput.state = this.waspState;
          _npcKinInput.headTargetRelYaw = 0;
          _npcKinInput.headTargetRelPitch = 0;
          _npcKinInput.windStrength = this.windStrength;

          for (let bi = 0; bi < discs.length; bi++) {
            const disc = discs[bi];
            const phase = this.verzilBootTimer + bi * 2.4;
            const bx = -4.5 + Math.sin(phase) * 5.2 + bi * 7.5;
            const bz = -6.0 + Math.cos(this.verzilBootTimer * 0.8 + bi * 1.9) * 3.8;
            const by = groundHeightAt(bx, bz, 'fields');
            disc.position.set(bx, by + 0.14, bz);
            _bootPositionsScratch[bi].x = bx;
            _bootPositionsScratch[bi].z = bz;

            const vg = giants[bi];
            if (vg) {
              _npcKinInput.verzilStridePhase = phase;
              const vKin = computeNpcKinematics(_npcKinInput, _npcKinOut);
              vg.root.position.set(bx, by, bz);
              const dirX = Math.cos(phase) * 5.2;
              const dirZ = -Math.sin(this.verzilBootTimer * 0.8 + bi * 1.9) * 3.04;
              vg.root.rotation.y = Math.atan2(dirX, dirZ);
              vg.bootL.position.y = Math.max(0, Math.sin(phase) * 0.42);
              vg.bootR.position.y = Math.max(0, -Math.sin(phase) * 0.42);
              vg.bootL.rotation.x = Math.cos(phase) * 0.26;
              vg.bootR.rotation.x = -Math.cos(phase) * 0.26;
              if (vg.torsoGroup) {
                const heelImpact = Math.pow(Math.max(0, 1 - Math.abs(Math.sin(phase)) * 3.8), 2) * 0.14;
                vg.torsoGroup.position.y = 6.9 + Math.abs(Math.cos(phase)) * 0.18 - heelImpact;
                vg.torsoGroup.rotation.x = 0.05 + Math.sin(phase * 2) * 0.03 + heelImpact * 0.25;
                vg.torsoGroup.rotation.y = Math.sin(phase * 0.5) * 0.12;
                vg.torsoGroup.rotation.z = Math.sin(phase) * 0.055;
              }
              vg.armL.rotation.x = vKin.verzilArmSwingL;
              vg.armR.rotation.x = -0.32 + vKin.verzilArmSwingR * 0.65;
              if (vg.lanternPivot) {
                vg.lanternPivot.rotation.x = -vKin.verzilArmSwingR * 0.52 + 0.22;
                vg.lanternPivot.rotation.z = Math.sin(elapsed * 2.2 + bi) * 0.08;
              }
              vg.lanternMat.emissiveIntensity = 1.15 + Math.sin(elapsed * 4.4 + bi) * 0.28;
            }

            if (!underLeaf && this.waspHitInvulnTimer <= 0) {
              const vdx = this.spiderPos.x - bx;
              const vdz = this.spiderPos.z - bz;
              if (vdx * vdx + vdz * vdz < 3.61) {
                this.waspHitInvulnTimer = 1.8;
                this.knockbackVel.set(2.8 * (bi === 0 ? -1 : 1), 0, 3.2);
                this.sound.playSnapWarning();
                this.setWhisper('pavutin', 'act2_verzil_boots', undefined, 4.0);
              }
            }
          }

          _verzilTrampleParams.patterns = this.patterns;
          const trampledIds = findVerzilTrampledPatternIds(_verzilTrampleParams);
          if (trampledIds.length > 0) {
            _verzilTrampledSetScratch.clear();
            for (let ti = 0; ti < trampledIds.length; ti++) {
              const tid = trampledIds[ti];
              _verzilTrampledSetScratch.add(tid);
              const pat = this.patternById.get(tid);
              if (pat) {
                this.burstMotes(_v1.set(pat.center.x, pat.center.y, pat.center.z), 12, 0.24);
              }
            }
            this.patterns = this.patterns.filter((p) => !_verzilTrampledSetScratch.has(p.id));
            this.patternById.clear();
            for (let i = 0; i < this.patterns.length; i++) {
              this.patternById.set(this.patterns[i].id, this.patterns[i]);
            }
            this.sound.playSnapWarning();
            this.setWhisper('pavutin', 'verzil_trample_web', undefined, 4.8);
          }
        }
      }
    }

    if (this.currentAct === 'act3' && this.chapter === 'ch8_wasp_nest') {
      this.queenAwakeCooldown = Math.max(0, this.queenAwakeCooldown - dt);
      const tdx = this.spiderPos.x - 0.2;
      const tdz = this.spiderPos.z + 13.2;
      const nearThrone = tdx * tdx + tdz * tdz < 90.25;
      const isMovingFast =
        isMoving && (this.dashTimer > 0 || !this.hiddenInNettle);
      _queenNoiseParams.state = this.act3State;
      _queenNoiseParams.dt = dt;
      _queenNoiseParams.nearThrone = nearThrone;
      _queenNoiseParams.isMovingFast = isMovingFast;
      _queenNoiseParams.hasSoundDampener =
        this.act3State.sentriesMuffled > 0 || this.hiddenInNettle;
      const qRes = stepQueenSleepNoise(_queenNoiseParams, _queenNoiseOut);
      this.act3State = qRes.next;
      if (qRes.justWoke && this.queenAwakeCooldown <= 0) {
        this.queenAwakeCooldown = 3.2;
        this.sound.playQueenWarning();
        this.trauma = Math.min(1, this.trauma + 0.5);
        // Non-lethal gentle setback to the Wax Nest entrance checkpoint
        this.spiderPos.set(-3.2, groundHeightAt(-3.2, 5.2, 'fortress'), 5.2);
        this.act3State.queenAwake = false;
        this.act3State.queenSleepNoise = 0.25;
        this.setWhisper('queen', 'act3_queen_awake', undefined, 5.5);
      }
    }

    if (this.currentAct === 'act4') {
      // Storm lightning cadence
      if (!this.act4State.moonCaughtThread) {
        this.stormLightningTimer -= dt;
        const pulse = this.stormLightningTimer <= 0;
        if (pulse) {
          this.stormLightningTimer = 8.5 + Math.random() * 4.5;
          this.stormFlashTimer = 0.65;
          this.sound.playThunderRoll();
        }
        _stormHazardParams.state = this.act4State;
        _stormHazardParams.wetness = this.act2State.wetness;
        _stormHazardParams.lightningPulse = pulse;
        _stormHazardParams.underShelterLeaf = underLeaf;
        const skyHaz = stepStormSkyHazard(_stormHazardParams, _stormHazardOut);
        this.act4State = skyHaz.next;
        if (skyHaz.tornByLightning) {
          this.trauma = Math.min(1, this.trauma + 0.4);
          this.setWhisper('pavutin', 'act4_sail_torn', undefined, 4.5);
        }
      }

      // Swooping swifts gentle aerial bump in Ch10/Ch11
      const swifts = this.world.realmVistas?.swifts ?? [];
      for (let sw = 0; sw < swifts.length; sw++) {
        const sp = swifts[sw].position;
        if (
          !this.isGrounded &&
          this.waspHitInvulnTimer <= 0 &&
          this.spiderPos.distanceToSquared(sp) < 3.61
        ) {
          this.waspHitInvulnTimer = 2.0;
          this.knockbackVel.set((sw - 1) * 4.2, 0, 3.8);
          this.sound.playSnapWarning();
          this.setWhisper('pavutin', 'act4_swift_dodge', undefined, 4.0);
        }
      }

      // Fear Compass hot/cold signal toward nearest un-unwoven Zereshek knot
      if (this.chapter === 'ch12_shadow_finale') {
        let minZDSq = 1024;
        for (let zi = 0; zi < ZERESHKI_ANCHORS.length; zi++) {
          if (this.act4State.zereshkiUnwoven[zi]) continue;
          const zdx = this.spiderPos.x - ZERESHKI_ANCHORS[zi].x;
          const zdz = this.spiderPos.z - ZERESHKI_ANCHORS[zi].z;
          const dSq = zdx * zdx + zdz * zdz;
          if (dSq < minZDSq) minZDSq = dSq;
        }
        const minZD = Math.sqrt(minZDSq);
        const hotSignal = Math.round(Math.max(0.08, Math.min(1, 1 - minZD / 22)) * 100) / 100;
        if (Math.abs(hotSignal - this.act4State.shadowFearSignal) > 0.03) {
          this.act4State.shadowFearSignal = hotSignal;
        }
      }
    }

    if (this.currentAct === 'greenhouse' && !this.greenhouseState.verzilClueFound) {
      const gdx = this.spiderPos.x - GREENHOUSE_VERZIL_CLUE_POS.x;
      const gdz = this.spiderPos.z - GREENHOUSE_VERZIL_CLUE_POS.z;
      if (gdx * gdx + gdz * gdz < 2.2 * 2.2) {
        this.inspectGreenhouseVerzilClue();
      }
    }

    if (this.currentAct === 'underhive' && this.underhiveState.rebellionPhase !== 'resolved') {
      const qdx = this.spiderPos.x - UNDERHIVE_QUEEN_POS.x;
      const qdz = this.spiderPos.z - UNDERHIVE_QUEEN_POS.z;
      const nearQueen = qdx * qdx + qdz * qdz < 6.5 * 6.5;
      const loudMoveNearQueen =
        nearQueen &&
        isMoving &&
        (this.dashTimer > 0 || !this.hiddenInNettle) &&
        this.underhiveState.ventsMuffled.filter(Boolean).length < 3;
      const rebStep = stepQueenRebellion({
        state: this.underhiveState,
        snareCastNearQueen: false,
        araneaAssisted: this.underhiveState.araneaSnareCharged,
        dt,
        loudMoveNearQueen,
      });
      this.underhiveState = rebStep.next;
      if (this.underhiveState.hiveAlert >= 0.99) {
        this.sound.playQueenWarning();
        this.trauma = Math.min(1, this.trauma + 0.42);
        this.spiderPos.set(0.0, groundHeightAt(0.0, 3.2, 'underhive'), 3.2);
        this.underhiveState = { ...this.underhiveState, hiveAlert: 0.25 };
        this.setWhisper('queen', 'act3_queen_awake', undefined, 5.2);
      }
    }

    if (this.currentAct === 'winter') {
      let nearBrazier = false;
      for (let bi = 0; bi < WINTER_BRAZIER_SPOTS.length; bi++) {
        const bp = WINTER_BRAZIER_SPOTS[bi];
        const bdx = this.spiderPos.x - bp.x;
        const bdz = this.spiderPos.z - bp.z;
        if (bdx * bdx + bdz * bdz < 3.4 * 3.4) {
          nearBrazier = true;
          if (!this.winterState.braziersLit[bi]) {
            this.lightWinterBrazier(bi as 0 | 1 | 2);
          }
          break;
        }
      }
      _winterFrostParams.state = this.winterState;
      _winterFrostParams.nearBrazier = nearBrazier;
      _winterFrostParams.weather = this.weather;
      _winterFrostParams.windStrength = this.windStrength;
      _winterFrostParams.dt = dt;
      const frostRes = stepWinterFrostThermal(_winterFrostParams, _winterFrostOut);
      if (frostRes.frostWarningTriggered && !this.frostWarningShown) {
        this.frostWarningShown = true;
        this.setWhisper('pavutin', 'win_frost_warning', undefined, 5.5);
      }
    }
  }

  private animateTalkingSpiderRig(
    rig: PavutinRig,
    elapsed: number,
    isSpeaking: boolean,
    blinkOffset: number,
    blinkPeriod: number,
    neutralBrow: number,
    animatePupils: boolean,
  ): void {
    const talk = isSpeaking ? 1 : 0;
    const breath = Math.sin(elapsed * (animatePupils ? 1.9 : 2.1));
    rig.body.position.y = 0.24 + breath * 0.022;
    rig.body.rotation.x = talk ? Math.sin(elapsed * 3.1) * 0.055 : breath * 0.018;
    rig.abdomen.rotation.x = Math.sin(elapsed * (animatePupils ? 1.9 : 2.1) + 0.5) * 0.045;
    rig.setaeUniforms.uSetaeTime.value = elapsed;
    rig.setaeUniforms.uSetaeAmp.value = 0.0042 + talk * 0.0048;

    const palpWave = Math.sin(elapsed * ((animatePupils ? 2.4 : 2.6) + talk * 3.3)) * ((animatePupils ? 0.14 : 0.16) + talk * 0.09);
    rig.pedipalps[0].rotation.x = palpWave;
    rig.pedipalps[1].rotation.x = -palpWave;
    const clawWave = Math.sin(elapsed * (animatePupils ? 5.2 : 6.0)) * ((animatePupils ? 0.16 : 0.18) + talk * 0.26);
    rig.pedipalpClaws[0].rotation.x = -0.15 + clawWave;
    rig.pedipalpClaws[1].rotation.x = -0.15 - clawWave;
    const lip = isSpeaking ? 0.3 + Math.abs(Math.sin(elapsed * 13.5)) * 0.5 : 0.09;
    rig.labrum.rotation.x = 0.08 + lip * 0.36;
    const mandTalk = Math.sin(elapsed * 2.1) * 0.04 + lip * 0.08;
    rig.chelicerae[0].rotation.z = mandTalk;
    rig.chelicerae[1].rotation.z = -mandTalk;

    const blinkCycle = (elapsed + blinkOffset) % blinkPeriod;
    const blink = blinkCycle < 0.15 ? Math.sin((blinkCycle / 0.15) * Math.PI) : 0;
    rig.eyelids[0].scale.y = 0.16 + blink * 0.96;
    rig.eyelids[1].scale.y = 0.16 + blink * 0.96;
    const brow = isSpeaking ? Math.sin(elapsed * 4.5) * 0.13 : neutralBrow;
    rig.brows[0].rotation.z = 0.12 - brow;
    rig.brows[1].rotation.z = -0.12 + brow;
    if (animatePupils) {
      const lookYaw = THREE.MathUtils.clamp(Math.sin(elapsed * 0.9) * 0.16, -0.28, 0.28);
      for (let pi = 0; pi < rig.pupils.length; pi++) {
        rig.pupils[pi].rotation.y = lookYaw;
      }
    }
  }

  private animateRealmVistas(dt: number, elapsed: number): void {
    const rv = this.world.realmVistas;
    if (!rv) return;
    const camPos = this.camera.position;
    const halfTick = (this.vfxFrameParity & 1) === 0;

    if (rv.fieldsGroup.visible) {
      const gustMod = 0.45 + this.windStrength * 1.45 + Math.sin(elapsed * 0.72) * 0.14;
      rv.windmillBlades.rotation.z -= dt * gustMod;
      rv.windmillBlades.rotation.x = Math.sin(elapsed * 0.9) * (0.014 + this.windStrength * 0.02);
      rv.mowerRig.root.position.set(
        this.act2State.mowerPos.x,
        this.act2State.mowerPos.y,
        this.act2State.mowerPos.z,
      );
      rv.mowerRig.root.rotation.y = this.act2State.mowerYaw;
      if (!this.act2State.mowerStalledInDitch) {
        rv.mowerRig.bladesRotor.rotation.y += dt * 18;
        rv.mowerRig.cutterBar.position.x = Math.sin(elapsed * 28) * 0.085;
        rv.mowerRig.basket.rotation.x = -0.14 + Math.sin(elapsed * 11) * 0.04;
        if (rv.mowerRig.chassisTilt) {
          rv.mowerRig.chassisTilt.position.y = Math.sin(elapsed * 24) * 0.012;
          rv.mowerRig.chassisTilt.rotation.z = Math.sin(elapsed * 12) * 0.024;
          rv.mowerRig.chassisTilt.rotation.x = Math.cos(elapsed * 8) * 0.015;
        }
        const wheelSpin = dt * 6.5;
        for (let wi = 0; wi < rv.mowerRig.wheels.length; wi++) {
          rv.mowerRig.wheels[wi].rotation.x += wheelSpin;
        }
      } else if (rv.mowerRig.chassisTilt && Math.abs(rv.mowerRig.chassisTilt.rotation.z - 0.22) > 0.002) {
        rv.mowerRig.chassisTilt.position.y = THREE.MathUtils.damp(
          rv.mowerRig.chassisTilt.position.y,
          -0.06,
          8,
          dt,
        );
        rv.mowerRig.chassisTilt.rotation.z = THREE.MathUtils.damp(
          rv.mowerRig.chassisTilt.rotation.z,
          0.22,
          8,
          dt,
        );
        rv.mowerRig.chassisTilt.rotation.x = THREE.MathUtils.damp(
          rv.mowerRig.chassisTilt.rotation.x,
          0.26,
          8,
          dt,
        );
      }
      rv.mowerRig.eyeLampMat.emissiveIntensity = this.act2State.mowerStalledInDitch
        ? 0.12 + Math.abs(Math.sin(elapsed * 6.5)) * 0.06
        : 1.3 + Math.sin(elapsed * 8) * 0.3;
      const fieldShards = rv.fieldShardMeshes;
      for (let si = 0; si < fieldShards.length; si++) {
        const m = fieldShards[si];
        if (!m.visible) continue;
        if (m.position.distanceToSquared(camPos) > 784) continue;
        m.rotation.y += dt * 1.6;
        const baseY = FIELD_SHARD_Y[si] ?? groundHeightAt(m.position.x, m.position.z, 'fields');
        m.position.y = baseY + 0.68 + Math.sin(elapsed * 2.5 + si) * 0.1;
      }
    }

    if (rv.thicketGroup.visible) {
      const ub = rv.livingUspokhRig;
      const ubDistSq = ub.root.position.distanceToSquared(camPos);
      if (ubDistSq < 784 && (ubDistSq < 256 || halfTick)) {
        const thicketStrings = rv.thicketStringMeshes;
        for (let si = 0; si < thicketStrings.length; si++) {
          thicketStrings[si].rotation.x = Math.sin(elapsed * (3.2 + si * 0.8)) * 0.04;
        }
        const b = Math.sin(elapsed * 1.9);
        ub.body.rotation.x = b * 0.03;
        const ubTalk = this.whisperSpeaker === 'uspokh' && this.whisperTimer > 0;
        this.animateTalkingSpiderRig(ub, elapsed, ubTalk, 1.1, 4.1, -0.06, true);
      }
    }

    if (rv.fortressGroup.visible) {
      const ar = rv.araneaRig;
      if (ar.root.position.distanceToSquared(camPos) < 1024) {
        const arTalk = this.whisperSpeaker === 'aranea' && this.whisperTimer > 0;
        this.animateTalkingSpiderRig(ar, elapsed, arTalk, 2.3, 3.6, 0.04, false);
      }

      const q = rv.queenRig;
      const qDistSq = q.root.position.distanceToSquared(camPos);
      if (qDistSq < 1024 && (qDistSq < 324 || halfTick)) {
        const qDt = qDistSq < 324 ? dt : dt * 2;
        const noiseFactor = this.act3State.queenSleepNoise;
        const lulled = this.act3State.queenDormantLulled;
        q.body.position.y = Math.sin(elapsed * (1.2 + noiseFactor * 4.5)) * (0.06 + noiseFactor * 0.08);
        q.head.rotation.x = Math.sin(elapsed * (1.1 + noiseFactor * 3.5)) * (0.06 + noiseFactor * 0.12);
        q.head.rotation.y = Math.sin(elapsed * 0.7) * (0.08 + noiseFactor * 0.22);
        q.abdomen.rotation.x = -0.06 + Math.sin(elapsed * (1.6 + noiseFactor * 3.8)) * (0.05 + noiseFactor * 0.08);
        const qMand = lulled ? 0.02 : 0.08 + noiseFactor * 0.24 * Math.abs(Math.sin(elapsed * 9.5));
        q.mandibles[0].rotation.z = -qMand;
        q.mandibles[1].rotation.z = qMand;
        const qWingFlutter = lulled ? 0.02 : (0.04 + noiseFactor * 0.24) * Math.sin(elapsed * (14 + noiseFactor * 26));
        q.wings[0].rotation.y = qWingFlutter;
        q.wings[1].rotation.y = -qWingFlutter;
        if (q.hindwings) {
          q.hindwings[0].rotation.y = qWingFlutter * 0.42;
          q.hindwings[1].rotation.y = -qWingFlutter * 0.42;
        }
        if (q.stingerPivot) {
          q.stingerPivot.rotation.x = lulled
            ? -0.06
            : Math.sin(elapsed * (2.6 + noiseFactor * 6.5)) * (0.06 + noiseFactor * 0.16);
        }
        for (let li = 0; li < q.legs.length; li++) {
          q.legs[li].rotation.x = Math.sin(elapsed * (1.5 + noiseFactor * 3) + li) * (0.04 + noiseFactor * 0.08);
        }
        q.antennae[0].rotation.x = Math.sin(elapsed * (2 + noiseFactor * 9)) * (0.1 + noiseFactor * 0.25);
        q.antennae[1].rotation.x = -Math.sin(elapsed * (2 + noiseFactor * 9)) * (0.1 + noiseFactor * 0.25);
        q.crownGlowMat.emissiveIntensity = lulled
          ? 0.22
          : 0.75 + noiseFactor * 1.45;
        q.waxVeil.rotation.y += qDt * 0.2;
      }
    }

    if (rv.skyGroup.visible) {
      const swifts = rv.swifts;
      for (let idx = 0; idx < swifts.length; idx++) {
        const sg = swifts[idx];
        const a = elapsed * (0.65 + idx * 0.18) + idx * 2.1;
        const rx = 8.5 + idx * 1.8;
        const rz = 6.5 + idx * 1.5;
        sg.position.x = Math.cos(a) * rx;
        sg.position.z = -5.5 + Math.sin(a * 1.2) * rz;
        sg.position.y = 3.8 + idx * 0.65 + Math.sin(elapsed * 2.6 + idx) * 0.4;
        const vx = -Math.sin(a) * rx;
        const vz = Math.cos(a * 1.2) * rz;
        sg.rotation.y = Math.atan2(vx, vz);
        const bankTarget = Math.sin(a) * 0.38;
        sg.rotation.z = THREE.MathUtils.damp(sg.rotation.z, bankTarget, 6, dt);
        sg.rotation.x = Math.cos(elapsed * 2.6 + idx) * -0.18;
        if (sg.position.distanceToSquared(camPos) < 784) {
          const wingL = sg.userData.wingL as THREE.Group | undefined;
          const wingR = sg.userData.wingR as THREE.Group | undefined;
          const tail = sg.userData.tail as THREE.Group | undefined;
          // Natural swift flight cadence: alternating bursts of rapid wingbeats and banked soaring glides
          const glideGate = Math.sin(elapsed * 1.35 + idx * 1.7) > 0.35;
          const targetFlap = glideGate
            ? 0.08 + Math.sin(elapsed * 2.6 + idx) * 0.05
            : Math.sin(elapsed * (12.8 + idx * 1.4) + idx) * 0.52;
          if (wingL && wingR) {
            wingL.rotation.z = THREE.MathUtils.damp(wingL.rotation.z, targetFlap, 14, dt);
            wingR.rotation.z = -wingL.rotation.z;
          }
          if (tail) {
            tail.rotation.x = Math.sin(elapsed * 3.8 + idx) * 0.22 + (glideGate ? 0.12 : 0);
            tail.scale.x = glideGate ? 1.24 : 0.92;
          }
        }
      }
      rv.lunarTearRing.rotation.z += dt * 0.18;
      const innerSeal = rv.lunarTearRing.userData.innerSealRing as THREE.Object3D | undefined;
      if (innerSeal) {
        innerSeal.rotation.z -= dt * 0.34;
      }
      const nextTearEmissive = this.act4State.moonCaughtThread
        ? 2.2
        : Math.max(0.25, 1.1 - this.act4State.lunarSeamsDone * 0.14);
      if (nextTearEmissive !== this.lastLunarTearEmissive) {
        this.lastLunarTearEmissive = nextTearEmissive;
        (rv.lunarTearRing.material as THREE.MeshStandardMaterial).emissiveIntensity = nextTearEmissive;
      }
      rv.shadowCoreMesh.rotation.y += dt * 0.85;
      rv.shadowCoreMesh.scale.setScalar(1 + Math.sin(elapsed * 2.4) * 0.035);
      rv.shadowCoreMesh.visible = !this.act4State.moonCaughtThread;
      if (rv.shadowCoreMesh.visible) {
        const scUd = rv.shadowCoreMesh.userData;
        const gyroA = scUd.eclipseGyroA as THREE.Object3D | undefined;
        const gyroB = scUd.eclipseGyroB as THREE.Object3D | undefined;
        const tendrils = scUd.tendrilsGroup as THREE.Object3D | undefined;
        const shardInst = scUd.shardInst as THREE.Object3D | undefined;
        const coronaMat = scUd.coronaMat as THREE.MeshBasicMaterial | undefined;
        if (gyroA) {
          gyroA.rotation.x += dt * 0.62;
          gyroA.rotation.z -= dt * 0.44;
        }
        if (gyroB) {
          gyroB.rotation.y -= dt * 0.78;
          gyroB.rotation.x -= dt * 0.38;
        }
        if (tendrils) {
          tendrils.rotation.y -= dt * 0.36;
          tendrils.rotation.z = Math.sin(elapsed * 1.4) * 0.08;
        }
        if (shardInst) {
          shardInst.rotation.y -= dt * 1.25;
          shardInst.rotation.z = Math.cos(elapsed * 1.1) * 0.12;
        }
        if (coronaMat) {
          coronaMat.opacity = 0.24 + Math.sin(elapsed * 3.1) * 0.12;
        }
      }
      const zereshki = rv.zereshkiMeshes;
      for (let zi = 0; zi < zereshki.length; zi++) {
        const zm = zereshki[zi];
        const unwoven = this.act4State.zereshkiUnwoven[zi];
        if (zm.position.distanceToSquared(camPos) < 900) {
          zm.rotation.y += dt * (unwoven ? 0.35 : 1.25);
          if (!unwoven) {
            zm.rotation.x = Math.sin(elapsed * 1.4 + zi * 1.1) * 0.14;
            zm.rotation.z = Math.cos(elapsed * 1.1 + zi * 0.9) * 0.11;
          }
        }
        if (unwoven && zm.scale.x > 0.245) {
          zm.scale.setScalar(THREE.MathUtils.damp(zm.scale.x, 0.24, 9, dt));
        }
      }
      if (rv.moonStarsBurst.visible) {
        rv.moonStarsBurst.rotation.y += dt * 0.32;
      }
    }

    if (rv.greenhouseGroup.visible) {
      for (let pi = 0; pi < rv.ghPrismMeshes.length; pi++) {
        const pm = rv.ghPrismMeshes[pi];
        const aligned = this.greenhouseState.prismsAligned[pi];
        pm.rotation.y += dt * (aligned ? 1.85 : 0.65);
        pm.rotation.x = Math.sin(elapsed * 1.6 + pi) * (aligned ? 0.16 : 0.06);
        pm.position.y = GREENHOUSE_PRISM_Y[pi] + 1.12 + Math.sin(elapsed * 2.2 + pi) * 0.08;
        const pMat = pm.material as THREE.MeshStandardMaterial;
        pMat.emissiveIntensity = aligned ? 1.85 + Math.sin(elapsed * 4) * 0.25 : 0.65;
      }
      rv.ghVerzilLantern.rotation.y += dt * 0.45;
      rv.ghVerzilLantern.rotation.z = Math.sin(elapsed * 1.35) * 0.06;
      (rv.ghVerzilLantern.material as THREE.MeshStandardMaterial).emissiveIntensity =
        this.greenhouseState.verzilClueFound ? 0.55 : 1.35 + Math.sin(elapsed * 5.0) * 0.28;
    }

    if (rv.underhiveGroup.visible) {
      for (let vi = 0; vi < rv.uhVentMeshes.length; vi++) {
        const vm = rv.uhVentMeshes[vi];
        const muffled = this.underhiveState.ventsMuffled[vi];
        const vMat = vm.material as THREE.MeshStandardMaterial;
        vMat.emissiveIntensity = muffled ? 0.2 : 1.05 + Math.sin(elapsed * 4.5 + vi) * 0.35;
        vm.scale.y = muffled ? 0.65 : 1.0 + Math.sin(elapsed * 5.2 + vi) * 0.06;
      }
      const uaTalk = this.whisperSpeaker === 'aranea' && this.whisperTimer > 0;
      this.animateTalkingSpiderRig(rv.uhAraneaRig, elapsed, uaTalk, 1.7, 3.8, 0.02, false);
      const queenCalm = this.underhiveState.queenCalmProgress;
      rv.uhQueenRoot.position.y =
        0.1 + Math.sin(elapsed * (1.4 + (1 - queenCalm) * 3.0)) * (0.05 + (1 - queenCalm) * 0.08);
      rv.uhQueenRoot.rotation.y = Math.sin(elapsed * 0.65) * 0.08;
      rv.uhQueenRoot.rotation.z = Math.cos(elapsed * 1.1) * (0.032 * (1 - queenCalm * 0.6));
    }

    if (rv.memoryGroup.visible) {
      const umTalk = this.whisperSpeaker === 'uspokh' && this.whisperTimer > 0;
      this.animateTalkingSpiderRig(rv.memUspokhRig, elapsed, umTalk, 0.9, 4.2, -0.05, true);
      rv.memMirrorDisc.rotation.z += dt * 0.22;
      const ms = this.memoryState;
      for (let ti = 0; ti < rv.memTrialOrbs.length; ti++) {
        const orb = rv.memTrialOrbs[ti];
        const done =
          ti === 0
            ? ms.vortexTrialDone
            : ti === 1
              ? ms.mirrorTrialDone
              : ti === 2
                ? ms.violinTrialDone
                : ms.airborneTrialDone;
        orb.rotation.y += dt * (done ? 2.1 : 0.9);
        orb.scale.setScalar(done ? 1.24 : 0.92 + Math.sin(elapsed * 3.2 + ti) * 0.06);
        (orb.material as THREE.MeshStandardMaterial).emissiveIntensity = done ? 1.9 : 0.8;
      }
    }

    if (rv.winterGroup.visible) {
      rv.winCometGroup.rotation.z = Math.sin(elapsed * 0.4) * 0.03;
      rv.winCometGroup.rotation.x = Math.cos(elapsed * 0.52) * 0.025;
      for (let bi = 0; bi < rv.winBrazierGlowMats.length; bi++) {
        const lit = this.winterState.braziersLit[bi];
        rv.winBrazierGlowMats[bi].emissiveIntensity = lit
          ? 2.2 + Math.sin(elapsed * 7.2 + bi) * 0.35
          : 0.75 + Math.sin(elapsed * 2.8 + bi) * 0.15;
      }
      for (let ci = 0; ci < rv.winCrownStarMeshes.length; ci++) {
        const sm = rv.winCrownStarMeshes[ci];
        const woven = this.winterState.crownStarsWoven[ci];
        sm.rotation.y += dt * (woven ? 2.2 : 0.75);
        sm.scale.setScalar(woven ? 1.16 + Math.sin(elapsed * 3.8 + ci) * 0.05 : 1.0);
        (sm.material as THREE.MeshStandardMaterial).emissiveIntensity = woven ? 2.1 : 0.6;
      }
      for (let ui = 0; ui < rv.winUpdraftHelices.length; ui++) {
        const hx = rv.winUpdraftHelices[ui];
        hx.rotation.z += dt * 2.4;
        hx.position.y = WINTER_UPDRAFT_Y[ui] + 1.25 + ((elapsed * 1.4 + ui * 0.5) % 1.2);
      }
    }
  }

  private stepFlies(dt: number, elapsed: number): void {
    this.flySpawnTimer += dt;
    if (this.flySpawnTimer > 5.5 && this.flies.length < 6) {
      this.flySpawnTimer = 0;
      const pool = SPECIES_BY_REALM[this.currentRealm] ?? FALLBACK_FLY_POOL;
      const sp = pool[Math.floor(Math.random() * pool.length)];
      const pat =
        this.patterns.length > 0
          ? this.patterns[Math.floor(Math.random() * this.patterns.length)]
          : null;
      const base = pat
        ? _vSpawn.set(pat.center.x, pat.center.y + 1.5, pat.center.z)
        : _vSpawn.set((Math.random() - 0.5) * 14, 1.8, -Math.random() * 12);
      this.spawnAmbientFly(sp, base);
    }

    for (let i = this.flies.length - 1; i >= 0; i--) {
      const f = this.flies[i];
      f.phase += dt * 18;

      if (!this.isGrounded && f.pos.distanceToSquared(this.spiderPos) < 3.5344) {
        this.tryHarvestNearbyFly(true, f);
        continue;
      }

      if (f.caughtPatternId && f.pos.distanceToSquared(this.spiderPos) < 1.8225) {
        this.tryHarvestNearbyFly(false, f);
        continue;
      }

      f.rig.silkWrapMesh.visible = Boolean(f.caughtPatternId);
      let flyGroundY: number | null = null;
      if (f.caughtPatternId) {
        f.rig.silkWrapMesh.rotation.z = f.phase * 0.4;
        const pat = this.patternById.get(f.caughtPatternId);
        if (!pat) {
          f.caughtPatternId = null;
          f.rig.silkWrapMesh.visible = false;
          continue;
        }
        f.pos.set(
          pat.center.x + Math.sin(f.phase * 1.4) * 0.25,
          pat.center.y + 0.25 + Math.cos(f.phase * 2.1) * 0.12,
          pat.center.z + Math.cos(f.phase * 1.1) * 0.25,
        );
        f.rig.body.position.y = THREE.MathUtils.damp(f.rig.body.position.y, 0, 8, dt);
        f.rig.body.rotation.x = THREE.MathUtils.damp(f.rig.body.rotation.x, 0, 8, dt);
        f.rig.body.rotation.z = Math.sin(f.phase * 2.4) * 0.35;
        f.escapeTimer -= dt;
        if (f.escapeTimer <= 0 && f.species === 'nimble') {
          f.caughtPatternId = null;
          f.rig.silkWrapMesh.visible = false;
          f.vel.set(2.5, 1.2, -2.5);
        }
      } else {
        let targetPat: WovenPattern | null = null;
        let bestDistSq = 999 * 999;
        for (let pi = 0; pi < this.patterns.length; pi++) {
          const pat = this.patterns[pi];
          if (pat.shape === 'decoy') continue;
          const affinity = computePatternSpeciesAffinity(pat.shape, f.species);
          const effRadius = pat.lureRadius * affinity;
          const fdx = f.pos.x - pat.center.x;
          const fdz = f.pos.z - pat.center.z;
          const dSq = fdx * fdx + fdz * fdz;
          if (dSq < effRadius * effRadius && dSq < bestDistSq) {
            bestDistSq = dSq;
            targetPat = pat;
          }
        }

        if (targetPat) {
          _v1.set(targetPat.center.x, targetPat.center.y + 0.35, targetPat.center.z).sub(f.pos);
          if (_v1.lengthSq() < 0.5625) {
            f.caughtPatternId = targetPat.id;
            f.escapeTimer =
              (f.species === 'nimble' ? 9 : 14) * (0.65 + targetPat.strength * 0.7);
          } else {
            const pullSpeed =
              2.8 * computePatternSpeciesAffinity(targetPat.shape, f.species);
            _v1.normalize().multiplyScalar(pullSpeed);
            f.vel.lerp(_v1, dt * 3.5);
          }
        } else if (f.species === 'tearbearer') {
          _v1.set(1.2, 1.4, -10.5).sub(f.pos);
          if (_v1.lengthSq() > 2.25) {
            _v1.normalize().multiplyScalar(2.1);
            f.vel.lerp(_v1, dt * 2.0);
          } else {
            f.vel.set(Math.sin(elapsed) * 0.8, 0, Math.cos(elapsed) * 0.8);
          }
        } else {
          // Organic erratic insect flight with smooth random heading turns
          if (Math.random() < dt * 1.4) {
            f.vel.x += (Math.random() - 0.5) * 1.6;
            f.vel.z += (Math.random() - 0.5) * 1.6;
          }
          f.vel.x += Math.sin(elapsed * 2.1 + f.phase * 1.3) * dt * 2.0;
          f.vel.z += Math.cos(elapsed * 1.8 + f.phase * 1.1) * dt * 2.0;
          f.vel.clampLength(0, 2.5);
        }

        f.pos.addScaledVector(f.vel, dt);
        f.pos.x = THREE.MathUtils.clamp(f.pos.x, -34, 34);
        f.pos.z = THREE.MathUtils.clamp(f.pos.z, -34, 20);
        flyGroundY = groundHeightAt(f.pos.x, f.pos.z, this.currentRealm);
        f.pos.y = Math.max(
          flyGroundY + 0.85,
          Math.min(flyGroundY + 2.8, f.pos.y + Math.sin(f.phase * 0.32) * dt * 0.65),
        );
        const speedSq = f.vel.x * f.vel.x + f.vel.z * f.vel.z;
        const speed = Math.sqrt(speedSq);
        f.rig.body.position.y = Math.sin(elapsed * (f.species === 'nimble' ? 6.4 : 4.1) + f.phase) * 0.045;
        f.rig.body.rotation.x = THREE.MathUtils.damp(
          f.rig.body.rotation.x,
          THREE.MathUtils.clamp(speed * 0.14, 0, 0.34),
          7,
          dt,
        );
        const turnCross = Math.sin(f.rig.root.rotation.y) * f.vel.z - Math.cos(f.rig.root.rotation.y) * f.vel.x;
        f.rig.body.rotation.z = THREE.MathUtils.damp(
          f.rig.body.rotation.z,
          THREE.MathUtils.clamp(turnCross * 0.18, -0.34, 0.34),
          8,
          dt,
        );
      }

      f.rig.root.position.copy(f.pos);
      if (f.vel.lengthSq() > 0.05) {
        const targetYaw = Math.atan2(f.vel.x, f.vel.z);
        let dYaw = targetYaw - f.rig.root.rotation.y;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        f.rig.root.rotation.y += dYaw * Math.min(1, dt * 9);
      }

      // 2-stage LOD optimization: skip wing/haltere beyond 26m; articulate head/proboscis/abdomen within 10m
      const camDistSq = this.camera.position.distanceToSquared(f.pos);
      if (camDistSq < 676) {
        const baseFreq = f.species === 'nimble' ? 74 : f.species === 'tearbearer' ? 46 : 58;
        const struggleBurst = f.caughtPatternId
          ? Math.sin(elapsed * 4.8 + f.phase) > -0.15
            ? 1.38
            : 0.42
          : 1.0;
        const wingArg = elapsed * baseFreq + f.phase;
        const buzz = Math.sin(wingArg) * 0.56 * struggleBurst;
        const wingPitch = Math.cos(wingArg) * 0.35 * struggleBurst;
        f.rig.wings[0].rotation.y = buzz;
        f.rig.wings[1].rotation.y = -buzz;
        f.rig.wings[0].rotation.x = -Math.PI / 2 + wingPitch;
        f.rig.wings[1].rotation.x = -Math.PI / 2 + wingPitch;

        f.rig.blurFans[0].scale.y = (0.85 + Math.abs(Math.sin(wingArg * 0.65)) * 0.35) * (0.65 + 0.35 * struggleBurst);
        f.rig.blurFans[1].scale.y = f.rig.blurFans[0].scale.y;

        f.rig.halteres[0].position.y = 0.04 + Math.cos(wingArg) * 0.015 * struggleBurst;
        f.rig.halteres[1].position.y = 0.04 - Math.cos(wingArg) * 0.015 * struggleBurst;

        if (camDistSq < 100) {
          f.rig.headGroup.rotation.x = Math.sin(elapsed * 4.4 + f.phase) * 0.16;
          f.rig.headGroup.rotation.y = Math.cos(elapsed * 3.1 + f.phase) * 0.18;
          f.rig.proboscis.rotation.x =
            0.2 + Math.abs(Math.sin(elapsed * 8.5 + f.phase)) * (f.caughtPatternId ? 0.35 * struggleBurst : 0.14);
          f.rig.abdomen.rotation.x =
            -0.06 + Math.sin(elapsed * (f.caughtPatternId ? 14 : 6.2) + f.phase) * 0.14 * struggleBurst;
        }

        const dxG = f.pos.x - f.cachedGroundX;
        const dzG = f.pos.z - f.cachedGroundZ;
        if (
          flyGroundY === null &&
          (f.cachedGroundRealm !== this.currentRealm || dxG * dxG + dzG * dzG > 0.04)
        ) {
          f.cachedGroundY = groundHeightAt(f.pos.x, f.pos.z, this.currentRealm);
          f.cachedGroundX = f.pos.x;
          f.cachedGroundZ = f.pos.z;
          f.cachedGroundRealm = this.currentRealm;
        } else if (flyGroundY !== null) {
          f.cachedGroundY = flyGroundY;
          f.cachedGroundX = f.pos.x;
          f.cachedGroundZ = f.pos.z;
          f.cachedGroundRealm = this.currentRealm;
        }
        f.rig.shadowDisc.position.y = -(f.pos.y - f.cachedGroundY) + 0.025;
      }
    }
  }

  private animatePavutin(dt: number, elapsed: number, isMoving: boolean): void {
    this.pavutin.root.position.copy(this.spiderPos);
    this.pavutin.root.rotation.y = this.spiderYaw;

    // Yaw velocity & terrain slope estimation (zero heap allocations)
    let yawDelta = this.spiderYaw - this.prevSpiderYaw;
    while (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
    while (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
    this.prevSpiderYaw = this.spiderYaw;
    const rawYawRate = dt > 0.001 ? yawDelta / dt : 0;
    this.smoothedYawRate = THREE.MathUtils.damp(this.smoothedYawRate, rawYawRate, 10, dt);

    if (this.isGrounded && !this.isSwimming && !this.onSilkBridge) {
      if (
        this.spiderPos.x !== this.lastSlopeX ||
        this.spiderPos.z !== this.lastSlopeZ ||
        this.spiderYaw !== this.lastSlopeYaw ||
        this.currentRealm !== this.lastSlopeRealm
      ) {
        this.lastSlopeX = this.spiderPos.x;
        this.lastSlopeZ = this.spiderPos.z;
        this.lastSlopeYaw = this.spiderYaw;
        this.lastSlopeRealm = this.currentRealm;
        computeTerrainSlopeAngles(
          this.spiderPos.x,
          this.spiderPos.z,
          this.spiderYaw,
          this.getActiveColliders(),
          _slopeAngles,
          this.currentRealm,
        );
      }
      this.smoothedTerrainPitch = THREE.MathUtils.damp(this.smoothedTerrainPitch, _slopeAngles.pitch, 10, dt);
      this.smoothedTerrainRoll = THREE.MathUtils.damp(this.smoothedTerrainRoll, _slopeAngles.roll, 10, dt);
    } else {
      this.smoothedTerrainPitch = THREE.MathUtils.damp(this.smoothedTerrainPitch, 0, 10, dt);
      this.smoothedTerrainRoll = THREE.MathUtils.damp(this.smoothedTerrainRoll, 0, 10, dt);
    }

    // Determine gaze direction toward nearest fly, wasp, or realm elder (zero allocation)
    let gazeYawDelta = 0;
    let gazePitchDelta = 0;
    let gazeDistSq = 49;
    let gx = 0;
    let gy = 0;
    let gz = 0;
    let hasGaze = false;

    if (this.waspState === 'investigate' || this.waspState === 'dive') {
      gx = this.waspPos.x;
      gy = this.waspPos.y;
      gz = this.waspPos.z;
      hasGaze = true;
    } else {
      for (let fi = 0; fi < this.flies.length; fi++) {
        const fp = this.flies[fi].pos;
        const dSq =
          (fp.x - this.spiderPos.x) * (fp.x - this.spiderPos.x) +
          (fp.z - this.spiderPos.z) * (fp.z - this.spiderPos.z);
        if (dSq < gazeDistSq) {
          gazeDistSq = dSq;
          gx = fp.x;
          gy = fp.y;
          gz = fp.z;
          hasGaze = true;
        }
      }
      if (!hasGaze && this.currentRealm === 'hollow') {
        const ux = this.world.uspokh.root.position.x;
        const uz = this.world.uspokh.root.position.z;
        const dSq =
          (ux - this.spiderPos.x) * (ux - this.spiderPos.x) +
          (uz - this.spiderPos.z) * (uz - this.spiderPos.z);
        if (dSq < 28) {
          gx = ux;
          gy = this.world.uspokh.root.position.y + 0.3;
          gz = uz;
          hasGaze = true;
        }
      }
    }
    if (hasGaze) {
      const worldTargetYaw = Math.atan2(gx - this.spiderPos.x, gz - this.spiderPos.z);
      let relYaw = worldTargetYaw - this.spiderYaw;
      while (relYaw > Math.PI) relYaw -= Math.PI * 2;
      while (relYaw < -Math.PI) relYaw += Math.PI * 2;
      gazeYawDelta = relYaw;
      const gdx = gx - this.spiderPos.x;
      const gdz = gz - this.spiderPos.z;
      const horizD = Math.max(0.4, Math.sqrt(gdx * gdx + gdz * gdz));
      gazePitchDelta = Math.atan2(gy - (this.spiderPos.y + 0.25), horizD);
    }

    _biomechInput.elapsed = elapsed;
    _biomechInput.isMoving = isMoving;
    _biomechInput.isSprinting = this.isSprinting;
    _biomechInput.isGrounded = this.isGrounded;
    _biomechInput.velY = this.spiderVelY;
    _biomechInput.yawRate = this.smoothedYawRate;
    _biomechInput.terrainPitch = this.smoothedTerrainPitch;
    _biomechInput.terrainRoll = this.smoothedTerrainRoll;
    _biomechInput.isSwimming = this.isSwimming;
    _biomechInput.isSailGliding = this.isSailGliding;
    _biomechInput.isFencing = this.fencingTimer > 0;
    _biomechInput.combatBlend = this.combatStanceBlend;
    _biomechInput.shootRecoil = this.shootRecoilTimer / 0.44;
    _biomechInput.fearIntensity = this.fear / 100;
    _biomechInput.isSpeaking = this.whisperSpeaker === 'pavutin' && this.whisperTimer > 0;
    _biomechInput.nearAnchor = this.screen === 'playing' && !isMoving && this.cachedNearAnchor !== null;
    _biomechInput.gazeYawDelta = gazeYawDelta;
    _biomechInput.gazePitchDelta = gazePitchDelta;
    _biomechInput.squashY = this.spiderSquashY;

    const bio = computeSpiderBiomechanics(_biomechInput, _biomechOut);

    this.spiderSquashY = THREE.MathUtils.damp(this.spiderSquashY, 1.0, 12, dt);
    const combat = this.combatStanceBlend;
    const stealthScaleY = this.hiddenInNettle ? 0.72 : 1.0 - combat * 0.14;
    const finalScaleY = stealthScaleY * this.spiderSquashY;
    const horizComp = 1 / Math.sqrt(Math.max(0.55, this.spiderSquashY));

    const tremble =
      this.fear > 15 ? Math.sin(elapsed * 38) * (this.fear / 100) * 0.035 : 0;

    // Exertion-coupled asymmetric breathing rhythm + sprint bounce + tetrapod COM weight transfer + buoyancy
    const breathRate =
      2.15 +
      (this.isSprinting && isMoving ? 1.15 : 0) +
      combat * 0.75 +
      (this.fear / 100) * 1.65;
    this.breathPhaseAcc += dt * breathRate;
    const breathPhase = this.breathPhaseAcc;
    const breathPulse =
      Math.sin(breathPhase) * 0.72 + Math.sin(breathPhase * 2.0 - 0.8) * 0.28;
    const breathHoriz = horizComp * (1 + breathPulse * 0.02 + combat * 0.04);
    const breathVert = finalScaleY * (1 - breathPulse * 0.015);
    const comSway =
      isMoving && this.isGrounded && !this.isSwimming && this.currentMoveSpeed > 0.35
        ? Math.sin(this.walkDistance * bio.gaitFreq) * (this.isSprinting ? 0.016 : 0.011)
        : 0;
    const strideBounce =
      isMoving && this.isGrounded && !this.isSwimming
        ? Math.abs(Math.sin(this.walkDistance * (this.isSprinting ? 10.5 : 7.5))) * (this.isSprinting ? 0.06 : 0.04)
        : 0;
    if (
      this.screen === 'playing' &&
      isMoving &&
      this.isSprinting &&
      this.isGrounded &&
      !this.isSwimming &&
      !this.onSilkBridge &&
      this.currentMoveSpeed > 1.2
    ) {
      const dustStep = Math.floor(this.walkDistance * 1.65);
      if (dustStep !== this.lastSprintDustStep) {
        this.lastSprintDustStep = dustStep;
        _v1.set(
          this.spiderPos.x - Math.sin(this.spiderYaw) * 0.34,
          this.spiderPos.y + 0.06,
          this.spiderPos.z - Math.cos(this.spiderYaw) * 0.34,
        );
        this.burstMotes(_v1, 2, 0.14);
      }
    } else {
      this.lastSprintDustStep = -1;
    }
    const bridgeBounce =
      this.onSilkBridge && isMoving && this.isGrounded
        ? Math.sin(this.walkDistance * 7.5) * 0.018
        : 0;
    const swimBuoyancy =
      bio.swimFactor * (Math.sin(elapsed * 4.8) * 0.032 + 0.04);

    this.pavutin.body.scale.set(breathHoriz, breathVert, breathHoriz);
    this.pavutin.body.position.x = tremble + comSway;
    this.pavutin.body.position.y =
      0.27 * finalScaleY -
      combat * 0.045 +
      breathPulse * 0.018 +
      strideBounce +
      bridgeBounce +
      swimBuoyancy;
    this.pavutin.body.rotation.x =
      bio.forwardPitch + (this.isGrounded ? breathPulse * 0.028 : 0);
    this.pavutin.body.rotation.z =
      bio.turnBankRoll + comSway * 1.15 + Math.sin(elapsed * 1.45) * 0.015;

    // Subtle abdomen breathing, inertial turn follow-through & spinneret shoot recoil
    this.smoothedAbdomenYawLag = THREE.MathUtils.damp(
      this.smoothedAbdomenYawLag,
      bio.abdomenYawLag,
      7.5,
      dt,
    );
    this.smoothedAbdomenRollLag = THREE.MathUtils.damp(
      this.smoothedAbdomenRollLag,
      bio.abdomenRollLag,
      8.0,
      dt,
    );
    this.pavutin.abdomen.rotation.x = !this.isGrounded
      ? THREE.MathUtils.clamp(-this.spiderVelY * 0.06, -0.35, 0.35) - bio.shootKick * 0.25
      : Math.sin(breathPhase + 0.4) * 0.048 + combat * 0.14 - bio.shootKick * 0.28;
    this.pavutin.abdomen.rotation.y = this.smoothedAbdomenYawLag;
    this.pavutin.abdomen.rotation.z = this.smoothedAbdomenRollLag;
    const aimPull = this.activeThreadFrom || this.grappleActive ? 0.16 : 0;
    this.pavutin.spinneretGroup.rotation.x = aimPull + bio.shootKick * 0.42;
    this.pavutin.spinneretGroup.rotation.y = -this.smoothedAbdomenYawLag * 0.35;
    this.pavutin.spinneretGroup.position.z = -0.25 + bio.shootKick * 0.032;

    // Live setae (hair) sensory vibration: vertex harmonic wave + subtle micro-rotation oscillation
    _setaeInput.breathPulse = breathPulse;
    _setaeInput.combatBlend = combat;
    _setaeInput.fearIntensity = this.fear / 100;
    _setaeInput.windStrength = this.windStrength;
    _setaeInput.isGrounded = this.isGrounded;
    const setaeAmp = computeSetaeVibrationAmp(_setaeInput);
    this.pavutin.setaeUniforms.uSetaeTime.value = elapsed;
    this.pavutin.setaeUniforms.uSetaeAmp.value = setaeAmp;
    const bristleSpin = 0.012 + combat * 0.014 + (this.fear / 100) * 0.012;
    this.pavutin.abdSetaeGroup.rotation.x = Math.sin(elapsed * 6.4) * bristleSpin;
    this.pavutin.abdSetaeGroup.rotation.z = Math.cos(elapsed * 5.2) * bristleSpin * 0.85;
    this.pavutin.cephSetaeGroup.rotation.x = Math.sin(elapsed * 7.6 + 0.8) * bristleSpin * 0.9;
    this.pavutin.cephSetaeGroup.rotation.y = Math.cos(elapsed * 6.1) * bristleSpin * 0.7;

    this.idleTapSoundCooldown = Math.max(0, this.idleTapSoundCooldown - dt);
    const fenceProgress = this.fencingTimer > 0 ? Math.sin((this.fencingTimer / 0.56) * Math.PI) : 0;

    const legs = this.pavutin.legs;
    for (let li = 0; li < legs.length; li++) {
      const leg = legs[li];
      if (!this.isGrounded && !this.isSwimming) {
        if (this.grappleActive) {
          // Aerodynamic grapple vault posture: forelegs reach forward toward anchor, rear legs trail cleanly
          const reachMix = 1 - this.grappleProgress * 0.45;
          leg.hip.rotation.z = leg.side * (leg.index < 2 ? 0.14 : 0.28);
          leg.hip.rotation.x = leg.index < 2 ? -0.72 * reachMix : 0.56;
          leg.knee.rotation.z = leg.side * (leg.index < 2 ? -0.18 : 0.26);
          leg.ankle.rotation.z = -leg.side * (leg.index < 2 ? 0.12 : 0.22);
          leg.tarsus.rotation.z = -leg.side * (leg.index < 2 ? -0.06 : 0.2);
        } else {
          // Dynamic airborne pounce, Silk Sail flare, and landing pre-brace reach transition
          const sailOpen = this.isSailGliding ? 0.45 : 0;
          const airReach = THREE.MathUtils.clamp(-this.spiderVelY * 0.052, -0.32, 0.28);
          const landBrace = THREE.MathUtils.clamp((-this.spiderVelY - 0.5) * 0.085, 0, 0.28);
          leg.hip.rotation.z = leg.side * (0.24 - airReach * 0.45 + sailOpen * 0.35 + landBrace * 0.42);
          leg.hip.rotation.x =
            (leg.index < 2 ? -0.34 - sailOpen * 0.22 - landBrace * 0.2 : 0.3 + sailOpen * 0.2 + landBrace * 0.14) +
            Math.sin(elapsed * 14 + leg.index) * 0.08;
          leg.knee.rotation.z = leg.side * (airReach * 0.35 - sailOpen * 0.28 - landBrace * 0.24);
          leg.ankle.rotation.z = -leg.side * (0.14 - sailOpen * 0.12 - landBrace * 0.18);
          leg.tarsus.rotation.z = -leg.side * (0.16 - landBrace * 0.12);
        }
      } else if (this.isSwimming) {
        // Buoyant 8-leg alternating water-sculling paddle gait
        const phaseOffset =
          (leg.index % 2 === 0 ? 0 : Math.PI) + (leg.side === 1 ? Math.PI : 0);
        const paddleCycle = (isMoving ? this.walkDistance * 5.5 : elapsed * 2.2) + phaseOffset;
        const stroke = Math.sin(paddleCycle);
        const recovery = Math.max(0, Math.cos(paddleCycle));
        leg.hip.rotation.z = leg.side * (0.36 + recovery * 0.22);
        leg.hip.rotation.x = stroke * bio.strideAmp;
        leg.knee.rotation.z = -leg.side * (0.32 - recovery * 0.18);
        leg.ankle.rotation.z = -leg.side * (0.18 - stroke * 0.22);
        leg.tarsus.rotation.z = -leg.side * (-0.28 + recovery * 0.36);
      } else {
        const phaseOffset =
          (leg.index % 2 === 0 ? 0 : Math.PI) + (leg.side === 1 ? Math.PI : 0);
        const rawSwing = isMoving
          ? Math.sin(this.walkDistance * bio.gaitFreq + phaseOffset)
          : Math.sin(elapsed * 2 + leg.index) * 0.05;
        const swing = isMoving
          ? rawSwing * (this.currentMoveSpeed < 0.35 ? -leg.side * bio.turnSpinBias * 1.1 : 1 - Math.abs(bio.turnSpinBias) * 0.15) +
            rawSwing * (this.currentMoveSpeed >= 0.35 ? leg.side * bio.turnSpinBias * 0.28 : 0)
          : rawSwing;
        const lift = isMoving
          ? Math.max(0, Math.cos(this.walkDistance * bio.gaitFreq + phaseOffset))
          : 0;

        // Idle front-leg sensory soil tapping when Pavutin stands motionless on the ground
        const isIdleStanding = !isMoving && this.isGrounded && !this.grappleActive;
        const tapPulse = computeIdleTapPulse(elapsed, leg.index, leg.side, isIdleStanding);
        if (leg.index === 0) {
          const tapIdx = leg.side === -1 ? 0 : 1;
          const prevTap = this.lastIdleTapPulses[tapIdx];
          this.lastIdleTapPulses[tapIdx] = tapPulse;
          if (
            this.screen === 'playing' &&
            isIdleStanding &&
            prevTap >= 0.42 &&
            tapPulse < 0.42 &&
            this.idleTapSoundCooldown <= 0
          ) {
            this.sound.playPawTap();
            this.idleTapSoundCooldown = 0.42;
          }
        }

        // Combat & Non-Lethal Fencing Parry stance: forelegs sweep into diagonal guard while hind legs brace
        const isForeGuard = leg.index === 0;
        const frontRaise =
          (leg.index === 0 ? Math.max(combat, bio.fencingFactor * 0.9) : leg.index === 1 ? combat * 0.45 : 0);
        const rearBrace = leg.index >= 2 ? Math.max(combat, bio.fencingFactor * 0.5) * 0.24 : 0;
        const stanceJitter = frontRaise * Math.sin(elapsed * 12 + leg.side) * 0.06;
        const fenceSweepX = isForeGuard ? fenceProgress * (leg.side * 0.42 - 0.58) : 0;
        const fenceSweepZ = isForeGuard ? fenceProgress * -leg.side * 0.44 : 0;

        // 8-leg landing impact suspension flexion absorbs vertical compression cleanly
        const suspFlare = bio.landingFlex * 0.26;
        const suspKnee = bio.landingFlex * 0.38;
        const suspAnkle = bio.landingFlex * 0.22;

        leg.hip.rotation.z =
          leg.side * (lift * 0.26 + suspFlare - frontRaise * 0.46 + rearBrace * 0.12 - tapPulse * 0.24) +
          fenceSweepZ +
          stanceJitter;
        leg.hip.rotation.x =
          swing * bio.strideAmp - frontRaise * 0.42 + rearBrace * 0.2 - tapPulse * 0.2 + fenceSweepX;
        leg.knee.rotation.z =
          leg.side * (lift * 0.22 + suspKnee - frontRaise * 0.24 + tapPulse * 0.28);
        leg.ankle.rotation.z =
          -leg.side * (lift * 0.16 + suspAnkle + frontRaise * 0.18 + tapPulse * 0.24);
        leg.tarsus.rotation.z =
          -leg.side * (-0.12 + lift * 0.28 + bio.landingFlex * 0.14 + frontRaise * 0.22);
      }
    }

    // Eyes gaze tracking with natural ocular micro-saccades + blinking + labrum speech + chelicerae + pedipalp finger-claws
    const saccadeGate = Math.sin(elapsed * 2.15) > 0.72 ? 1 : 0.22;
    const microSaccadeYaw = Math.sin(elapsed * 19.3) * 0.032 * saccadeGate;
    const microSaccadePitch = Math.cos(elapsed * 16.7) * 0.02 * saccadeGate;
    for (let pi = 0; pi < this.pavutin.pupils.length; pi++) {
      this.pavutin.pupils[pi].rotation.y = bio.gazeYaw + microSaccadeYaw;
      this.pavutin.pupils[pi].rotation.x = -bio.gazePitch + microSaccadePitch;
    }
    const lidScaleY = 0.16 + bio.blinkWeight * 0.96;
    const lidRotX = -Math.PI * 0.42 + bio.blinkWeight * (Math.PI * 0.34);
    this.pavutin.eyelids[0].scale.y = lidScaleY;
    this.pavutin.eyelids[1].scale.y = lidScaleY;
    this.pavutin.eyelids[0].rotation.x = lidRotX;
    this.pavutin.eyelids[1].rotation.x = lidRotX;
    this.pavutin.brows[0].rotation.z = 0.12 - bio.browTilt;
    this.pavutin.brows[1].rotation.z = -0.12 + bio.browTilt;

    this.pavutin.labrum.rotation.x = 0.08 + bio.lipAperture * 0.42;
    this.pavutin.labrum.position.y = -0.048 - bio.lipAperture * 0.014;

    const nearInteract =
      this.screen === 'playing' && !isMoving && this.cachedNearAnchor !== null ? 0.55 : 0;
    const palpSpeed = 3.4 + combat * 7.5 + nearInteract * 2.5 + bio.fencingFactor * 5.0;
    const palpAmp = 0.14 + combat * 0.12 + nearInteract * 0.06;
    const palpWave = Math.sin(elapsed * palpSpeed) * palpAmp;
    this.pavutin.pedipalps[0].rotation.x = palpWave - combat * 0.28 - nearInteract * 0.12 - fenceProgress * 0.45;
    this.pavutin.pedipalps[1].rotation.x = -palpWave - combat * 0.28 - nearInteract * 0.12 - fenceProgress * 0.45;
    this.pavutin.pedipalps[0].rotation.y = -combat * 0.24 + bio.gazeYaw * 0.35;
    this.pavutin.pedipalps[1].rotation.y = combat * 0.24 + bio.gazeYaw * 0.35;
    this.pavutin.pedipalpClaws[0].rotation.x = -0.15 + bio.fingerCurl * 0.52;
    this.pavutin.pedipalpClaws[1].rotation.x = -0.15 + bio.fingerCurl * 0.52;
    this.pavutin.pedipalpClaws[0].rotation.z = -bio.fingerCurl * 0.24;
    this.pavutin.pedipalpClaws[1].rotation.z = bio.fingerCurl * 0.24;

    this.pavutin.chelicerae[0].rotation.z =
      Math.sin(elapsed * 2.2) * 0.06 - combat * 0.18 - bio.lipAperture * 0.12;
    this.pavutin.chelicerae[1].rotation.z =
      -Math.sin(elapsed * 2.2) * 0.06 + combat * 0.18 + bio.lipAperture * 0.12;

    // Ground contact shadow shrinks gently when spider leaps high (cached when X/Z/realm unchanged)
    if (
      this.spiderPos.x !== this.lastGroundSampleX ||
      this.spiderPos.z !== this.lastGroundSampleZ ||
      this.currentRealm !== this.lastGroundSampleRealm
    ) {
      this.lastGroundSampleX = this.spiderPos.x;
      this.lastGroundSampleZ = this.spiderPos.z;
      this.lastGroundSampleRealm = this.currentRealm;
      this.cachedPavutinGroundY = this.surfaceHeightAt(this.spiderPos.x, this.spiderPos.z);
    }
    const groundY = this.cachedPavutinGroundY;
    const heightOffGround = Math.max(0, this.spiderPos.y - groundY);
    this.pavutin.shadowDisc.position.y = -heightOffGround + 0.02;
    const shadowScale = Math.max(0.45, 1 - heightOffGround * 0.22);
    this.pavutin.shadowDisc.scale.setScalar(shadowScale);

    const silkRatio = this.silk / this.maxSilk;
    const invulnPulse =
      this.waspHitInvulnTimer > 0 || this.dashIFrameTimer > 0
        ? 0.9 + Math.abs(Math.sin(elapsed * 18)) * 0.75
        : 0;
    this.pavutin.silkGlowMat.emissiveIntensity =
      0.28 + silkRatio * 1.2 + combat * 0.45 + invulnPulse;
    this.pavutin.silkBead.scale.setScalar(
      0.82 + silkRatio * 0.46 + Math.sin(elapsed * 4.2) * 0.12 + bio.shootKick * 0.35,
    );
    this.pavutin.tapetumMat.opacity =
      0.44 + combat * 0.24 + (this.fear / 100) * 0.22 + Math.sin(elapsed * 3.1) * 0.05;
    const predatorMix = THREE.MathUtils.clamp(
      Math.max(combat, (this.fear / 100) * 0.85),
      0,
      1,
    );
    this.pavutin.tapetumMat.color
      .copy(_tapetumCoolColor)
      .lerp(_tapetumPredatorColor, predatorMix);

    // Silk Sail unfurl, structural rib flex & fencing crescent parry ribbon
    const parryGlow = Math.max(bio.parryArc * 0.85, fenceProgress);
    if (parryGlow > 0.04) {
      this.pavutin.parryRibbon.visible = true;
      this.pavutin.parryMat.opacity = Math.min(0.92, parryGlow * 0.88);
      this.pavutin.parryRibbon.rotation.z = Math.sin(elapsed * 16) * 0.24;
      this.pavutin.parryRibbon.scale.setScalar(0.85 + parryGlow * 0.45);
    } else {
      this.pavutin.parryRibbon.visible = false;
    }

    const baseBurst = this.dashTimer > 0 ? 1.0 : this.isSprinting ? 0.35 : 0;
    const launchImpulseBurst = !this.isGrounded && this.spiderVelY > 3.2 ? 0.68 : 0;
    const grappleBurst = this.grappleActive ? 0.95 : 0;
    const landCompressionBurst = Math.max(0, 1 - this.spiderSquashY) * 1.45;
    const parrySweepBurst = fenceProgress * 0.55;
    const clothAirBurst = Math.max(
      baseBurst,
      launchImpulseBurst,
      grappleBurst,
      this.nearMissAirWake,
      landCompressionBurst,
      parrySweepBurst,
    );
    const worldWindAngle = Math.sin(elapsed * 0.14) * 0.55 + 0.35;
    const localWindAngle = worldWindAngle - this.spiderYaw;
    const clothWetness = this.act2State.wetness;
    const clothFrost = this.currentAct === 'winter' ? this.winterState.frostLevel : 0;
    const sailTarget = this.isSailGliding ? 1.0 : 0.01;
    const curSailScale = this.pavutin.sailGroup.scale.y;
    const nextSailScale = THREE.MathUtils.damp(curSailScale, sailTarget, 11, dt);
    if (nextSailScale > 0.04) {
      this.pavutin.sailGroup.visible = true;
      const flutter = Math.sin(elapsed * 9.4) * 0.06 * nextSailScale;
      this.pavutin.sailGroup.scale.set(
        nextSailScale + flutter * 0.4,
        nextSailScale,
        nextSailScale,
      );
      this.pavutin.sailGroup.rotation.z = flutter + bio.sailFlex * 0.35;
      for (let ri = 0; ri < this.pavutin.sailRibs.length; ri++) {
        this.pavutin.sailRibs[ri].rotation.y =
          Math.sin(elapsed * 8.2 + ri * 1.1) * (0.08 + Math.abs(bio.sailFlex));
      }
      this.pavutin.sailMat.opacity = 0.76 * nextSailScale;
      this.pavutin.sailMat.emissiveIntensity =
        0.78 + (this.weather === 'gusty' ? 0.32 : 0) + Math.sin(elapsed * 5.2) * 0.12;
      if (this.pavutin.sailClothSim) {
        this.stepSilkCloth(
          this.pavutin.sailClothSim,
          dt,
          elapsed,
          0.18,
          localWindAngle,
          1.0,
          clothAirBurst,
          clothWetness,
          clothFrost,
        );
      }
    } else {
      this.pavutin.sailGroup.visible = false;
      this.pavutin.sailGroup.scale.set(0.01, 0.01, 0.01);
    }

    if (this.pavutin.mantleClothSim && this.pavutin.mantleMesh) {
      this.pavutin.mantleMesh.visible = true;
      const mantleMat = this.pavutin.mantleMesh.material as THREE.MeshPhysicalMaterial;
      mantleMat.opacity = this.hiddenInNettle ? 0.28 : 0.52;
      this.stepSilkCloth(
        this.pavutin.mantleClothSim,
        dt,
        elapsed,
        0.12,
        localWindAngle,
        this.isSailGliding ? 0.9 : 0,
        clothAirBurst,
        clothWetness,
        clothFrost,
      );
    }
  }

  private stepSilkCloth(
    sim: SilkClothSim,
    dt: number,
    elapsed: number,
    minWind: number,
    localWindAngle: number,
    glideLift: number,
    airBurst: number,
    wetness: number,
    frostStiffness: number,
  ): void {
    _clothStepInput.dt = dt;
    _clothStepInput.elapsed = elapsed;
    _clothStepInput.forwardSpeed = this.currentMoveSpeed;
    _clothStepInput.verticalVel = this.spiderVelY;
    _clothStepInput.yawRate = this.smoothedYawRate;
    _clothStepInput.windStrength = Math.max(minWind, this.windStrength);
    _clothStepInput.windAngle = localWindAngle;
    _clothStepInput.glideLift = glideLift;
    _clothStepInput.airBurst = airBurst;
    _clothStepInput.wetness = wetness;
    _clothStepInput.frostStiffness = frostStiffness;
    sim.step(_clothStepInput);
  }

  private updateTargetingVisuals(elapsed: number): void {
    const near = this.cachedNearAnchor ?? this.findNearestAnchor(ANCHOR_INTERACT_RADIUS);
    const flyReach = this.isGrounded ? 3.0 : 3.55;
    const flyReachSq = flyReach * flyReach;
    let nearFly: (typeof this.flies)[number] | undefined;
    for (let fi = 0; fi < this.flies.length; fi++) {
      const f = this.flies[fi];
      if (f.pos.distanceToSquared(this.spiderPos) < flyReachSq) {
        nearFly = f;
        break;
      }
    }

    // Pooled instanced firefly-pollen spores drifting near interactable fly or twig fork (3 -> 1 draw call)
    if (this.screen === 'playing' && nearFly) {
      this.targetSporesInst.visible = true;
      if (this.lastTargetSporeHex !== 0xffe58f) {
        this.lastTargetSporeHex = 0xffe58f;
        this.targetSporeMat.emissive.setHex(0xffe58f);
      }
      const sporeArr = this.targetSporesInst.instanceMatrix.array as Float32Array;
      for (let idx = 0; idx < 3; idx++) {
        const a = elapsed * 2.6 + idx * ((Math.PI * 2) / 3);
        const base = idx * 16;
        sporeArr[base + 12] = nearFly.pos.x + Math.cos(a) * 0.24;
        sporeArr[base + 13] = nearFly.pos.y + Math.sin(elapsed * 3.4 + idx) * 0.09;
        sporeArr[base + 14] = nearFly.pos.z + Math.sin(a) * 0.24;
      }
      this.targetSporesInst.instanceMatrix.needsUpdate = true;
    } else if (this.screen === 'playing' && near && near.id !== this.activeThreadFrom?.id) {
      this.targetSporesInst.visible = true;
      if (this.lastTargetSporeHex !== 0x9effdb) {
        this.lastTargetSporeHex = 0x9effdb;
        this.targetSporeMat.emissive.setHex(0x9effdb);
      }
      const sporeArr = this.targetSporesInst.instanceMatrix.array as Float32Array;
      for (let idx = 0; idx < 3; idx++) {
        const a = elapsed * 1.9 + idx * ((Math.PI * 2) / 3);
        const base = idx * 16;
        sporeArr[base + 12] = near.position.x + Math.cos(a) * 0.2;
        sporeArr[base + 13] = near.position.y + 0.05 + Math.sin(elapsed * 2.5 + idx) * 0.08;
        sporeArr[base + 14] = near.position.z + Math.sin(a) * 0.2;
      }
      this.targetSporesInst.instanceMatrix.needsUpdate = true;
    } else {
      this.targetSporesInst.visible = false;
    }

    let filamentMinDistSq = 0.0144;
    let filamentRadialScale = 1;
    if (this.grappleActive) {
      // Taut grapple silk line anchored forward from Pavutin's chelicerae toward the grapple anchor
      _v1.set(
        this.spiderPos.x + Math.sin(this.spiderYaw) * 0.36,
        this.spiderPos.y + 0.28,
        this.spiderPos.z + Math.cos(this.spiderYaw) * 0.36,
      );
      _v2.copy(this.grappleAnchorPos);
      filamentMinDistSq = 0.04;
      filamentRadialScale = 1.45 + Math.sin(elapsed * 44) * 0.25;
    } else if (this.activeThreadFrom) {
      // Delicate 3D trailing silk filament from anchor twig straight to Pavutin's spinneret
      const from = this.activeThreadFrom;
      _v1.set(from.position.x, from.position.y, from.position.z);
      _v2.set(
        this.spiderPos.x - Math.sin(this.spiderYaw) * 0.42,
        this.spiderPos.y + 0.24,
        this.spiderPos.z - Math.cos(this.spiderYaw) * 0.42,
      );
    } else {
      this.trailingFilamentMesh.visible = false;
      return;
    }

    _v2.subVectors(_v2, _v1);
    const distSq = _v2.lengthSq();
    if (distSq > filamentMinDistSq) {
      const dist = Math.sqrt(distSq);
      this.trailingFilamentMesh.visible = true;
      this.trailingFilamentMesh.position.set(
        _v1.x + _v2.x * 0.5,
        _v1.y + _v2.y * 0.5,
        _v1.z + _v2.z * 0.5,
      );
      _v2.multiplyScalar(1 / dist);
      _quat.setFromUnitVectors(_upAxis, _v2);
      this.trailingFilamentMesh.quaternion.copy(_quat);
      this.trailingFilamentMesh.scale.set(filamentRadialScale, dist, filamentRadialScale);
    } else {
      this.trailingFilamentMesh.visible = false;
    }
  }

  private animateUspokh(elapsed: number): void {
    if (this.currentRealm !== 'hollow' || !this.world.uspokh.root.visible) return;
    const u = this.world.uspokh;
    const dx = this.spiderPos.x - u.root.position.x;
    const dz = this.spiderPos.z - u.root.position.z;
    const isClose = dx * dx + dz * dz <= 784; // 28m detail threshold
    const isUspokhSpeaking = this.whisperSpeaker === 'uspokh' && this.whisperTimer > 0;
    const talkingBoost = isUspokhSpeaking ? 2.6 : 1.0;
    const breath = Math.sin(elapsed * 1.85);
    u.body.position.y = 0.24 + breath * 0.018;
    u.body.rotation.x = breath * 0.032;
    u.body.rotation.z = Math.sin(elapsed * 1.2) * 0.015;
    u.body.scale.set(1 + breath * 0.018, 1 - breath * 0.012, 1 + breath * 0.018);

    u.abdomen.rotation.x = Math.sin(elapsed * 1.9 + 0.35) * 0.055;
    if (isClose) {
      u.setaeUniforms.uSetaeTime.value = elapsed;
      u.setaeUniforms.uSetaeAmp.value = 0.0042 + Math.abs(breath) * 0.002;
      u.abdSetaeGroup.rotation.x = Math.sin(elapsed * 4.8) * 0.009;
      u.cephSetaeGroup.rotation.x = Math.cos(elapsed * 5.2) * 0.008;

      u.pedipalps[0].rotation.x = Math.sin(elapsed * 2.8 * talkingBoost) * 0.18;
      u.pedipalps[1].rotation.x = -Math.sin(elapsed * 2.8 * talkingBoost) * 0.18;
      u.pedipalps[0].rotation.y = Math.sin(elapsed * 1.6) * 0.02;
      u.pedipalpClaws[0].rotation.x = -0.15 + Math.sin(elapsed * (3.6 + (isUspokhSpeaking ? 3.5 : 0))) * 0.22;
      u.pedipalpClaws[1].rotation.x = -0.15 - Math.sin(elapsed * (3.6 + (isUspokhSpeaking ? 3.5 : 0))) * 0.22;
      const lipOpen = isUspokhSpeaking ? 0.32 + Math.abs(Math.sin(elapsed * 12.8)) * 0.56 : 0.1;
      u.labrum.rotation.x = 0.08 + lipOpen * 0.38;
      u.labrum.position.y = -0.048 - lipOpen * 0.012;
      const uBlink = (elapsed + 0.7) % 4.3 < 0.16 ? Math.sin((((elapsed + 0.7) % 4.3) / 0.16) * Math.PI) : 0;
      u.eyelids[0].scale.y = 0.16 + uBlink * 0.96;
      u.eyelids[1].scale.y = 0.16 + uBlink * 0.96;
      const uWorldYaw = Math.atan2(dx, dz);
      let uRelYaw = uWorldYaw - u.root.rotation.y;
      while (uRelYaw > Math.PI) uRelYaw -= Math.PI * 2;
      while (uRelYaw < -Math.PI) uRelYaw += Math.PI * 2;
      const uGazeYaw = THREE.MathUtils.clamp(uRelYaw, -0.32, 0.32);
      for (let pi = 0; pi < u.pupils.length; pi++) {
        u.pupils[pi].rotation.y = uGazeYaw;
      }

      u.chelicerae[0].rotation.z = Math.sin(elapsed * 1.6) * 0.05 - lipOpen * 0.08;
      u.chelicerae[1].rotation.z = -Math.sin(elapsed * 1.6) * 0.05 + lipOpen * 0.08;
      const uLegs = u.legs;
      for (let li = 0; li < uLegs.length; li++) {
        const leg = uLegs[li];
        const sway = Math.sin(elapsed * 1.4 + leg.index * 0.8 + leg.side) * 0.045;
        leg.hip.rotation.z = leg.side * sway;
        leg.knee.rotation.z = leg.side * sway * 0.6;
        leg.tarsus.rotation.z = -leg.side * (-0.08 + Math.abs(sway) * 0.5);
      }
    }
    const nextUspokhSilk = isUspokhSpeaking ? 0.85 + Math.sin(elapsed * 4) * 0.25 : 0.45;
    if (nextUspokhSilk !== this.lastUspokhSilkEmissive) {
      this.lastUspokhSilkEmissive = nextUspokhSilk;
      u.silkGlowMat.emissiveIntensity = nextUspokhSilk;
    }
    if (u.amuletMat) {
      u.amuletMat.emissiveIntensity = isUspokhSpeaking
        ? 1.05 + Math.sin(elapsed * 3.6) * 0.3
        : 0.48 + Math.sin(elapsed * 1.4) * 0.1;
    }
  }

  private animateFloraAndCaches(dt: number, elapsed: number): void {
    const bCount = this.moonBudsState.bloomedIds.length;
    const cCount = this.rootCacheQuest.foundIds.length;
    const mCount = this.mothMemory.foundIds.length;
    const floraColorsChanged =
      bCount !== this.lastFloraCounts[0] ||
      cCount !== this.lastFloraCounts[1] ||
      mCount !== this.lastFloraCounts[2];
    if (floraColorsChanged) {
      this.bloomedBudSet.clear();
      for (let i = 0; i < bCount; i++) this.bloomedBudSet.add(this.moonBudsState.bloomedIds[i]);
      this.foundCacheSet.clear();
      for (let i = 0; i < cCount; i++) this.foundCacheSet.add(this.rootCacheQuest.foundIds[i]);
      this.foundMothSet.clear();
      for (let i = 0; i < mCount; i++) this.foundMothSet.add(this.mothMemory.foundIds[i]);
    }
    const camPos = this.camera.position;
    const budsVisible = this.world.moonBudGlowInst.visible;
    const budCount = MOON_BUD_SPOTS.length;
    if (budsVisible || floraColorsChanged || !this.moonBudsWasSettled) {
      let budsSettled = !floraColorsChanged;
      const skipStaticCalyx = bCount === 0 && !floraColorsChanged && this.moonBudsWasSettled;
      const calyxArr = this.world.moonBudCalyxInst.instanceMatrix.array as Float32Array;
      const glowArr = this.world.moonBudGlowInst.instanceMatrix.array as Float32Array;
      const glowColorAttr = this.world.moonBudGlowInst.instanceColor;
      const glowColorArr = glowColorAttr ? (glowColorAttr.array as Float32Array) : null;
      for (let i = 0; i < budCount; i++) {
        const spot = MOON_BUD_SPOTS[i];
        const isBloomed = this.bloomedBudSet.has(spot.id);
        const targetVal = isBloomed ? 1 : 0;
        const prevCur = this.moonBudBloomVisuals[i] ?? 0;
        const cur = THREE.MathUtils.damp(prevCur, targetVal, 6.5, dt);
        if (Math.abs(cur - targetVal) > 0.005) budsSettled = false;
        this.moonBudBloomVisuals[i] = cur;

        if (!budsVisible && !floraColorsChanged) continue;

        const by = MOON_BUD_Y[i];
        const pulse = isBloomed ? Math.sin(elapsed * 3.1 + i * 1.2) * 0.06 : 0;
        if (!skipStaticCalyx) {
          const calyxScaleXZ = 0.58 + cur * 0.56 + pulse * 0.5;
          const calyxScaleY = 0.62 + cur * 0.28;
          const yaw = i * 1.12 + elapsed * (isBloomed ? 0.12 : 0);
          const cy = Math.cos(yaw);
          const sy = Math.sin(yaw);
          const off = i * 16;
          calyxArr[off] = cy * calyxScaleXZ;
          calyxArr[off + 1] = 0;
          calyxArr[off + 2] = -sy * calyxScaleXZ;
          calyxArr[off + 3] = 0;
          calyxArr[off + 4] = 0;
          calyxArr[off + 5] = calyxScaleY;
          calyxArr[off + 6] = 0;
          calyxArr[off + 7] = 0;
          calyxArr[off + 8] = sy * calyxScaleXZ;
          calyxArr[off + 9] = 0;
          calyxArr[off + 10] = cy * calyxScaleXZ;
          calyxArr[off + 11] = 0;
          calyxArr[off + 12] = spot.x;
          calyxArr[off + 13] = by + 0.04;
          calyxArr[off + 14] = spot.z;
          calyxArr[off + 15] = 1;
        }

        const coreScale = 0.48 + cur * 0.68 + pulse;
        _dummy.position.set(spot.x, by + 0.18 + cur * 0.11 + pulse * 0.2, spot.z);
        _dummy.rotation.set(elapsed * 0.5, i * 0.85 + elapsed * 0.9, 0.2);
        _dummy.scale.setScalar(coreScale);
        _dummy.updateMatrix();
        _dummy.matrix.toArray(glowArr, i * 16);
        if (glowColorArr && (!budsSettled || floraColorsChanged)) {
          const cOff = i * 3;
          glowColorArr[cOff] = _budDormantCol.r + (_budBloomCol.r - _budDormantCol.r) * cur;
          glowColorArr[cOff + 1] = _budDormantCol.g + (_budBloomCol.g - _budDormantCol.g) * cur;
          glowColorArr[cOff + 2] = _budDormantCol.b + (_budBloomCol.b - _budDormantCol.b) * cur;
        }
      }
      this.moonBudsWasSettled = budsSettled;
      if (budsVisible || floraColorsChanged) {
        if (!skipStaticCalyx) {
          this.world.moonBudCalyxInst.instanceMatrix.needsUpdate = true;
        }
        this.world.moonBudGlowInst.instanceMatrix.needsUpdate = true;
        if (glowColorAttr && (!budsSettled || floraColorsChanged)) {
          glowColorAttr.needsUpdate = true;
        }
      }
    }

    const cacheCount = ROOT_CACHE_SPOTS.length;
    const cachesVisible = this.world.rootCacheAmberInst.visible;
    if ((cachesVisible && cCount < cacheCount) || floraColorsChanged) {
      const cacheArr = this.world.rootCacheAmberInst.instanceMatrix.array as Float32Array;
      const cacheColorAttr = this.world.rootCacheAmberInst.instanceColor;
      const cacheColorArr = cacheColorAttr ? (cacheColorAttr.array as Float32Array) : null;
      for (let i = 0; i < cacheCount; i++) {
        const spot = ROOT_CACHE_SPOTS[i];
        const found = this.foundCacheSet.has(spot.id);
        const cy = ROOT_CACHE_Y[i];
        const bob = found ? 0 : Math.sin(elapsed * 2.6 + i * 1.7) * 0.045;
        _dummy.position.set(spot.x, cy + (found ? 0.1 : 0.29 + bob), spot.z);
        _dummy.rotation.set(0.28, i * 0.9 + (found ? 0 : elapsed * 0.85), 0.2);
        _dummy.scale.setScalar(found ? 0.24 : 1.0 + Math.sin(elapsed * 3.8 + i) * 0.06);
        _dummy.updateMatrix();
        _dummy.matrix.toArray(cacheArr, i * 16);
        if (cacheColorArr && floraColorsChanged) {
          const src = found ? _cacheDoneCol : _cacheOpenCol;
          const cOff = i * 3;
          cacheColorArr[cOff] = src.r;
          cacheColorArr[cOff + 1] = src.g;
          cacheColorArr[cOff + 2] = src.b;
        }
      }
      this.world.rootCacheAmberInst.instanceMatrix.needsUpdate = true;
      if (floraColorsChanged && cacheColorAttr) {
        cacheColorAttr.needsUpdate = true;
      }
    }

    const mothCount = MOTH_COCOON_SPOTS.length;
    const mothsVisible = this.world.mothCocoonShellInst.visible;
    if (mothsVisible || floraColorsChanged) {
      const shellArr = this.world.mothCocoonShellInst.instanceMatrix.array as Float32Array;
      const coreArr = this.world.mothCocoonCoreInst.instanceMatrix.array as Float32Array;
      const coreColorAttr = this.world.mothCocoonCoreInst.instanceColor;
      const coreColorArr = coreColorAttr ? (coreColorAttr.array as Float32Array) : null;
      let anyMothUpdated = floraColorsChanged;
      for (let i = 0; i < mothCount; i++) {
        const spot = MOTH_COCOON_SPOTS[i];
        const found = this.foundMothSet.has(spot.id);
        const my = MOTH_COCOON_Y[i];
        if (!floraColorsChanged) {
          const dx = spot.x - camPos.x;
          const dz = spot.z - camPos.z;
          if (dx * dx + dz * dz > 1024) continue;
        }
        anyMothUpdated = true;
        const bob = found ? 0 : Math.sin(elapsed * 2.1 + i * 1.4) * 0.06;
        const yaw = elapsed * (found ? 0.2 : 0.65) + i * 0.9;
        const posY = my + (found ? 0.14 : 0.38 + bob);
        const off = i * 16;

        _dummy.position.set(spot.x, posY, spot.z);
        _dummy.rotation.set(0.18, yaw, 0.08);
        _dummy.scale.setScalar(found ? 0.36 : 1.0);
        _dummy.updateMatrix();
        _dummy.matrix.toArray(shellArr, off);

        const coreYaw = -yaw * 1.4;
        const coreScale = found ? 0.25 : 0.95 + Math.sin(elapsed * 4.2 + i) * 0.14;
        const cy = Math.cos(coreYaw) * coreScale;
        const sy = Math.sin(coreYaw) * coreScale;
        coreArr[off] = cy;
        coreArr[off + 1] = 0;
        coreArr[off + 2] = -sy;
        coreArr[off + 3] = 0;
        coreArr[off + 4] = 0;
        coreArr[off + 5] = coreScale;
        coreArr[off + 6] = 0;
        coreArr[off + 7] = 0;
        coreArr[off + 8] = sy;
        coreArr[off + 9] = 0;
        coreArr[off + 10] = cy;
        coreArr[off + 11] = 0;
        coreArr[off + 12] = spot.x;
        coreArr[off + 13] = posY;
        coreArr[off + 14] = spot.z;
        coreArr[off + 15] = 1;

        if (coreColorArr && floraColorsChanged) {
          const src = found ? _cocoonDoneCol : _cocoonOpenCol;
          const cOff = i * 3;
          coreColorArr[cOff] = src.r;
          coreColorArr[cOff + 1] = src.g;
          coreColorArr[cOff + 2] = src.b;
        }
      }
      if (anyMothUpdated) {
        this.world.mothCocoonShellInst.instanceMatrix.needsUpdate = true;
        this.world.mothCocoonCoreInst.instanceMatrix.needsUpdate = true;
      }
      if (floraColorsChanged && coreColorAttr) {
        coreColorAttr.needsUpdate = true;
      }
    }
    if (floraColorsChanged) {
      this.lastFloraCounts[0] = bCount;
      this.lastFloraCounts[1] = cCount;
      this.lastFloraCounts[2] = mCount;
    }

    // Chapter 3 Great Anchor Vertical Light-Beacons (pulsing over tall grass, surged by Silk Echo)
    const showBeacons = this.chapter === 'ch3_great_pattern';
    if (showBeacons || this.lastCh3BeaconsVisible !== false) {
      const beaconsChanged = this.lastCh3BeaconsVisible !== showBeacons;
      this.lastCh3BeaconsVisible = showBeacons;
      const beacons = this.world.greatAnchorBeacons;
      for (let i = 0; i < beacons.length; i++) {
        const beacon = beacons[i];
        if (beaconsChanged) {
          beacon.group.visible = showBeacons;
        }
        if (!showBeacons) continue;
        let linkCount = 0;
        for (let si = 0; si < this.strands.length; si++) {
          const s = this.strands[si];
          if (s.isBearing && (s.fromId === beacon.id || s.toId === beacon.id)) {
            linkCount++;
          }
        }
        const isEchoBoosted = this.echoState.active;
        const isComplete = linkCount >= 2;
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * (isEchoBoosted ? 7.5 : 3.2) + i * 1.4);
        const beaconVisualState = (isComplete ? 2 : 0) | (isEchoBoosted ? 1 : 0);
        if (this.lastBeaconVisualStates[i] !== beaconVisualState) {
          this.lastBeaconVisualStates[i] = beaconVisualState;
          beacon.beamMat.color.setHex(isComplete ? 0x6cc997 : isEchoBoosted ? 0xaafaff : 0x70f2ff);
          beacon.haloMat.color.setHex(isComplete ? 0x8effc1 : 0xb8f6ff);
          beacon.haloMat.emissive.setHex(isComplete ? 0x6cc997 : isEchoBoosted ? 0xaafaff : 0x5cd8ff);
        }
        beacon.beamMat.opacity = isComplete
          ? 0.14 + pulse * 0.06
          : isEchoBoosted
            ? 0.54 + pulse * 0.16
            : 0.24 + pulse * 0.14;
        beacon.haloMat.emissiveIntensity = isComplete
          ? 0.9
          : isEchoBoosted
            ? 2.9 + pulse * 0.6
            : 1.5 + pulse * 0.45;
        beacon.crown.rotation.y = elapsed * (isEchoBoosted ? 2.4 : 1.15) + i;
        beacon.crown.position.y = 3.6 + Math.sin(elapsed * 2.6 + i) * 0.24;
        beacon.crown.scale.setScalar(isComplete ? 0.65 : isEchoBoosted ? 1.58 : 1.0 + pulse * 0.2);
      }
    }
  }

  private spawnPondRipple(x: number, z: number): void {
    const r = this.pondRipples[this.rippleCursor];
    this.rippleCursor = (this.rippleCursor + 1) % this.pondRipples.length;
    r.active = true;
    r.x = x;
    r.z = z;
    r.age = 0;
    this.hasActivePondRipples = true;
  }

  private updatePondRipples(dt: number): void {
    if (!this.hasActivePondRipples) return;
    const inst = this.world.pondRipplesInst;
    const arr = inst.instanceMatrix.array as Float32Array;
    const renderRipples = this.currentRealm === 'hollow';
    let activeCount = 0;
    for (let i = 0; i < this.pondRipples.length; i++) {
      const r = this.pondRipples[i];
      if (!r.active) continue;
      r.age += dt;
      if (r.age >= 1.35) {
        r.active = false;
        continue;
      }
      if (renderRipples) {
        const prog = r.age / 1.35;
        const scaleXZ = 0.25 + prog * 1.65;
        const off = activeCount * 16;
        arr[off] = scaleXZ;
        arr[off + 1] = 0;
        arr[off + 2] = 0;
        arr[off + 3] = 0;
        arr[off + 4] = 0;
        arr[off + 5] = 1;
        arr[off + 6] = 0;
        arr[off + 7] = 0;
        arr[off + 8] = 0;
        arr[off + 9] = 0;
        arr[off + 10] = scaleXZ;
        arr[off + 11] = 0;
        arr[off + 12] = r.x;
        arr[off + 13] = POND_WATER_Y + 0.018;
        arr[off + 14] = r.z;
        arr[off + 15] = 1;
      }
      activeCount++;
    }
    inst.count = activeCount;
    inst.visible = renderRipples && activeCount > 0;
    this.hasActivePondRipples = activeCount > 0;
    if (renderRipples && activeCount > 0) {
      inst.instanceMatrix.needsUpdate = true;
    }
  }

  private updateHeroRimLight(elapsed: number): void {
    const dx = this.spiderPos.x - this.camera.position.x;
    const dz = this.spiderPos.z - this.camera.position.z;
    const len = Math.sqrt(dx * dx + dz * dz) || 1;
    const fx = dx / len;
    const fz = dz / len;
    const rx = -fz;
    const rz = fx;
    this.heroRimLight.position.set(
      this.spiderPos.x + fx * 2.55 + rx * 0.48,
      this.spiderPos.y + 1.56,
      this.spiderPos.z + fz * 2.55 + rz * 0.48,
    );
    this.heroRimLight.target.position.set(
      this.spiderPos.x,
      this.spiderPos.y + 0.28,
      this.spiderPos.z,
    );
    const tierRimBoost = this.settings.graphics === 'cinematic' ? 1.55 : 0;
    this.heroRimLight.intensity =
      5.6 + tierRimBoost + this.combatStanceBlend * 1.45 + Math.sin(elapsed * 2.2) * 0.28;

    this.heroBounceLight.position.set(
      this.spiderPos.x,
      this.spiderPos.y + 0.16,
      this.spiderPos.z,
    );
    this.heroBounceLight.intensity =
      1.15 + (this.isSailGliding ? 0.45 : 0) + Math.sin(elapsed * 1.8) * 0.12;
  }

  private stepAmbientVisuals(dt: number, elapsed: number): void {
    this.animatePavutin(dt, elapsed, false);
    this.stepFlies(dt, elapsed);
  }

  private updateTitleCamera(elapsed: number): void {
    const sway = Math.sin(elapsed * 0.28) * 0.8;
    _camDesired.set(0.75 + sway, 1.9, 8.5 + Math.cos(elapsed * 0.22) * 0.3);
    _camTarget.set(-0.1, 1.45, -5.8);
    this.camera.position.copy(_camDesired);
    this.camera.lookAt(_camTarget);
  }

  private updateGameplayCamera(dt: number, elapsed: number): void {
    const kAnchor = 1 - Math.exp(-13 * dt);
    this.camAnchor.lerp(this.spiderPos, kAnchor);

    const sinYaw = Math.sin(this.camYaw);
    const cosYaw = Math.cos(this.camYaw);

    if (this.controls) {
      this.controls.enabled = this.screen === 'playing' && !this.inputSuspended;
      this.controls.target.set(
        this.camAnchor.x,
        this.camAnchor.y + 0.72,
        this.camAnchor.z,
      );
    }
    this.camDistTarget = THREE.MathUtils.clamp(
      this.camDistTarget,
      MIN_CAMERA_ZOOM_DIST,
      MAX_CAMERA_ZOOM_DIST,
    );

    this.camDist = THREE.MathUtils.damp(this.camDist, this.camDistTarget, 10, dt);

    const dist = this.camDist;
    const closeFocusT = THREE.MathUtils.smoothstep(3.4 - dist, 0, 2.15);
    const vertBase = THREE.MathUtils.lerp(0.72, 0.30, closeFocusT);
    const groundClearance = THREE.MathUtils.lerp(0.85, 0.34, closeFocusT);
    const horiz = Math.cos(this.camPitch) * dist;
    const vert = Math.sin(this.camPitch) * dist + vertBase;

    if (
      Math.abs(this.camAnchor.x - this.lastCamAnchorGroundX) > 0.04 ||
      Math.abs(this.camAnchor.z - this.lastCamAnchorGroundZ) > 0.04 ||
      this.currentRealm !== this.lastCamAnchorGroundRealm
    ) {
      this.lastCamAnchorGroundX = this.camAnchor.x;
      this.lastCamAnchorGroundZ = this.camAnchor.z;
      this.lastCamAnchorGroundRealm = this.currentRealm;
      this.cachedCamAnchorGroundY = groundHeightAt(
        this.camAnchor.x,
        this.camAnchor.z,
        this.currentRealm,
      );
    }
    _camDesired.set(
      this.camAnchor.x + sinYaw * horiz,
      Math.max(
        this.cachedCamAnchorGroundY + groundClearance,
        this.camAnchor.y + vert,
      ),
      this.camAnchor.z + cosYaw * horiz,
    );
    resolveObstacleCollisions(_camDesired, 0.46, this.getActiveColliders(), _camBounds);

    const lookAhead = THREE.MathUtils.lerp(2.4, 0.05, closeFocusT);
    const lookY = THREE.MathUtils.lerp(0.92, 0.30, closeFocusT);
    this.camPos.copy(_camDesired);
    this.camLook.set(
      this.camAnchor.x - sinYaw * lookAhead,
      this.camAnchor.y + lookY,
      this.camAnchor.z - cosYaw * lookAhead,
    );

    const shake = computeCameraShakeOffset(
      this.trauma,
      elapsed,
      this.settings.reducedEffects,
      this.fear,
      _shakeOut,
    );

    this.camera.position.set(
      this.camPos.x + shake.posX,
      this.camPos.y + shake.posY,
      this.camPos.z + shake.posZ,
    );
    this.camera.lookAt(this.camLook);
    if (shake.rotZ !== 0 || shake.rotX !== 0) {
      this.camera.rotateZ(shake.rotZ);
      this.camera.rotateX(shake.rotX);
    }
    _dynFovInput.isSprinting = this.isSprinting;
    _dynFovInput.isDashing = this.dashTimer > 0;
    _dynFovInput.isSailGliding = this.isSailGliding;
    _dynFovInput.reducedEffects = this.settings.reducedEffects;
    const targetFov = computeDynamicCameraFov(_dynFovInput);
    const nextFov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7.5, dt);
    if (Math.abs(nextFov - this.camera.fov) > 0.015) {
      this.camera.fov = nextFov;
      this.camera.updateProjectionMatrix();
    }
  }

  private updateMotes(dt: number, elapsed: number): void {
    let ambientShown = 0;
    let maxUsedIdx = -1;
    let anyUpdated = false;
    const prevCount = this.prevMotesVisibleCount;
    const camPos = this.camera.position;
    const parity = this.vfxFrameParity & 1;
    const arr = this.motesMesh.instanceMatrix.array as Float32Array;

    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      if (!m.active || (m.ambient && ambientShown >= this.activeAmbientMotesLimit)) {
        if (i < prevCount) {
          const o = i * 16;
          arr[o] = 0.001; arr[o + 1] = 0; arr[o + 2] = 0; arr[o + 3] = 0;
          arr[o + 4] = 0; arr[o + 5] = 0.001; arr[o + 6] = 0; arr[o + 7] = 0;
          arr[o + 8] = 0; arr[o + 9] = 0; arr[o + 10] = 0.001; arr[o + 11] = 0;
          arr[o + 12] = 0; arr[o + 13] = -100; arr[o + 14] = 0; arr[o + 15] = 1;
          anyUpdated = true;
        }
        continue;
      }
      if (m.ambient) ambientShown++;
      maxUsedIdx = i;

      // Distant ambient motes (>26m from camera) step at half-rate with 2x dt to halve matrix uploads
      const isFarAmbient = m.ambient && m.pos.distanceToSquared(camPos) > 676;
      if (isFarAmbient && parity !== (i & 1)) {
        continue;
      }
      const stepDt = isFarAmbient ? dt * 2 : dt;

      m.life += stepDt;
      if (m.ambient) {
        if (i < 16) {
          // Dedicated emerald-green pond fireflies gently drifting above the left water
          m.pos.x += (m.vel.x * 0.65 + Math.sin(elapsed * 1.1 + i) * 0.22) * stepDt;
          m.pos.y =
            POND_WATER_Y +
            0.48 +
            Math.sin(elapsed * 1.3 + i * 0.7) * 0.36 +
            (i % 4) * 0.14;
          m.pos.z += (m.vel.z * 0.65 + Math.cos(elapsed * 0.95 + i) * 0.22) * stepDt;
          if (m.pos.x > -7.2) m.pos.x = -13.2;
          if (m.pos.x < -13.4) m.pos.x = -7.4;
          if (m.pos.z > 3.6) m.pos.z = -4.6;
          if (m.pos.z < -4.8) m.pos.z = 3.4;
        } else {
          const gustLateral =
            this.weather === 'gusty' ? 0.9 + this.windStrength * 1.35 : this.windStrength * 0.3;
          m.pos.x += (m.vel.x + gustLateral + Math.sin(elapsed + i) * 0.14) * stepDt;
          m.pos.y += Math.sin(elapsed * 0.9 + i * 0.5) * 0.18 * stepDt;
          m.pos.z += (m.vel.z + gustLateral * 0.25) * stepDt;
          if (m.pos.x > 34) m.pos.x = -34;
          if (m.pos.x < -34) m.pos.x = 34;
          if (m.pos.z > 20) m.pos.z = -34;
          if (m.pos.z < -34) m.pos.z = 20;
        }
      } else {
        m.pos.addScaledVector(m.vel, stepDt);
        m.vel.y -= 1.6 * stepDt;
        if (m.life >= m.maxLife) {
          m.active = false;
        }
      }

      const fade = m.ambient
        ? 0.75 + Math.sin(elapsed * 2 + i) * 0.25
        : Math.max(0, 1 - m.life / m.maxLife);
      const s = m.scale * fade;
      const o = i * 16;
      arr[o] = s; arr[o + 1] = 0; arr[o + 2] = 0; arr[o + 3] = 0;
      arr[o + 4] = 0; arr[o + 5] = s; arr[o + 6] = 0; arr[o + 7] = 0;
      arr[o + 8] = 0; arr[o + 9] = 0; arr[o + 10] = s; arr[o + 11] = 0;
      arr[o + 12] = m.pos.x; arr[o + 13] = m.pos.y; arr[o + 14] = m.pos.z; arr[o + 15] = 1;
      anyUpdated = true;
    }
    const nextCount = Math.max(0, maxUsedIdx + 1);
    this.motesMesh.count = nextCount;
    this.prevMotesVisibleCount = nextCount;
    if (anyUpdated && (nextCount > 0 || prevCount > 0)) {
      this.motesMesh.instanceMatrix.needsUpdate = true;
    }
  }

  private updateWindStreaks(dt: number, elapsed: number): void {
    const inst = this.world.windStreaksInst;
    if (!inst.visible) return;
    const strength = this.windStrength;
    const show = strength > 0.22 || this.windWarning || this.weather === 'gusty';
    // Throttle calm-weather background wind streaks to every other frame
    if (!show && (this.vfxFrameParity & 1) !== 0) {
      return;
    }
    const stepDt = show ? dt : dt * 2;
    const mat = inst.material as THREE.MeshStandardMaterial;
    mat.opacity = show
      ? Math.min(0.42, 0.08 + strength * 0.34 + (this.windWarning ? 0.08 : 0))
      : 0.05;
    const speedMult = this.weather === 'gusty' ? 2.6 : this.windWarning ? 1.55 : 0.7;
    const sy = show ? 0.8 + strength * 0.65 : 0.35;
    const xScaleBase = 0.55 + strength * 1.45;
    const arr = inst.instanceMatrix.array as Float32Array;
    const r0 = _windBasisEls[0]; const r1 = _windBasisEls[1]; const r2 = _windBasisEls[2];
    const r4 = _windBasisEls[4] * sy; const r5 = _windBasisEls[5] * sy; const r6 = _windBasisEls[6] * sy;
    const r8 = _windBasisEls[8]; const r9 = _windBasisEls[9]; const r10 = _windBasisEls[10];

    for (let i = 0; i < this.windStreaks.length; i++) {
      const ws = this.windStreaks[i];
      ws.x += ws.speed * speedMult * stepDt;
      ws.z += ws.speed * speedMult * 0.28 * stepDt;
      if (ws.x > 34) ws.x = -34;
      if (ws.z > 20) ws.z = -34;

      const sx = ws.len * xScaleBase;
      const o = i * 16;
      arr[o] = r0 * sx; arr[o + 1] = r1 * sx; arr[o + 2] = r2 * sx; arr[o + 3] = 0;
      arr[o + 4] = r4; arr[o + 5] = r5; arr[o + 6] = r6; arr[o + 7] = 0;
      arr[o + 8] = r8; arr[o + 9] = r9; arr[o + 10] = r10; arr[o + 11] = 0;
      arr[o + 12] = ws.x;
      arr[o + 13] = ws.y + Math.sin(elapsed * 2.4 + ws.phase) * 0.14;
      arr[o + 14] = ws.z;
      arr[o + 15] = 1;
    }
    inst.instanceMatrix.needsUpdate = true;
  }

  private updateRainStreaks(dt: number): void {
    const rainInst = this.world.rainInstances;
    const isRaining =
      this.settings.graphics !== 'lowest' &&
      (this.weather === 'rainy' || this.weather === 'stormy');
    if (!isRaining) {
      rainInst.visible = false;
      return;
    }
    rainInst.visible = true;
    const isStorm = this.weather === 'stormy';
    const mat = rainInst.material as THREE.MeshBasicMaterial;
    mat.opacity = isStorm ? 0.56 : 0.38;

    const count = rainInst.count;
    const centerX = this.spiderPos.x;
    const centerY = this.spiderPos.y;
    const centerZ = this.spiderPos.z;
    const fallScale = isStorm ? 1.38 : 1.0;
    const sy = isStorm ? 1.3 : 1.0;
    const windTilt = this.windStrength * 0.22;
    const windDx = this.windStrength * 2.2 * dt;
    const cosY = Math.cos(this.camYaw);
    const sinY = Math.sin(this.camYaw);
    const arr = rainInst.instanceMatrix.array as Float32Array;

    for (let i = 0; i < count; i++) {
      const r = this.rainDrops[i];
      r.y -= r.speed * fallScale * dt;
      r.x += windDx;
      if (r.y < -0.5) {
        r.y = 10.5 + (i % 4) * 0.5;
        r.x = (((i * 3.7) % 28) - 14);
        r.z = (((i * 5.3) % 28) - 14);
      }
      if (r.x > 14) r.x -= 28;

      const tilt = r.tilt + windTilt;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const o = i * 16;
      arr[o] = cosY * cosT;
      arr[o + 1] = sinT;
      arr[o + 2] = -sinY * cosT;
      arr[o + 3] = 0;
      arr[o + 4] = -cosY * sinT * sy;
      arr[o + 5] = cosT * sy;
      arr[o + 6] = sinY * sinT * sy;
      arr[o + 7] = 0;
      arr[o + 8] = sinY;
      arr[o + 9] = 0;
      arr[o + 10] = cosY;
      arr[o + 11] = 0;
      arr[o + 12] = centerX + r.x;
      arr[o + 13] = centerY + r.y;
      arr[o + 14] = centerZ + r.z;
      arr[o + 15] = 1;
    }
    rainInst.instanceMatrix.needsUpdate = true;
  }

  private clearWorldPromptIfActive(): void {
    if (!this.onWorldPromptUpdate || !this.lastEmittedPrompt?.visible) return;
    this.lastEmittedPrompt = {
      screenX: 0,
      screenY: 0,
      text: '',
      accent: 'default',
      visible: false,
    };
    this.onWorldPromptUpdate(this.lastEmittedPrompt);
  }

  private emitWorldPromptIfChanged(): void {
    if (!this.onWorldPromptUpdate || this.disposed) return;

    const nearAnchor = this.cachedNearAnchor ?? this.findNearestAnchor(ANCHOR_INTERACT_RADIUS);
    const flyReachSq = (this.isGrounded ? 3.0 : 3.55) ** 2;
    let nearFly: LiveFly | null = null;
    for (let i = 0; i < this.flies.length; i++) {
      if (this.flies[i].pos.distanceToSquared(this.spiderPos) < flyReachSq) {
        nearFly = this.flies[i];
        break;
      }
    }
    const grappleTarget = !nearFly && !nearAnchor ? this.findNearestGrappleAnchor() : null;

    if (!nearFly && !nearAnchor && !grappleTarget) {
      this.clearWorldPromptIfActive();
      return;
    }

    const interactCode = this.settings.bindings.interact[0] || 'KeyE';
    const harvestCode = this.settings.bindings.harvest[0] || 'KeyF';
    const grappleCode = this.settings.bindings.grapple[0] || 'KeyQ';

    let targetId = '';
    let actionKind: 'fly' | 'close' | 'repair' | 'extend' | 'attach' | 'grapple';
    let bindPrimary = interactCode;
    let bindSecondary = '';

    if (nearFly) {
      _v1.set(nearFly.pos.x, nearFly.pos.y + 0.48, nearFly.pos.z);
      actionKind = 'fly';
      targetId = 'fly';
      bindPrimary = harvestCode;
      bindSecondary = interactCode;
    } else if (nearAnchor) {
      _v1.set(nearAnchor.position.x, nearAnchor.position.y + 0.56, nearAnchor.position.z);
      const canClose = Boolean(
        this.activeThreadFrom &&
          nearAnchor.id !== this.activeThreadFrom.id &&
          this.findClosedLoop(nearAnchor.id, this.activeThreadFrom.id),
      );
      const canRepair = Boolean(
        !this.activeThreadFrom &&
          this.silk >= 3 &&
          this.findWornPatternAtAnchor(nearAnchor.id),
      );
      if (canClose) {
        actionKind = 'close';
      } else if (canRepair) {
        actionKind = 'repair';
      } else if (this.activeThreadFrom) {
        actionKind = 'extend';
      } else {
        actionKind = 'attach';
      }
      targetId = nearAnchor.id;
    } else if (grappleTarget) {
      _v1.set(grappleTarget.position.x, grappleTarget.position.y + 0.6, grappleTarget.position.z);
      actionKind = 'grapple';
      targetId = grappleTarget.id;
      bindPrimary = grappleCode;
    } else {
      this.clearWorldPromptIfActive();
      return;
    }

    let text: string;
    let accent: WorldPromptData['accent'];
    const lang = this.settings.language;
    if (
      actionKind === this.lastPromptKind &&
      targetId === this.lastPromptTargetId &&
      lang === this.lastPromptLang &&
      bindPrimary === this.lastPromptBindPrimary &&
      bindSecondary === this.lastPromptBindSecondary
    ) {
      text = this.lastPromptFormattedText;
      accent = this.lastPromptFormattedAccent;
    } else {
      const t = getTranslations(lang);
      if (actionKind === 'fly') {
        const interactKey = formatInputCode(interactCode);
        const harvestKey = formatInputCode(harvestCode);
        text = formatPromptText(t.promptHarvest, { k: `${harvestKey} / ${interactKey}` });
        accent = 'harvest';
      } else if (actionKind === 'grapple' && grappleTarget) {
        const grappleKey = formatInputCode(grappleCode);
        const anchorName = t.anchors[grappleTarget.id] || grappleTarget.label;
        text = formatPromptText(t.promptGrapple, { k: grappleKey, anchor: anchorName });
        accent = 'grapple';
      } else if (nearAnchor) {
        const interactKey = formatInputCode(interactCode);
        const anchorName = t.anchors[nearAnchor.id] || nearAnchor.label;
        if (actionKind === 'close') {
          text = formatPromptText(t.promptClosePattern, { k: interactKey, anchor: anchorName });
          accent = 'close';
        } else if (actionKind === 'repair') {
          text = formatPromptText(t.promptRepairWeb, { k: interactKey, anchor: anchorName });
          accent = 'grapple';
        } else {
          text = formatPromptText(
            actionKind === 'extend' ? t.promptExtendTo : t.promptAttachFrom,
            { k: interactKey, anchor: anchorName },
          );
          accent = 'default';
        }
      } else {
        text = '';
        accent = 'default';
      }
      this.lastPromptKind = actionKind;
      this.lastPromptTargetId = targetId;
      this.lastPromptLang = lang;
      this.lastPromptBindPrimary = bindPrimary;
      this.lastPromptBindSecondary = bindSecondary;
      this.lastPromptFormattedText = text;
      this.lastPromptFormattedAccent = accent;
    }

    _v1.project(this.camera);
    const vw = this.container.clientWidth || window.innerWidth;
    const vh = this.container.clientHeight || window.innerHeight;
    const projected = projectNdcToViewport(_v1.x, _v1.y, _v1.z, vw, vh, 110, 72);
    if (!projected) {
      this.clearWorldPromptIfActive();
      return;
    }

    const prev = this.lastEmittedPrompt;
    const contentSame = Boolean(
      prev && prev.visible && prev.text === text && prev.accent === accent,
    );
    if (contentSame) {
      const movedTiny =
        Math.abs(prev!.screenX - projected.x) < 6 &&
        Math.abs(prev!.screenY - projected.y) < 6;
      const tooSoon = this.simElapsed - this.lastPromptEmitTime < 0.05;
      if (movedTiny || tooSoon) {
        return;
      }
    }

    this.lastPromptEmitTime = this.simElapsed;
    this.lastEmittedPrompt = {
      screenX: projected.x,
      screenY: projected.y,
      text,
      accent,
      visible: true,
    };
    this.onWorldPromptUpdate(this.lastEmittedPrompt);
  }

  private renderPondPlanarReflection(): void {
    const quality = this.settings.graphics;
    const allowReflect =
      (quality === 'ultra' || quality === 'cinematic') && this.perfLevel === 0;
    if (
      this.currentRealm !== 'hollow' ||
      !this.world.pondWaterMesh.visible ||
      this.isSoftwareGl ||
      !allowReflect ||
      !this.reflectTarget ||
      !this.reflectCam
    ) {
      this.world.pondWaterUniforms.uHasPlanarReflect.value = 0.0;
      return;
    }

    const pondDx = this.camera.position.x + 10.2;
    const pondDz = this.camera.position.z + 0.6;
    if (pondDx * pondDx + pondDz * pondDz > 196) {
      this.world.pondWaterUniforms.uHasPlanarReflect.value = 0.0;
      return;
    }

    // Half-rate reflection cadence: skip odd frames when already populated
    this.reflectFrameParity = (this.reflectFrameParity + 1) & 1;
    if (
      this.reflectFrameParity !== 0 &&
      this.world.pondWaterUniforms.uHasPlanarReflect.value > 0.5
    ) {
      return;
    }

    const cam = this.camera;
    const rCam = this.reflectCam;
    rCam.fov = cam.fov;
    rCam.aspect = cam.aspect;
    rCam.near = cam.near;
    rCam.far = cam.far;
    rCam.updateProjectionMatrix();

    rCam.position.set(
      cam.position.x,
      2 * POND_WATER_Y - cam.position.y,
      cam.position.z,
    );
    _reflectCamLook.set(
      this.camLook.x,
      2 * POND_WATER_Y - this.camLook.y,
      this.camLook.z,
    );
    rCam.up.set(0, 1, 0);
    rCam.lookAt(_reflectCamLook);
    rCam.updateMatrixWorld();

    _reflectProjMat.multiplyMatrices(rCam.projectionMatrix, rCam.matrixWorldInverse);
    this.world.pondWaterUniforms.uReflectMatrix.value.multiplyMatrices(
      _reflectBias,
      _reflectProjMat,
    );
    this.world.pondWaterUniforms.uHasPlanarReflect.value = 1.0;

    const prevWaterVis = this.world.pondWaterMesh.visible;
    const prevMistVis = this.world.pondMistInst.visible;
    const prevCloverVis = this.world.cloverInstances.visible;
    const prevLeafVis = this.world.fallenLeafInstances.visible;
    const prevAirMistVis = this.world.mistInstances.visible;
    const prevWindStreaksVis = this.world.windStreaksInst.visible;
    const prevSporesVis = this.targetSporesInst.visible;
    const prevMotesVis = this.motesMesh.visible;
    const prevShadowAutoUpdate = this.renderer.shadowMap.autoUpdate;
    const prevTarget = this.renderer.getRenderTarget();

    this.world.pondWaterMesh.visible = false;
    this.world.pondMistInst.visible = false;
    this.world.cloverInstances.visible = false;
    this.world.fallenLeafInstances.visible = false;
    this.world.mistInstances.visible = false;
    this.world.windStreaksInst.visible = false;
    this.targetSporesInst.visible = false;
    this.motesMesh.visible = false;
    this.renderer.shadowMap.autoUpdate = false;

    this.renderer.setRenderTarget(this.reflectTarget);
    this.renderer.clear();
    this.renderer.render(this.scene, rCam);
    this.renderer.setRenderTarget(prevTarget);

    this.renderer.shadowMap.autoUpdate = prevShadowAutoUpdate;
    this.world.pondWaterMesh.visible = prevWaterVis;
    this.world.pondMistInst.visible = prevMistVis;
    this.world.cloverInstances.visible = prevCloverVis;
    this.world.fallenLeafInstances.visible = prevLeafVis;
    this.world.mistInstances.visible = prevAirMistVis;
    this.world.windStreaksInst.visible = prevWindStreaksVis;
    this.targetSporesInst.visible = prevSporesVis;
    this.motesMesh.visible = prevMotesVis;
  }

  private pushHud(force: boolean): void {
    this.lastHudPush = this.simElapsed;
    if (this.disposed || !this.world) return;

    const nearAnchor = this.cachedNearAnchor ?? this.findNearestAnchor(ANCHOR_INTERACT_RADIUS);
    const grappleTarget = this.findNearestGrappleAnchor();
    const canClose = Boolean(
      this.activeThreadFrom &&
        nearAnchor &&
        nearAnchor.id !== this.activeThreadFrom.id &&
        this.findClosedLoop(nearAnchor.id, this.activeThreadFrom.id),
    );
    const canRepairPattern = Boolean(
      !this.activeThreadFrom &&
        nearAnchor &&
        this.silk >= 3 &&
        this.findWornPatternAtAnchor(nearAnchor.id),
    );
    const flyReachSq = (this.isGrounded ? 3.0 : 3.55) ** 2;
    let canHarvestFly = false;
    for (let i = 0; i < this.flies.length; i++) {
      if (this.flies[i].pos.distanceToSquared(this.spiderPos) < flyReachSq) {
        canHarvestFly = true;
        break;
      }
    }
    const music = this.sound.getMusicStatus();

    let greatStrandsDone = 0;
    let stumpDone = false;
    let leftBirchDone = false;
    let rightBirchDone = false;
    for (let i = 0; i < this.strands.length; i++) {
      const s = this.strands[i];
      if (!s.isBearing) continue;
      greatStrandsDone++;
      if (s.fromId === 'anchor_stump' || s.toId === 'anchor_stump') stumpDone = true;
      if (s.fromId === 'anchor_left_birch' || s.toId === 'anchor_left_birch') leftBirchDone = true;
      if (s.fromId === 'anchor_right_birch' || s.toId === 'anchor_right_birch') rightBirchDone = true;
    }

    const waspActive = this.waspState !== 'absent' && this.waspState !== 'departed';
    const waspDistExact = waspActive ? this.waspPos.distanceTo(this.spiderPos) : 999;
    const waspAlertLevel = !waspActive
      ? 0
      : this.waspState === 'dive'
        ? 1.0
        : this.waspState === 'investigate'
          ? 0.7
          : this.waspState === 'patrol'
            ? 0.35
            : 0;

    const isPlaying = this.screen === 'playing';

    // Project Pavutin crown for contextual Whisper thought placement
    let spiderScreenPos: { xPct: number; yPct: number } | null = null;
    if (isPlaying) {
      _v1.set(this.spiderPos.x, this.spiderPos.y + 0.72, this.spiderPos.z);
      _v1.project(this.camera);
      if (_v1.z >= -1 && _v1.z <= 1) {
        spiderScreenPos = {
          xPct: Math.round(THREE.MathUtils.clamp((_v1.x * 0.5 + 0.5) * 100, 14, 86) * 10) / 10,
          yPct: Math.round(THREE.MathUtils.clamp((-_v1.y * 0.5 + 0.5) * 100, 16, 78) * 10) / 10,
        };
      }
    }

    // Spider-Web Radar Blips (maxRange 22 units) — computed only while playing
    let radarBlips: RadarBlip[] = EMPTY_RADAR_BLIPS;
    if (isPlaying) {
      radarBlips = [];
      _radarPlayerPos.x = this.spiderPos.x;
      _radarPlayerPos.y = this.spiderPos.y;
      _radarPlayerPos.z = this.spiderPos.z;
      if (waspActive) {
        const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, this.waspPos, 22, _radarCoordOut);
        radarBlips.push({
          id: 'wasp',
          kind: 'wasp',
          x: r.x,
          z: r.z,
          active: this.waspState === 'dive' || this.waspState === 'investigate',
        });
      }
      for (let ai = 0; ai < this.world.anchors.length; ai++) {
        const anc = this.world.anchors[ai];
        if (!this.isAnchorActiveInRealm(anc)) continue;
        if (anc.isGreatAnchor || anc.id === nearAnchor?.id) {
          const dx = anc.position.x - _radarPlayerPos.x;
          const dz = anc.position.z - _radarPlayerPos.z;
          if (dx * dx + dz * dz < 22 * 22) {
            const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, anc.position, 22, _radarCoordOut);
            radarBlips.push({
              id: anc.id,
              kind: 'anchor',
              x: r.x,
              z: r.z,
              active: anc.id === nearAnchor?.id,
            });
          }
        }
      }
      const nettleZones = this.world.nettleZones;
      for (let idx = 0; idx < nettleZones.length; idx++) {
        const nz = nettleZones[idx];
        const dx = nz.x - _radarPlayerPos.x;
        const dz = nz.z - _radarPlayerPos.z;
        if (dx * dx + dz * dz < 22 * 22) {
          _radarTargetPos.x = nz.x;
          _radarTargetPos.y = 0;
          _radarTargetPos.z = nz.z;
          const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, _radarTargetPos, 22, _radarCoordOut);
          radarBlips.push({
            id: NETTLE_RADAR_IDS[idx] ?? `nettle-${idx}`,
            kind: 'nettle',
            x: r.x,
            z: r.z,
          });
        }
      }
      for (let pi = 0; pi < this.patterns.length; pi++) {
        const pat = this.patterns[pi];
        if (pat.shape === 'decoy') {
          const dx = pat.center.x - _radarPlayerPos.x;
          const dz = pat.center.z - _radarPlayerPos.z;
          if (dx * dx + dz * dz < 22 * 22) {
            const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, pat.center, 22, _radarCoordOut);
            radarBlips.push({ id: pat.id, kind: 'decoy', x: r.x, z: r.z, active: true });
          }
        }
      }
      if (this.echoState.active && this.echoState.pos) {
        const dx = this.echoState.pos.x - _radarPlayerPos.x;
        const dz = this.echoState.pos.z - _radarPlayerPos.z;
        if (dx * dx + dz * dz < 22 * 22) {
          const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, this.echoState.pos, 22, _radarCoordOut);
          radarBlips.push({ id: 'silk_echo', kind: 'decoy', x: r.x, z: r.z, active: true });
        }
      }
      const flyRadarRange = this.acousticTrial.attuned ? 30 : 20;
      const flyRadarRangeSq = flyRadarRange * flyRadarRange;
      const flyRadarScale = this.acousticTrial.attuned ? 30 : 22;
      const maxFliesShown = this.acousticTrial.attuned ? 6 : 4;
      let fliesAdded = 0;
      for (let fi = 0; fi < this.flies.length; fi++) {
        const f = this.flies[fi];
        if (fliesAdded >= maxFliesShown) break;
        const dx = f.pos.x - _radarPlayerPos.x;
        const dz = f.pos.z - _radarPlayerPos.z;
        if (dx * dx + dz * dz < flyRadarRangeSq) {
          const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, f.pos, flyRadarScale, _radarCoordOut);
          radarBlips.push({
            id: f.id,
            kind: 'fly',
            x: r.x,
            z: r.z,
            active: Boolean(f.caughtPatternId),
          });
          fliesAdded++;
        }
      }
      for (let bi = 0; bi < MOON_BUD_SPOTS.length; bi++) {
        const bud = MOON_BUD_SPOTS[bi];
        const dx = bud.x - _radarPlayerPos.x;
        const dz = bud.z - _radarPlayerPos.z;
        if (dx * dx + dz * dz < 22 * 22) {
          _radarTargetPos.x = bud.x;
          _radarTargetPos.y = 0;
          _radarTargetPos.z = bud.z;
          const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, _radarTargetPos, 22, _radarCoordOut);
          radarBlips.push({
            id: bud.id,
            kind: 'bud',
            x: r.x,
            z: r.z,
            active: this.bloomedBudSet.has(bud.id),
          });
        }
      }
      for (let ci = 0; ci < ROOT_CACHE_SPOTS.length; ci++) {
        const cache = ROOT_CACHE_SPOTS[ci];
        if (this.foundCacheSet.has(cache.id)) continue;
        const dx = cache.x - _radarPlayerPos.x;
        const dz = cache.z - _radarPlayerPos.z;
        if (dx * dx + dz * dz < 26 * 26) {
          _radarTargetPos.x = cache.x;
          _radarTargetPos.y = 0;
          _radarTargetPos.z = cache.z;
          const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, _radarTargetPos, 26, _radarCoordOut);
          radarBlips.push({
            id: cache.id,
            kind: 'cache',
            x: r.x,
            z: r.z,
            active: true,
          });
        }
      }
      if (this.currentAct === 'act2') {
        if (!this.act2State.mowerStalledInDitch) {
          const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, this.act2State.mowerPos, 26, _radarCoordOut);
          radarBlips.push({ id: 'mower_boss', kind: 'boss', x: r.x, z: r.z, active: true });
        }
        for (let si = 0; si < FIELD_SHARD_SPOTS.length; si++) {
          const sp = FIELD_SHARD_SPOTS[si];
          if (this.act2State.fieldShardsFound.includes(sp.id)) continue;
          _radarTargetPos.x = sp.x;
          _radarTargetPos.y = 0;
          _radarTargetPos.z = sp.z;
          const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, _radarTargetPos, 26, _radarCoordOut);
          radarBlips.push({ id: sp.id, kind: 'shard', x: r.x, z: r.z, active: true });
        }
      } else if (this.currentAct === 'act3' && this.chapter === 'ch8_wasp_nest') {
        _radarTargetPos.x = 0.2;
        _radarTargetPos.y = 1.3;
        _radarTargetPos.z = -13.2;
        const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, _radarTargetPos, 26, _radarCoordOut);
        radarBlips.push({ id: 'queen_wasp', kind: 'boss', x: r.x, z: r.z, active: !this.act3State.queenDormantLulled });
      } else if (this.currentAct === 'act4') {
        if (!this.act4State.moonCaughtThread) {
          _radarTargetPos.x = 0;
          _radarTargetPos.y = 2;
          _radarTargetPos.z = -11.5;
          const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, _radarTargetPos, 26, _radarCoordOut);
          radarBlips.push({ id: 'shadow_core', kind: 'boss', x: r.x, z: r.z, active: this.chapter === 'ch12_shadow_finale' });
        }
        if (this.chapter === 'ch12_shadow_finale') {
          for (let zi = 0; zi < ZERESHKI_ANCHORS.length; zi++) {
            if (this.act4State.zereshkiUnwoven[zi]) continue;
            const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, ZERESHKI_ANCHORS[zi], 26, _radarCoordOut);
            radarBlips.push({
              id: ZERESH_RADAR_IDS[zi] ?? `zeresh_${zi}`,
              kind: 'shard',
              x: r.x,
              z: r.z,
              active: true,
            });
          }
        }
      } else if (this.currentAct === 'greenhouse') {
        for (let pi = 0; pi < GREENHOUSE_PRISM_SPOTS.length; pi++) {
          if (this.greenhouseState.prismsAligned[pi]) continue;
          const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, GREENHOUSE_PRISM_SPOTS[pi], 26, _radarCoordOut);
          radarBlips.push({ id: `gh_prism_${pi}`, kind: 'shard', x: r.x, z: r.z, active: true });
        }
        if (!this.greenhouseState.verzilClueFound) {
          const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, GREENHOUSE_VERZIL_CLUE_POS, 26, _radarCoordOut);
          radarBlips.push({ id: 'gh_verzil_clue', kind: 'cache', x: r.x, z: r.z, active: true });
        }
      } else if (this.currentAct === 'underhive') {
        for (let vi = 0; vi < UNDERHIVE_VENT_SPOTS.length; vi++) {
          if (this.underhiveState.ventsMuffled[vi]) continue;
          const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, UNDERHIVE_VENT_SPOTS[vi], 26, _radarCoordOut);
          radarBlips.push({ id: `uh_vent_${vi}`, kind: 'shard', x: r.x, z: r.z, active: true });
        }
        if (!this.underhiveState.completed) {
          const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, UNDERHIVE_QUEEN_POS, 26, _radarCoordOut);
          radarBlips.push({ id: 'uh_queen', kind: 'boss', x: r.x, z: r.z, active: this.underhiveState.queenCalmProgress < 1 });
        }
      } else if (this.currentAct === 'memory') {
        const spots = [
          { id: 'mem_wind', done: this.memoryState.vortexTrialDone, pos: MEMORY_TRIAL_SPOTS.wind },
          { id: 'mem_mirror', done: this.memoryState.mirrorTrialDone, pos: MEMORY_TRIAL_SPOTS.mirror },
          { id: 'mem_violin', done: this.memoryState.violinTrialDone, pos: MEMORY_TRIAL_SPOTS.violin },
          { id: 'mem_air', done: this.memoryState.airborneTrialDone, pos: MEMORY_TRIAL_SPOTS.air },
        ];
        for (let ti = 0; ti < spots.length; ti++) {
          if (spots[ti].done) continue;
          const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, spots[ti].pos, 26, _radarCoordOut);
          radarBlips.push({ id: spots[ti].id, kind: 'shard', x: r.x, z: r.z, active: true });
        }
      } else if (this.currentAct === 'winter') {
        for (let bi = 0; bi < WINTER_BRAZIER_SPOTS.length; bi++) {
          if (this.winterState.braziersLit[bi]) continue;
          const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, WINTER_BRAZIER_SPOTS[bi], 26, _radarCoordOut);
          radarBlips.push({ id: `win_brazier_${bi}`, kind: 'cache', x: r.x, z: r.z, active: true });
        }
        for (let ci = 0; ci < WINTER_CROWN_STAR_SPOTS.length; ci++) {
          if (this.winterState.crownStarsWoven[ci]) continue;
          const r = projectToRadarCoords(_radarPlayerPos, this.camYaw, WINTER_CROWN_STAR_SPOTS[ci], 26, _radarCoordOut);
          radarBlips.push({ id: `win_crown_${ci}`, kind: 'shard', x: r.x, z: r.z, active: true });
        }
      }
    }

    // World-Web Gaze Check: detect if player is looking toward a built or in-progress web in world space
    let gazeWebShape: PatternShape | null = null;
    if (isPlaying) {
      this.camera.getWorldDirection(_gazeLookDir);
      let bestDot = 0.78;
      for (let pi = 0; pi < this.patterns.length; pi++) {
        const pat = this.patterns[pi];
        _gazeToWeb.set(
          pat.center.x - this.camera.position.x,
          pat.center.y - this.camera.position.y,
          pat.center.z - this.camera.position.z,
        );
        const dist = _gazeToWeb.length();
        if (dist > 0.4 && dist < 26) {
          _gazeToWeb.divideScalar(dist);
          const dot = _gazeLookDir.dot(_gazeToWeb);
          if (dot > bestDot) {
            bestDot = dot;
            gazeWebShape = pat.shape;
          }
        }
      }
      if (!gazeWebShape && this.activeThreadFrom) {
        _gazeToWeb.set(
          this.activeThreadFrom.position.x - this.camera.position.x,
          this.activeThreadFrom.position.y - this.camera.position.y,
          this.activeThreadFrom.position.z - this.camera.position.z,
        );
        const dist = _gazeToWeb.length();
        if (dist > 0.4 && dist < 22) {
          _gazeToWeb.divideScalar(dist);
          if (_gazeLookDir.dot(_gazeToWeb) > 0.82) {
            gazeWebShape = this.selectedMode;
          }
        }
      }
    }

    if (this.boundGreatAnchorIdsDirty) {
      this.boundGreatAnchorIdsArr = Array.from(this.boundGreatAnchorIds);
      this.boundGreatAnchorIdsDirty = false;
    }
    if (this.unlockedGlossaryTermsDirty) {
      this.unlockedGlossaryTermsArr = Array.from(this.unlockedGlossaryTerms);
      this.unlockedGlossaryTermsDirty = false;
    }

    const totalSpeciesCaught =
      (this.caughtSpecies.fatbelly ?? 0) +
      (this.caughtSpecies.nimble ?? 0) +
      (this.caughtSpecies.greenie ?? 0) +
      (this.caughtSpecies.tearbearer ?? 0);
    const gp = this.patternMemory.greatPatterns;
    const loreFlags =
      (this.dewQuest.completed ? 1 : 0) |
      (this.hasGlided ? 2 : 0) |
      (this.archiveQuest.alchemyUnlocked ? 4 : 0) |
      (this.acousticTrial.attuned ? 8 : 0) |
      (this.echoDeployedEver ? 16 : 0) |
      (this.echoQuest.completed ? 32 : 0) |
      (this.visitedPondMirror ? 64 : 0) |
      (this.guardianQuest.completed ? 128 : 0) |
      (this.act2State.mowerStalledInDitch ? 256 : 0) |
      (this.act2State.falseFlyUnmasked ? 512 : 0) |
      (this.act3State.soundNotesPlucked > 0 ? 1024 : 0) |
      (this.act3State.araneaFreed ? 2048 : 0) |
      (this.act3State.queenDormantLulled ? 4096 : 0) |
      (this.act3State.snareUnlocked ? 8192 : 0) |
      (this.act4State.moonCaughtThread ? 16384 : 0) |
      (this.act4State.epilogueFlyLanded ? 32768 : 0) |
      (gp[0] ? 65536 : 0) |
      (gp[1] ? 131072 : 0) |
      (gp[2] ? 262144 : 0) |
      (gp[3] ? 524288 : 0) |
      (gp[4] ? 1048576 : 0);
    const lorePackedA =
      (greatStrandsDone & 0xff) |
      ((Math.min(255, totalSpeciesCaught) & 0xff) << 8) |
      ((this.acousticTrial.catchesInMist & 0xff) << 16) |
      ((this.moonBudsState.bloomedIds.length & 0xff) << 24);
    const ghPrismBits =
      (this.greenhouseState.prismsAligned[0] ? 1 : 0) |
      (this.greenhouseState.prismsAligned[1] ? 2 : 0) |
      (this.greenhouseState.prismsAligned[2] ? 4 : 0) |
      (this.greenhouseState.verzilClueFound ? 8 : 0);
    const uhBits =
      (this.underhiveState.ventsMuffled[0] ? 1 : 0) |
      (this.underhiveState.ventsMuffled[1] ? 2 : 0) |
      (this.underhiveState.ventsMuffled[2] ? 4 : 0) |
      (this.underhiveState.completed ? 8 : 0);
    const lorePackedB =
      (this.rootCacheQuest.foundIds.length & 0xf) |
      ((this.mothMemory.foundIds.length & 0xf) << 4) |
      ((this.act2State.fieldShardsFound.length & 0xf) << 8) |
      ((this.act4State.lunarSeamsDone & 0xf) << 12) |
      ((ghPrismBits & 0xf) << 16) |
      ((uhBits & 0xf) << 20) |
      ((this.memoryState.dualEchoStacks & 0x7) << 24) |
      ((this.winterState.braziersLit.filter(Boolean).length & 0x3) << 27) |
      ((this.winterState.winterPeaceUnlocked ? 1 : 0) << 29);

    if (
      this.chapter !== this.lastLoreChapter ||
      loreFlags !== this.lastLoreFlags ||
      lorePackedA !== this.lastLorePackedA ||
      lorePackedB !== this.lastLorePackedB
    ) {
      this.lastLoreChapter = this.chapter;
      this.lastLoreFlags = loreFlags;
      this.lastLorePackedA = lorePackedA;
      this.lastLorePackedB = lorePackedB;
      const baseLore = computeUnlockedLoreIds({
        chapter: this.chapter,
        greatStrandsDone,
        dewQuestCompleted: this.dewQuest.completed,
        caughtSpecies: this.caughtSpecies,
        hasGlided: this.hasGlided,
        archiveCompleted: this.archiveQuest.alchemyUnlocked,
        acousticCatches: this.acousticTrial.catchesInMist,
        acousticAttuned: this.acousticTrial.attuned,
        echoDeployed: this.echoDeployedEver,
        echoQuestCompleted: this.echoQuest.completed,
        visitedPondMirror: this.visitedPondMirror,
        moonBudsBloomed: this.moonBudsState.bloomedIds.length,
        rootCachesFound: this.rootCacheQuest.foundIds.length,
        mothCocoonsFound: this.mothMemory.foundIds,
        guardianCompleted: this.guardianQuest.completed,
      });
      const campaignChronicles = computeCampaignChronicles({
        chapter: this.chapter,
        act2State: this.act2State,
        act3State: this.act3State,
        act4State: this.act4State,
        patternMemory: this.patternMemory,
      });
      const expansionChronicles = computeExpansionChronicles({
        greenhouseState: this.greenhouseState,
        underhiveState: this.underhiveState,
        memoryState: this.memoryState,
        winterState: this.winterState,
      });
      const combined = [...baseLore];
      for (let ci = 0; ci < campaignChronicles.length; ci++) {
        const cid = campaignChronicles[ci];
        if (CAMPAIGN_CHRONICLE_SET.has(cid)) combined.push(cid);
      }
      for (let ei = 0; ei < expansionChronicles.length; ei++) {
        const eid = expansionChronicles[ei];
        if (EXPANSION_CHRONICLE_SET.has(eid)) combined.push(eid);
      }
      this.cachedUnlockedLoreIds = combined;
    }
    const unlockedModes = getUnlockedPatterns(this.chapter, this.act3State.snareUnlocked);
    const unlockedLoreIds = this.cachedUnlockedLoreIds;

    let hasLeftBirchBrace = false;
    for (let pi = 0; pi < this.patterns.length; pi++) {
      const p = this.patterns[pi];
      if (
        p.shape === 'triangle' &&
        p.nodeIds.includes('anchor_left_birch') &&
        (p.nodeIds.includes('left_birch_brace_b') ||
          p.nodeIds.includes('left_birch_brace_c'))
      ) {
        hasLeftBirchBrace = true;
        break;
      }
    }
    const chapterBanner: ChapterTransitionBanner | null =
      this.ch2TransitionBannerTimer > 0
        ? {
            id: 'ch2_complete',
            remainingSec: Math.round(this.ch2TransitionBannerTimer * 100) / 100,
            totalSec: this.ch2TransitionBannerTotal,
            grappleKey: formatInputCode(this.settings.bindings.grapple[0] || 'KeyQ'),
          }
        : null;
    const ch3Compass = isPlaying
      ? computeCh3CompassTarget({
          chapter: this.chapter,
          spiderPos: this.spiderPos,
          camYaw: this.camYaw,
          anchors: this.world.anchors,
          strands: this.strands,
          activeThreadFromId: this.activeThreadFrom ? this.activeThreadFrom.id : null,
          silk: this.silk,
        })
      : null;
    const recommendedPatterns = computeRecommendedPatterns({
      chapter: this.chapter,
      waspState: this.waspState,
      weather: this.weather,
      hasLeftBirchBrace,
      dewQuest: this.dewQuest,
      snareUnlocked: this.act3State.snareUnlocked,
    });

    this.onHudUpdate({
      screen: this.screen,
      outcome: this.outcome,
      hasSuspendedBattle: Boolean(this.suspendedBattle),
      actId: this.currentAct,
      realm: this.currentRealm,
      chapter: this.chapter,
      zone: this.currentZone,
      silk: Math.round(this.silk),
      maxSilk: this.maxSilk,
      composure: this.composure,
      maxComposure: this.maxComposure,
      fear: this.fear,
      hiddenInNettle: this.hiddenInNettle,
      isGrounded: this.isGrounded,
      isSailGliding: this.isSailGliding,
      onSilkBridge: this.onSilkBridge,
      dashCooldownSec: Math.round(Math.max(0, this.dashCooldown) * 10) / 10,
      selectedMode: this.selectedMode,
      unlockedModes,
      hasGrapple: this.hasGrapple,
      snareUnlocked: this.act3State.snareUnlocked,
      waspState: this.waspState,
      waspDistance: Math.round(waspDistExact),
      waspBearingDeg:
        waspActive && waspDistExact < 22
          ? computeWaspRelativeBearingDeg(this.spiderPos, this.camYaw, this.waspPos)
          : null,
      waspAlertLevel,
      waspWebSlowed: this.waspWebSlowTimer > 0,
      weather: this.weather,
      windWarning: this.windWarning,
      windStrength: this.windStrength,
      wetness: this.act2State.wetness,
      sailIntegrity: this.act4State.sailIntegrity,
      underShelterLeaf: this.act4State.underShelterLeaf,
      patternsCount: this.patterns.length,
      patternMemoryTotal: this.patternMemory.totalWoven,
      greatPatterns: [...this.patternMemory.greatPatterns] as [
        boolean,
        boolean,
        boolean,
        boolean,
        boolean,
      ],
      fliesCaught: this.fliesCaught,
      aerialCatches: this.aerialCatches,
      caughtSpecies: { ...this.caughtSpecies },
      dewQuest: { ...this.dewQuest },
      archiveQuest: { ...this.archiveQuest },
      echoQuest: { ...this.echoQuest },
      moonBuds: {
        bloomedIds: [...this.moonBudsState.bloomedIds],
        totalCount: this.moonBudsState.totalCount,
      },
      rootCacheQuest: {
        foundIds: [...this.rootCacheQuest.foundIds],
        totalCount: this.rootCacheQuest.totalCount,
        completed: this.rootCacheQuest.completed,
      },
      guardianQuest: {
        ...this.guardianQuest,
        distinctShapesDone: [...this.guardianQuest.distinctShapesDone],
      },
      mothMemory: {
        foundIds: [...this.mothMemory.foundIds],
        totalCount: this.mothMemory.totalCount,
        completed: this.mothMemory.completed,
      },
      resonanceLevel: this.resonanceState.level,
      resonanceTimerSec: Math.round(this.resonanceState.timerSec * 10) / 10,
      nearMoonBudCalm: this.nearMoonBudCalm,
      echoActive: this.echoState.active,
      echoRemainingSec: Math.round(this.echoState.remainingSec * 10) / 10,
      echoCooldownSec: Math.round(this.echoState.cooldownSec * 10) / 10,
      echoCost: computeSilkEchoCost(this.echoQuest.completed),
      acousticCharge: this.acousticTrial.charge,
      acousticAttuned: this.acousticTrial.attuned,
      acousticCatches: this.acousticTrial.catchesInMist,
      act2State: {
        ...this.act2State,
        mowerPos: { ...this.act2State.mowerPos },
        fieldShardsFound: [...this.act2State.fieldShardsFound],
      },
      act3State: {
        ...this.act3State,
        sleepParts: { ...this.act3State.sleepParts },
      },
      act4State: {
        ...this.act4State,
        zereshkiUnwoven: [...this.act4State.zereshkiUnwoven] as [
          boolean,
          boolean,
          boolean,
          boolean,
          boolean,
        ],
      },
      greenhouseState: {
        ...this.greenhouseState,
        prismsAligned: [...this.greenhouseState.prismsAligned] as [boolean, boolean, boolean],
      },
      underhiveState: {
        ...this.underhiveState,
        ventsMuffled: [...this.underhiveState.ventsMuffled] as [boolean, boolean, boolean],
      },
      memoryState: { ...this.memoryState },
      winterState: {
        ...this.winterState,
        braziersLit: [...this.winterState.braziersLit] as [boolean, boolean, boolean],
        crownStarsWoven: [...this.winterState.crownStarsWoven] as [
          boolean,
          boolean,
          boolean,
          boolean,
        ],
      },
      unlockedLoreIds,
      greatStrandsDone,
      greatStrandsTotal: 6,
      greatAnchorsDone: {
        stump: stumpDone,
        leftBirch: leftBirchDone,
        rightBirch: rightBirchDone,
      },
      whisperId: this.whisperId,
      whisperParams: this.whisperParams,
      whisperSpeaker: this.whisperSpeaker,
      whisperKind: this.whisperKind,
      chapterBanner,
      ch2FightPromptVisible: this.chapter === 'ch2_wasp' && waspActive,
      ch3Compass,
      ch3StepState: computeCh3StepState({
        chapter: this.chapter,
        strands: this.strands,
        boundGreatAnchorIds: this.boundGreatAnchorIdsArr,
        silk: this.silk,
      }),
      tutorialOverlay: this.tutorialOverlay
        ? { ...this.tutorialOverlay }
        : null,
      actionToast: this.actionToast
        ? { ...this.actionToast }
        : null,
      unlockedGlossaryTerms: this.unlockedGlossaryTermsArr,
      recommendedPatterns,
      moonRestored: this.moonRestored,
      elapsedSeconds: Math.round(this.elapsedSeconds),
      muted: this.sound.isMuted(),
      nearAnchorId: nearAnchor ? nearAnchor.id : null,
      nearAnchorLabel: nearAnchor ? nearAnchor.label : null,
      activeThreadFromId: this.activeThreadFrom ? this.activeThreadFrom.id : null,
      activeThreadFromLabel: this.activeThreadFrom ? this.activeThreadFrom.label : null,
      canClosePattern: canClose,
      canRepairPattern,
      canHarvestFly,
      combatStance: this.combatStanceBlend > 0.2,
      canGrappleId: grappleTarget ? grappleTarget.id : null,
      canGrappleLabel: grappleTarget ? grappleTarget.label : null,
      spiderScreenPos,
      radarBlips,
      gazeWebShape,
      musicTrackIndex: music.trackIndex,
      musicTrackId: music.trackId,
      musicIsPlaying: music.isPlaying,
      musicPaused: music.paused,
      musicAvailableCount: music.availableCount,
      difficulty: this.settings.difficulty,
      graphics: this.settings.graphics,
      language: this.settings.language,
    });
    this.syncContainerDataset();
  }

  private syncContainerDataset(): void {
    if (!this.container) return;
    const ds = this.container.dataset;
    const lv = this.lastDatasetVals;
    const ls = this.lastDatasetStrings;

    const camYawNorm = normalizeAngle(this.camYaw);
    if (camYawNorm !== lv.camYaw) {
      lv.camYaw = camYawNorm;
      const s = camYawNorm.toFixed(3);
      if (s !== ls.camYaw) {
        ls.camYaw = s;
        ds.camYaw = s;
      }
    }
    if (this.camPitch !== lv.camPitch) {
      lv.camPitch = this.camPitch;
      const s = this.camPitch.toFixed(3);
      if (s !== ls.camPitch) {
        ls.camPitch = s;
        ds.camPitch = s;
      }
    }
    if (this.camDist !== lv.camDist) {
      lv.camDist = this.camDist;
      const s = this.camDist.toFixed(2);
      if (s !== ls.camDist) {
        ls.camDist = s;
        ds.camDist = s;
      }
    }
    const spiderYawNorm = normalizeAngle(this.spiderYaw);
    if (spiderYawNorm !== lv.spiderYaw) {
      lv.spiderYaw = spiderYawNorm;
      const s = spiderYawNorm.toFixed(3);
      if (s !== ls.spiderYaw) {
        ls.spiderYaw = s;
        ds.spiderYaw = s;
      }
    }
    if (this.spiderPos.x !== lv.spiderX) {
      lv.spiderX = this.spiderPos.x;
      const s = this.spiderPos.x.toFixed(3);
      if (s !== ls.spiderX) {
        ls.spiderX = s;
        ds.spiderX = s;
      }
    }
    if (this.spiderPos.z !== lv.spiderZ) {
      lv.spiderZ = this.spiderPos.z;
      const s = this.spiderPos.z.toFixed(3);
      if (s !== ls.spiderZ) {
        ls.spiderZ = s;
        ds.spiderZ = s;
      }
    }
    const groundedStr = this.isGrounded ? '1' : '0';
    if (groundedStr !== lv.grounded) {
      lv.grounded = groundedStr;
      ds.grounded = groundedStr;
    }
    const controlsStr = this.inputSuspended ? '0' : '1';
    if (controlsStr !== lv.controlsActive) {
      lv.controlsActive = controlsStr;
      ds.controlsActive = controlsStr;
    }
  }

  public detachForPool(): void {
    this.disposed = true;
    this.cancelFrameSchedule?.();
    this.cancelFrameSchedule = null;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    this.unbindInput();
    this.controls?.dispose();
    this.controls = null;

    this.clearDynamicWebMeshes();

    for (let i = 0; i < this.flies.length; i++) {
      this.flies[i].rig.dispose?.();
      this.scene?.remove(this.flies[i].rig.root);
    }
    this.flies = [];
    this.flyRigPool.forEach((bucket) => {
      for (let i = 0; i < bucket.length; i++) {
        bucket[i].dispose?.();
      }
    });
    this.flyRigPool.clear();

    if (this.trailingFilamentMesh) {
      this.scene?.remove(this.trailingFilamentMesh);
      this.trailingFilamentMesh.geometry.dispose();
    }
    this.overlayShadersWarmed = false;
    if (this.targetSporesInst) {
      this.scene?.remove(this.targetSporesInst);
      this.targetSporesInst.dispose();
      this.targetSporeGeo?.dispose();
      this.targetSporeMat?.dispose();
    }
    if (this.motesMesh) {
      this.scene?.remove(this.motesMesh);
      this.motesMesh.dispose();
      this.motesMesh.geometry.dispose();
      (this.motesMesh.material as THREE.Material).dispose();
    }
    this.motes = [];

    if (this.echoRig) this.echoRig.root.visible = false;
    if (this.wasp) this.wasp.root.visible = false;

    this.sound.dispose();

    // Release canvas back to warm pool WITHOUT calling renderer.dispose()
    releaseThreeRenderer(this.poolCtx, this.container);
    this.poolCtx = null;
  }

  public dispose(): void {
    this.detachForPool();
  }
}

export { OrbWeaverEngine as SceneEngine };
