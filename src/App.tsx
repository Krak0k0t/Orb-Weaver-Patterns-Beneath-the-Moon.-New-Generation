import { useCallback, useEffect, useRef, useState } from 'react';
import { CustomCursor } from './components/CustomCursor';
import { HUD } from './components/HUD';
import { SettingsModal } from './components/SettingsModal';
import { StatusModal } from './components/StatusModal';
import { TitleOverlay } from './components/TitleOverlay';
import { UIStateProvider } from './context/UIStateContext';
import { OrbWeaverEngine } from './game/engine';
import { isRtlLanguage } from './game/i18n';
import { loadUserSettings, saveUserSettings } from './game/settings';
import {
  clampLoadProgress,
  createInitialCaughtSpecies,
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
  INITIAL_ROOT_CACHE_QUEST,
  INITIAL_UNDERHIVE_STATE,
  INITIAL_WINTER_STATE,
  SILK_ECHO_BASE_COST,
} from './game/rules';
import { SOUNDTRACK_TRACKS } from './game/soundtrack';
import type {
  ActId,
  HudSnapshot,
  PatternShape,
  UserSettings,
  WorldPromptData,
} from './game/types';
import { clampUiScale } from './game/uiMath';
import { useDeviceType } from './hooks/useDeviceType';

function buildInitialHud(settings: UserSettings): HudSnapshot {
  return {
    screen: 'title',
    outcome: null,
    hasSuspendedBattle: false,
    actId: 'act1',
    realm: 'hollow',
    chapter: 'prologue',
    zone: 'log',
    silk: 44,
    maxSilk: 160,
    composure: 3,
    maxComposure: 3,
    fear: 0,
    hiddenInNettle: false,
    isGrounded: true,
    isSailGliding: false,
    onSilkBridge: false,
    dashCooldownSec: 0,
    selectedMode: 'triangle',
    unlockedModes: ['triangle', 'star', 'circle', 'decoy'],
    hasGrapple: false,
    snareUnlocked: false,
    waspState: 'absent',
    waspDistance: 20,
    waspBearingDeg: null,
    waspAlertLevel: 0,
    waspWebSlowed: false,
    weather: 'calm',
    windWarning: false,
    windStrength: 0.14,
    wetness: 0,
    sailIntegrity: 1,
    underShelterLeaf: false,
    patternsCount: 0,
    patternMemoryTotal: 0,
    greatPatterns: [false, false, false, false, false],
    fliesCaught: 0,
    aerialCatches: 0,
    caughtSpecies: createInitialCaughtSpecies(),
    dewQuest: { ...INITIAL_DEW_QUEST },
    archiveQuest: { ...INITIAL_ARCHIVE_QUEST },
    echoQuest: { ...INITIAL_ECHO_QUEST },
    moonBuds: { ...INITIAL_MOON_BUDS_STATE },
    rootCacheQuest: { ...INITIAL_ROOT_CACHE_QUEST },
    guardianQuest: { ...INITIAL_GUARDIAN_QUEST, distinctShapesDone: [] },
    mothMemory: { ...INITIAL_MOTH_MEMORY, foundIds: [] },
    resonanceLevel: 0,
    resonanceTimerSec: 0,
    nearMoonBudCalm: false,
    echoActive: false,
    echoRemainingSec: 0,
    echoCooldownSec: 0,
    echoCost: SILK_ECHO_BASE_COST,
    acousticCharge: 0,
    acousticAttuned: false,
    acousticCatches: 0,
    act2State: { ...INITIAL_ACT2_STATE },
    act3State: { ...INITIAL_ACT3_STATE },
    act4State: { ...INITIAL_ACT4_STATE },
    greenhouseState: {
      ...INITIAL_GREENHOUSE_STATE,
      prismsAligned: [...INITIAL_GREENHOUSE_STATE.prismsAligned],
    },
    underhiveState: {
      ...INITIAL_UNDERHIVE_STATE,
      ventsMuffled: [...INITIAL_UNDERHIVE_STATE.ventsMuffled],
    },
    memoryState: { ...INITIAL_MEMORY_STATE },
    winterState: {
      ...INITIAL_WINTER_STATE,
      braziersLit: [...INITIAL_WINTER_STATE.braziersLit],
      crownStarsWoven: [...INITIAL_WINTER_STATE.crownStarsWoven],
    },
    unlockedLoreIds: ['shadow_stitch'],
    greatStrandsDone: 0,
    greatStrandsTotal: 6,
    greatAnchorsDone: { stump: false, leftBirch: false, rightBirch: false },
    whisperId: 'prologue_intro',
    whisperSpeaker: 'pavutin',
    whisperKind: 'chapter',
    chapterBanner: null,
    ch2FightPromptVisible: false,
    ch3Compass: null,
    ch3StepState: null,
    tutorialOverlay: null,
    actionToast: null,
    unlockedGlossaryTerms: [],
    recommendedPatterns: [],
    moonRestored: 0.35,
    elapsedSeconds: 0,
    muted: false,
    nearAnchorId: null,
    nearAnchorLabel: null,
    activeThreadFromId: null,
    activeThreadFromLabel: null,
    canClosePattern: false,
    canRepairPattern: false,
    canHarvestFly: false,
    combatStance: false,
    canGrappleId: null,
    canGrappleLabel: null,
    spiderScreenPos: null,
    radarBlips: [],
    gazeWebShape: null,
    musicTrackIndex: 0,
    musicTrackId: SOUNDTRACK_TRACKS[0].id,
    musicIsPlaying: false,
    musicPaused: false,
    musicAvailableCount: 0,
    difficulty: settings.difficulty,
    graphics: settings.graphics,
    language: settings.language,
  };
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<OrbWeaverEngine | null>(null);

  const deviceType = useDeviceType();
  const isMobile = deviceType === 'mobile';
  const [settings, setSettings] = useState<UserSettings>(() => loadUserSettings());
  const [hud, setHud] = useState<HudSnapshot>(() => buildInitialHud(settings));
  const [worldPrompt, setWorldPrompt] = useState<WorldPromptData | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const [cinemaFullscreen, setCinemaFullscreen] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0.08);

  const isFullscreen = nativeFullscreen || cinemaFullscreen;

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setCinemaFullscreen(false);
        return;
      }
      if (cinemaFullscreen) {
        setCinemaFullscreen(false);
        return;
      }
      const rootEl = document.documentElement;
      if (typeof rootEl.requestFullscreen === 'function') {
        await rootEl.requestFullscreen();
        return;
      }
      setCinemaFullscreen(true);
    } catch {
      // Sandbox iframes or headless browsers may disallow native Fullscreen API;
      // toggle in-app cinema fullscreen state cleanly so UX always responds.
      setCinemaFullscreen((prev) => !prev);
    }
  }, [cinemaFullscreen]);

  const toggleFullscreenRef = useRef(handleToggleFullscreen);
  useEffect(() => {
    toggleFullscreenRef.current = handleToggleFullscreen;
  }, [handleToggleFullscreen]);

  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(document.fullscreenElement);
      setNativeFullscreen(active);
      if (!active) setCinemaFullscreen(false);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = settings.language === 'elv' || settings.language === 'orc'
      ? 'en'
      : settings.language;
    document.documentElement.dir = isRtlLanguage(settings.language) ? 'rtl' : 'ltr';
    saveUserSettings(settings);
    engineRef.current?.updateSettings(settings);
  }, [settings]);

  useEffect(() => {
    engineRef.current?.setControlsActive(!settingsOpen);
  }, [settingsOpen]);

  useEffect(() => {
    engineRef.current?.syncExternalState({
      isMobile,
      inputMode: isMobile ? 'touch' : 'keyboard',
    });
  }, [isMobile]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    const params = new URLSearchParams(window.location.search);
    const autostart = params.get('autostart') === '1';

    try {
      const initialSettings = loadUserSettings();
      const engine = new OrbWeaverEngine(
        container,
        (snapshot) => {
          if (!disposed) setHud(snapshot);
        },
        autostart,
        initialSettings,
        () => {
          if (!disposed) void toggleFullscreenRef.current();
        },
        (prompt) => {
          if (!disposed) setWorldPrompt(prompt);
        },
        (progress) => {
          if (!disposed) {
            setLoadProgress((prev) => clampLoadProgress(progress, prev));
          }
        },
      );
      if (disposed) {
        engine.dispose();
        return;
      }
      engine.syncExternalState({
        isMobile,
        inputMode: isMobile ? 'touch' : 'keyboard',
      });
      engineRef.current = engine;
      if (import.meta.env.DEV) {
        (window as unknown as { __orbQa?: (opts: Parameters<OrbWeaverEngine['qaInspect']>[0]) => void }).__orbQa = (
          opts,
        ) => {
          engineRef.current?.qaInspect(opts);
        };
      }

      return () => {
        disposed = true;
        if (import.meta.env.DEV) {
          delete (window as unknown as { __orbQa?: unknown }).__orbQa;
        }
        engine.dispose();
        engineRef.current = null;
      };
    } catch (err) {
      console.error('[App] Engine init failed:', err);
      if (!disposed) setWebglError(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStart = useCallback(() => engineRef.current?.startGame(), []);
  const handleContinue = useCallback(() => engineRef.current?.resumeSuspendedBattle(), []);
  const handleStartAct = useCallback((actId: ActId) => engineRef.current?.startAct(actId), []);
  const handlePause = useCallback(() => engineRef.current?.pauseGame(), []);
  const handleResume = useCallback(() => engineRef.current?.resumeGame(), []);
  const handleRestart = useCallback(() => engineRef.current?.restartGame(), []);
  const handleTitle = useCallback(() => engineRef.current?.returnToTitle(), []);
  const handleToggleMute = useCallback(() => engineRef.current?.toggleMute(), []);
  const handleOpenSettings = useCallback(() => setSettingsOpen(true), []);
  const handleCloseSettings = useCallback(() => setSettingsOpen(false), []);
  const handleSelectMode = useCallback(
    (mode: PatternShape) => engineRef.current?.setPattern(mode),
    [],
  );
  const handleTriggerPattern = useCallback(
    () => engineRef.current?.triggerPattern(),
    [],
  );
  const handleRadialActiveChange = useCallback(
    (active: boolean) => engineRef.current?.setRadialMenuActive(active),
    [],
  );
  const handleChangeUiScale = useCallback((scale: number) => {
    const clamped = clampUiScale(scale);
    setSettings((prev) => ({ ...prev, uiScale: clamped }));
  }, []);
  const handleChangeHighContrast = useCallback((enabled: boolean) => {
    setSettings((prev) => ({ ...prev, highContrastMode: enabled }));
  }, []);
  const handleToggleGuideMode = useCallback(() => {
    setSettings((prev) => ({ ...prev, guideMode: !prev.guideMode }));
  }, []);
  const handleSelectTrack = useCallback(
    (index: number) => engineRef.current?.selectMusicTrack(index),
    [],
  );
  const handleNextTrack = useCallback(() => engineRef.current?.nextMusicTrack(), []);
  const handlePrevTrack = useCallback(() => engineRef.current?.prevMusicTrack(), []);
  const handleToggleMusic = useCallback(
    () => engineRef.current?.toggleMusicPlayback(),
    [],
  );
  const handleImportMusicFiles = useCallback((files: FileList) => {
    void engineRef.current?.importCustomMusicFiles(files);
  }, []);

  const handleTouchMove = useCallback((x: number, y: number) => {
    engineRef.current?.setTouchMove(x, y);
  }, []);
  const handleTouchJump = useCallback(() => {
    engineRef.current?.triggerJump();
  }, []);
  const handleTouchDash = useCallback(() => {
    engineRef.current?.triggerDash();
  }, []);
  const handleTouchWeave = useCallback(() => {
    engineRef.current?.triggerPrimaryInteract();
  }, []);
  const handleTouchHarvest = useCallback(() => {
    engineRef.current?.tryHarvestNearbyFly();
  }, []);
  const handleTouchGrapple = useCallback(() => {
    engineRef.current?.triggerGrapple();
  }, []);
  const handleTouchEcho = useCallback(() => {
    engineRef.current?.triggerSilkEcho();
  }, []);
  const handleReleaseWasp = useCallback(() => {
    engineRef.current?.releaseNearbySnaredWasp();
  }, []);
  const handleRepairSail = useCallback(() => {
    engineRef.current?.repairSailMidAir();
  }, []);
  const handleChooseUnderhiveEnding = useCallback((choice: 'pact' | 'seal') => {
    engineRef.current?.chooseUnderhiveEnding(choice);
  }, []);
  const handleContinueUnderhive = useCallback(() => {
    engineRef.current?.startAct('underhive');
  }, []);

  return (
    <main
      data-fullscreen={isFullscreen ? 'true' : 'false'}
      className={`relative h-screen w-screen overflow-hidden bg-[#0a0918] ${
        settings.reducedEffects ? 'reduced-effects' : ''
      } ${cinemaFullscreen ? 'fixed inset-0 z-50' : ''}`}
    >
      <CustomCursor enabled={!settings.reducedEffects} />

      {/* Isolated WebGL Canvas Container */}
      <div
        ref={mountRef}
        data-testid="orb-weaver-canvas"
        className="fixed inset-0 z-0 isolate h-full w-full"
      />

      {!webglError && loadProgress < 1 && (
        <div
          data-testid="scene-loading-overlay"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(loadProgress * 100)}
          className="fixed inset-x-0 bottom-6 z-40 flex justify-center px-4 pointer-events-none"
        >
          <div className="moth-wing-panel flex w-full max-w-xs items-center gap-3 px-4 py-2.5">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#89ceff] animate-pulse" />
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#1a223b]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#5da9e9] via-[#89ceff] to-[#d9f1ff] transition-all duration-150"
                style={{ width: `${Math.round(loadProgress * 100)}%` }}
              />
            </div>
            <span className="min-w-[2.5rem] text-right font-mono text-xs text-[#cfe4ff]">
              {Math.round(loadProgress * 100)}%
            </span>
          </div>
        </div>
      )}

      {webglError && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0a0918] p-6 text-center">
          <div className="moth-wing-panel max-w-md p-6">
            <h1 className="font-display text-2xl font-semibold text-[#eef4ff]">
              Unable to initialize 3D WebGL scene
            </h1>
            <p className="mt-2 text-sm text-[#9cb2cf]">
              Please refresh the page or enable hardware acceleration in your browser.
            </p>
          </div>
        </div>
      )}

      {/* Interface Scale Wrapper (scales UI cleanly without altering WebGL canvas sizing) */}
      <UIStateProvider
        deviceType={deviceType}
        uiScale={settings.uiScale}
        isHighContrast={settings.highContrastMode}
        selectedPattern={hud.selectedMode}
        onChangeUiScale={handleChangeUiScale}
        onChangeHighContrast={handleChangeHighContrast}
        onSelectPattern={handleSelectMode}
        onTriggerPattern={handleTriggerPattern}
      >
        <div
          data-testid="ui-scale-wrapper"
          className="fixed inset-0 z-20 isolate pointer-events-none"
          style={
            {
              '--ui-scale': String(settings.uiScale),
              ...(settings.uiScale !== 1 ? { zoom: settings.uiScale } : {}),
            } as React.CSSProperties
          }
        >
          {hud.screen === 'title' && (
            <TitleOverlay
              settings={settings}
              muted={hud.muted}
              isFullscreen={isFullscreen}
              hasSuspendedBattle={hud.hasSuspendedBattle}
              musicTrackIndex={hud.musicTrackIndex}
              musicPaused={hud.musicPaused}
              onContinue={handleContinue}
              onStart={handleStart}
              onStartAct={handleStartAct}
              onToggleMute={handleToggleMute}
              onOpenSettings={handleOpenSettings}
              onToggleFullscreen={handleToggleFullscreen}
              onPrevTrack={handlePrevTrack}
              onNextTrack={handleNextTrack}
              onToggleMusic={handleToggleMusic}
            />
          )}

          {hud.screen === 'playing' && (
            <HUD
              hud={hud}
              settings={settings}
              worldPrompt={worldPrompt}
              isFullscreen={isFullscreen}
              isMobile={isMobile}
              inputSuspended={settingsOpen}
              onSelectMode={handleSelectMode}
              onTriggerPattern={handleTriggerPattern}
              onRadialActiveChange={handleRadialActiveChange}
              onToggleMute={handleToggleMute}
              onPause={handlePause}
              onRestart={handleRestart}
              onOpenSettings={handleOpenSettings}
              onToggleFullscreen={handleToggleFullscreen}
              onReturnToTitle={handleTitle}
              onToggleGuideMode={handleToggleGuideMode}
              onMove={handleTouchMove}
              onJump={handleTouchJump}
              onDash={handleTouchDash}
              onWeave={handleTouchWeave}
              onHarvest={handleTouchHarvest}
              onGrapple={handleTouchGrapple}
              onEcho={handleTouchEcho}
              onReleaseWasp={handleReleaseWasp}
              onRepairSail={handleRepairSail}
              onChooseUnderhiveEnding={handleChooseUnderhiveEnding}
            />
          )}

          {(hud.screen === 'paused' || hud.screen === 'gameover') && (
            <StatusModal
              hud={hud}
              isFullscreen={isFullscreen}
              onResume={handleResume}
              onRestart={handleRestart}
              onTitle={handleTitle}
              onOpenSettings={handleOpenSettings}
              onToggleFullscreen={handleToggleFullscreen}
              onPrevTrack={handlePrevTrack}
              onNextTrack={handleNextTrack}
              onToggleMusic={handleToggleMusic}
              onContinueUnderhive={handleContinueUnderhive}
            />
          )}

          {settingsOpen && (
            <SettingsModal
              open={settingsOpen}
              settings={settings}
              isFullscreen={isFullscreen}
              musicTrackIndex={hud.musicTrackIndex}
              musicPaused={hud.musicPaused}
              musicAvailableCount={hud.musicAvailableCount}
              onChange={setSettings}
              onClose={handleCloseSettings}
              onToggleFullscreen={handleToggleFullscreen}
              onSelectTrack={handleSelectTrack}
              onPrevTrack={handlePrevTrack}
              onNextTrack={handleNextTrack}
              onToggleMusic={handleToggleMusic}
              onImportMusicFiles={handleImportMusicFiles}
            />
          )}
        </div>
      </UIStateProvider>
    </main>
  );
}
