export type GameScreenState = 'title' | 'playing' | 'paused' | 'gameover';

export type GameOutcome = 'victory' | 'retreat' | null;

export type ActId =
  | 'act1'
  | 'act2'
  | 'act3'
  | 'act4'
  | 'epilogue'
  | 'greenhouse'
  | 'underhive'
  | 'memory'
  | 'winter';

export type ActRealm =
  | 'hollow'
  | 'fields'
  | 'thicket'
  | 'fortress'
  | 'sky'
  | 'greenhouse'
  | 'underhive'
  | 'memory'
  | 'winter';

export type ChapterPhase =
  | 'prologue'
  | 'ch1_threads'
  | 'ch2_wasp'
  | 'ch3_great_pattern'
  | 'ch4_winds'
  | 'ch5_verzil'
  | 'ch6_field_pattern'
  | 'ch6b_greenhouse'
  | 'ch7_dark_thicket'
  | 'ch8_wasp_nest'
  | 'ch9_uspokh_confession'
  | 'ch10_sky_flight'
  | 'ch11_storm_moon'
  | 'ch12_shadow_finale'
  | 'ch13_hive_catacombs'
  | 'ch14_queen_rebellion'
  | 'ch15_uspokh_memory'
  | 'ch16_white_comet'
  | 'ch17_winter_crown'
  | 'epilogue'
  | 'victory';

export type PatternShape =
  | 'triangle'
  | 'star'
  | 'circle'
  | 'decoy'
  | 'fan'
  | 'snare';

export type FlySpecies =
  | 'fatbelly'
  | 'nimble'
  | 'greenie'
  | 'tearbearer'
  | 'false_fly'
  | 'dew_moth'
  | 'wind_skipper'
  | 'amber_drone'
  | 'mist_gnat'
  | 'wax_borer'
  | 'storm_beetle'
  | 'moon_midge';

export type WaspState =
  | 'absent'
  | 'patrol'
  | 'investigate'
  | 'perch'
  | 'lured'
  | 'dive'
  | 'departed';

export type WeatherState = 'calm' | 'gusty' | 'rainy' | 'stormy';

export type LocationZone =
  | 'log'
  | 'stump'
  | 'left_birch'
  | 'right_birch'
  | 'nettle'
  | 'field'
  | 'hollow'
  | 'windmill'
  | 'ditch'
  | 'thicket'
  | 'nest_sentry'
  | 'nest_wax'
  | 'nest_queen'
  | 'sky_canopy'
  | 'lunar_tear'
  | 'greenhouse_yard'
  | 'greenhouse_glass'
  | 'underhive_roots'
  | 'underhive_throne'
  | 'memory_sanctum'
  | 'winter_ridge'
  | 'winter_crown';

export type LanguageCode =
  | 'en'
  | 'fr'
  | 'de'
  | 'es'
  | 'pt'
  | 'zh'
  | 'ar'
  | 'uk'
  | 'ru'
  | 'ja'
  | 'pl'
  | 'it'
  | 'vi'
  | 'fa'
  | 'elv'
  | 'orc';

export type DifficultyLevel = 'story' | 'normal' | 'hard' | 'eclipse';

export type GraphicsQuality =
  | 'lowest'
  | 'low'
  | 'medium'
  | 'high'
  | 'ultra'
  | 'cinematic';

export interface ExternalEngineState {
  isMobile: boolean;
  inputMode: 'touch' | 'keyboard';
}

export type InputAction =
  | 'moveForward'
  | 'moveBackward'
  | 'moveLeft'
  | 'moveRight'
  | 'jump'
  | 'dash'
  | 'interact'
  | 'harvest'
  | 'grapple'
  | 'echo'
  | 'pause'
  | 'mute'
  | 'fullscreen';

export type ControlBindings = Record<InputAction, string[]>;

export type DeviceType = 'mobile' | 'desktop';

export interface WorldPromptData {
  screenX: number;
  screenY: number;
  text: string;
  accent: 'default' | 'harvest' | 'close' | 'grapple';
  visible: boolean;
}

export interface UserSettings {
  language: LanguageCode;
  difficulty: DifficultyLevel;
  graphics: GraphicsQuality;
  touchControlsMode: 'auto' | 'on' | 'off';
  uiScale: number;
  highContrastMode: boolean;
  colorblindMode: boolean;
  reducedEffects: boolean;
  guideMode: boolean;
  bindings: ControlBindings;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface AnchorNode {
  id: string;
  label: string;
  position: Vec3;
  zone:
    | 'log'
    | 'stump'
    | 'left_birch'
    | 'right_birch'
    | 'nettle'
    | 'field'
    | 'windmill'
    | 'ditch'
    | 'thicket'
    | 'nest_sentry'
    | 'nest_wax'
    | 'nest_queen'
    | 'sky_canopy'
    | 'lunar_tear'
    | 'greenhouse_yard'
    | 'greenhouse_glass'
    | 'underhive_roots'
    | 'underhive_throne'
    | 'memory_sanctum'
    | 'winter_ridge'
    | 'winter_crown';
  realm?: ActRealm;
  isGreatAnchor?: boolean;
  isFrameNode?: boolean;
  isGrapplePoint?: boolean;
}

export interface ObstacleCollider {
  id: string;
  kind: 'rock' | 'tree' | 'stump' | 'log';
  x: number;
  z: number;
  radius: number;
  topY: number;
  centerY?: number;
  climbable?: boolean;
}

export interface SilkStrand {
  id: string;
  fromId: string;
  toId: string;
  isBearing?: boolean;
  isDecoy?: boolean;
  durability: number;
  maxDurability: number;
  createdAt: number;
}

export interface WovenPattern {
  id: string;
  shape: PatternShape;
  nodeIds: string[];
  center: Vec3;
  radius: number;
  strength: number;
  lureRadius: number;
  targetSpecies: FlySpecies;
  durability: number;
  maxDurability: number;
  createdAt: number;
}

export interface FearState {
  intensity: number; // 0..1
  aimScatterRad: number;
  hearingMultiplier: number;
  leafRippleRisk: number; // 0..1
  blocksPrecision: boolean;
}

export type WhisperId =
  | 'prologue_intro'
  | 'grapple_search'
  | 'approach_twig'
  | 'fear_tremor'
  | 'too_far'
  | 'not_enough_silk'
  | 'tearbearer_spotted'
  | 'decoy_glowing'
  | 'prologue_shatter'
  | 'great_need_silk'
  | 'great_strand_progress'
  | 'great_victory'
  | 'tearbearer_caught'
  | 'fly_caught'
  | 'aerial_catch'
  | 'web_mended'
  | 'silk_bridge'
  | 'wasp_incoming'
  | 'wasp_perch'
  | 'wasp_lured'
  | 'wasp_departed_grapple'
  | 'wasp_departed_quick'
  | 'wasp_investigate'
  | 'wasp_knockback'
  | 'wasp_dodged'
  | 'wasp_lost_sight'
  | 'still_stealth'
  | 'hollow_need_grapple'
  | 'birch_wind_snap'
  | 'jump_hint'
  | 'dew_quest_progress'
  | 'dew_quest_complete'
  | 'wasp_web_snared'
  | 'sail_unlocked'
  | 'sail_gust_lift'
  | 'snare_silk_drop'
  | 'archive_progress'
  | 'archive_complete'
  | 'acoustic_attuned'
  | 'acoustic_catch'
  | 'silk_echo_cast'
  | 'silk_echo_lured'
  | 'echo_quest_complete'
  | 'uspokh_aranea_echo'
  | 'moon_bud_bloom'
  | 'root_cache_found'
  | 'root_cache_complete'
  | 'resonance_surge'
  | 'act2_fields_enter'
  | 'act2_rain_wet'
  | 'act2_leaf_shelter'
  | 'act2_verzil_boots'
  | 'act2_mower_lure'
  | 'act2_mower_stalled'
  | 'act2_false_fly_unmasked'
  | 'act2_field_shard'
  | 'act2_field_complete'
  | 'act3_darkness_sound'
  | 'act3_uspokh_found'
  | 'act3_sentry_muffled'
  | 'act3_aranea_freed'
  | 'act3_queen_stirring'
  | 'act3_queen_awake'
  | 'act3_sleep_part'
  | 'act3_queen_lulled'
  | 'act3_snare_unlocked'
  | 'act3_wasp_released'
  | 'act3_uspokh_confess'
  | 'act4_sky_launch'
  | 'act4_swift_dodge'
  | 'act4_sail_torn'
  | 'act4_sail_repaired'
  | 'act4_storm_moon'
  | 'act4_seam_stitched'
  | 'act4_zeresh_revealed'
  | 'act4_zeresh_unwoven'
  | 'act4_shadow_heart'
  | 'act4_last_stitch_release'
  | 'epilogue_peace'
  | 'epilogue_goofy_fly'
  | 'post_credits_queen'
  | 'moth_cocoon_found'
  | 'moth_quest_complete'
  | 'guardian_resonance_progress'
  | 'guardian_resonance_complete'
  | 'verzil_trample_web'
  | 'gh_enter'
  | 'gh_prism_aligned'
  | 'gh_prism_lit'
  | 'gh_all_prisms'
  | 'gh_verzil_clue'
  | 'gh_false_fly_trail'
  | 'gh_complete'
  | 'uh_enter'
  | 'uh_vent_muffled'
  | 'uh_throne_enter'
  | 'uh_aranea_snare'
  | 'uh_snare_progress'
  | 'uh_queen_calmed'
  | 'uh_ending_pact'
  | 'uh_ending_seal'
  | 'mem_enter'
  | 'mem_trial_wind'
  | 'mem_trial_mirror'
  | 'mem_trial_violin'
  | 'mem_trial_air'
  | 'mem_wind_done'
  | 'mem_mirror_done'
  | 'mem_violin_done'
  | 'mem_air_done'
  | 'mem_all_done'
  | 'mem_complete'
  | 'win_enter'
  | 'win_brazier_warm'
  | 'win_frost_warning'
  | 'win_updraft_soar'
  | 'win_crown_ready'
  | 'win_crown_star'
  | 'win_comet_peace'
  | 'win_complete';

export interface WhisperParams {
  count?: number;
  total?: number;
  amount?: number;
  missing?: number;
}

export interface DewQuestState {
  fatbellyTriangle: boolean;
  nimbleStar: boolean;
  greenieCircle: boolean;
  completed: boolean;
}

export interface ArchiveQuestState {
  totalCaught: number;
  resonantCaught: number;
  goalTotal: number;
  goalResonant: number;
  alchemyUnlocked: boolean;
}

export interface AcousticTrialState {
  charge: number; // 0..1
  attuned: boolean;
  attunedTimer: number;
  catchesInMist: number;
}

export interface SilkEchoState {
  active: boolean;
  pos: Vec3 | null;
  remainingSec: number;
  cooldownSec: number;
}

export interface EchoQuestState {
  luresCount: number;
  goalLures: number;
  completed: boolean;
}

export interface MoonBudsState {
  bloomedIds: string[];
  totalCount: number;
}

export interface RootCacheQuestState {
  foundIds: string[];
  totalCount: number;
  completed: boolean;
}

export interface SilkResonanceState {
  level: number; // 0..3
  timerSec: number;
}

export interface GuardianResonanceQuestState {
  patternsCount: number;
  patternsGoal: number;
  distinctShapesDone: PatternShape[];
  distinctShapesGoal: number;
  moonBudsGoal: number;
  completed: boolean;
}

export interface MothMemoryState {
  foundIds: string[];
  totalCount: number;
  completed: boolean;
}

export interface PatternMemoryState {
  totalWoven: number;
  shapesWoven: Record<PatternShape, number>;
  greatPatterns: [boolean, boolean, boolean, boolean, boolean];
}

export interface Act2FieldState {
  windDirDeg: number;
  wetness: number; // 0..1
  mowerPos: Vec3;
  mowerYaw: number;
  mowerStalledInDitch: boolean;
  bridgesBuilt: number;
  shelteredTrapsBuilt: number;
  mowerLureFans: number;
  fieldShardsFound: string[];
  falseFlyUnmasked: boolean;
  falseFlyTrailSpotted: boolean;
  fieldWaspRepelled: boolean;
}

export interface Act3NestState {
  darknessBlindness: number; // 0..1
  soundNotesPlucked: number;
  uspokhMet: boolean;
  uspokhFreed: boolean;
  araneaFreed: boolean;
  sentriesMuffled: number;
  queenSleepNoise: number; // 0..1
  queenAwake: boolean;
  queenDormantLulled: boolean;
  sleepParts: {
    queenWax: boolean;
    uspokhSilk: boolean;
    tearbearer: boolean;
  };
  snareUnlocked: boolean;
  waspsReleasedHonorably: number;
}

export interface Act4SkyState {
  sailIntegrity: number; // 0..1
  underShelterLeaf: boolean;
  lunarSeamsDone: number; // 0..5
  zereshkiUnwoven: [boolean, boolean, boolean, boolean, boolean];
  shadowPhase: 'approach' | 'fear_radar' | 'five_counters' | 'last_stitch' | 'healed';
  shadowFearSignal: number; // 0..1 hot/cold fear compass
  lastStitchReady: boolean;
  moonCaughtThread: boolean;
  epilogueFlyLanded: boolean;
  postCreditsActive: boolean;
}

export interface GreenhouseState {
  prismsAligned: [boolean, boolean, boolean];
  verzilClueFound: boolean;
  falseFlyTrailTracked: boolean;
  mothNotesFound: number;
  completed: boolean;
}

export interface UnderhiveState {
  ventsMuffled: [boolean, boolean, boolean];
  araneaSnareCharged: boolean;
  queenCalmProgress: number; // 0..1
  rebellionPhase: 'catacombs' | 'throne' | 'resolved';
  endingChoice: 'none' | 'pact' | 'seal';
  hiveAlert: number; // 0..1
  completed: boolean;
}

export interface MemoryTrialState {
  vortexTrialDone: boolean;
  mirrorTrialDone: boolean;
  violinTrialDone: boolean;
  airborneTrialDone: boolean;
  dualEchoStacks: number;
  uspokhMemoryUnlocked: boolean;
  completed: boolean;
}

export interface WinterCanopyState {
  frostLevel: number; // 0..1
  nearAmberBrazier: boolean;
  braziersLit: [boolean, boolean, boolean];
  crownStarsWoven: [boolean, boolean, boolean, boolean];
  cometBeamRestored: boolean;
  winterPeaceUnlocked: boolean;
}

export interface RadarBlip {
  id: string;
  kind: 'wasp' | 'anchor' | 'fly' | 'nettle' | 'decoy' | 'bud' | 'cache' | 'boss' | 'shard';
  x: number; // -1..1 camera-relative right
  z: number; // -1..1 camera-relative down
  active?: boolean;
}

export type WhisperKind = 'default' | 'unlock' | 'chapter' | 'combat';

export interface ChapterTransitionBanner {
  id: 'ch2_complete';
  remainingSec: number;
  totalSec: number;
  grappleKey: string;
}

export interface Ch3CompassTarget {
  targetId: string;
  targetKind: 'stump' | 'left_birch' | 'right_birch' | 'frame' | 'pantry';
  bearingDeg: number;
  distanceM: number;
  incompleteAnchorsCount: number;
}

export type GlossaryTermId =
  | 'anchor'
  | 'bearing_strand'
  | 'stov'
  | 'decoy_web'
  | 'echo_sense';

export type TutorialOverlayId =
  | 'first_anchor'
  | 'first_anchor_thread'
  | 'wasp_perched'
  | 'wasp_departed'
  | 'term_anchor'
  | 'term_bearing_strand'
  | 'term_stov'
  | 'term_decoy_web'
  | 'term_echo_sense';

export interface TutorialOverlayData {
  id: TutorialOverlayId;
  speaker: 'pavutin' | 'uspokh';
  remainingSec: number;
  totalSec: number;
  echoKey?: string;
}

export type ActionToastId =
  | 'anchor_locked'
  | 'bearing_added'
  | 'non_bearing_hint'
  | 'wasp_decoy_hit'
  | 'anchor_nearby';

export interface ActionToastData {
  id: ActionToastId;
  count?: number;
  total?: number;
  remainingSec: number;
}

export interface Ch3StepState {
  activeStep: 1 | 2 | 3;
  anchorsConnected: number;
  anchorsTotal: number;
  bearingCount: number;
  bearingTotal: number;
  silk: number;
  silkGoal: number;
  step1Done: boolean;
  step2Done: boolean;
  step3Done: boolean;
}

export interface SuspendedBattleState {
  chapter: ChapterPhase;
  silk: number;
  maxSilk: number;
  composure: number;
  maxComposure: number;
  fear: number;
  hiddenInNettle: boolean;
  selectedMode: PatternShape;
  hasGrapple: boolean;
  moonRestored: number;
  spiderPos: Vec3;
  spiderVelY: number;
  isGrounded: boolean;
  spiderYaw: number;
  camYaw: number;
  camPitch: number;
  camDist: number;
  camDistTarget: number;
  waspState: WaspState;
  waspTimer: number;
  waspPos: Vec3;
  waspAngle: number;
  waspPostDiveCooldown: number;
  waspWebSlowTimer: number;
  ch2ChaseElapsed: number;
  ch2DepartedConfirmTimer: number;
  weather: WeatherState;
  windWarning: boolean;
  weatherTimer: number;
  windStrength: number;
  strands: SilkStrand[];
  patterns: WovenPattern[];
  fliesCaught: number;
  aerialCatches: number;
  caughtSpecies: Record<FlySpecies, number>;
  dewQuest: DewQuestState;
  archiveQuest: ArchiveQuestState;
  acousticTrial: AcousticTrialState;
  echoState: SilkEchoState;
  echoQuest: EchoQuestState;
  echoDeployedEver: boolean;
  moonBudsState: MoonBudsState;
  rootCacheQuest: RootCacheQuestState;
  guardianQuest: GuardianResonanceQuestState;
  mothMemory: MothMemoryState;
  resonanceState: SilkResonanceState;
  patternMemory: PatternMemoryState;
  act2State: Act2FieldState;
  act3State: Act3NestState;
  act4State: Act4SkyState;
  greenhouseState?: GreenhouseState;
  underhiveState?: UnderhiveState;
  memoryState?: MemoryTrialState;
  winterState?: WinterCanopyState;
  elapsedSeconds: number;
  prologueShattered: boolean;
  tearbearerSpawned: boolean;
  shownSailHint: boolean;
  shownBridgeHint: boolean;
  shownGustLiftWhisper: boolean;
  shownStillStealthHint: boolean;
  shownAraneaEcho: boolean;
  visitedPondMirror: boolean;
  whisperId: WhisperId;
  whisperParams?: WhisperParams;
  whisperSpeaker: 'pavutin' | 'uspokh' | 'moon' | 'aranea' | 'queen';
  whisperKind: WhisperKind;
  whisperTimer: number;
  boundGreatAnchorIds?: string[];
  seenTutorials?: TutorialOverlayId[];
  unlockedGlossaryTerms?: GlossaryTermId[];
  shownNonBearingHint?: boolean;
}

export interface HudSnapshot {
  screen: GameScreenState;
  outcome: GameOutcome;
  hasSuspendedBattle: boolean;
  actId: ActId;
  realm: ActRealm;
  chapter: ChapterPhase;
  zone: LocationZone;
  silk: number;
  maxSilk: number;
  composure: number;
  maxComposure: number;
  fear: number; // 0..100
  hiddenInNettle: boolean;
  isGrounded: boolean;
  isSailGliding: boolean;
  onSilkBridge: boolean;
  dashCooldownSec: number;
  selectedMode: PatternShape;
  unlockedModes: PatternShape[];
  hasGrapple: boolean;
  snareUnlocked: boolean;
  waspState: WaspState;
  waspDistance: number;
  waspBearingDeg: number | null;
  waspAlertLevel: number; // 0..1
  waspWebSlowed: boolean;
  weather: WeatherState;
  windWarning: boolean;
  windStrength: number; // 0..1
  wetness: number; // 0..1
  sailIntegrity: number; // 0..1
  underShelterLeaf: boolean;
  patternsCount: number;
  patternMemoryTotal: number;
  greatPatterns: [boolean, boolean, boolean, boolean, boolean];
  fliesCaught: number;
  aerialCatches: number;
  caughtSpecies: Record<FlySpecies, number>;
  dewQuest: DewQuestState;
  archiveQuest: ArchiveQuestState;
  echoQuest: EchoQuestState;
  moonBuds: MoonBudsState;
  rootCacheQuest: RootCacheQuestState;
  guardianQuest: GuardianResonanceQuestState;
  mothMemory: MothMemoryState;
  resonanceLevel: number;
  resonanceTimerSec: number;
  nearMoonBudCalm: boolean;
  echoActive: boolean;
  echoRemainingSec: number;
  echoCooldownSec: number;
  echoCost: number;
  acousticCharge: number; // 0..1
  acousticAttuned: boolean;
  acousticCatches: number;
  act2State: Act2FieldState;
  act3State: Act3NestState;
  act4State: Act4SkyState;
  greenhouseState: GreenhouseState;
  underhiveState: UnderhiveState;
  memoryState: MemoryTrialState;
  winterState: WinterCanopyState;
  unlockedLoreIds: string[];
  greatStrandsDone: number;
  greatStrandsTotal: number;
  greatAnchorsDone: {
    stump: boolean;
    leftBirch: boolean;
    rightBirch: boolean;
  };
  whisperId: WhisperId;
  whisperParams?: WhisperParams;
  whisperSpeaker: 'pavutin' | 'uspokh' | 'moon' | 'aranea' | 'queen';
  whisperKind: WhisperKind;
  chapterBanner: ChapterTransitionBanner | null;
  ch2FightPromptVisible: boolean;
  ch3Compass: Ch3CompassTarget | null;
  ch3StepState: Ch3StepState | null;
  tutorialOverlay: TutorialOverlayData | null;
  actionToast: ActionToastData | null;
  unlockedGlossaryTerms: GlossaryTermId[];
  recommendedPatterns: PatternShape[];
  moonRestored: number; // 0..1
  elapsedSeconds: number;
  muted: boolean;
  nearAnchorId: string | null;
  nearAnchorLabel: string | null;
  activeThreadFromId: string | null;
  activeThreadFromLabel: string | null;
  canClosePattern: boolean;
  canRepairPattern: boolean;
  canHarvestFly: boolean;
  combatStance: boolean;
  canGrappleId: string | null;
  canGrappleLabel: string | null;
  spiderScreenPos?: { xPct: number; yPct: number } | null;
  radarBlips?: RadarBlip[];
  gazeWebShape?: PatternShape | null;
  musicTrackIndex: number;
  musicTrackId: string;
  musicIsPlaying: boolean;
  musicPaused: boolean;
  musicAvailableCount: number;
  difficulty: DifficultyLevel;
  graphics: GraphicsQuality;
  language: LanguageCode;
}
