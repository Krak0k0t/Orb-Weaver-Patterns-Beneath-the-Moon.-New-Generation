import type {
  ActionToastId,
  ActId,
  ChapterPhase,
  DifficultyLevel,
  FlySpecies,
  GlossaryTermId,
  GraphicsQuality,
  InputAction,
  LanguageCode,
  LocationZone,
  PatternShape,
  TutorialOverlayId,
  WhisperId,
  WhisperParams,
} from './types';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  rtl?: boolean;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'fr', nativeName: 'Français', englishName: 'French' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese' },
  { code: 'zh', nativeName: '中文', englishName: 'Chinese' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', rtl: true },
  { code: 'uk', nativeName: 'Українська', englishName: 'Ukrainian' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese' },
  { code: 'pl', nativeName: 'Polski', englishName: 'Polish' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian' },
  { code: 'vi', nativeName: 'Tiếng Việt', englishName: 'Vietnamese' },
  { code: 'fa', nativeName: 'فارسی', englishName: 'Persian', rtl: true },
  { code: 'elv', nativeName: 'Sindarin (Elvish)', englishName: 'Elvish' },
  { code: 'orc', nativeName: 'Orkish (Black Speech)', englishName: 'Orkish' },
];

export function isRtlLanguage(code: LanguageCode): boolean {
  return code === 'ar' || code === 'fa';
}

export interface TranslationBundle {
  actBadge: string;
  gameTitle: string;
  gameSubtitle: string;
  startBtn: string;
  settingsBtn: string;
  controlsHint: string;

  // HUD
  silkLabel: string;
  composureLabel: string;
  patternsFliesLabel: string;
  stumpLabel: string;
  leftBirchLabel: string;
  rightBirchLabel: string;
  windGusty: string;
  windRising: string;
  windCalm: string;
  hiddenInNettle: string;
  tremorLabel: string;
  waspDistUnit: string;
  airborneTag: string;
  sailGlidingTag: string;
  silkBridgeTag: string;

  // Context prompts
  promptHarvest: string;
  promptClosePattern: string;
  promptRepairWeb: string;
  promptExtendTo: string;
  promptAttachFrom: string;
  promptGrapple: string;
  promptThreadActive: string;
  grappleBtnLabel: string;
  jumpBtnLabel: string;
  dashBtnLabel: string;
  dashReadyTag: string;
  weaveBtnLabel: string;
  harvestBtnLabel: string;
  echoBtnLabel: string;
  waspAlerts: {
    patrol: string;
    perch: string;
    investigate: string;
    dive: string;
    lured: string;
  };

  // Patterns
  patterns: Record<PatternShape, { label: string; hint: string }>;

  // Zones
  zones: Record<LocationZone, string>;

  // Speakers
  speakers: {
    pavutin: string;
    uspokh: string;
    moon: string;
    aranea: string;
    queen: string;
  };

  // Chapters
  chapters: Record<ChapterPhase, { title: string; detail: string }>;

  // Whispers
  whispers: Record<WhisperId, string>;

  // Modals & Buttons
  pauseTitle: string;
  pauseBadge: string;
  pauseSubtitle: string;
  victoryTitle: string;
  victoryBadge: string;
  victorySubtitle: string;
  epilogueTitle: string;
  epilogueBadge: string;
  epilogueSubtitle: string;
  postCreditsTitle: string;
  postCreditsQuote: string;
  postCreditsSub: string;
  retreatTitle: string;
  retreatBadge: string;
  retreatSubtitle: string;
  timeLabel: string;
  resumeBtn: string;
  restartBtn: string;
  playAgainBtn: string;
  tryAgainBtn: string;
  mainMenuBtn: string;
  fullscreenEnter: string;
  fullscreenExit: string;
  muteLabel: string;
  unmuteLabel: string;
  menuShortBtn: string;
  pauseShortBtn: string;
  closeBtn: string;
  resetDefaultsBtn: string;
  pressKeyPrompt: string;

  // Settings Tabs & Options
  settingsTitle: string;
  tabLanguage: string;
  tabControls: string;
  tabDifficulty: string;
  tabGraphics: string;
  tabMusic: string;
  musicCarouselBadge: string;
  musicMuffledHint: string;
  musicPrevBtn: string;
  musicNextBtn: string;
  musicPlayBtn: string;
  musicPauseBtn: string;
  musicPendingFiles: string;
  musicImportBtn: string;
  musicTrackPlaying: string;
  musicTrackPaused: string;
  touchControlsLabel: string;
  touchAuto: string;
  touchOn: string;
  touchOff: string;
  controlsTip: string;
  difficulties: Record<DifficultyLevel, { name: string; desc: string }>;
  graphics: Record<GraphicsQuality, { name: string; desc: string }>;
  actions: Record<InputAction, string>;

  // Anchors
  anchors: Record<string, string>;

  // Journal / Quests / Bestiary / Lore / Campaign Acts II-IV
  tabOverview: string;
  tabJournal: string;
  questSectionTitle: string;
  dewQuestTitle: string;
  dewQuestDoneTag: string;
  dewQuestSteps: {
    fatbellyTriangle: string;
    nimbleStar: string;
    greenieCircle: string;
  };
  dewQuestRewardHint: string;
  archiveQuestTitle: string;
  archiveQuestDoneTag: string;
  archiveTotalStep: string;
  archiveResonantStep: string;
  archiveRewardHint: string;
  soundWeaveTitle: string;
  soundWeaveDesc: string;
  acousticAttunedTag: string;
  acousticChargingTag: string;
  echoQuestTitle: string;
  echoQuestDoneTag: string;
  echoQuestStep: string;
  echoQuestRewardHint: string;
  moonBudsTitle: string;
  moonBudsStep: string;
  moonBudsRewardHint: string;
  moonBudCalmTag: string;
  rootCacheTitle: string;
  rootCacheDoneTag: string;
  rootCacheStep: string;
  rootCacheRewardHint: string;
  mothQuestTitle: string;
  mothQuestDoneTag: string;
  mothQuestStep: string;
  mothQuestRewardHint: string;
  guardianQuestTitle: string;
  guardianQuestDoneTag: string;
  guardianShapesStep: string;
  guardianTotalStep: string;
  guardianBudsStep: string;
  guardianQuestRewardHint: string;
  resonanceLabel: string;
  bestiaryTitle: string;
  speciesLabels: Record<FlySpecies, string>;
  loreSectionTitle: string;
  loreLockedHint: string;
  loreEntries: Record<string, { title: string; body: string }>;
  chroniclesTitle: string;
  chronicleEntries: Record<string, { title: string; body: string }>;
  greatPatternsTitle: string;
  greatPatternNames: [string, string, string, string, string];
  patternMemoryLabel: string;

  // Title Act Selector & Act II-IV HUD tags
  actSelectorLabel: string;
  actButtons: Record<ActId, string>;
  weatherRainy: string;
  weatherStormy: string;
  wetnessLabel: string;
  sailIntegrityLabel: string;
  underLeafTag: string;
  queenNoiseLabel: string;
  sleepRitualTitle: string;
  sleepPartsShort: string;
  sleepPartsLabels: {
    queenWax: string;
    uspokhSilk: string;
    tearbearer: string;
  };
  shardsLabel: string;
  seamsLabel: string;
  zereshkiLabel: string;
  releaseWaspBtn: string;
  soundStringHint: string;
  ghPrismsLabel: string;
  ghClueFoundTag: string;
  uhVentsLabel: string;
  uhQueenCalmLabel: string;
  uhAraneaChargedTag: string;
  uhPactBtn: string;
  uhSealBtn: string;
  memTrialsLabel: string;
  winFrostLabel: string;
  winWarmthTag: string;
  winBraziersLabel: string;
  winCrownStarsLabel: string;
  expansionChroniclesTitle: string;
  continueActVCta: string;

  // Accessibility & Organic UI
  tabAccessibility: string;
  uiScaleLabel: string;
  highContrastLabel?: string;
  highContrastDesc?: string;
  colorblindLabel: string;
  colorblindDesc: string;
  reducedEffectsLabel: string;
  reducedEffectsDesc: string;
  enabledTag: string;
  disabledTag: string;
  guideModeBtn: string;
  guideModeLabel: string;
  guideModeDesc: string;
  guideModeOnTag: string;
  guideModeOffTag: string;
  journalToggleBtn: string;
  radarTitle: string;
  spiderSenseAlert: string;
  patternWheelLabel: string;
  abilitiesMenuLabel: string;

  // Chapter 2 -> Chapter 3 transition banner, persistent Ch2 fight hints & Ch3 compass/pantry
  ch2BannerTitle: string;
  ch2RewardTitle: string;
  ch2NextGoalTitle: string;
  ch2NextGoalSteps: string;
  ch2PromptDecoy: string;
  ch2PromptEcho: string;
  ch3PantryCounter: string;
  ch3CompassTargets: {
    stump: string;
    left_birch: string;
    right_birch: string;
    frame: string;
    pantry: string;
  };
  continueBtn: string;
  newJourneyBtn: string;
  confirmDestructiveRestart: string;
  confirmDestructiveSwitchAct: string;
  confirmYes: string;
  confirmCancel: string;

  // Правка №2: Teaching overlays, action toasts, stepped Ch3 tracker, and Glossary ("Words"/"Слова")
  tutorialOverlays: Record<TutorialOverlayId, string>;
  actionToasts: Record<ActionToastId, string>;
  glossaryTitle: string;
  glossaryLockedHint: string;
  glossaryTerms: Record<GlossaryTermId, { term: string; desc: string }>;
  ch3Steps: {
    step1: string;
    step2: string;
    step3: string;
    step3Done: string;
    dismissHint: string;
  };
}

const EN: TranslationBundle = {
  actBadge: 'Orb Weaver · Act I',
  gameTitle: 'Orb Weaver: Patterns Beneath the Moon',
  gameSubtitle:
    'Guide little eight-legged weaver Pavutin through Snag Hollow: spin luminous webs between twigs, lure foolish flies, hide in stinging nettles from the hunting wasp, and rekindle the First Great Pattern.',
  startBtn: 'Begin Weaving',
  settingsBtn: 'Settings',
  controlsHint:
    'WASD Move/Turn · Space Jump · RMB Look/Turn · LMB Orbit · Scroll Zoom · LMB+RMB Run · Shift Dodge · E / Click Weave · F Catch · Q Grapple · G Echo · 1–4 Pattern · Esc Pause',

  silkLabel: 'Silk',
  composureLabel: 'Composure',
  patternsFliesLabel: 'Webs · Flies',
  stumpLabel: 'Stump',
  leftBirchLabel: 'West Birch',
  rightBirchLabel: 'East Birch',
  windGusty: 'Gusting Wind',
  windRising: 'Wind Rising…',
  windCalm: 'Calm Night',
  hiddenInNettle: 'Hidden in Nettles',
  tremorLabel: 'Tremor',
  waspDistUnit: 'm',
  airborneTag: 'Leaping',
  sailGlidingTag: 'Silk Sail',
  silkBridgeTag: 'On Silk',

  promptHarvest: '[{k}] Catch fly & gather silk',
  promptClosePattern: '[{k}] Close pattern at “{anchor}”',
  promptRepairWeb: '[{k}] Mend worn web at “{anchor}” (3 silk)',
  promptExtendTo: '[{k}] Stretch silk to: {anchor}',
  promptAttachFrom: '[{k}] Anchor silk at: {anchor}',
  promptGrapple: '[{k}] Silk-Grapple → {anchor}',
  promptThreadActive: 'Thread trailing from “{anchor}” — approach another twig',
  grappleBtnLabel: 'Grapple',
  jumpBtnLabel: 'Jump',
  dashBtnLabel: 'Dodge',
  dashReadyTag: 'Scuttle Ready',
  weaveBtnLabel: 'Weave',
  harvestBtnLabel: 'Gather',
  echoBtnLabel: 'Echo',
  waspAlerts: {
    patrol: 'Wasp Patrolling',
    perch: 'Wasp Perched — Safe!',
    investigate: 'Searching — Freeze or Hide!',
    dive: 'DIVING — Dodge [{k}]!',
    lured: 'Lured to Decoy!',
  },

  patterns: {
    triangle: {
      label: 'Triangle',
      hint: 'Wind-braced frame · lures plump Fatbelly flies',
    },
    star: {
      label: 'Star',
      hint: 'High-tension cross · lures swift Mirrushka flies',
    },
    circle: {
      label: 'Circle',
      hint: 'Delicate spiral · lures iridescent Greenies from afar',
    },
    decoy: {
      label: 'Decoy Web',
      hint: 'Glows like a rival nest · lures wasps & mowers away',
    },
    fan: {
      label: 'Fan-Veil',
      hint: 'Unmasks False-Fly, muffles nest sentries & lures into ditch',
    },
    snare: {
      label: 'Snare-Cloth',
      hint: 'Tangles stepping wasps gently for honorable release',
    },
  },

  zones: {
    log: 'Mossy Snag',
    stump: 'Old Stump',
    left_birch: 'West Birch',
    right_birch: 'East Birch',
    nettle: 'Nettle Grove',
    field: 'First Field',
    hollow: 'Deep Hollow',
    windmill: 'Old Windmill',
    ditch: 'Deep Field Ditch',
    thicket: 'Dark Thicket',
    nest_sentry: 'Wasp Nest · Sentry Tier',
    nest_wax: 'Wasp Nest · Wax Tier',
    nest_queen: 'Wasp Nest · Queen Tier',
    sky_canopy: 'Cloud Canopy',
    lunar_tear: 'The Torn Moon',
    greenhouse_yard: 'Mill Courtyard',
    greenhouse_glass: 'Moonlit Glasshouse',
    underhive_roots: 'Mycelial Catacombs',
    underhive_throne: 'Underhive Throne',
    memory_sanctum: 'Dreaming Root Mandala',
    winter_ridge: 'Frosted Wind-Ridge',
    winter_crown: 'Winter Canopy Crown',
  },

  speakers: {
    pavutin: 'Pavutin',
    uspokh: 'Uspokh',
    moon: 'The Moon',
    aranea: 'Aranea',
    queen: 'Khryap-Khryapovna',
  },

  chapters: {
    prologue: {
      title: 'Prologue · Night at the Snag',
      detail: 'Connect 3 snag twigs into your first Triangle web (E or Left Click).',
    },
    ch1_threads: {
      title: 'Chapter 1 · First Threads',
      detail: 'Weave patterns (1–3), gather silk from flies ({silk}/60), then head beyond the nettles to First Field.',
    },
    ch2_wasp: {
      title: 'Chapter 2 · The Hunting Wasp',
      detail: 'Hide inside nettle leaves, wait for Khryazh-Syakaya to perch, and weave a Decoy Web (4) to earn Silk-Grapple.',
    },
    ch3_great_pattern: {
      title: 'Chapter 3 · The First Weaving Pattern',
      detail: 'Stretch {count}/6 bearing strands from the 3 Old Anchors (Stump via Q, West & East Birches) to the Frame and store 100 silk.',
    },
    ch4_winds: {
      title: 'Chapter 4 · Twelve Winds',
      detail: 'Soar with your Silk Sail (hold Space mid-air), weave across the Windmill span, and shelter from rain under leaves.',
    },
    ch5_verzil: {
      title: 'Chapter 5 · Two-Legged Boots & Mower',
      detail: 'Spin silk bridges above boot prints, weave 2 Fan-Veil (5) lures toward the Deep Ditch, and guide Kosoy-Otrok into it.',
    },
    ch6_field_pattern: {
      title: 'Chapter 6 · Field Pattern & Traitor',
      detail: 'Collect 4 Field Pattern shards, unmask False-Fly with a Fan-Veil (5), and repel Khryazh-Syakaya at the Mill.',
    },
    ch6b_greenhouse: {
      title: 'Glasshouse · Prisms & Verzil Trail',
      detail: 'Inspect the giant’s boot clue in the yard and align all 3 rotating Dew Prisms (E) inside the Moonlit Glasshouse.',
    },
    ch7_dark_thicket: {
      title: 'Chapter 7 · Songs in the Dark Thicket',
      detail: 'Navigate pitch darkness by plucking singing violin-strands (E) and find living Elder Uspokh.',
    },
    ch8_wasp_nest: {
      title: 'Chapter 8 · Wasp Fortress of Oak Roots',
      detail: 'Muffle sentries with Fan (5), free Aranea in Wax Tier, and gather Queen Wax, Uspokh Silk & Tearbearer gently.',
    },
    ch9_uspokh_confession: {
      title: 'Chapter 9 · Uspokh’s Confession',
      detail: 'Speak with freed Uspokh to claim the Third Thicket Pattern and launch upon the rising storm.',
    },
    ch10_sky_flight: {
      title: 'Chapter 10 · Sky Soaring & Swifts',
      detail: 'Ride storm thermals, shelter beneath giant leaves from rain, mend lightning tears, and weave aerial silk bridges.',
    },
    ch11_storm_moon: {
      title: 'Chapter 11 · Storm & the Torn Moon',
      detail: 'Read lightning tremor by violin-hearing and stitch all 5 Lunar Tear seams crosswise.',
    },
    ch12_shadow_finale: {
      title: 'Chapter 12 · The Sky Shadow',
      detail: 'Follow Fear-compass radar to 5 corrupted Zereshek knots, unweave each, then cast and let go of the Last Stitch!',
    },
    ch13_hive_catacombs: {
      title: 'Act V · Mycelial Catacombs',
      detail: 'Muffle all 3 humming Hive Vents (E) quietly and charge Double-Silk Snares at Aranea’s shrine.',
    },
    ch14_queen_rebellion: {
      title: 'Act V · Uprising of Khryap-Khryapovna',
      detail: 'Calm the awakened Queen with Snares at the Throne Loom, then decide: Silken Pact or Seal the Hive.',
    },
    ch15_uspokh_memory: {
      title: 'Memory Hollow · Four Ancient Echoes',
      detail: 'Complete all 4 Pattern Trials around the Mirror-Water mandala (E) to awaken Elder Uspokh’s youth memory.',
    },
    ch16_white_comet: {
      title: 'White Comet · Thaw & Thermal Sail',
      detail: 'Warm Pavutin beside glowing Amber Braziers (E) and ride thermal updrafts on your Silk Sail.',
    },
    ch17_winter_crown: {
      title: 'Winter Canopy · Crown of Four Realms',
      detail: 'Weave all 4 Realm Crown Stars beneath the White Comet (E) to turn glacial glare into warm winter calm.',
    },
    epilogue: {
      title: 'Epilogue · The Moon Dawns Calm',
      detail: 'Return home to Snag Hollow with Uspokh and Aranea. Spin one peaceful evening Triangle web.',
    },
    victory: {
      title: 'The Moon Restored & Midnight Teaser',
      detail: 'All Five Great Patterns hold the heavens. Pavutin weaves on beneath a whole silvery Moon.',
    },
  },

  whispers: {
    prologue_intro: 'The night is still. Approach the twigs by the snag and weave your first pattern.',
    grapple_search: 'The grapple thread searches in vain — stand near the Hollow rim or Old Stump.',
    approach_twig: 'Move closer to a glowing twig to anchor your silk.',
    fear_tremor: 'Your legs tremble from the buzzing! Hide in nettles or wait until she perches.',
    too_far: 'Too far for one strand — step to an intermediate twig first.',
    not_enough_silk: 'Not enough silk — harvest trapped flies from your webs!',
    tearbearer_spotted: 'Look — a Tearbearer fly carrying silver light! Catch her or follow toward First Field.',
    decoy_glowing: 'The Decoy Web glows like a rival nest! Wait for Khryazh-Syakaya to take the bait.',
    prologue_shatter: 'A Shadow-Stitch scarred the Moon and scattered the Five Great Patterns! Gather 60 silk on foolish flies and cross into First Field.',
    great_need_silk: 'All 6 bearing strands are taut! Harvest {missing} more silk to seal the Great Pattern.',
    great_strand_progress: 'Bearing strand anchored ({count}/6). The Moon answers brighter.',
    great_victory: 'The First Weaving Pattern closes in silver radiance! Now Uspokh leads toward the Moon Fields!',
    tearbearer_caught: 'Tearbearer caught! +{amount} silk. Silver dew warms your spinnerets.',
    fly_caught: 'Foolish flyer caught! +{amount} silk added.',
    aerial_catch: 'Mid-air ambush! Caught on the wing (+{amount} silk)!',
    web_mended: 'Fresh dew binds the worn pattern back into lunar tautness.',
    silk_bridge: 'Light as silver dew — you can walk straight along your own spun threads!',
    wasp_incoming: 'Buzzing wings! Khryazh-Syakaya approaches! Take cover in nettles, wait for her to perch, then weave a Decoy (4).',
    wasp_perch: 'Khryazh-Syakaya has perched on a branch! Now weave a Decoy Web (4)!',
    wasp_lured: 'Ha! The fierce wasp mistook our pattern for a rival nest!',
    wasp_departed_grapple: 'She flew off empty-handed! Silk-Grapple unlocked (Q). Anchor 6 bearing strands from the 3 Old Anchors and gather 100 silk!',
    wasp_departed_quick: 'Khryazh-Syakaya flew away. Move swiftly!',
    wasp_investigate: 'She heard leaves rustle — hold completely still or slip into nettles!',
    wasp_knockback: 'Her wing-blast grazed you! Scuttle away with Shift and hide in the nettles.',
    wasp_dodged: 'Clean dodge! You slipped out of her dive (+5 silk)!',
    wasp_lost_sight: 'You held still enough — Khryazh-Syakaya lost your scent and flew back.',
    still_stealth: 'Freeze still or press Shift to dodge when Khryazh-Syakaya locks on.',
    hollow_need_grapple: 'The Hollow is too deep — unlock Silk-Grapple in Chapter 2 first.',
    birch_wind_snap: 'A sharp gust snapped the long strand! Brace the West Birch with a Triangle web or wait for calm.',
    jump_hint: 'Use Space or Right Click to leap onto logs and clear obstacles.',
    dew_quest_progress: 'Moon-dew sample gathered ({count}/3). Catch all three fly species in their matched patterns!',
    dew_quest_complete: 'Three Drops of Moon Dew complete! +20 silk and −35% wind wear on all your webs!',
    wasp_web_snared: 'Your spun threads snared Khryazh-Syakaya’s wings — her flight slows!',
    sail_unlocked: 'Hold Space in mid-air to unfurl your Silk Sail and ride nocturnal drafts!',
    sail_gust_lift: 'Your Silk Sail catches the moonlight gust — soaring effortlessly over the Hollow!',
    snare_silk_drop: 'Your snare threads tore shining silk from the wasp’s wings (+6 silk)!',
    archive_progress: 'Fly specimen archived ({count}/{total}). Resonant webs distill stronger Dew Alchemy.',
    archive_complete: '12-Fly Archive & Dew Alchemy complete! Max silk expanded to 200 (+25 silk)!',
    acoustic_attuned: 'Your whiskers drink the mist’s echoes — Acoustic Web-Sense awakened!',
    acoustic_catch: 'Acoustic mist ambush! Echo-guided strike yields +{amount} bonus silk!',
    silk_echo_cast: 'Silk Echo-Silhouette spun! Shimmering ghost-threads draw Khryazh-Syakaya away.',
    silk_echo_lured: 'Khryazh-Syakaya struck your phantom Silk Echo instead of you!',
    echo_quest_complete: 'Echo Guardian mastered! +25 silk and −30% Silk Echo cost & cooldown.',
    uspokh_aranea_echo: 'Elder Uspokh whispers: “Even Aranea sang to silver mist before tearing the Dark Stitch.”',
    moon_bud_bloom: 'A Moon-Bud unfolds in cyan mist ({count}/{total})! +{amount} silk and soothing calm.',
    root_cache_found: 'Elder Uspokh’s Root Cache uncovered ({count}/{total})! +{amount} amber silk.',
    root_cache_complete: 'All 3 Root Caches recovered! +{amount} silk & Elder’s +1 Composure blessing.',
    resonance_surge: 'Silk Resonance ×{count}! Hunting rhythm yields {amount} silk!',
    act2_fields_enter: 'Wide Moon Fields open under twelve shifting winds! Ride your Sail and look up toward the torn Moon.',
    act2_rain_wet: 'Warm rain weights the silk! Shelter under broad field leaves or wait out the shower.',
    act2_leaf_shelter: 'Dry beneath the broad leaf — water beads off while your silk regains crisp snap.',
    act2_verzil_boots: 'Two-legged giants! Two hands only, poor clumsy creatures — stretch silk bridges above their boots.',
    act2_mower_lure: 'Kosoy-Otrok’s rattling snout follows your glittering Fan-Veil lure ({count}/2) toward the ditch!',
    act2_mower_stalled: 'Kosoy-Otrok pitched sideways into the deep ditch and sputtered quiet! Not a creature harmed.',
    act2_false_fly_unmasked: 'A Fan-Veil blew the disguise off False-Fly! Watch her flee toward the distant Shadow cleft.',
    act2_field_shard: 'Field Pattern shard recovered ({count}/4). Four parts rebuild the Old Windmill wheel.',
    act2_field_complete: 'The Second Great Field Pattern gleams on the mill wheel! Uspokh calls from the Dark Thicket.',
    act3_darkness_sound: 'Sunlight never enters the Dark Thicket — listen and pluck silk strands like violin strings!',
    act3_uspokh_found: 'Living Elder Uspokh! Grown into wax webs, forced to spin sleep for Queen Khryap-Khryapovna.',
    act3_sentry_muffled: 'A Fan-Veil dampener swallowed the sentry wasp’s roar — the Oak Root path lies hush.',
    act3_aranea_freed: 'Wax cocoon cracked open! Silvery Aranea is free and tends your silk reserves.',
    act3_queen_stirring: 'Tread lightly! Khryap-Khryapovna’s antennae twitch in waxen slumber…',
    act3_queen_awake: 'The huge Queen stirred and brushed Pavutin back to the nest gate! Stay quiet beneath muffling silk.',
    act3_sleep_part: 'Component gathered ({count}/3) for the Pattern of Eternal Slumber.',
    act3_queen_lulled: 'Queen’s Wax, Ancient Silk & willing Tearbearer converge — Khryap-Khryapovna drifts into deep sweet sleep!',
    act3_snare_unlocked: 'Fourth Great Wasp Pattern claimed & Snare-Cloth (6) unlocked! Bind wasps gently and release them with honor.',
    act3_wasp_released: 'Bound in soft Snare-Cloth and released with honor — she buzzes away unharmed.',
    act3_uspokh_confess: 'Uspokh hands you the Third Thicket Pattern: “Only the Fifth remains — stitched right upon the torn Moon itself!”',
    act4_sky_launch: 'The gathering storm lifts your Sail skyward! Dodge fierce Swifts and duck under tall leaves in downpours.',
    act4_swift_dodge: 'A Swift slices past the clouds — clean dash! Stay alert beneath the thunderheads.',
    act4_sail_torn: 'Lightning grazed your Silk Sail! Press F / Interact quickly in mid-air to mend your strands.',
    act4_sail_repaired: 'Sail mended in the teeth of the gale! Buoyancy restored.',
    act4_storm_moon: 'Through thunderclaps your trembling fear sharpens — you hear the Moon singing! Stitch crosswise across the tear!',
    act4_seam_stitched: 'Lunar tear seam sewn ({count}/5)! Hold steady against the storm!',
    act4_zeresh_revealed: 'Fear guides like a lantern! A corrupted Zereshek knot trembles right before you.',
    act4_zeresh_unwoven: 'Zereshek knot unwoven cleanly ({count}/5) with true weaver’s technique!',
    act4_shadow_heart: 'All five Zereshek knots undone! Only the black core remains — cast the Last Stitch (E) and let go!',
    act4_last_stitch_release: 'You let the final thread fly… and the Moon herself catches it! Night blooms whole again.',
    epilogue_peace: 'Home in Snag Hollow. Uspokh weaves calmly at your side while Aranea tends the wasp silk station.',
    epilogue_goofy_fly: 'Wait… a goofy green fly tumbles straight into your fresh evening web. Some things never change.',
    post_credits_queen: 'At midnight in the hollow nest, wax cracks… “Eight legs… I counted all eight…”',
    moth_cocoon_found: 'Forgotten Moth cocoon awakened ({count}/{total})! +{amount} pale moon-silk & ancient verse.',
    moth_quest_complete: 'All Forgotten Moth voices heard! +{amount} silk & +1 Composure memory!',
    guardian_resonance_progress: 'New geometric harmony joined the Hollow ({count}/{total} distinct patterns).',
    guardian_resonance_complete: 'Guardians’ Pattern Resonance complete! +{amount} silk & −15% lasting fear tremor.',
    verzil_trample_web: 'A giant boot crushed your low ground web! Spin higher above grass level next time.',
    gh_enter: 'Moonlight refracts through brass-ribbed glass behind the Old Mill. Align 3 Dew Prisms and check the giant boot print.',
    gh_prism_aligned: 'Dew Prism focused into a silver beam!',
    gh_prism_lit: 'Dew Prism aligned ({count}/{total})! Refracted moonbeams hum across the glasshouse.',
    gh_all_prisms: 'All 3 Dew Prisms aligned! Rainbow moon-dew bathes the glasshouse and restores the Mill’s quiet prism.',
    gh_verzil_clue: 'A lost copper lantern beside the giant boot print—even False-Fly’s pale trail drifts from these cold glass panes!',
    gh_false_fly_trail: 'Pale spores trace False-Fly’s flight back toward the Shadow cleft.',
    gh_complete: 'Glasshouse prisms tuned and Verzil’s clue logged—the Mill’s quiet archive shines again.',
    uh_enter: 'Root pillars pulse deep beneath Snag Hollow. Muffle 3 echoing Hive Vents before approaching Queen Khryap-Khryapovna.',
    uh_vent_muffled: 'Hive Vent wrapped in silencing silk ({count}/{total})! The catacombs grow hush.',
    uh_throne_enter: 'All Hive Vents muffled! Visit Aranea’s shrine for Double-Silk Snares, then calm the awakened Queen.',
    uh_aranea_snare: 'Aranea braids your silk into Double-Silk Snares! Your weaving now calms Khryap-Khryapovna twice as gently.',
    uh_snare_progress: 'Soft snare threads settle around Khryap-Khryapovna’s crown ({count}% calm). Keep weaving gently!',
    uh_queen_calmed: 'Khryap-Khryapovna lowers her wings at last: “Speak, eight-legged weaver—a Silken Pact, or seal our deep roots?”',
    uh_ending_pact: 'Silken Pact forged! Beneath oak roots, wasps and weavers share moon-dew peace.',
    uh_ending_seal: 'The deep root gate is gently sealed in silver silk—the Hollow above sleeps undisturbed.',
    mem_enter: 'Silver mirror-water hums inside Elder Uspokh’s dreaming root hollow. Awaken all 4 ancient Pattern Echoes!',
    mem_trial_wind: 'Vortex Wind Pillar resonates—remembering how Uspokh first read crosswinds!',
    mem_trial_mirror: 'Mirror-Water Pillar gleams—reflecting every thread back as clear sight!',
    mem_trial_violin: 'Violin Pillar sings—every taut silk strand tuned like an ancient bowstring!',
    mem_trial_air: 'Airborne Decoy Pillar shimmers—Uspokh’s loftiest leap preserved in light!',
    mem_wind_done: 'Trial of Twelve Winds awakened! Dual-Anchor Echo grows stronger.',
    mem_mirror_done: 'Trial of Mirror-Water awakened! Your silk reflects moonlight twice as far.',
    mem_violin_done: 'Trial of the Singing Violin awakened! Threads sing before danger strikes.',
    mem_air_done: 'Trial of Airborne Echo awakened! Your leap leaves phantom shimmer behind.',
    mem_all_done: 'All 4 ancient trials echoed! Elder Uspokh smiles in youth: “The Dual-Anchor Echo is yours.”',
    mem_complete: 'Uspokh’s Dreaming Hollow blooms whole—+8 silk refund & quicker Echo recharge unlocked.',
    win_enter: 'A blazing White Comet sweeps over the frosted ridge! Stay warm near Amber Braziers and weave the Canopy Crown.',
    win_brazier_warm: 'Amber embers melt the rime from your spinnerets! Ride rising thermals upward with your Silk Sail.',
    win_frost_warning: 'Biting frost stiffens your joints! Step close to a glowing Amber Brazier before climbing higher.',
    win_updraft_soar: 'Warm brazier thermals catch your Silk Sail—Pavutin spirals effortlessly toward the comet stars!',
    win_crown_ready: 'The frosted air warms enough to climb! Weave the 4 Crown Stars beneath the White Comet.',
    win_crown_star: 'Winter Crown Star braided ({count}/{total}) across the canopy!',
    win_comet_peace: 'All four realms join beneath the White Comet! Warm silver calm thaws the winter night.',
    win_complete: 'Winter Canopy Crown shines bright above Snag Hollow!',
  },

  pauseTitle: 'Paused',
  pauseBadge: 'Quiet Breath',
  pauseSubtitle: 'Your silk waits motionless upon the moonlit twig.',
  victoryTitle: 'The Torn Sky Is Whole Once More',
  victoryBadge: 'Five Great Patterns Complete',
  victorySubtitle: 'The Moon catches every stitch you ever spun. Peace returns from Snag Hollow to the highest clouds.',
  epilogueTitle: 'Part 6 · The Moon Dawns Calm',
  epilogueBadge: 'Epilogue',
  epilogueSubtitle: 'Pavutin weaves happily at home beside Uspokh while a goofy fly stumbles into the evening triangle.',
  postCreditsTitle: 'Post-Credits · Midnight in the Empty Nest',
  postCreditsQuote: '«Восемь ног... я посчитала... я всё посчитала...»',
  postCreditsSub: 'Orb Weaver 2: Uprising of Khryap-Khryapovna',
  retreatTitle: 'Driven Into the Thicket',
  retreatBadge: 'Retreat',
  retreatSubtitle: 'Khryazh-Syakaya forced Pavutin beneath the nettle roots. Catch your breath and spin anew.',
  timeLabel: 'Time',
  resumeBtn: 'Resume',
  restartBtn: 'Restart',
  playAgainBtn: 'Weave Again',
  tryAgainBtn: 'Try Again',
  mainMenuBtn: 'Main Menu',
  fullscreenEnter: 'Fullscreen',
  fullscreenExit: 'Exit Fullscreen',
  muteLabel: 'Mute Audio',
  unmuteLabel: 'Unmute Audio',
  menuShortBtn: 'Menu',
  pauseShortBtn: 'Pause',
  closeBtn: 'Done',
  resetDefaultsBtn: 'Reset Defaults',
  pressKeyPrompt: 'Press key or mouse button…',

  settingsTitle: 'Settings',
  tabLanguage: 'Language',
  tabControls: 'Controls',
  tabDifficulty: 'Difficulty',
  tabGraphics: 'Graphics',
  tabMusic: 'Soundtrack',
  musicCarouselBadge: 'Nocturnal Carousel · Muffled Sound',
  musicMuffledHint:
    'Tracks start softly filtered under night canopy acoustics and cycle continuously.',
  musicPrevBtn: 'Previous track',
  musicNextBtn: 'Next track',
  musicPlayBtn: 'Play',
  musicPauseBtn: 'Pause',
  musicPendingFiles:
    'Nocturnal ambient music from open-source GitHub tracks is active. You can also load your own 7 .ogg files anytime.',
  musicImportBtn: 'Load .ogg files',
  musicTrackPlaying: 'Playing softly',
  musicTrackPaused: 'Paused',
  touchControlsLabel: 'On-Screen Touch Controls',
  touchAuto: 'Auto',
  touchOn: 'Always On',
  touchOff: 'Off',
  controlsTip: 'Click any slot and press a keyboard key or mouse button (including Right Click).',
  difficulties: {
    story: {
      name: 'Moonlit Story',
      desc: '5 Composure · abundant silk · gentle wasp patrol · mild winds',
    },
    normal: {
      name: 'True Weaver',
      desc: '3 Composure · balanced stealth, gusts, and fly behavior',
    },
    hard: {
      name: 'Nightstalker',
      desc: '2 Composure · keener wasp hearing · faster escaping flies',
    },
    eclipse: {
      name: 'Shadow Eclipse',
      desc: '1 Composure · relentless wasp dives · fierce gale cycles',
    },
  },
  graphics: {
    lowest: {
      name: 'Minimal (Still)',
      desc: 'Static grass without wind sway · lightest resolution · maximum FPS',
    },
    low: {
      name: 'Low',
      desc: 'Gentle grass sway · shadows off · minimal particles',
    },
    medium: {
      name: 'Balanced',
      desc: 'Soft reflections · moderate motes & foliage depth',
    },
    high: {
      name: 'High',
      desc: 'Dynamic shadows · iridescent chitin · rich moonlight fog',
    },
    ultra: {
      name: 'Ultra',
      desc: 'Volumetric moonbeams · macro DoF · ambient occlusion & fireflies',
    },
    cinematic: {
      name: 'Cinematic',
      desc: 'Full moonlight rim highlights · peak bokeh & shimmer · max pixel crispness',
    },
  },
  actions: {
    moveForward: 'Move Forward',
    moveBackward: 'Move Backward',
    moveLeft: 'Move Left',
    moveRight: 'Move Right',
    jump: 'Jump',
    dash: 'Silk-Scuttle (Dodge)',
    interact: 'Weave / Interact',
    harvest: 'Catch & Gather Fly',
    grapple: 'Silk-Grapple',
    echo: 'Silk Echo-Silhouette',
    pause: 'Pause / Menu',
    mute: 'Toggle Sound',
    fullscreen: 'Toggle Fullscreen',
  },
  anchors: {
    log_a: 'Pantry Twig',
    log_b: 'Dry Snag Twig',
    log_c: 'Mossy Bough',
    log_d: 'Far Snag Branch',
    nettle_a: 'Nettle Stem',
    nettle_b: 'Nettle Edge',
    nettle_c: 'Rear Nettle Bough',
    frame_west: 'West Frame Node',
    frame_east: 'East Frame Node',
    frame_north: 'Lunar Apex Node',
    frame_core: 'Pattern Heart',
    grapple_bank: 'Hollow Overhang Twig',
    anchor_stump: 'Anchor I: Old Stump',
    anchor_left_birch: 'Anchor II: West Birch Roots (Wind)',
    left_birch_brace_b: 'West Bark Brace',
    left_birch_brace_c: 'Birch Root Spur',
    anchor_right_birch: 'Anchor III: East Birch (Wasp Trail)',
    field_mill_north: 'Mill Blade North',
    field_mill_wheel: 'Mill Wheel Heart',
    field_ditch_west: 'Ditch Lure Rim',
    field_ditch_south: 'Ditch Mud Shelf',
    thicket_string_a: 'Violin Strand West',
    thicket_string_b: 'Violin Strand Center',
    thicket_string_c: 'Uspokh’s Wax Pillar',
    nest_sentry_gate: 'Sentry Muffler Gate',
    nest_wax_cocoon: 'Aranea’s Wax Cocoon',
    nest_queen_altar: 'Queen’s Wax Slumber Loom',
    sky_leaf_west: 'Cloud Shelter Leaf W',
    sky_leaf_east: 'Cloud Shelter Leaf E',
    lunar_seam_center: 'Lunar Tear Seam',
    gh_yard_gate: 'Greenhouse Brass Gate',
    gh_prism_west: 'Dew Prism West',
    gh_prism_east: 'Dew Prism East',
    gh_arch_center: 'Glasshouse Brass Arch',
    gh_prism_apex: 'Dew Prism Apex',
    uh_root_gate: 'Mycelial Gate',
    uh_vent_a: 'Hive Vent West',
    uh_vent_b: 'Hive Vent East',
    uh_vent_c: 'Hive Vent Crown',
    uh_shrine: 'Silken Pact Shrine',
    uh_queen_altar: 'Rebellion Throne Loom',
    mem_gate: 'Dreaming Root Gate',
    mem_wind: 'Vortex Wind Pillar',
    mem_mirror: 'Mirror-Water Pillar',
    mem_violin: 'Singing Violin Pillar',
    mem_air: 'Airborne Decoy Pillar',
    mem_core: 'Mandala Heart',
    win_gate: 'Frosted Birch Threshold',
    win_brazier_a: 'West Amber Brazier',
    win_brazier_b: 'East Amber Brazier',
    win_brazier_c: 'Hearth Amber Brazier',
    win_crown_n: 'Crown Star · Sky',
    win_crown_e: 'Crown Star · Thicket',
    win_crown_s: 'Crown Star · Hollow',
    win_crown_w: 'Crown Star · Fields',
  },

  tabOverview: 'Overview',
  tabJournal: 'Journal & Lore',
  questSectionTitle: 'Moonlit Trial',
  dewQuestTitle: 'Three Drops of Moon Dew',
  dewQuestDoneTag: 'Complete',
  dewQuestSteps: {
    fatbellyTriangle: 'Catch a Fatbelly fly inside a Triangle web',
    nimbleStar: 'Catch a Mirrushka fly inside a Star web',
    greenieCircle: 'Catch a Greenie fly inside a Circle web',
  },
  dewQuestRewardHint: 'Reward: +20 silk & Dew-Tempered Silk (−35% wind decay)',
  archiveQuestTitle: '12-Fly Archive & Dew Alchemy',
  archiveQuestDoneTag: 'Max Silk 200',
  archiveTotalStep: 'Total specimens archived',
  archiveResonantStep: 'Caught from matched resonant webs',
  archiveRewardHint: 'Reward: +25 silk & expands silk spool capacity to 200',
  soundWeaveTitle: 'Sound-Weave in the Mist',
  soundWeaveDesc: 'Stand still in Hollow or Stump mist to attune sonar radar & gain +8 silk on mist catches.',
  acousticAttunedTag: 'Sound-Weave Ready',
  acousticChargingTag: 'Listening in Mist…',
  echoQuestTitle: 'Echo Guardian: Phantom Bait',
  echoQuestDoneTag: 'Mastered (−30%)',
  echoQuestStep: 'Lure Khryazh-Syakaya to Silk Echoes',
  echoQuestRewardHint: 'Reward: +25 silk & permanent −30% Silk Echo cost & cooldown',
  moonBudsTitle: 'Bioluminescent Moon-Buds',
  moonBudsStep: 'Awaken glowing Moon-Buds in the Hollow',
  moonBudsRewardHint: '+8 silk per bloom · calms wasp tremor (−20%) nearby',
  moonBudCalmTag: 'Moon-Bud Calm',
  rootCacheTitle: 'Elder Uspokh’s Root Caches',
  rootCacheDoneTag: 'Recovered',
  rootCacheStep: 'Find amber root caches',
  rootCacheRewardHint: 'Reward: +6 silk each, +20 bonus silk & +1 Composure on all 3',
  mothQuestTitle: 'Voices of Forgotten Moths',
  mothQuestDoneTag: 'Awakened',
  mothQuestStep: 'Find outer-glade moth cocoons',
  mothQuestRewardHint: 'Reward: +10 silk each, +25 silk & +1 Composure on all 4',
  guardianQuestTitle: 'Pattern Guardians’ Resonance',
  guardianQuestDoneTag: 'Harmonized (−15% Fear)',
  guardianShapesStep: 'Distinct pattern shapes',
  guardianTotalStep: 'Total patterns woven',
  guardianBudsStep: 'Moon-Buds awakened',
  guardianQuestRewardHint: 'Reward: +30 silk & permanent −15% trembling fear aura',
  resonanceLabel: 'Resonance',
  bestiaryTitle: 'Bestiary of Twelve Wings',
  speciesLabels: {
    fatbelly: 'Fatbelly',
    nimble: 'Mirrushka',
    greenie: 'Greenie',
    tearbearer: 'Tearbearer',
    false_fly: 'False-Fly',
    dew_moth: 'Dew-Moth',
    wind_skipper: 'Wind-Skipper',
    amber_drone: 'Amber-Drone',
    mist_gnat: 'Mist-Gnat',
    wax_borer: 'Wax-Borer',
    storm_beetle: 'Storm-Beetle',
    moon_midge: 'Moon-Midge',
  },
  loreSectionTitle: 'Chronicles of the Hollow',
  loreLockedHint: 'Progress further through the chapters to awaken this memory.',
  loreEntries: {
    shadow_stitch: {
      title: 'The Shadow-Stitch',
      body: 'A black snag tore across the Moon’s face, scattering the Five Great Patterns into the misty woods below.',
    },
    uspokh_wisdom: {
      title: 'Elder Uspokh’s Vigil',
      body: 'Long ago, Uspokh spun beneath the same mossy snag. His stiffened tarsal claws still remember the first silver dew.',
    },
    khryazh_trail: {
      title: 'Khryazh-Syakaya',
      body: 'A scarred hunting wasp drawn by trembling leaves and bright silk. Only decoy nests, dense webs, and stinging nettles turn her gaze aside.',
    },
    three_anchors: {
      title: 'The Three Old Anchors',
      body: 'Beyond the Hollow, Old Stump and both silver birches hold ancient notches strong enough to bear the Great Weaving Pattern.',
    },
    dew_temper: {
      title: 'Dew-Tempered Silk',
      body: 'Mixing honeyed essence from three distinct fly patterns coats a web in moon-dew that shrugs off night gales.',
    },
    archive_alchemy: {
      title: 'Dew Alchemy of Twelve Wings',
      body: 'Twelve night insects distilled across four resonant patterns expand a weaver’s silk gland beyond earthly limits to 200 threads.',
    },
    sound_weave: {
      title: 'Acoustic Mist-Listening',
      body: 'Motionless amidst creeping mist, fine trichobothria whiskers hear wingbeats across the pond before eye or shadow sees them.',
    },
    silk_echo: {
      title: 'Silk Echo-Silhouettes',
      body: 'Spun from refracted dew and pale spider-shadow, a fleeting phantom duplicate deceives hunting wasps mid-dive.',
    },
    pond_mirror: {
      title: 'Mirror of the Woodland Pond',
      body: 'Still waters beside the Hollow reflect the torn Moon back upward, guiding lost weavers between birch shadows.',
    },
    aranea_song: {
      title: 'Hymn of Aranea',
      body: 'Elder Uspokh hums the oldest verse: five weaving constellations bind the sky—first the Snag, then Meadow, Marsh, Wind-Ridge, and Moon Crown.',
    },
    aranea_crown: {
      title: 'Crown of Dew & Echo',
      body: 'When Moon-Dew alchemy, twelve archived wings, and Phantom Echo mastery converge, Pavutin weaves with Elder Uspokh’s full ancient poise.',
    },
    first_pattern: {
      title: 'The First Weaving Pattern',
      body: 'Bound to Old Stump and both silver birches, the awakened pattern mends the sky’s silver seam.',
    },
    silk_sail: {
      title: 'The Gossamer Sail',
      body: 'By spreading a silver triangle from his spinnerets mid-leap, a nimble weaver rides the birch drafts clear across deep hollows.',
    },
    moon_fields: {
      title: 'Beyond the Birches: Moon Fields',
      body: 'With the First Pattern rekindled above Snag Hollow, silver mist parts toward four slumbering Great Patterns across the Moon Fields.',
    },
    moon_buds: {
      title: 'Bioluminescent Moon-Buds',
      body: 'Shy lunar calyxes sleep beneath mossy banks until touched by silk or spider-step, calming nearby tremor with pale emerald light.',
    },
    uspokh_cache: {
      title: 'Uspokh’s Amber Root Caches',
      body: 'Elder Uspokh hid three amber-sealed spools amidst hollow log and birch roots for any young weaver brave enough to mend the Moon.',
    },
    moth_first_tear: {
      title: 'Moth Ballad of the First Tear',
      body: 'Pale moths asleep inside outer birch cocoons remember the first cold gust when Shadow split the silver sky.',
    },
    moth_uspokh_vow: {
      title: 'Moth Echo of Uspokh’s Vow',
      body: 'Before wasps walled the oak roots in wax, Uspokh swore no blood would ever stain his eight-cornered shuttle.',
    },
    moth_aranea_loom: {
      title: 'Aranea’s Ancient Sky-Loom',
      body: 'In forgotten clearings beyond the Hollow, silk cocoons hum with Aranea’s cross-stitch rhythm that holds storms aloft.',
    },
    guardian_harmony: {
      title: 'Resonance of Pattern Guardians',
      body: 'Triangle, Star, Circle, and Veil spun alongside four Moon-Buds bind every glade into a calm nocturnal choir.',
    },
  },
  chroniclesTitle: 'Chronicles of Fields, Fortress & Sky',
  chronicleEntries: {
    act2_sail_flight: {
      title: 'Twelve Shifting Winds',
      body: 'Above the wide grass seas, Pavutin spread his Silk Sail and glimpsed the black Shadow tear widening across the Moon.',
    },
    act2_kosoy_otrok: {
      title: 'Kosoy-Otrok’s Ditch',
      body: 'Two-legged giants only boast two hands, poor clumsy souls! Lured by bright Fan-Veil lures, their thundering mower stalled softly in the ditch.',
    },
    act2_false_fly: {
      title: 'The False-Fly Unmasked',
      body: 'Among foolish flies hid a spy of Shadow. One blast of a Fan-Veil scattered her wing-disguise toward the Shadow cleft.',
    },
    act2_field_pattern: {
      title: 'Second Pattern · The Mill Wheel',
      body: 'Four scattered field shards rejoined inside the old windmill wheel, lighting the Second Great Pattern.',
    },
    act3_violin_darkness: {
      title: 'Violin Threads in Pitch Dark',
      body: 'Where sun never reaches, webs hum like bowed violin strings—teaching Pavutin to weave purely by song and echo.',
    },
    act3_aranea_wax: {
      title: 'Aranea Freed From Wax',
      body: 'Deep in the oak-root wax vault, Aranea emerged unharmed to tend the empty hive’s future silk trade.',
    },
    act3_queen_sleep: {
      title: 'Lullaby for Khryap-Khryapovna',
      body: 'Woven from Queen’s Wax, Uspokh’s silk, and one willing Tearbearer, the Eternal Slumber pattern laid the giant Queen gently to rest.',
    },
    act3_uspokh_confess: {
      title: 'The Third Thicket Pattern',
      body: 'Freed at last, Elder Uspokh gave Pavutin the Third Pattern and pointed skyward toward the Moon’s own tear.',
    },
    act4_lunar_seams: {
      title: 'Stitching the Lunar Tear',
      body: 'Amid thunderclaps and swift dives, Pavutin stitched five silver cross-seams right across the torn face of the Moon.',
    },
    act4_shadow_healed: {
      title: 'The Last Stitch Released',
      body: 'Pavutin released the final thread—and the Moon herself caught it, turning the dark Shadow core into quiet stars.',
    },
    exp_greenhouse_prisms: {
      title: 'Dew Prisms of the Brass Glasshouse',
      body: 'Behind the Old Mill, three rotating glasshouse prisms gathered scattered moonlight back into clear spectrums.',
    },
    exp_greenhouse_verzil: {
      title: 'Boot Print & Copper Lantern',
      body: 'Beside crushed glass stood Verzil’s forgotten copper lantern—and pale False-Fly spores leading out toward the Shadow cleft.',
    },
    exp_underhive_vents: {
      title: 'Muffling the Mycelial Vents',
      body: 'Deep beneath Snag Hollow, silencing silk around three buzzing hive vents quieted the catacombs before the Queen awoke.',
    },
    exp_underhive_rebellion: {
      title: 'Crown Beneath Oak Roots',
      body: 'With Aranea’s Double-Silk Snares, Pavutin stilled Queen Khryap-Khryapovna’s uprising and sealed the fate of the Underhive.',
    },
    exp_memory_trials: {
      title: 'Youth of Elder Uspokh',
      body: 'Four ancient trial pillars around Mirror-Water taught Pavutin the Dual-Anchor Echo first spun in Uspokh’s youth.',
    },
    exp_winter_comet: {
      title: 'Crown Beneath the White Comet',
      body: 'Guided by Amber Braziers and thermal updrafts, Pavutin wove all four realm stars into a warm Winter Canopy.',
    },
  },
  greatPatternsTitle: 'Five Great Patterns',
  greatPatternNames: [
    'I · Weaving',
    'II · Field',
    'III · Thicket',
    'IV · Wasp',
    'V · Lunar',
  ],
  patternMemoryLabel: 'Pattern Memory',
  actSelectorLabel: 'Jump to Act',
  actButtons: {
    act1: 'Act I · Hollow',
    act2: 'Act II · Fields',
    act3: 'Act III · Fortress',
    act4: 'Act IV · Moon',
    epilogue: 'Epilogue',
    greenhouse: 'Glasshouse',
    underhive: 'Act V · Underhive',
    memory: 'Uspokh’s Echo',
    winter: 'White Comet',
  },
  weatherRainy: 'Rainy Drizzle',
  weatherStormy: 'Lightning Gale',
  wetnessLabel: 'Wet Silk',
  sailIntegrityLabel: 'Sail Mesh',
  underLeafTag: 'Under Leaf',
  queenNoiseLabel: 'Queen Stirring',
  sleepRitualTitle: 'Pattern of Eternal Slumber',
  sleepPartsShort: 'Slumber',
  sleepPartsLabels: {
    queenWax: 'Queen’s Wax',
    uspokhSilk: 'Uspokh’s Silk',
    tearbearer: 'Tearbearer Fly',
  },
  shardsLabel: 'Mill Shards',
  seamsLabel: 'Lunar Seams',
  zereshkiLabel: 'Zereshek Knots',
  releaseWaspBtn: 'Release wasp gently',
  soundStringHint: 'Stand still or pluck strands (E) to echo the dark thicket',
  ghPrismsLabel: 'Prisms',
  ghClueFoundTag: 'Clue ✓',
  uhVentsLabel: 'Vents',
  uhQueenCalmLabel: 'Queen Calm',
  uhAraneaChargedTag: 'Double Snare ✓',
  uhPactBtn: 'Forge Silken Pact',
  uhSealBtn: 'Seal Deep Hive',
  memTrialsLabel: 'Echo Trials',
  winFrostLabel: 'Frost',
  winWarmthTag: 'Brazier Warmth',
  winBraziersLabel: 'Braziers',
  winCrownStarsLabel: 'Crown',
  expansionChroniclesTitle: 'Chronicles of Expansion Realms',
  continueActVCta: 'Continue to Act V · Underhive',

  tabAccessibility: 'Accessibility',
  uiScaleLabel: 'UI & Font Scale',
  highContrastLabel: 'High Contrast Mode',
  highContrastDesc: 'Switches HUD surfaces to solid opaque black with crisp high-contrast borders.',
  colorblindLabel: 'Colorblind Pattern Symbols',
  colorblindDesc: 'Adds high-contrast geometric shapes & threat markers to glowing webs and wasp radar.',
  reducedEffectsLabel: 'Disable Shake & Flashes',
  reducedEffectsDesc: 'Stops camera tremor, hitstop impact shakes, and screen danger flashes.',
  enabledTag: 'On',
  disabledTag: 'Off',
  guideModeBtn: 'Guide',
  guideModeLabel: 'Guide Mode (Hints & Prompts)',
  guideModeDesc: 'Shows floating world prompts, teaching overlays, compass directions, and web tips. Switch off when hints are no longer needed.',
  guideModeOnTag: 'ON',
  guideModeOffTag: 'OFF',
  journalToggleBtn: 'Journal',
  radarTitle: 'Web Radar',
  spiderSenseAlert: 'Web Tremor',
  patternWheelLabel: 'Patterns',
  abilitiesMenuLabel: 'Skills',

  ch2BannerTitle: 'Chapter 2 Complete. Khryazh-Syakaya Flew Away Empty-Handed!',
  ch2RewardTitle: 'Unlocked: Silk-Grapple [{k}] — Latch onto twigs & soar across!',
  ch2NextGoalTitle: 'New Goal: First Great Pattern — Weaving',
  ch2NextGoalSteps: '1. Find 3 Anchors (Stump, Birches, Frame) · 2. Stretch 6 bearing strands · 3. Gather 100 silk',
  ch2PromptDecoy: '[{k}] Decoy Web — weave when the wasp perches',
  ch2PromptEcho: '[{k}] Echo — lure the wasp away with silk',
  ch3PantryCounter: 'Pantry: {silk} / 100 silk',
  ch3CompassTargets: {
    stump: 'Anchor I: Old Stump',
    left_birch: 'Anchor II: West Birch',
    right_birch: 'Anchor III: East Birch',
    frame: 'Great Pattern Frame',
    pantry: 'Pantry (100 silk)',
  },
  continueBtn: 'Continue',
  newJourneyBtn: 'New Journey',
  confirmDestructiveRestart: 'Restart and discard current battle progress?',
  confirmDestructiveSwitchAct: 'Start a different act and discard your current battle?',
  confirmYes: 'Confirm',
  confirmCancel: 'Cancel',

  tutorialOverlays: {
    first_anchor:
      'An Anchor is a pillar that holds the Great Pattern. Walk right up to it and press [E] to fasten a silk thread.',
    first_anchor_thread:
      'A Bearing Strand is a line stretched BETWEEN two anchors. A small web woven off to the side does not count. Carry this thread to the next anchor and press [E].',
    wasp_perched:
      'The wasp has perched! Select pattern [4] Decoy Web and weave it nearby. The wasp will inspect your decoy and fly away FOR GOOD — that wins Chapter 2.',
    wasp_departed: 'Khryazh-Syakaya was fooled and flew away empty-handed. Chapter 2 Complete!',
    term_anchor: 'Anchor — a pillar that holds the Great Pattern. Walk close and press [E].',
    term_bearing_strand:
      'Bearing Strand — a thread stretched BETWEEN two anchors. Side threads do not count.',
    term_stov:
      'Stov — the third anchor and backbone of the Great Pattern. Follow its tall column of moonlight.',
    term_decoy_web:
      'Decoy Web — a gleaming false nest that lures the wasp away for good.',
    term_echo_sense:
      'Echo-Sense [{k}] — sensitive silk bristles that highlight anchors and paths if you lose your way.',
  },
  actionToasts: {
    anchor_locked: 'Anchor fastened ({count}/{total})',
    bearing_added: '+1 bearing strand ({count}/{total})',
    non_bearing_hint: 'This thread is not between anchors — it does not count as bearing',
    wasp_decoy_hit: 'Khryazh-Syakaya took the decoy bait!',
    anchor_nearby: 'Anchor nearby — press [E]',
  },
  glossaryTitle: 'Words',
  glossaryLockedHint: 'Encounter this concept on your journey to unlock its entry.',
  glossaryTerms: {
    anchor: {
      term: 'Anchor',
      desc: 'Anchor — a pillar that holds the Great Pattern. Walk close and press [E].',
    },
    bearing_strand: {
      term: 'Bearing Strand',
      desc: 'Bearing Strand — a thread stretched BETWEEN two anchors. Side threads do not count.',
    },
    stov: {
      term: 'Stov',
      desc: 'Stov — the third anchor and backbone of the Great Pattern. Follow its tall beam of moonlight.',
    },
    decoy_web: {
      term: 'Decoy Web',
      desc: 'Decoy Web — a gleaming false nest that lures the wasp away for good.',
    },
    echo_sense: {
      term: 'Echo-Sense',
      desc: 'Echo-Sense [{k}] — sensitive silk bristles that light up anchors and paths if you get lost.',
    },
  },
  ch3Steps: {
    step1: '① Fasten 3 anchors ({count}/{total})',
    step2: '② Stretch bearing strands ({count}/{total})',
    step3: '③ Gather 100 silk ({count}/{total})',
    step3Done: '③ Silk gathered ✓',
    dismissHint: 'Press any key or click to continue',
  },
};

interface BundleOverrides extends Partial<
  Omit<
    TranslationBundle,
    | 'patterns'
    | 'zones'
    | 'speakers'
    | 'chapters'
    | 'whispers'
    | 'waspAlerts'
    | 'difficulties'
    | 'graphics'
    | 'actions'
    | 'anchors'
    | 'dewQuestSteps'
    | 'speciesLabels'
    | 'loreEntries'
    | 'chronicleEntries'
    | 'sleepPartsLabels'
    | 'actButtons'
    | 'ch3CompassTargets'
    | 'tutorialOverlays'
    | 'actionToasts'
    | 'glossaryTerms'
    | 'ch3Steps'
  >
> {
  patterns?: Partial<TranslationBundle['patterns']>;
  zones?: Partial<TranslationBundle['zones']>;
  speakers?: Partial<TranslationBundle['speakers']>;
  chapters?: Partial<TranslationBundle['chapters']>;
  whispers?: Partial<TranslationBundle['whispers']>;
  waspAlerts?: Partial<TranslationBundle['waspAlerts']>;
  difficulties?: Partial<TranslationBundle['difficulties']>;
  graphics?: Partial<TranslationBundle['graphics']>;
  actions?: Partial<TranslationBundle['actions']>;
  anchors?: Partial<TranslationBundle['anchors']>;
  dewQuestSteps?: Partial<TranslationBundle['dewQuestSteps']>;
  speciesLabels?: Partial<TranslationBundle['speciesLabels']>;
  loreEntries?: Partial<TranslationBundle['loreEntries']>;
  chronicleEntries?: Partial<TranslationBundle['chronicleEntries']>;
  sleepPartsLabels?: Partial<TranslationBundle['sleepPartsLabels']>;
  actButtons?: Partial<TranslationBundle['actButtons']>;
  ch3CompassTargets?: Partial<TranslationBundle['ch3CompassTargets']>;
  tutorialOverlays?: Partial<TranslationBundle['tutorialOverlays']>;
  actionToasts?: Partial<TranslationBundle['actionToasts']>;
  glossaryTerms?: Partial<TranslationBundle['glossaryTerms']>;
  ch3Steps?: Partial<TranslationBundle['ch3Steps']>;
}

function makeBundle(overrides: BundleOverrides): TranslationBundle {
  return {
    ...EN,
    ...overrides,
    patterns: { ...EN.patterns, ...(overrides.patterns || {}) },
    zones: { ...EN.zones, ...(overrides.zones || {}) },
    speakers: { ...EN.speakers, ...(overrides.speakers || {}) },
    chapters: { ...EN.chapters, ...(overrides.chapters || {}) },
    whispers: { ...EN.whispers, ...(overrides.whispers || {}) },
    waspAlerts: { ...EN.waspAlerts, ...(overrides.waspAlerts || {}) },
    difficulties: { ...EN.difficulties, ...(overrides.difficulties || {}) },
    graphics: { ...EN.graphics, ...(overrides.graphics || {}) },
    actions: { ...EN.actions, ...(overrides.actions || {}) },
    anchors: { ...EN.anchors, ...(overrides.anchors || {}) } as Record<string, string>,
    dewQuestSteps: { ...EN.dewQuestSteps, ...(overrides.dewQuestSteps || {}) },
    speciesLabels: { ...EN.speciesLabels, ...(overrides.speciesLabels || {}) },
    loreEntries: {
      ...EN.loreEntries,
      ...(overrides.loreEntries || {}),
    } as Record<string, { title: string; body: string }>,
    chronicleEntries: {
      ...EN.chronicleEntries,
      ...(overrides.chronicleEntries || {}),
    } as Record<string, { title: string; body: string }>,
    sleepPartsLabels: { ...EN.sleepPartsLabels, ...(overrides.sleepPartsLabels || {}) },
    actButtons: { ...EN.actButtons, ...(overrides.actButtons || {}) },
    ch3CompassTargets: { ...EN.ch3CompassTargets, ...(overrides.ch3CompassTargets || {}) },
    tutorialOverlays: { ...EN.tutorialOverlays, ...(overrides.tutorialOverlays || {}) },
    actionToasts: { ...EN.actionToasts, ...(overrides.actionToasts || {}) },
    glossaryTerms: { ...EN.glossaryTerms, ...(overrides.glossaryTerms || {}) },
    ch3Steps: { ...EN.ch3Steps, ...(overrides.ch3Steps || {}) },
  };
}

const RU: TranslationBundle = makeBundle({
  actBadge: 'Паук-Ткач · Акт I',
  gameTitle: 'Паук-Ткач: Узоры под луной',
  gameSubtitle:
    'Веди восьминогого ткача Павутина через Коряжный Лог: плети светящиеся нити меж сучков, приманивай глупых мух, прячься в крапиве от Хряж-Сякой и возроди Великий Узор.',
  startBtn: 'Начать тканьё',
  settingsBtn: 'Настройки',
  controlsHint:
    'WASD Ходьба/Поворот · Space Прыжок · ПКМ Камера/Поворот · ЛКМ Обзор · Колёсико Зум · ЛКМ+ПКМ Бег · Shift Рывок · E / Клик Плести · F Муха · Q Хвать · G Эхо · 1–4 Узор · Esc Пауза',

  silkLabel: 'Шёлк',
  composureLabel: 'Самообладание',
  patternsFliesLabel: 'Узоры · Мухи',
  stumpLabel: 'Пень',
  leftBirchLabel: 'Левая берёза',
  rightBirchLabel: 'Правая берёза',
  windGusty: 'Порыв ветра',
  windRising: 'Поднимается ветер…',
  windCalm: 'Штиль',
  hiddenInNettle: 'Укрытие в крапиве',
  tremorLabel: 'Дрожь',
  waspDistUnit: 'м',
  airborneTag: 'Прыжок',
  sailGlidingTag: 'Парус',
  silkBridgeTag: 'По нити',

  promptHarvest: '[{k}] Поймать муху и собрать шёлк',
  promptClosePattern: '[{k}] Замкнуть узор на «{anchor}»',
  promptRepairWeb: '[{k}] Подлатать узор у «{anchor}» (3 шёлка)',
  promptExtendTo: '[{k}] Протянуть нить к: {anchor}',
  promptAttachFrom: '[{k}] Зацепить нить: {anchor}',
  promptGrapple: '[{k}] Нить-хвать → {anchor}',
  promptThreadActive: 'Нить тянется от «{anchor}» — подойди к следующему сучку',
  grappleBtnLabel: 'Хвать',
  jumpBtnLabel: 'Прыжок',
  dashBtnLabel: 'Рывок',
  dashReadyTag: 'Рывок готов',
  weaveBtnLabel: 'Плести',
  harvestBtnLabel: 'Собрать',
  echoBtnLabel: 'Эхо',
  waspAlerts: {
    patrol: 'Оса патрулирует',
    perch: 'Оса села — безопасно!',
    investigate: 'Ищет — замри или в крапиву!',
    dive: 'ПИКИРУЕТ — увернись [{k}]!',
    lured: 'Клюнула на Узор-Обман!',
  },

  patterns: {
    triangle: {
      label: 'Треугольник',
      hint: 'Крепок от ветра · манит толстобрюхих мух',
    },
    star: {
      label: 'Звезда',
      hint: 'Прочна на излом · манит шустрых миррушек',
    },
    circle: {
      label: 'Круг',
      hint: 'Изящен, но рвуч · манит мух-зелонок издалека',
    },
    decoy: {
      label: 'Узор-обман',
      hint: 'Сияет чужим гнездом · отводит ос и манит в канаву',
    },
    fan: {
      label: 'Веер-заглушка',
      hint: 'Пугает Муху-Ложную, заглушает часовых и ведёт косилку',
    },
    snare: {
      label: 'Ткань-Ловушка',
      hint: 'Увязывает ступившую осу на полу — отпускай с честью',
    },
  },

  zones: {
    log: 'Коряга и Кладовая',
    stump: 'Старый Пень',
    left_birch: 'Левая Берёза',
    right_birch: 'Правая Берёза',
    nettle: 'Заросли Крапивы',
    field: 'Первое Поле',
    hollow: 'Ложина',
    windmill: 'Старая Мельница',
    ditch: 'Глубокая Канава',
    thicket: 'Тёмные Переплёты',
    nest_sentry: 'Осиная Твердыня · Сторожевой ярус',
    nest_wax: 'Осиная Твердыня · Восковой ярус',
    nest_queen: 'Осиная Твердыня · Матричин ярус',
    sky_canopy: 'Небесный Ярус',
    lunar_tear: 'Штопина на Луне',
    greenhouse_yard: 'Двор у Мельницы',
    greenhouse_glass: 'Лунная Теплица',
    underhive_roots: 'Мицелиевые Катакомбы',
    underhive_throne: 'Подземный Трон Улья',
    memory_sanctum: 'Мандала Памяти Успоха',
    winter_ridge: 'Заиндевелый Хребет',
    winter_crown: 'Зимний Полог-Венец',
  },

  speakers: {
    pavutin: 'Павутин',
    uspokh: 'Успох',
    moon: 'Луна',
    aranea: 'Аранея',
    queen: 'Хряп-Хряповна',
  },

  chapters: {
    prologue: {
      title: 'Пролог · Ночь у коряги',
      detail: 'Соедини 3 сучка у коряги в первый Треугольник (E или ЛКМ).',
    },
    ch1_threads: {
      title: 'Глава 1 · Первые нити',
      detail: 'Плети узоры (1–3) и лови мух ({silk}/60), затем иди за крапиву в Первое Поле.',
    },
    ch2_wasp: {
      title: 'Глава 2 · Первая оса-наездница',
      detail: 'Спрячься в крапиве, дождись посадки Хряж-Сякой и сплети Узор-Обман (4), чтобы обрести Нить-хвать.',
    },
    ch3_great_pattern: {
      title: 'Глава 3 · Узор Первый — Ткацкий',
      detail: '1. Найди 3 Якоря (Пень по Q, Берёзы, Стов) · 2. Натяни {count}/6 несущих нитей · 3. Накопи {silk}/100 шёлка.',
    },
    ch4_winds: {
      title: 'Глава 4 · Двенадцать ветров',
      detail: 'Летай на Парусе (удерживай Space в воздухе), зацепи мельницу и прячься под листьями от дождя.',
    },
    ch5_verzil: {
      title: 'Глава 5 · Двуногие верзилы и Косой-Отрок',
      detail: 'Тки мостики над подошвами, сплети 2 Веера-обмана (5) к Канаве и замани туда Косого-Отрока.',
    },
    ch6_field_pattern: {
      title: 'Глава 6 · Узор Второй и предатель',
      detail: 'Собери 4 части Полевого Узора, разоблачи Муху-Ложную Веером (5) и отбей набег Хряж-Сякой.',
    },
    ch6b_greenhouse: {
      title: 'Теплица · Призмы и след Верзилы',
      detail: 'Изучи улику сапога во дворе и настрой 3 вращающиеся Росяные Призмы (E) под стеклянным сводом.',
    },
    ch7_dark_thicket: {
      title: 'Глава 7 · Прощай, комара!',
      detail: 'В кромешной тьме перебирай звенящие как скрипка нити (E) и отыщи живого Успоха.',
    },
    ch8_wasp_nest: {
      title: 'Глава 8 · Гнездо осиное',
      detail: 'Заглуши часовых Веером (5), освободи Аранею из воска и собери Воск Матки, Шёлк Успоха и Слезу.',
    },
    ch9_uspokh_confession: {
      title: 'Глава 9 · Признание Успоха',
      detail: 'Забери у свободного Успоха Узор Третий — Переплётный и вылетай на грозовом Парусе к небу.',
    },
    ch10_sky_flight: {
      title: 'Глава 10 · Полёт среди стрижей',
      detail: 'Держи высоту по ветру, прячься от дождя под листьями, чини порванный молнией парус и уходи от стрижей.',
    },
    ch11_storm_moon: {
      title: 'Глава 11 · Буря и Луна',
      detail: 'Слушай Луну как скрипку сквозь дрожь грозы и заштопай все 5 поперечных швов Штопины.',
    },
    ch12_shadow_finale: {
      title: 'Глава 12 · Финал: Тень Небосвода',
      detail: 'По компасу дрожи найди и расплети 5 Зерешек, затем брось Последний стежок и отпусти нить!',
    },
    ch13_hive_catacombs: {
      title: 'Акт V · Подземный Улей',
      detail: 'Заглуши 3 гудящих хода улья (E) и заряди Двойную Ловушку у алтаря Аранеи.',
    },
    ch14_queen_rebellion: {
      title: 'Акт V · Восстание Хряп-Хряповны',
      detail: 'Усмири проснувшуюся Матку у Тронного Стана (E) и выбери исход: Шёлковый Пакт или Запечатать Улей.',
    },
    ch15_uspokh_memory: {
      title: 'Дупло Памяти · Эхо Прежних Плетух',
      detail: 'Пройди 4 древних испытания вокруг Зеркальной воды (E), чтобы пробудить юность Успоха.',
    },
    ch16_white_comet: {
      title: 'Белая Комета · Жар и Восходящий Парус',
      detail: 'Согревайся у Янтарных Жаровен (E) и взмывай по тёплому потоку на Шёлковом Парусе.',
    },
    ch17_winter_crown: {
      title: 'Зимний Полог · Венец Четырёх Краёв',
      detail: 'Сплети 4 Звезды Венца под лучом Белой Кометы (E), чтобы согреть лесную ночь.',
    },
    epilogue: {
      title: 'Эпилог · Луна дневает',
      detail: 'Снова дома в Коряжном Логе рядом с Успохом и Аранеей. Сплети тихий вечерний узор.',
    },
    victory: {
      title: 'Луна ясна · Мир устоял',
      detail: 'Все Пять Великих Узоров держат небосвод. А в полночь в пустом гнезде дрожат усы…',
    },
  },

  whispers: {
    prologue_intro: 'Ночь тиха. Подойди к сучкам коряги и сплети первый узор.',
    grapple_search: 'Лассо ищет сучок поодаль — подойди к краю ложины или к Старому Пню.',
    approach_twig: 'Подойди ближе к светящемуся сучку, чтобы зацепить нить.',
    fear_tremor: 'Лапы дрожат от жужжания! Спрячься в крапиву или дождись, пока оса сядет.',
    too_far: 'Дальновато для одной нити — переберись к промежуточному сучку.',
    not_enough_silk: 'Шёлка не хватает — поймай глупых мух на готовом узоре!',
    tearbearer_spotted: 'Глянь — Носительница Слезы с каплей света! Поймай её или проследи к Первому Полю.',
    decoy_glowing: 'Узор-обман сияет, как чужое гнездо! Жди, когда Хряж-Сякая клюнет.',
    prologue_shatter: 'Тень Небосвода попортила Луну и рассыпала пять Великих Узоров! Накопи 60 шёлка на глупых мухах и иди к Первому Полю.',
    great_need_silk: 'Все 6 несущих нитей натянуты! Осталось добыть ещё {missing} шёлка для замыкания Узора.',
    great_strand_progress: 'Несущая нить натянута ({count}/6). Луна отвечает светлее.',
    great_victory: 'Великий Ткацкий Узор замкнулся и просиял! Старый Успох ведёт нас дальше — на Лунные Поля!',
    tearbearer_caught: 'Носительница Слезы поймана! +{amount} шёлка. «Небо шить — не мухом летать».',
    fly_caught: 'Глупое созданье поймано! +{amount} шёлка в запас.',
    aerial_catch: 'Бросок в полёте! Добыча схвачена на лету (+{amount} шёлка)!',
    web_mended: 'Свежая роса вернула узору прежнюю тугую звонкость.',
    silk_bridge: 'Лёгок, как лунная роса — по собственным нитям можно бежать прямо по воздуху!',
    wasp_incoming: 'Жужжит! Хряж-Сякая летит! Прячься в крапиве, жди пока сядет, и сплети Узор-Обман (4).',
    wasp_perch: 'Хряж-Сякая села передохнуть на сук! Время сплести Узор-Обман (4).',
    wasp_lured: 'Ха! Жуткое созданье приняло наш узор за чужое гнездо!',
    wasp_departed_grapple: 'Оса улетела ни с чем! Получена Нить-хвать (Q). Натяни 6 несущих нитей от 3 Якорей и добудь 100 шёлка!',
    wasp_departed_quick: 'Хряж-Сякая улетела прочь. Действуй быстро!',
    wasp_investigate: 'Она услышала шорох в листьях — замри на месте или нырни в крапиву!',
    wasp_knockback: 'Вихрь крыльев сбил тебя! Уходи рывком (Shift) в крапиву или за корягу.',
    wasp_dodged: 'Чистое уклонение! Ты выскользнул из-под пике (+5 шёлка)!',
    wasp_lost_sight: 'Ты замер как камешек — Хряж-Сякая потеряла след и отлетела.',
    still_stealth: 'Замри на месте или жми Shift для рывка, когда оса нацеливается.',
    hollow_need_grapple: 'Ложина слишком глубока — нужна Нить-хвать из Главы 2.',
    birch_wind_snap: 'Порыв ветра рвёт длинную нить! Сплети треугольник-распорку у берёзы или дождись штиля.',
    jump_hint: 'Нажми Space или правую кнопку мыши, чтобы перепрыгивать через кочки и коряги.',
    dew_quest_progress: 'Капля Лунной Росы собрана ({count}/3). Поймай все три вида мух в их родные узоры!',
    dew_quest_complete: 'Три Капли Лунной Росы собраны! +20 шёлка и −35% износа нитей от ветра!',
    wasp_web_snared: 'Твои нити опутали крылья Хряж-Сякой — оса замедлилась!',
    sail_unlocked: 'Удерживай Space в прыжке, чтобы раскрыть Шёлковый Парус и планировать на ночном ветру!',
    sail_gust_lift: 'Шёлковый Парус поймал лунный порыв — Павутин парит над логом!',
    snare_silk_drop: 'Паутина-ловушка вырвала сияющую нить с крыла осы (+6 шёлка)!',
    archive_progress: 'Экземпляр занесён в Архив 12 мух ({count}/{total}). Резонансные сети питают алхимию росы.',
    archive_complete: 'Архив 12 мух и Алхимия Росы завершены! Запас шёлка расширен до 200 (+25 шёлка)!',
    acoustic_attuned: 'Волоски чутко пьют эхо тумана — Звукоплетение пробуждено!',
    acoustic_catch: 'Удар из туманного эха! Звукоплетение приносит +{amount} шёлка!',
    silk_echo_cast: 'Шёлковое эхо соткано! Мерцающий двойник отводит Хряж-Сякую в сторону.',
    silk_echo_lured: 'Хряж-Сякая бросилась на призрачный эхо-силуэт вместо тебя!',
    echo_quest_complete: 'Испытание «Страж Эха» завершено! +25 шёлка и −30% к затратам и откату Эха.',
    uspokh_aranea_echo: 'Старый Успох шепчет: «Сама Аранея слушала шёпот тумана, прежде чем сшить разрыв Луны».',
    moon_bud_bloom: 'Лунный бутон раскрылся в сиянии ({count}/{total})! +{amount} шёлка и тишина в лапках.',
    root_cache_found: 'Тайник Старого Успоха найден ({count}/{total})! +{amount} янтарного шёлка.',
    root_cache_complete: 'Все 3 тайника в корнях найдены! +{amount} шёлка и +1 к Самообладанию!',
    resonance_surge: 'Шёлковый резонанс ×{count}! Ритм охоты приносит {amount} шёлка!',
    act2_fields_enter: 'Широки Лунные Поля под двенадцатью ветрами! Раскрывай Парус и взгляни вверх — там видна чёрная штопина на Луне.',
    act2_rain_wet: 'Дождь мочит шёлк — парус тяжелеет! Укройся под широким полевым листом или пережди ливень.',
    act2_leaf_shelter: 'Сухо под широким листом — дождевые капли скатываются мимо, и нити вновь звенят.',
    act2_verzil_boots: 'Двуногие верзилы! Только две руки у них, наверно тяжело им же… Плети мостики-нити над сапогами и береги узоры под листом!',
    act2_mower_lure: 'Шумный Косой-Отрок завидел блестящий Веер-обман ({count}/2) и с радостью прёт прямо к Канаве!',
    act2_mower_stalled: 'Косой-Отрок сполз в глубочайшую канаву и заглох без единой капли вреда! Никто не пострадал, а верзилы ушли.',
    act2_false_fly_unmasked: 'Веер-обман сорвал личину с Мухи-Ложной! Смотри, куда она бросилась бежать — к щели Тени!',
    act2_field_shard: 'Часть Полевого Узора найдена ({count}/4)! Неси к колесу Старой Мельницы.',
    act2_field_complete: 'Узор Второй — Полевой просиял в мельничном колесе! Из Тёмных Переплётов тянет холодом: пора искать Успоха.',
    act3_darkness_sound: 'Солнце сюда не заглядывает. В тьме перебирай нити (E) — каждая играет, как скрипка!',
    act3_uspokh_found: 'Живой Успох врос в восковую паутину! Жуткие созданья заставляли старого мастера плести восковые куклы…',
    act3_sentry_muffled: 'Узор-заглушка сожрал жужжание часовых! Сторожевой ярус стих.',
    act3_aranea_freed: 'Восковой кокон расколот — серебристая Аранея на свободе и открывает запасы склада!',
    act3_queen_stirring: 'Тише! Усы огромной Хряп-Хряповны вздрогнули во сне… не бегай вслепую у её ложа!',
    act3_queen_awake: 'Матка проснулась и смахнула Павутина обратно к воротам гнезда! Крадись тише под заглушкой.',
    act3_sleep_part: 'Собрано для Узора Вечного Сна: {count}/3. Матка дремлет под восковой завесой.',
    act3_queen_lulled: 'Воск Матки, древний шёлк Успоха и Носительница Слезы сплелись — Хряп-Хряповна сладко уснула!',
    act3_snare_unlocked: 'Узор Четвёртый — Осиный твой! Открыта Ткань-Ловушка (6): увязывай ос на полу и отпускай честию ради.',
    act3_wasp_released: 'Оса увязла в Ткани-Ловушке и отпущена с честью — улетает целой и невредимой.',
    act3_uspokh_confess: 'Успох вручает Узор Третий — Переплётный: «Остался Пятый, Лунный. Он не на земле — на самой Луне. Лети на парусе!»',
    act4_sky_launch: 'Предгрозовой вихрь вознёс Парус выше крон! Уклоняйся вихрением от стрижей и прячься под листья от ливня.',
    act4_swift_dodge: 'Быстрый стриж просвистел мимо — чистое уклонение в воздухе!',
    act4_sail_torn: 'Молния распорола Парус! Жми F / Взаимодействие прямо в полёте, чтобы заткать полотнище!',
    act4_sail_repaired: 'Парус заткан на лету! Сквозняк вновь держит лапки.',
    act4_storm_moon: 'В отсветах молний дрожь обостряет слух: ты слышишь, как поёт сама Луна! Шей штопину поперёк, нить-в-нить!',
    act4_seam_stitched: 'Шов поперёк лунной штопины прошит ({count}/5)!',
    act4_zeresh_revealed: 'Дрожь без страха ведёт, как маяк — впереди дрожит запутанный Теневой зерешек!',
    act4_zeresh_unwoven: 'Зерешек распутан истинным приёмом ({count}/5)! Память узоров звенит в лапках!',
    act4_shadow_heart: 'Все 5 зерешек переплетены обратно! В сердцевине дрожит последний чёрный шов — брось нить (E) и ОТПУСТИ её!',
    act4_last_stitch_release: 'Павутин отпустил нить… и сама Луна поймала её! Чёрное сердце рассыпалось в звёзды!',
    epilogue_peace: 'Снова дома в Коряжном Логе! Успох спокойно прядёт рядом, Аранея бережёт шелковый промысел.',
    epilogue_goofy_fly: 'Погоди… в уголок нового вечернего узора кубарем влетает глупое зелёное созданье. Павутин улыбается.',
    post_credits_queen: 'Гнездо осиное, полночь. Из восковой куклы-тюрьмы одна за другой дрожат усы…',
    moth_cocoon_found: 'Пробуждён кокон Забытого Мотылька ({count}/{total})! +{amount} бледного шёлка.',
    moth_quest_complete: 'Все голоса Забытых Мотыльков услышаны! +{amount} шёлка и +1 Самообладание!',
    guardian_resonance_progress: 'Новая форма узора зазвенела в Логе ({count}/{total} видов).',
    guardian_resonance_complete: 'Резонанс Хранителей Узоров завершён! +{amount} шёлка и −15% страха навсегда.',
    verzil_trample_web: 'Сапог верзилы растоптал низкую паутину! Плети выше травы и стропильных корней.',
    gh_enter: 'За Старой Мельницей лунный свет преломляется в медных сводах Теплицы. Настрой 3 Росяные Призмы и осмотри след сапога.',
    gh_prism_aligned: 'Росяная Призма поймала и сфокусировала лунный луч!',
    gh_prism_lit: 'Росяная Призма настроена ({count}/{total})! Радужные лучи звенят под стеклом.',
    gh_all_prisms: 'Все 3 Росяные Призмы сошлись в один серебряный фокус! Теплица за Мельницей озарена чистой росой.',
    gh_verzil_clue: 'Забытый медный фонарь у следа сапога Верзилы — от этих холодных стёкол тянется бледный след Мухи-Ложной!',
    gh_false_fly_trail: 'Бледная пыльца выдаёт путь Мухи-Ложной в сторону Теневой прорехи.',
    gh_complete: 'Призмы Теплицы настроены и улика Верзилы раскрыта.',
    uh_enter: 'Под Коряжным Логом бьют корни Подземного Улья. Заглуши 3 гудящих вентиляционных хода, прежде чем будить Матку.',
    uh_vent_muffled: 'Ход улья окутан глушильным шёлком ({count}/{total})! Катакомбы стихают.',
    uh_throne_enter: 'Все ходы заглушены! Заряди Двойную Ловушку у алтаря Аранеи и усмири восставшую Хряп-Хряповну.',
    uh_aranea_snare: 'Аранея вплела серебро в твои нити — Двойная Ткань-Ловушка успокаивает Матку вдвое мягче!',
    uh_snare_progress: 'Мягкие нити ложатся вокруг короны Хряп-Хряповны ({count}% покоя). Продолжай!',
    uh_queen_calmed: 'Хряп-Хряповна опускает крылья: «Говори, восьминогий ткач — Шёлковый Пакт или запечатаешь глубокий улей?»',
    uh_ending_pact: 'Шёлковый Пакт заключён! Осы подземелья и ткачи Лога разделили ночной покой.',
    uh_ending_seal: 'Глубокий улей мягко запечатан серебряным пологом — Коряжный Лог наверху спит спокойно.',
    mem_enter: 'В Дупле Памяти Успоха поёт Зеркальная вода. Пробуди все 4 эха прежних плетух!',
    mem_trial_wind: 'Испытание Вихря пробудилось — дыхание Двенадцати Ветров помнит твои лапки!',
    mem_trial_mirror: 'Испытание Зеркальной воды сияет — нити отражают луну яснее кристалла!',
    mem_trial_violin: 'Испытание Скрипки звенит — каждая нить звучит точно по ноте!',
    mem_trial_air: 'Испытание Воздушного Эха взметнулось — память прыжков живёт в серебре!',
    mem_wind_done: 'Свет Двенадцати Ветров ожил! Двойное Эхо-чуть усилилось.',
    mem_mirror_done: 'Зеркальная вода запомнила узор! Силуэт эха держится дольше.',
    mem_violin_done: 'Скрипичная струна отозвалась в корнях! Эхо слышит каждый взмах крыльев.',
    mem_air_done: 'Воздушная петля замкнулась! Лётное эхо сплелось с твоей тенью.',
    mem_all_done: 'Все 4 испытания пройдены! Молодой Успох кивает из глади: «Двойной Эхо-Якорь теперь твой».',
    mem_complete: 'Дупло Памяти расцвело: возврат шёлка и быстрый откат Эха навсегда с тобой.',
    win_enter: 'Над заиндевелым хребтом пылает Белая Комета! Согревайся у Янтарных Жаровен и сплети Зимний Венец.',
    win_brazier_warm: 'Янтарный жар растопил иней на прядках! Раскрывай Парус над тёплым столбом воздуха.',
    win_frost_warning: 'Лютый иней сковывает лапки! Срочно подойди к тёплой Янтарной Жаровне.',
    win_updraft_soar: 'Тёплый восходящий поток подхватил Шёлковый Парус — Павутин взмывает к хвосту Кометы!',
    win_crown_ready: 'Жаровни отогрели хребет! Сплети все 4 Звезды Венца Четырёх Краёв.',
    win_crown_star: 'Звезда Зимнего Венца вплетена ({count}/{total}) под сиянием Кометы!',
    win_comet_peace: 'Все четыре края леса соединились в Зимнем Венце! Белая Комета согрела морозную ночь.',
    win_complete: 'Венец Четырёх Краёв сияет над Коряжным Логом!',
  },

  pauseTitle: 'Пауза',
  pauseBadge: 'Передышка',
  pauseSubtitle: 'Нить замерла на сучке и ждёт твоего возвращения.',
  victoryTitle: 'Луна цела и сияет над лесом',
  victoryBadge: 'Все 5 Великих Узоров сплетены',
  victorySubtitle: 'Память о каждом узоре увенчалась победой без единой капли крови. Мир… мир будет.',
  epilogueTitle: 'Часть 6 · Луна дневает',
  epilogueBadge: 'Эпилог',
  epilogueSubtitle: 'Он ткёт дальше. Луна светит. Мир… мир будет. А в уголку сети застряла глупая муха.',
  postCreditsTitle: 'Сцена после титров · Осиное гнездо, полночь',
  postCreditsQuote: '«Восемь ног... я посчитала... я всё посчитала...»',
  postCreditsSub: 'Паук-Ткач 2: Восстание Хряп-Хряповны',
  retreatTitle: 'Спугнули в чащу',
  retreatBadge: 'Отступление',
  retreatSubtitle: 'Осы или порыв ветра загнали Павутина в укрытие. Передохни и переплети нити сызнова.',
  timeLabel: 'Время',
  resumeBtn: 'Продолжить',
  restartBtn: 'Заново',
  playAgainBtn: 'Сыграть снова',
  tryAgainBtn: 'Попробовать снова',
  mainMenuBtn: 'В главное меню',
  fullscreenEnter: 'Во весь экран',
  fullscreenExit: 'Выйти из экрана',
  muteLabel: 'Выключить звук',
  unmuteLabel: 'Включить звук',
  menuShortBtn: 'Меню',
  pauseShortBtn: 'Пауза',
  closeBtn: 'Готово',
  resetDefaultsBtn: 'Сбросить',
  pressKeyPrompt: 'Нажмите клавишу или кнопку мыши…',

  settingsTitle: 'Настройки',
  tabLanguage: 'Язык',
  tabControls: 'Управление',
  tabDifficulty: 'Сложность',
  tabGraphics: 'Графика',
  tabMusic: 'Музыка',
  musicCarouselBadge: 'Ночная карусель · Приглушённое звучание',
  musicMuffledHint:
    'Композиции запускаются автоматически в мягком приглушённом звучании и сменяют друг друга по кругу.',
  musicPrevBtn: 'Предыдущий трек',
  musicNextBtn: 'Следующий трек',
  musicPlayBtn: 'Играть',
  musicPauseBtn: 'Пауза',
  musicPendingFiles:
    'Звучит ночной саундтрек из открытого архива GitHub. При желании можно загрузить свои 7 .ogg-файлов.',
  musicImportBtn: 'Загрузить свои .ogg',
  musicTrackPlaying: 'Звучит приглушённо',
  musicTrackPaused: 'На паузе',
  touchControlsLabel: 'Сенсорное управление',
  touchAuto: 'Авто',
  touchOn: 'Вкл',
  touchOff: 'Выкл',
  controlsTip: 'Нажмите на ячейку, затем нажмите клавишу клавиатуры или кнопку мыши (включая ПКМ).',
  difficulties: {
    story: { name: 'Лунная сказка', desc: '5 самообладания · много шёлка · спокойная оса' },
    normal: { name: 'Истинный ткач', desc: '3 самообладания · сбалансированный ветер и охота' },
    hard: { name: 'Ночной охотник', desc: '2 самообладания · чуткая оса · юркие мухи' },
    eclipse: { name: 'Затмение Луны', desc: '1 самообладание · свирепые атаки и шквалы' },
  },
  graphics: {
    lowest: {
      name: 'Минимальная',
      desc: 'Неподвижная трава без шевеления · минимум эффектов · максимум FPS',
    },
    low: {
      name: 'Низкая',
      desc: 'Лёгкий рендер без теней · лёгкое дыхание травы · минимум частиц',
    },
    medium: {
      name: 'Средняя',
      desc: 'Умеренные отражения, папоротники и мягкий свет',
    },
    high: {
      name: 'Высокая',
      desc: 'Тени, переливающийся хитин и глубокий ночной туман',
    },
    ultra: {
      name: 'Ультра',
      desc: 'Лунные лучи, SSAO, глубина резкости и светлячки',
    },
    cinematic: {
      name: 'Кинематографичная',
      desc: 'Максимум деталей, контровой лунный блик и пиковое сглаживание',
    },
  },
  actions: {
    moveForward: 'Вперёд',
    moveBackward: 'Назад',
    moveLeft: 'Влево',
    moveRight: 'Вправо',
    jump: 'Прыжок',
    dash: 'Рывок-уклонение',
    interact: 'Плести / Действие',
    harvest: 'Поймать муху',
    grapple: 'Нить-хвать',
    echo: 'Шёлковое эхо',
    pause: 'Пауза / Меню',
    mute: 'Звук',
    fullscreen: 'Полный экран',
  },
  anchors: {
    log_a: 'Сучок у кладовой',
    log_b: 'Сухой сучок коряги',
    log_c: 'Мшистая ветка',
    log_d: 'Дальний сук коряги',
    nettle_a: 'Стебель у крапивы',
    nettle_b: 'Кромка крапивы',
    nettle_c: 'Ветвь за крапивой',
    frame_west: 'Западный узел остова',
    frame_east: 'Восточный узел остова',
    frame_north: 'Лунная вершина остова',
    frame_core: 'Сердцевина остова',
    grapple_bank: 'Свисающий сучок над ложиной',
    anchor_stump: 'Якорь №1: Старый Пень',
    anchor_left_birch: 'Якорь №2: Левая Берёза (ветер)',
    left_birch_brace_b: 'Распорка бересты',
    left_birch_brace_c: 'Корень у бересты',
    anchor_right_birch: 'Якорь №3: Правая Берёза',
    field_mill_north: 'Лопасть Мельницы',
    field_mill_wheel: 'Колесо Мельницы (Ядро)',
    field_ditch_west: 'Край Канавы (Запад)',
    field_ditch_south: 'Откос Канавы',
    thicket_string_a: 'Скрипичная нить (Запад)',
    thicket_string_b: 'Скрипичная нить (Центр)',
    thicket_string_c: 'Восковой кокон Успоха',
    nest_sentry_gate: 'Застава часовых',
    nest_wax_cocoon: 'Восковой ярус Аранеи',
    nest_queen_altar: 'Восковое ложе Матки',
    sky_leaf_west: 'Небесный лист-укрытие (З)',
    sky_leaf_east: 'Небесный лист-укрытие (В)',
    lunar_seam_center: 'Шов на Штопине Луны',
    gh_yard_gate: 'Медные ворота Теплицы',
    gh_prism_west: 'Росяная призма (Запад)',
    gh_prism_east: 'Росяная призма (Восток)',
    gh_arch_center: 'Свод Теплицы',
    gh_prism_apex: 'Вершинная призма',
    uh_root_gate: 'Корневые врата улья',
    uh_vent_a: 'Ход улья (Запад)',
    uh_vent_b: 'Ход улья (Восток)',
    uh_vent_c: 'Верхний свод-ход',
    uh_shrine: 'Алтарь Шёлкового Пакта',
    uh_queen_altar: 'Тронный стан восстания',
    mem_gate: 'Врата Дупла Памяти',
    mem_wind: 'Столп Вихря',
    mem_mirror: 'Столп Зеркальной воды',
    mem_violin: 'Столп Скрипичной нити',
    mem_air: 'Столп Воздушного эха',
    mem_core: 'Сердце Мандалы',
    win_gate: 'Заиндевелый порог',
    win_brazier_a: 'Западная Янтарная Жаровня',
    win_brazier_b: 'Восточная Янтарная Жаровня',
    win_brazier_c: 'Сердечная Жаровня',
    win_crown_n: 'Звезда Венца · Небо',
    win_crown_e: 'Звезда Венца · Чаща',
    win_crown_s: 'Звезда Венца · Лог',
    win_crown_w: 'Звезда Венца · Поля',
  },

  tabOverview: 'Обзор',
  tabJournal: 'Журнал и Лор',
  questSectionTitle: 'Лунное испытание',
  dewQuestTitle: 'Три капли лунной росы',
  dewQuestDoneTag: 'Выполнено',
  dewQuestSteps: {
    fatbellyTriangle: 'Поймай Толстобрюхую муху в узор «Треугольник»',
    nimbleStar: 'Поймай Миррушку в узор «Звезда»',
    greenieCircle: 'Поймай Зелонку в узор «Круг»',
  },
  dewQuestRewardHint: 'Награда: +20 шёлка и Закалка Росой (−35% износа от ветра)',
  archiveQuestTitle: 'Архив 12 мух и Алхимия Росы',
  archiveQuestDoneTag: 'Запас 200',
  archiveTotalStep: 'Всего собрано образцов',
  archiveResonantStep: 'Поймано на резонансных узорах',
  archiveRewardHint: 'Награда: +25 шёлка и увеличение вместимости шпули до 200 нитей',
  soundWeaveTitle: 'Звукоплетение в тумане',
  soundWeaveDesc: 'Замри в тумане Ложины или у Старого Пня — усилит сонар радара и даст +8 шёлка за добычу.',
  acousticAttunedTag: 'Эхо-чутьё активно',
  acousticChargingTag: 'Слух в тумане…',
  echoQuestTitle: 'Страж Эха: Призрачный двойник',
  echoQuestDoneTag: 'Мастер (−30%)',
  echoQuestStep: 'Приманить Хряж-Сякую на Шёлковое эхо',
  echoQuestRewardHint: 'Награда: +25 шёлка и постоянные −30% к стоимости и откату Эха',
  moonBudsTitle: 'Лунные бутоны',
  moonBudsStep: 'Раскрыть биолюминесцентные бутоны',
  moonBudsRewardHint: '+8 шёлка за цветок · гасят −20% дрожи поблизости',
  moonBudCalmTag: 'Тишина бутона',
  rootCacheTitle: 'Тайник Старого Успоха в корнях',
  rootCacheDoneTag: 'Найден',
  rootCacheStep: 'Отыскать янтарные тайники',
  rootCacheRewardHint: 'Награда: +6 шёлка за каждый, +20 шёлка и +1 Самообладание за все 3',
  mothQuestTitle: 'Голоса забытых мотыльков',
  mothQuestDoneTag: 'Услышаны',
  mothQuestStep: 'Коконы на дальних полянах',
  mothQuestRewardHint: 'Награда: +10 шёлка за кокон, +25 шёлка и +1 Самообладание за все 4',
  guardianQuestTitle: 'Резонанс Хранителей Узоров',
  guardianQuestDoneTag: 'Гармония (−15% дрожи)',
  guardianShapesStep: 'Разных форм узоров',
  guardianTotalStep: 'Всего сплетено узоров',
  guardianBudsStep: 'Раскрыто лунных бутонов',
  guardianQuestRewardHint: 'Награда: +30 шёлка и −15% дрожи в любой тьме',
  resonanceLabel: 'Резонанс',
  bestiaryTitle: 'Бестиарий: 12 видов крыльев',
  speciesLabels: {
    fatbelly: 'Толстобрюшка',
    nimble: 'Миррушка',
    greenie: 'Зелонка',
    tearbearer: 'Носительница Слезы',
    false_fly: 'Муха-Ложная',
    dew_moth: 'Росяной Мотыль',
    wind_skipper: 'Луговая Вертушка',
    amber_drone: 'Янтарный Трутень',
    mist_gnat: 'Переплётный Комар',
    wax_borer: 'Восковой Точильщик',
    storm_beetle: 'Грозовой Жучок',
    moon_midge: 'Лунная Звонушка',
  },
  loreSectionTitle: 'Хроники Коряжного Лога',
  loreLockedHint: 'Продвигайся по главам, чтобы пробудить это воспоминание.',

  ch2BannerTitle: 'Хряж-Сякая обманута и улетела ни с чем. Глава 2 завершена!',
  ch2RewardTitle: 'Получено: нить-хвать [{k}] — хватай сучья и перелетай',
  ch2NextGoalTitle: 'Новая цель: Узор Первый — Ткацкий',
  ch2NextGoalSteps: '1. Найди 3 Якоря (Пень, Берёзы, Стов) · 2. Натяни 6 несущих нитей · 3. Накопи 100 шёлка',
  ch2PromptDecoy: '[{k}] Узор-обман — сплети, когда оса сядет',
  ch2PromptEcho: '[{k}] Эхо — замани осу шёлком',
  ch3PantryCounter: 'Кладовая: {silk} / 100 шёлка',
  ch3CompassTargets: {
    stump: 'Якорь №1: Пень',
    left_birch: 'Якорь №2: Левая Берёза',
    right_birch: 'Якорь №3: Правая Берёза',
    frame: 'Стов / Остов Узора',
    pantry: 'Кладовая (100 шёлка)',
  },
  tutorialOverlays: {
    first_anchor:
      'Якорь — это столб, к которому крепится Великий Узор. Подойди вплотную и нажми [E], чтобы привязать нить.',
    first_anchor_thread:
      'Несущая нить — это нить, натянутая МЕЖДУ двумя якорями. Паутина, сплетённая в стороне, в узор не идёт. Тяни нить от этого якоря к следующему и нажми [E] у него.',
    wasp_perched:
      'Оса села! Выбери форму [4] Узор-обман и сплети её рядом. Оса облетит обманку и улетит НАСОВСЕМ — это победа.',
    wasp_departed: 'Хряж-Сякая обманута и улетела ни с чем. Глава 2 завершена!',
    term_anchor: 'Якорь — столб, к которому крепится Великий Узор. Подойди и нажми [E].',
    term_bearing_strand: 'Несущая нить — нить МЕЖДУ двумя якорями. Нить в стороне не считается.',
    term_stov: 'Стов — третий якорь, остов Великого Узора. Ищи его высокий столб лунного света.',
    term_decoy_web: 'Обманка — блестящий узор, на который оса польстится и улетит.',
    term_echo_sense: 'Эхо-чуть [{k}] — чуткие волоски: подсветят якоря и путь, если потерялся.',
  },
  actionToasts: {
    anchor_locked: 'Якорь привязан ({count}/{total})',
    bearing_added: '+1 несущая нить ({count}/{total})',
    non_bearing_hint: 'Эта нить не между якорями — она не считается несущей',
    wasp_decoy_hit: 'Хряж-Сякая клюнула на обманку!',
    anchor_nearby: 'Якорь рядом — нажми [E]',
  },
  glossaryTitle: 'Слова',
  glossaryLockedHint: 'Встреть это понятие в пути, чтобы открыть запись.',
  glossaryTerms: {
    anchor: {
      term: 'Якорь',
      desc: 'Якорь — столб, к которому крепится Великий Узор. Подойди и нажми [E].',
    },
    bearing_strand: {
      term: 'Несущая нить',
      desc: 'Несущая нить — нить МЕЖДУ двумя якорями. Нить в стороне не считается.',
    },
    stov: {
      term: 'Стов',
      desc: 'Стов — третий якорь, остов Великого Узора. Ищи его высокий столб лунного света.',
    },
    decoy_web: {
      term: 'Узор-обман',
      desc: 'Обманка — блестящий узор, на который оса польстится и улетит.',
    },
    echo_sense: {
      term: 'Эхо-чуть',
      desc: 'Эхо-чуть [{k}] — чуткие волоски: подсветят якоря и путь, если потерялся.',
    },
  },
  ch3Steps: {
    step1: '① Привяжись к 3 якорям ({count}/{total})',
    step2: '② Натяни несущие нити ({count}/{total})',
    step3: '③ Накопи 100 шёлка ({count}/{total})',
    step3Done: '③ Шёлк собран ✓',
    dismissHint: 'Любая клавиша или клик — скрыть',
  },
  loreEntries: {
    shadow_stitch: {
      title: 'Тень Небосвода',
      body: 'Тёмная прореха распорола лик Луны и разметала пять Великих Узоров над туманным лесом.',
    },
    uspokh_wisdom: {
      title: 'Наказ Старого Успоха',
      body: 'Некогда Успох сам плёл под этой мшистой корягой. Его застывшие коготки помнят вкус первой росы.',
    },
    khryazh_trail: {
      title: 'Хряж-Сякая',
      body: 'Шрамированная оса-наездница, чуткая к шороху листвы. Отвести её взгляд могут лишь ложные гнёзда, густая сеть и крапива.',
    },
    three_anchors: {
      title: 'Три Старых Якоря',
      body: 'За ложиной Старый Пень и две серебристые берёзы хранят древние зарубки — лишь они выдержат несущие нити Великого Узора.',
    },
    dew_temper: {
      title: 'Шёлк Лунной Росы',
      body: 'Эссенция трёх разных видов добычи пропитывает паутину росой, и та перестаёт бояться ночных порывов ветра.',
    },
    archive_alchemy: {
      title: 'Алхимия Двенадцати Крыльев',
      body: 'Двенадцать ночных мух из резонансных сетей насыщают прядильную железу лунной росой — запас шёлка возрастает до 200 нитей.',
    },
    sound_weave: {
      title: 'Звукоплетение в тумане',
      body: 'Когда ткач замирает в белом тумане, тончайшие трихоботрии на голени слышат трепет крыльев раньше, чем глаз заметит силуэт.',
    },
    silk_echo: {
      title: 'Шёлковый эхо-силуэт',
      body: 'Сотканный из преломлённой росы и бледной тени двойник отвлекает охотящуюся осу прямо во время пике.',
    },
    pond_mirror: {
      title: 'Зеркало лесного озерца',
      body: 'Тихая гладь у кромки ложины отражает Луну снизу вверх, возвращая свет сквозь кроны берёз и ночной туман.',
    },
    aranea_song: {
      title: 'Песнь Аранеи',
      body: 'Старый Успох хранит древний напев: пять великих созвездий держат небо — Коряжный Лог, Лунный Луг, Топи, Ветролом и Лунный Венец.',
    },
    aranea_crown: {
      title: 'Венец Росы и Эха',
      body: 'Когда алхимия росы, двенадцать крыльев и мастерство эхо-силуэтов сходятся воедино, Павутин обретает выдержку древней Аранеи.',
    },
    first_pattern: {
      title: 'Узор Первый — Ткацкий',
      body: 'Закреплённый на Старом Пне и двух берёзах, пробуждённый Узор сшивает разорванное лунное серебро.',
    },
    silk_sail: {
      title: 'Шёлковый Парус',
      body: 'Раскрыв серебристый треугольник паутины в прыжке, ловкий ткач скользит по потокам ветра меж берёз и над самой ложиной.',
    },
    moon_fields: {
      title: 'За берёзами: Лунные Поля',
      body: 'Когда Ткацкий Узор засиял над Коряжным Логом, туман расступился — впереди ждут ещё четыре Великих Узора на широких Лунных Полях.',
    },
    moon_buds: {
      title: 'Биолюминесцентные лунные бутоны',
      body: 'Робкие лунные чашечки спят у коряги и пруда, пока их не коснётся шёлк или шаг ткача — раскрываясь, они унимают дрожь изумрудным светом.',
    },
    uspokh_cache: {
      title: 'Янтарные тайники Успоха',
      body: 'Старый Успох спрятал три шпульки янтарного шёлка среди корней коряги, пня и берёзы для того, кто вернёт Луне сияние.',
    },
    moth_first_tear: {
      title: 'Баллада мотылька о Первом Разрыве',
      body: 'Белые мотыльки в коконах дальних полян помнят первый холодный порыв, когда Тень рассекла серебристую Луну.',
    },
    moth_uspokh_vow: {
      title: 'Мотыльковое эхо клятвы Успоха',
      body: 'Ещё до воскового плена в дубовых корнях старый Успох поклялся: ни одна капля крови не запятнает его челнок.',
    },
    moth_aranea_loom: {
      title: 'Древний ткацкий стан Аранеи',
      body: 'На дальних окраинах леса коконы вибрируют в такт перекрёстному стежку Аранеи, держащему грозовые ветры.',
    },
    guardian_harmony: {
      title: 'Резонанс Хранителей Узоров',
      body: 'Треугольник, Звезда, Круг и Завеса, сплетённые среди четырёх лунных бутонов, сплетают Лог в единый ночной хор.',
    },
  },
  chroniclesTitle: 'Хроники Полей, Твердыни и Неба',
  chronicleEntries: {
    act2_sail_flight: {
      title: 'Двенадцать ветров Полей',
      body: 'Павутин взлетел на парусе над Лунными Полями и увидел с высоты чёрную штопину на Луне.',
    },
    act2_kosoy_otrok: {
      title: 'Косой-Отрок в канаве',
      body: 'Двуногие верзилы видят мир криво — шумная косилка пошла за светящимся Веером прямо в канаву и мирно заглохла.',
    },
    act2_false_fly: {
      title: 'Муха-Ложная уличена',
      body: 'Веер-обман сорвал личину с соглядатая Тени — она кинулась прочь к штопине.',
    },
    act2_field_pattern: {
      title: 'Узор Второй — Полевой',
      body: 'Четыре обломка сошлись в старом мельничном колесе, озарив Лунные Поля вторым великим лучом.',
    },
    act3_violin_darkness: {
      title: 'Скрипки Тёмных Переплётов',
      body: 'Во тьме без солнца Павутин научился слышать дрожь нити как смычок по струне.',
    },
    act3_aranea_wax: {
      title: 'Освобождение Аранеи',
      body: 'В Восковом ярусе Павутин расколол куклу и освободил древнего стража шёлка Аранею.',
    },
    act3_queen_sleep: {
      title: 'Узор Вечного Сна',
      body: 'Воск Матки, шёлк Успоха и Носительница Слезы погрузили грозную Хряп-Хряповну в тихий долгий сон.',
    },
    act3_uspokh_confess: {
      title: 'Узор Третий и наказ Успоха',
      body: 'Освобождённый мастер отдал Переплётный Узор и указал в грозовое небо — к самой Луне.',
    },
    act4_lunar_seams: {
      title: 'Штопка на краю грозы',
      body: 'В отсветах молний Павутин прошил пять поперечных швов прямо поперёк чёрной штопины Луны.',
    },
    act4_shadow_healed: {
      title: 'Последний стежок отпущен',
      body: 'Когда пять зерешек были расплетены, Павутин бросил нить и отпустил — и сама Луна поймала её, обратив Тень в звёзды.',
    },
    exp_greenhouse_prisms: {
      title: 'Росяные призмы Теплицы',
      body: 'За Старой Мельницей три вращающиеся призмы вновь собрали лунный свет под медным и стеклянным сводом.',
    },
    exp_greenhouse_verzil: {
      title: 'Сапог Верзилы и медный фонарь',
      body: 'Возле разбитого стекла остались отпечаток сапога, фонарь двуногого и след пыльцы Мухи-Ложной.',
    },
    exp_underhive_vents: {
      title: 'Заглушка мицелиевых ходов',
      body: 'Глубоко под Коряжным Логом тихий шёлк окутал три гудящих хода улья до пробуждения Матки.',
    },
    exp_underhive_rebellion: {
      title: 'Судьба Подземного Улья',
      body: 'С Двойной Ловушкой Аранеи Павутин утихомирил восстание Хряп-Хряповны и выбрал судьбу подземного гнезда.',
    },
    exp_memory_trials: {
      title: 'Юность Старого Успоха',
      body: 'Четыре столпа вокруг Зеркальной воды открыли тайну Двойного Эхо-Якоря из юности самого Успоха.',
    },
    exp_winter_comet: {
      title: 'Венец под Белой Кометой',
      body: 'Согревшись у Янтарных Жаровен и поднявшись на тёплом ветру, Павутин сплёл Зимний Венец Четырёх Краёв.',
    },
  },
  greatPatternsTitle: 'Пять Великих Узоров',
  greatPatternNames: [
    'I · Ткацкий',
    'II · Полевой',
    'III · Переплётный',
    'IV · Осиный',
    'V · Лунный',
  ],
  patternMemoryLabel: 'Память узоров',
  actSelectorLabel: 'Выбор акта',
  actButtons: {
    act1: 'Акт I · Лог',
    act2: 'Акт II · Поля',
    act3: 'Акт III · Гнездо',
    act4: 'Акт IV · Луна',
    epilogue: 'Эпилог',
    greenhouse: 'Теплица',
    underhive: 'Акт V · Улей',
    memory: 'Дупло Памяти',
    winter: 'Белая Комета',
  },
  weatherRainy: 'Дождик',
  weatherStormy: 'Гроза и молнии',
  wetnessLabel: 'Влага в шёлке',
  sailIntegrityLabel: 'Парус',
  underLeafTag: 'Под листом',
  queenNoiseLabel: 'Чуткость Матки',
  sleepRitualTitle: 'Узор Вечного Сна',
  sleepPartsShort: 'Усыпление',
  sleepPartsLabels: {
    queenWax: 'Воск Матки',
    uspokhSilk: 'Шёлк Успоха',
    tearbearer: 'Носительница Слезы',
  },
  shardsLabel: 'Части колеса',
  seamsLabel: 'Швы Штопины',
  zereshkiLabel: 'Зерешки Тени',
  releaseWaspBtn: 'Отпустить осу с честью',
  soundStringHint: 'Перебирай нити (E) в темноте — они поют как скрипки',
  ghPrismsLabel: 'Призмы',
  ghClueFoundTag: 'Улика ✓',
  uhVentsLabel: 'Ходы',
  uhQueenCalmLabel: 'Покой Матки',
  uhAraneaChargedTag: 'Двойная сеть ✓',
  uhPactBtn: 'Шёлковый Пакт',
  uhSealBtn: 'Запечатать Улей',
  memTrialsLabel: 'Испытания',
  winFrostLabel: 'Иней',
  winWarmthTag: 'Тепло жаровни',
  winBraziersLabel: 'Жаровни',
  winCrownStarsLabel: 'Венец',
  expansionChroniclesTitle: 'Хроники Новых Краёв и Сказаний',
  continueActVCta: 'Перейти в Акт V · Подземный Улей',

  tabAccessibility: 'Доступность',
  uiScaleLabel: 'Масштаб UI и шрифта',
  highContrastLabel: 'Высокий контраст',
  highContrastDesc: 'Делает плашки интерфейса полностью непрозрачными (чёрный фон) с контрастными рамками.',
  colorblindLabel: 'Режим для дальтоников',
  colorblindDesc: 'Добавляет контрастные геометрические метки и символы угроз к узорам и паутине-радару.',
  reducedEffectsLabel: 'Отключить тряску и вспышки',
  reducedEffectsDesc: 'Убирает дрожь камеры при ударах, вибрацию страха и красные вспышки по краям.',
  enabledTag: 'Вкл',
  disabledTag: 'Выкл',
  guideModeBtn: 'Подсказки',
  guideModeLabel: 'Режим подсказок (Guide Mode)',
  guideModeDesc: 'Показывает всплывающие клавиши, обучение, пошаговый компас и советы по узорам. Отключите, когда освоитесь с управлением.',
  guideModeOnTag: 'ВКЛ',
  guideModeOffTag: 'ВЫКЛ',
  journalToggleBtn: 'Дневник',
  radarTitle: 'Паутина-радар',
  spiderSenseAlert: 'Дрожь нитей',
  patternWheelLabel: 'Узоры',
  abilitiesMenuLabel: 'Навыки',
  continueBtn: 'Продолжить',
  newJourneyBtn: 'Новая игра',
  confirmDestructiveRestart: 'Начать заново и сбросить текущий прогресс боя?',
  confirmDestructiveSwitchAct: 'Переключить главу и сбросить сохранённый бой?',
  confirmYes: 'Да, начать',
  confirmCancel: 'Отмена',
});

const UK = makeBundle({
  actBadge: 'Павук-Ткач · Акт I',
  gameTitle: 'Павук-Ткач: Візерунки під місяцем',
  gameSubtitle:
    'Проведи восьминогого ткача Павутина крізь Коряжний Лог: плети сяючі нитки між гілочками, приваблюй мух, ховайся в кропиві від оси та пробуди Перший Великий Візерунок.',
  startBtn: 'Почати плетіння',
  settingsBtn: 'Налаштування',
  silkLabel: 'Шовк',
  composureLabel: 'Спокій',
  patternsFliesLabel: 'Візерунки · Мухи',
  windGusty: 'Порив вітру',
  windCalm: 'Штиль',
  hiddenInNettle: 'Укриття в кропиві',
  tremorLabel: 'Тремтіння',
  pauseTitle: 'Пауза',
  resumeBtn: 'Продовжити',
  restartBtn: 'Заново',
  mainMenuBtn: 'Головне меню',
  fullscreenEnter: 'На весь екран',
  fullscreenExit: 'Згорнути',
  settingsTitle: 'Налаштування',
  tabLanguage: 'Мова',
  tabControls: 'Керування',
  tabDifficulty: 'Складність',
  tabGraphics: 'Графіка',
  jumpBtnLabel: 'Стрибок',
  dashBtnLabel: 'Ривок',
  weaveBtnLabel: 'Плести',
  harvestBtnLabel: 'Зібрати',
  grappleBtnLabel: 'Нитка-хвать',
  actions: {
    ...RU.actions,
    jump: 'Стрибок',
    dash: 'Ривок-ухилення',
    interact: 'Плести / Дія',
    harvest: 'Зібрати муху',
    grapple: 'Нитка-хвать',
    echo: 'Шовкова луна',
    fullscreen: 'Повний екран',
  },
});

const FR = makeBundle({
  actBadge: 'Tisseur d’Orbes · Acte I',
  gameTitle: 'Tisseur d’Orbes : Motifs sous la Lune',
  gameSubtitle:
    'Guidez le petit tisseur Pavoutine dans le Creux aux Souches : tissez des toiles lumineuses, attirez les mouches, cachez-vous dans les orties et ravivez le Premier Grand Motif.',
  startBtn: 'Commencer à tisser',
  settingsBtn: 'Paramètres',
  silkLabel: 'Soie',
  composureLabel: 'Sang-froid',
  patternsFliesLabel: 'Toiles · Mouches',
  windGusty: 'Rafales',
  windCalm: 'Nuit calme',
  hiddenInNettle: 'Caché dans les orties',
  tremorLabel: 'Frisson',
  pauseTitle: 'Pause',
  resumeBtn: 'Reprendre',
  restartBtn: 'Recommencer',
  mainMenuBtn: 'Menu principal',
  fullscreenEnter: 'Plein écran',
  fullscreenExit: 'Quitter le plein écran',
  settingsTitle: 'Paramètres',
  tabLanguage: 'Langue',
  tabControls: 'Commandes',
  tabDifficulty: 'Difficulté',
  tabGraphics: 'Graphismes',
  jumpBtnLabel: 'Sauter',
  weaveBtnLabel: 'Tisser',
  harvestBtnLabel: 'Récolter',
  grappleBtnLabel: 'Grappin',
  patterns: {
    triangle: { label: 'Triangle', hint: 'Résiste au vent · attire les grosses mouches' },
    star: { label: 'Étoile', hint: 'Haute tension · attire les mouches rapides' },
    circle: { label: 'Cercle', hint: 'Spirale fine · attire les mouches vertes de loin' },
    decoy: { label: 'Leurre', hint: 'Brille comme un nid rival · éloigne la guêpe' },
  },
  actions: {
    moveForward: 'Avancer',
    moveBackward: 'Reculer',
    moveLeft: 'Gauche',
    moveRight: 'Droite',
    jump: 'Sauter',
    dash: 'Esquive rapide',
    interact: 'Tisser / Agir',
    harvest: 'Capturer mouche',
    grapple: 'Fil-Grappin',
    echo: 'Écho de Soie',
    pause: 'Pause',
    mute: 'Son',
    fullscreen: 'Plein écran',
  },
});

const DE = makeBundle({
  actBadge: 'Radnetzspinner · Akt I',
  gameTitle: 'Radnetzspinner: Muster unterm Mond',
  gameSubtitle:
    'Führe die achtbeinige Spinne Pawutin durch die Wurzelsenke: spinne leuchtende Fäden, locke Fliegen an, verbirg dich in Brennnesseln vor der Wespe und erwecke das Erste Große Muster.',
  startBtn: 'Weben beginnen',
  settingsBtn: 'Einstellungen',
  silkLabel: 'Seide',
  composureLabel: 'Fassung',
  patternsFliesLabel: 'Netze · Fliegen',
  windGusty: 'Böiger Wind',
  windCalm: 'Windstill',
  hiddenInNettle: 'In Brennnesseln verborgen',
  tremorLabel: 'Zittern',
  pauseTitle: 'Pause',
  resumeBtn: 'Fortsetzen',
  restartBtn: 'Neustart',
  mainMenuBtn: 'Hauptmenü',
  fullscreenEnter: 'Vollbild',
  fullscreenExit: 'Vollbild beenden',
  settingsTitle: 'Einstellungen',
  tabLanguage: 'Sprache',
  tabControls: 'Steuerung',
  tabDifficulty: 'Schwierigkeit',
  tabGraphics: 'Grafik',
  jumpBtnLabel: 'Springen',
  weaveBtnLabel: 'Weben',
  harvestBtnLabel: 'Sammeln',
  grappleBtnLabel: 'Faden-Griff',
  patterns: {
    triangle: { label: 'Dreieck', hint: 'Sturmfest · lockt dicke Fliegen an' },
    star: { label: 'Stern', hint: 'Straff gespannt · lockt flinke Fliegen an' },
    circle: { label: 'Kreis', hint: 'Zarte Spirale · lockt grüne Fliegen von fern' },
    decoy: { label: 'Trugnetz', hint: 'Leuchtet wie ein fremdes Nest · lenkt die Wespe ab' },
  },
  actions: {
    moveForward: 'Vorwärts',
    moveBackward: 'Rückwärts',
    moveLeft: 'Links',
    moveRight: 'Rechts',
    jump: 'Springen',
    dash: 'Ausweichsprint',
    interact: 'Weben / Interagieren',
    harvest: 'Fliege fangen',
    grapple: 'Faden-Sprung',
    echo: 'Seiden-Echo',
    pause: 'Pause',
    mute: 'Ton',
    fullscreen: 'Vollbild',
  },
});

const ES = makeBundle({
  actBadge: 'Tejedor de Orbes · Acto I',
  gameTitle: 'Tejedor de Orbes: Patrones bajo la Luna',
  gameSubtitle:
    'Guía al pequeño tejedor Pavutín por la Hondonada: hila redes luminosas, atrae moscas, escóndete entre ortigas de la avispa y despierta el Primer Gran Patrón.',
  startBtn: 'Comenzar a tejer',
  settingsBtn: 'Ajustes',
  silkLabel: 'Seda',
  composureLabel: 'Templanza',
  patternsFliesLabel: 'Redes · Moscas',
  windGusty: 'Ráfagas',
  windCalm: 'Noche serena',
  hiddenInNettle: 'Oculto en ortigas',
  tremorLabel: 'Temblor',
  pauseTitle: 'Pausa',
  resumeBtn: 'Continuar',
  restartBtn: 'Reiniciar',
  mainMenuBtn: 'Menú principal',
  fullscreenEnter: 'Pantalla completa',
  fullscreenExit: 'Salir de pantalla completa',
  settingsTitle: 'Ajustes',
  tabLanguage: 'Idioma',
  tabControls: 'Controles',
  tabDifficulty: 'Dificultad',
  tabGraphics: 'Gráficos',
  jumpBtnLabel: 'Saltar',
  weaveBtnLabel: 'Tejer',
  harvestBtnLabel: 'Recoger',
  grappleBtnLabel: 'Hilo-Garfio',
});

const PT = makeBundle({
  actBadge: 'Tecelão de Orbes · Ato I',
  gameTitle: 'Tecelão de Orbes: Padrões sob a Lua',
  gameSubtitle:
    'Guie a pequena aranha Pavutin pela Clareira do Tronco: teça fios luminosos, atraia moscas, esconda-se nas urtigas da vespa e restaure o Primeiro Grande Padrão.',
  startBtn: 'Começar a tecer',
  settingsBtn: 'Configurações',
  silkLabel: 'Seda',
  composureLabel: 'Serenidade',
  patternsFliesLabel: 'Teias · Moscas',
  windGusty: 'Ventania',
  windCalm: 'Noite calma',
  hiddenInNettle: 'Oculto nas urtigas',
  tremorLabel: 'Tremor',
  pauseTitle: 'Pausa',
  resumeBtn: 'Continuar',
  restartBtn: 'Reiniciar',
  mainMenuBtn: 'Menu principal',
  fullscreenEnter: 'Tela cheia',
  fullscreenExit: 'Sair da tela cheia',
  settingsTitle: 'Configurações',
  tabLanguage: 'Idioma',
  tabControls: 'Controles',
  tabDifficulty: 'Dificuldade',
  tabGraphics: 'Gráficos',
  jumpBtnLabel: 'Pular',
  weaveBtnLabel: 'Tecer',
  harvestBtnLabel: 'Coletar',
  grappleBtnLabel: 'Fio-Gancho',
});

const ZH = makeBundle({
  actBadge: '织网者 · 第一幕',
  gameTitle: '月下织网：林间丝纹',
  gameSubtitle:
    '引领八足小织者帕夫廷穿梭朽木幽谷：在枝桠间编织月光丝网，诱捕飞蝇，藏身荨麻丛躲避狩猎黄蜂，重燃第一伟大丝纹。',
  startBtn: '开始织网',
  settingsBtn: '设置',
  silkLabel: '丝线',
  composureLabel: '镇定',
  patternsFliesLabel: '丝网 · 飞蝇',
  windGusty: '阵风骤起',
  windCalm: '静夜无风',
  hiddenInNettle: '隐于荨麻',
  tremorLabel: '震颤',
  pauseTitle: '暂停',
  resumeBtn: '继续',
  restartBtn: '重新开始',
  mainMenuBtn: '返回主菜单',
  fullscreenEnter: '全屏',
  fullscreenExit: '退出全屏',
  settingsTitle: '设置',
  tabLanguage: '语言',
  tabControls: '按键绑定',
  tabDifficulty: '难度',
  tabGraphics: '画质',
  jumpBtnLabel: '跳跃',
  weaveBtnLabel: '织网',
  harvestBtnLabel: '收集',
  grappleBtnLabel: '丝索飞跃',
  patterns: {
    triangle: { label: '三角网', hint: '抗风坚固 · 吸引肥腹蝇' },
    star: { label: '星辰网', hint: '高张力交织 · 吸引敏捷小蝇' },
    circle: { label: '圆环网', hint: '精巧螺旋 · 远距吸引绿光蝇' },
    decoy: { label: '拟巢诱网', hint: '似敌巢微光 · 诱开狩猎黄蜂' },
  },
});

const AR = makeBundle({
  actBadge: 'نسّاج الأجرام · الفصل الأول',
  gameTitle: 'نسّاج الأجرام: أنماط تحت القمر',
  gameSubtitle:
    'وجّه العنكبوت النسّاج بافوتين عبر جوف الجذوع: انسج خيوطاً مضيئة بين الأغصان، اجذب الذباب، اختبئ في القراص من الدبور الصياد، وأعد إحياء النمط العظيم الأول.',
  startBtn: 'ابدأ النسج',
  settingsBtn: 'الإعدادات',
  silkLabel: 'الحرير',
  composureLabel: 'الهدوء',
  patternsFliesLabel: 'الشباك · الذباب',
  windGusty: 'رياح عاصفة',
  windCalm: 'ليل هادئ',
  hiddenInNettle: 'مختبئ في القراص',
  tremorLabel: 'ارتجاف',
  pauseTitle: 'إيقاف مؤقت',
  resumeBtn: 'متابعة',
  restartBtn: 'إعادة البدء',
  mainMenuBtn: 'القائمة الرئيسية',
  fullscreenEnter: 'ملء الشاشة',
  fullscreenExit: 'إنهاء ملء الشاشة',
  settingsTitle: 'الإعدادات',
  tabLanguage: 'اللغة',
  tabControls: 'التحكم',
  tabDifficulty: 'الصعوبة',
  tabGraphics: 'الرسوميات',
  jumpBtnLabel: 'قفز',
  weaveBtnLabel: 'نسج',
  harvestBtnLabel: 'جمع',
  grappleBtnLabel: 'خطاف الحرير',
});

const JA = makeBundle({
  actBadge: '円網の織り手 · 第一幕',
  gameTitle: '月下の織り手：銀糸の紋様',
  gameSubtitle:
    '八本脚の小さな織り手パヴティンを導き、朽ち木の窪地で月光の糸を紡ごう。小枝を結び、虫を誘い、イラクサに身を潜めて狩り蜂を欺き、第一の大紋様を蘇らせよ。',
  startBtn: '紡ぎ始める',
  settingsBtn: '設定',
  silkLabel: '絹糸',
  composureLabel: '冷静',
  patternsFliesLabel: '網 · 獲物',
  windGusty: '突風',
  windCalm: '静夜',
  hiddenInNettle: 'イラクサに潜伏',
  tremorLabel: '震え',
  pauseTitle: '一時停止',
  resumeBtn: '再開',
  restartBtn: 'やり直す',
  mainMenuBtn: 'タイトルへ',
  fullscreenEnter: '全画面',
  fullscreenExit: '全画面終了',
  settingsTitle: '設定',
  tabLanguage: '言語',
  tabControls: '操作設定',
  tabDifficulty: '難易度',
  tabGraphics: '画質',
  jumpBtnLabel: '跳躍',
  weaveBtnLabel: '織る',
  harvestBtnLabel: '回収',
  grappleBtnLabel: '糸フック',
  patterns: {
    triangle: { label: '三角網', hint: '風に強い支柱 · 太腹バエを誘う' },
    star: { label: '星型網', hint: '高張力の交差 · 俊敏な小バエを誘う' },
    circle: { label: '円環網', hint: '繊細な螺旋 · 遠くの緑バエを誘う' },
    decoy: { label: '偽巣網', hint: '他の巣のように光る · スズメバチを逸らす' },
  },
});

const PL = makeBundle({
  actBadge: 'Tkacz Kręgów · Akt I',
  gameTitle: 'Tkacz Kręgów: Wzory pod Księżycem',
  gameSubtitle:
    'Poprowadź ośmionogiego tkacza Pawutina przez Kłodowy Jar: snuj świetliste nici między gałązkami, zwabiaj muchy, kryj się w pokrzywach przed osą i wskrześ Pierwszy Wielki Wzór.',
  startBtn: 'Rozpocznij tkanie',
  settingsBtn: 'Ustawienia',
  silkLabel: 'Jedwab',
  composureLabel: 'Opanowanie',
  patternsFliesLabel: 'Sieci · Muchy',
  windGusty: 'Porywisty wiatr',
  windCalm: 'Cicha noc',
  hiddenInNettle: 'Ukryty w pokrzywach',
  tremorLabel: 'Drżenie',
  pauseTitle: 'Pauza',
  resumeBtn: 'Wznów',
  restartBtn: 'Od nowa',
  mainMenuBtn: 'Menu główne',
  fullscreenEnter: 'Pełny ekran',
  fullscreenExit: 'Wyjdź z pełnego ekranu',
  settingsTitle: 'Ustawienia',
  tabLanguage: 'Język',
  tabControls: 'Sterowanie',
  tabDifficulty: 'Poziom trudności',
  tabGraphics: 'Grafika',
  jumpBtnLabel: 'Skok',
  weaveBtnLabel: 'Tkaj',
  harvestBtnLabel: 'Zbierz',
  grappleBtnLabel: 'Hak nici',
});

const IT = makeBundle({
  actBadge: 'Tessitore d’Orbe · Atto I',
  gameTitle: 'Tessitore d’Orbe: Trame sotto la Luna',
  gameSubtitle:
    'Guida il piccolo tessitore Pavutin nella Conca dei Tronchi: tendi fili argentei, attira le mosche, nasconditi tra le ortiche dalla vespa e risveglia il Primo Grande Disegno.',
  startBtn: 'Inizia a tessere',
  settingsBtn: 'Impostazioni',
  silkLabel: 'Seta',
  composureLabel: 'Calma',
  patternsFliesLabel: 'Tele · Mosche',
  windGusty: 'Raffiche di vento',
  windCalm: 'Notte calma',
  hiddenInNettle: 'Nascosto nelle ortiche',
  tremorLabel: 'Tremore',
  pauseTitle: 'Pausa',
  resumeBtn: 'Riprendi',
  restartBtn: 'Ricomincia',
  mainMenuBtn: 'Menu principale',
  fullscreenEnter: 'Schermo intero',
  fullscreenExit: 'Esci da schermo intero',
  settingsTitle: 'Impostazioni',
  tabLanguage: 'Lingua',
  tabControls: 'Comandi',
  tabDifficulty: 'Difficoltà',
  tabGraphics: 'Grafica',
  jumpBtnLabel: 'Salta',
  weaveBtnLabel: 'Tessi',
  harvestBtnLabel: 'Raccogli',
  grappleBtnLabel: 'Rampino',
});

const VI = makeBundle({
  actBadge: 'Người Dệt Trăng · Hồi I',
  gameTitle: 'Người Dệt Trăng: Hoa Văn Đêm Rừng',
  gameSubtitle:
    'Dẫn dắt chú nhện thợ dệt Pavutin qua Hốc Gỗ Mục: giăng tơ phát sáng giữa các cành, nhử ruồi ngốc, ẩn nấp trong bụi tầm ma tránh ong bắp cày và thắp sáng Đại Hoa Văn.',
  startBtn: 'Bắt đầu dệt tơ',
  settingsBtn: 'Cài đặt',
  silkLabel: 'Tơ',
  composureLabel: 'Bình tĩnh',
  patternsFliesLabel: 'Mạng · Ruồi',
  windGusty: 'Gió giật',
  windCalm: 'Đêm tĩnh',
  hiddenInNettle: 'Ẩn trong tầm ma',
  tremorLabel: 'Run rẩy',
  pauseTitle: 'Tạm dừng',
  resumeBtn: 'Tiếp tục',
  restartBtn: 'Chơi lại',
  mainMenuBtn: 'Menu chính',
  fullscreenEnter: 'Toàn màn hình',
  fullscreenExit: 'Thoát toàn màn hình',
  settingsTitle: 'Cài đặt',
  tabLanguage: 'Ngôn ngữ',
  tabControls: 'Điều khiển',
  tabDifficulty: 'Độ khó',
  tabGraphics: 'Đồ họa',
  jumpBtnLabel: 'Nhảy',
  weaveBtnLabel: 'Dệt',
  harvestBtnLabel: 'Thu tơ',
  grappleBtnLabel: 'Bắn tơ',
});

const FA = makeBundle({
  actBadge: 'تارپاش ماه · پرده نخست',
  gameTitle: 'تارپاش ماه: نقش‌های زیر مهتاب',
  gameSubtitle:
    'عنکبوت کوچک بافنده، پاووتین، را در گودال کنده هدایت کن: میان شاخه‌ها تارهای نقره‌ای بباف، مگس‌ها را به دام بینداز، از زنبور شکارچی در گزنه پنهان شو و نخستین نقش بزرگ را زنده کن.',
  startBtn: 'آغاز بافتن',
  settingsBtn: 'تنظیمات',
  silkLabel: 'ابریشم',
  composureLabel: 'آرامش',
  patternsFliesLabel: 'تارها · مگس‌ها',
  windGusty: 'تندباد',
  windCalm: 'شب آرام',
  hiddenInNettle: 'پنهان در گزنه',
  tremorLabel: 'لرزش',
  pauseTitle: 'توقف',
  resumeBtn: 'ادامه',
  restartBtn: 'شروع دوباره',
  mainMenuBtn: 'منوی اصلی',
  fullscreenEnter: 'تمام‌صفحه',
  fullscreenExit: 'خروج از تمام‌صفحه',
  settingsTitle: 'تنظیمات',
  tabLanguage: 'زبان',
  tabControls: 'کنترل‌ها',
  tabDifficulty: 'سختی',
  tabGraphics: 'گرافیک',
  jumpBtnLabel: 'پرش',
  weaveBtnLabel: 'بافتن',
  harvestBtnLabel: 'گردآوری',
  grappleBtnLabel: 'قلاب ابریشم',
});

const ELV = makeBundle({
  actBadge: 'Narthiel · Lúth I',
  gameTitle: 'Linnathron: Thindriel nuin Ithil',
  gameSubtitle:
    'Tolo Pavutin i nathron tîr: natho lîn silith mi galad, tulo i filig, nurtho mi thar-laeg o i ’waew-raug ar echuio i Phain-Nathron Minui.',
  startBtn: 'Echio Nathad',
  settingsBtn: 'Gwaith-Nîd',
  controlsHint:
    'WASD Padad · Space Labad · RMB/LMB Tîr · E / Click Nathad · F Cavad · Q Rîf · 1–4 Cant · Esc Dartha',
  silkLabel: 'Sîl-Lîn',
  composureLabel: 'Îd-Rîn',
  patternsFliesLabel: 'Nathron · Filig',
  stumpLabel: 'Taur-Gûl',
  leftBirchLabel: 'Brethil Annûn',
  rightBirchLabel: 'Brethil Rhûn',
  windGusty: 'Sûl-Rîs',
  windCalm: 'Dûr-Lîn',
  hiddenInNettle: 'Nurthed mi Thar-Laeg',
  tremorLabel: 'Girith',
  airborneTag: 'Labol',
  pauseTitle: 'Darthad',
  resumeBtn: 'Aphado',
  restartBtn: 'En-Echio',
  mainMenuBtn: 'Gwaith-Tîr',
  fullscreenEnter: 'Tîr-Or',
  fullscreenExit: 'Gwanna Or',
  settingsTitle: 'Gwaith-Nîd',
  tabLanguage: 'Lam',
  tabControls: 'Rîm-Pad',
  tabDifficulty: 'Ang-Rîn',
  tabGraphics: 'Cala-Tîr',
  jumpBtnLabel: 'Labo',
  weaveBtnLabel: 'Natho',
  harvestBtnLabel: 'Cavo',
  grappleBtnLabel: 'Lîn-Rîf',
  speakers: {
    pavutin: 'Pavutin',
    uspokh: 'Uspokh',
    moon: 'Ithil',
  },
  patterns: {
    triangle: { label: 'Neldor-Cant', hint: 'Thalion o sûl · tula filig daer' },
    star: { label: 'Elen-Cant', hint: 'Lîn tanc · tula filig lim' },
    circle: { label: 'Rîn-Cant', hint: 'Lîn lend · tula filig laeg o hae' },
    decoy: { label: 'Gûl-Nathron', hint: 'Sîla sui haudh · ritha i ’waew-raug' },
  },
});

const ORC = makeBundle({
  actBadge: 'Skai-Spinna · Waaagh I',
  gameTitle: 'Ghash-Krimp: Lug-Skai udu Nazg',
  gameSubtitle:
    'Krump ‘n creep wid Pavutin da eight-legged git! Spin shiny web-traps, snag fat buzz-grubs, skulk in sting-weeds from da big wing-stabba, an’ light up da Moon-Boss Web!',
  startBtn: 'Start Spinnin’',
  settingsBtn: 'Tink’rin',
  controlsHint:
    'WASD Skulk · Space Leap · RMB/LMB Look · E / Click Spin · F Munch · Q Yank-Web · 1–4 Shape · Esc Halt',
  silkLabel: 'Goo-Thread',
  composureLabel: 'Grit',
  patternsFliesLabel: 'Webs · Grubs',
  stumpLabel: 'Rot-Stump',
  leftBirchLabel: 'Pale-Tree West',
  rightBirchLabel: 'Pale-Tree East',
  windGusty: 'Howlin’ Gale',
  windCalm: 'Dead Quiet',
  hiddenInNettle: 'Skulkin’ in Weeds',
  tremorLabel: 'Shakes',
  airborneTag: 'Pouncin’',
  pauseTitle: 'Breather',
  resumeBtn: 'Get Back In',
  restartBtn: 'Redo It',
  mainMenuBtn: 'Camp Fire',
  fullscreenEnter: 'Big Eye',
  fullscreenExit: 'Shrink Eye',
  settingsTitle: 'Tink’rin',
  tabLanguage: 'Tongue',
  tabControls: 'Claws',
  tabDifficulty: 'Brutality',
  tabGraphics: 'Shinies',
  jumpBtnLabel: 'Pounce',
  weaveBtnLabel: 'Spin',
  harvestBtnLabel: 'Snatch',
  grappleBtnLabel: 'Yank-Line',
  speakers: {
    pavutin: 'Pavutin',
    uspokh: 'Old Uspokh',
    moon: 'Pale-Eye Moon',
  },
  patterns: {
    triangle: { label: 'Tri-Spike', hint: 'Tough ‘gainst gale · baits chubby buzzers' },
    star: { label: 'Zag-Star', hint: 'Mean grip · snags zippy gnats' },
    circle: { label: 'Loop-Trap', hint: 'Wide snare · pulls greenies from afar' },
    decoy: { label: 'Trick-Nest', hint: 'Glows like rival turf · fools da Horned Wasp' },
  },
});

const BUNDLES: Record<LanguageCode, TranslationBundle> = {
  en: EN,
  fr: FR,
  de: DE,
  es: ES,
  pt: PT,
  zh: ZH,
  ar: AR,
  uk: UK,
  ru: RU,
  ja: JA,
  pl: PL,
  it: IT,
  vi: VI,
  fa: FA,
  elv: ELV,
  orc: ORC,
};

export function getTranslations(lang: LanguageCode): TranslationBundle {
  return BUNDLES[lang] || EN;
}

export function formatWhisperText(
  lang: LanguageCode,
  id: WhisperId,
  params?: WhisperParams,
): string {
  const t = getTranslations(lang);
  let raw = t.whispers[id] || EN.whispers[id] || '';
  if (params) {
    if (params.count !== undefined) raw = raw.replace('{count}', String(params.count));
    if (params.total !== undefined) raw = raw.replace('{total}', String(params.total));
    if (params.amount !== undefined) raw = raw.replace('{amount}', String(params.amount));
    if (params.missing !== undefined) raw = raw.replace('{missing}', String(params.missing));
  }
  return raw;
}

export function formatPromptText(
  template: string,
  values: { k?: string; anchor?: string },
): string {
  let out = template;
  if (values.k !== undefined) out = out.replace('{k}', values.k);
  if (values.anchor !== undefined) out = out.replace('{anchor}', values.anchor);
  return out;
}
