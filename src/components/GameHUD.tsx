import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  formatPromptText,
  formatWhisperText,
  getTranslations,
  isRtlLanguage,
} from '../game/i18n';
import {
  ALL_FLY_SPECIES,
  CAMPAIGN_CHRONICLE_IDS,
  EXPANSION_CHRONICLE_IDS,
  GLOSSARY_TERM_IDS,
  LORE_ENTRY_IDS,
} from '../game/rules';
import { formatInputCode } from '../game/settings';
import type {
  HudSnapshot,
  PatternShape,
  UserSettings,
} from '../game/types';
import {
  playUiBarkWhisper,
  playUiLeafHover,
  playUiSilkClick,
} from '../game/uiAudio';
import { PatternGlyphSvg } from './PatternGlyphSvg';
import { QuestTracker } from './QuestTracker';
import { SilkBar } from './SilkBar';

interface GameHUDProps {
  hud: HudSnapshot;
  settings: UserSettings;
  worldPromptVisible: boolean;
  journalOpen: boolean;
  onToggleJournal: () => void;
  onCloseJournal: () => void;
  isFullscreen: boolean;
  showMobileControls?: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onToggleFullscreen: () => void;
  onReturnToTitle: () => void;
  onReleaseWasp?: () => void;
  onRepairSail?: () => void;
  onChooseUnderhiveEnding?: (choice: 'pact' | 'seal') => void;
  onToggleGuideMode: () => void;
}

const SHATTER_VECTORS: [number, number][] = [
  [-16, -14],
  [14, -18],
  [-12, 14],
  [16, 12],
];

export const GameHUD: React.FC<GameHUDProps> = React.memo(({
  hud,
  settings,
  worldPromptVisible,
  journalOpen,
  onToggleJournal,
  onCloseJournal,
  isFullscreen,
  showMobileControls = false,
  onToggleMute,
  onPause,
  onRestart,
  onOpenSettings,
  onToggleFullscreen,
  onReturnToTitle,
  onReleaseWasp,
  onRepairSail,
  onChooseUnderhiveEnding,
  onToggleGuideMode,
}) => {
  const t = getTranslations(hud.language);
  const rtl = isRtlLanguage(hud.language);

  const [shatteredSlot, setShatteredSlot] = useState<number | null>(null);
  const [silkDamaged, setSilkDamaged] = useState(false);
  const prevComposureRef = useRef(hud.composure);
  const prevSilkRef = useRef(hud.silk);

  const [patternFlash, setPatternFlash] = useState<{
    mode: PatternShape;
    x: number;
    y: number;
    key: number;
  } | null>(null);
  const prevModeRef = useRef<PatternShape>(hud.selectedMode);
  const pointerPosRef = useRef<{ x: number; y: number }>({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 640,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.5 : 420,
  });
  const prevWhisperKeyRef = useRef<string>('');

  // Track pointer coords for transient holographic pattern cursor feedback
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerPosRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Trigger hit shatter particles and silk bar damage shake when Composure or Silk suddenly drops
  useEffect(() => {
    const composureDropped = hud.composure < prevComposureRef.current;
    const silkShock = hud.silk <= prevSilkRef.current - 12;
    prevComposureRef.current = hud.composure;
    prevSilkRef.current = hud.silk;

    if ((composureDropped || silkShock) && !settings.reducedEffects) {
      if (composureDropped) {
        setShatteredSlot(hud.composure);
      }
      setSilkDamaged(true);
      const timer = setTimeout(() => {
        setShatteredSlot(null);
        setSilkDamaged(false);
      }, 620);
      return () => clearTimeout(timer);
    }
  }, [hud.composure, hud.silk, settings.reducedEffects]);

  // Transient holographic pattern preview beside cursor on switching 1..4
  useEffect(() => {
    if (hud.selectedMode !== prevModeRef.current) {
      prevModeRef.current = hud.selectedMode;
      if (!settings.reducedEffects && !showMobileControls) {
        setPatternFlash({
          mode: hud.selectedMode,
          x: pointerPosRef.current.x,
          y: pointerPosRef.current.y,
          key: Date.now(),
        });
        const flashTimer = setTimeout(() => setPatternFlash(null), 1050);
        return () => clearTimeout(flashTimer);
      }
    }
  }, [hud.selectedMode, settings.reducedEffects, showMobileControls]);

  const fearOpacity = settings.reducedEffects
    ? Math.min(0.28, (hud.fear / 100) * 0.28)
    : Math.min(0.58, (hud.fear / 100) * 0.58);

  const chapterText = t.chapters[hud.chapter];
  const objectiveDetail = chapterText.detail
    .replace('{silk}', String(hud.silk))
    .replace('{count}', String(hud.greatStrandsDone));

  const whisperKey = useMemo(
    () => `${hud.whisperId}:${JSON.stringify(hud.whisperParams || {})}`,
    [hud.whisperId, hud.whisperParams],
  );
  const whisperText = useMemo(
    () => formatWhisperText(hud.language, hud.whisperId, hud.whisperParams),
    [hud.language, hud.whisperId, hud.whisperParams],
  );
  const speakerLabel = t.speakers[hud.whisperSpeaker];
  const zoneLabel = t.zones[hud.zone] || hud.zone;

  useEffect(() => {
    if (whisperText && whisperKey !== prevWhisperKeyRef.current) {
      prevWhisperKeyRef.current = whisperKey;
      playUiBarkWhisper();
    }
  }, [whisperKey, whisperText]);

  const unlockedLoreSet = useMemo(
    () => new Set(hud.unlockedLoreIds),
    [hud.unlockedLoreIds],
  );
  const unlockedLoreCount = useMemo(
    () => LORE_ENTRY_IDS.reduce((acc, id) => acc + (unlockedLoreSet.has(id) ? 1 : 0), 0),
    [unlockedLoreSet],
  );
  const unlockedGlossarySet = useMemo(
    () => new Set(hud.unlockedGlossaryTerms),
    [hud.unlockedGlossaryTerms],
  );

  const anchorLabel = (id: string | null, fallback: string | null) =>
    (id && t.anchors[id]) || fallback || '';

  const nearAnchorText = anchorLabel(hud.nearAnchorId, hud.nearAnchorLabel);
  const activeFromText = anchorLabel(
    hud.activeThreadFromId,
    hud.activeThreadFromLabel,
  );
  const grappleText = anchorLabel(hud.canGrappleId, hud.canGrappleLabel);

  const harvestKey = formatInputCode(settings.bindings.harvest[0] || 'KeyF');
  const echoKey = formatInputCode(settings.bindings.echo[0] || 'KeyG');
  const dashKey = formatInputCode(settings.bindings.dash[0] || 'ShiftLeft');

  const waspAlertText =
    hud.waspState !== 'absent' && hud.waspState !== 'departed'
      ? t.waspAlerts[hud.waspState]
      : '';

  let edgeGlowStyle: React.CSSProperties | undefined;
  if (
    !settings.reducedEffects &&
    hud.waspBearingDeg !== null &&
    hud.waspAlertLevel > 0.2
  ) {
    const rad = (hud.waspBearingDeg * Math.PI) / 180;
    const cx = Math.round(50 + Math.sin(rad) * 48);
    const cy = Math.round(50 - Math.cos(rad) * 46);
    const rgba =
      hud.waspState === 'dive'
        ? 'rgba(240, 108, 62, 0.36)'
        : hud.waspState === 'investigate'
          ? 'rgba(232, 184, 91, 0.24)'
          : 'rgba(216, 178, 96, 0.14)';
    edgeGlowStyle = {
      background: `radial-gradient(circle 42% at ${cx}% ${cy}%, ${rgba} 0%, transparent 72%)`,
    };
  }

  const dewStepsDone =
    Number(hud.dewQuest.fatbellyTriangle) +
    Number(hud.dewQuest.nimbleStar) +
    Number(hud.dewQuest.greenieCircle);

  const compassLabel = hud.ch3Compass
    ? t.ch3CompassTargets[hud.ch3Compass.targetKind]
    : undefined;
  const pantryText =
    hud.chapter === 'ch3_great_pattern'
      ? t.ch3PantryCounter.replace('{silk}', String(hud.silk))
      : undefined;
  const isKeyWhisper =
    hud.whisperKind === 'unlock' || hud.whisperKind === 'chapter';

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-10 pointer-events-none"
    >
      {/* Guaranteed Non-Skippable Chapter 2 -> Chapter 3 Transition Banner */}
      {hud.chapterBanner && (
        <div
          data-testid="chapter-transition-banner"
          role="status"
          aria-live="assertive"
          className="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-none"
        >
          <div className="hc-panel dew-reveal w-full max-w-lg rounded-3xl border-2 border-[#ffdf70]/85 bg-[#090d1f]/68 p-5 sm:p-6 shadow-[0_0_55px_rgba(112,242,255,0.28),0_20px_50px_rgba(0,0,0,0.65)]">
            <div className="text-center font-display text-lg sm:text-2xl font-bold text-[#eef6ff] drop-shadow-md">
              {t.ch2BannerTitle}
            </div>

            <div className="mt-4 flex items-center gap-3.5 rounded-2xl border border-[#6cc997]/65 bg-[#102924]/60 px-4 py-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#6cc997]/75 bg-[#163d34]/75 text-[#9effdb] shadow-[0_0_18px_rgba(108,201,151,0.45)]">
                <svg viewBox="0 0 32 32" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 27C10 21 15 16 21 10" strokeDasharray="3 2.5" />
                  <path d="M21 10L25 6M25 6H18.5M25 6V12.5" />
                  <circle cx="6.5" cy="25.5" r="2.5" fill="currentColor" stroke="none" />
                </svg>
              </div>
              <div className="min-w-0 text-sm sm:text-base font-semibold text-[#b8ffe2] leading-snug">
                {t.ch2RewardTitle.replace('{k}', hud.chapterBanner.grappleKey)}
              </div>
            </div>

            <div className="mt-3 rounded-2xl border border-[#70f2ff]/45 bg-[#0d1933]/58 px-4 py-3">
              <div className="font-display text-sm sm:text-base font-bold text-[#8ef2ff]">
                {t.ch2NextGoalTitle}
              </div>
              <div className="mt-1 text-xs sm:text-sm leading-relaxed text-[#d9e9ff]">
                {t.ch2NextGoalSteps}
              </div>
            </div>

            <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1a2645]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#6cc997] via-[#70f2ff] to-[#ffdf70] transition-[width] duration-150"
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(
                      100,
                      (hud.chapterBanner.remainingSec /
                        Math.max(0.1, hud.chapterBanner.totalSec)) *
                        100,
                    ),
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Transient Action Toast (Anchor locked, +1 Bearing strand, Decoy hit) */}
      {settings.guideMode && hud.actionToast && !hud.chapterBanner && (
        <div
          data-testid="hud-action-toast"
          role="status"
          aria-live="polite"
          className="fixed top-5 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
        >
          <div className="dew-reveal hc-panel rounded-2xl border-2 border-[#ffdf70]/85 bg-[#0a0d1d]/56 px-4 py-2 text-sm sm:text-base font-bold text-[#fff3be] shadow-[0_0_26px_rgba(255,223,112,0.3),0_10px_24px_rgba(0,0,0,0.55)]">
            {t.actionToasts[hud.actionToast.id]
              .replace('{count}', String(hud.actionToast.count ?? 0))
              .replace('{total}', String(hud.actionToast.total ?? 6))}
          </div>
        </div>
      )}

      {/* Large Centered-Bottom First-Time Teaching Overlay (auto-closes or dismisses on key/click) */}
      {settings.guideMode && hud.tutorialOverlay && !hud.chapterBanner && (
        <div
          data-testid="hud-tutorial-overlay"
          data-tutorial-id={hud.tutorialOverlay.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-36 left-1/2 -translate-x-1/2 z-30 w-[min(600px,90vw)] pointer-events-none"
        >
          <div
            className="dew-reveal hc-panel rounded-3xl border-2 border-[#ffdf70]/80 bg-[#0a0d1d]/56 px-6 py-4 text-center shadow-[0_0_40px_rgba(112,242,255,0.2),0_18px_42px_rgba(0,0,0,0.55)]"
            style={{ textShadow: '0 1px 6px rgba(0, 0, 0, 0.92)' }}
          >
            <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#ffdf70]">
              {t.speakers[hud.tutorialOverlay.speaker]}
            </div>
            <p className="mt-1.5 text-base sm:text-xl font-semibold leading-snug text-[#f2f7ff]">
              {t.tutorialOverlays[hud.tutorialOverlay.id].replace(
                '{k}',
                hud.tutorialOverlay.echoKey || echoKey,
              )}
            </p>
            <div className="mt-2 text-[11px] font-medium text-[#89ceff]/85">
              {t.ch3Steps.dismissHint}
            </div>
          </div>
        </div>
      )}

      {/* Peripheral Fear & Spider-Sense Vignette */}
      {hud.fear > 10 && (
        <div
          className="fixed inset-0 pointer-events-none transition-opacity duration-200"
          style={{
            opacity: fearOpacity,
            boxShadow: 'inset 0 0 115px rgba(232, 184, 91, 0.52)',
          }}
        />
      )}

      {/* Atmospheric Directional Spider-Sense Buzz Shimmer */}
      {edgeGlowStyle && (
        <div
          className="fixed inset-0 pointer-events-none transition-opacity duration-150"
          style={edgeGlowStyle}
        />
      )}

      {/* Transient Holographic Pattern Glyph beside Mouse Cursor */}
      {patternFlash && (
        <div
          key={patternFlash.key}
          data-testid="hud-pattern-flash"
          aria-hidden="true"
          className="dew-reveal pointer-events-none fixed z-30 flex items-center gap-1.5 rounded-full border border-[#89ceff]/55 bg-[#121026]/82 px-3 py-1 shadow-[0_0_22px_rgba(137,206,255,0.38)]"
          style={{
            left: Math.min(
              window.innerWidth / settings.uiScale - 140,
              patternFlash.x / settings.uiScale + 18,
            ),
            top: Math.max(16, patternFlash.y / settings.uiScale - 26),
          }}
        >
          <PatternGlyphSvg shape={patternFlash.mode} active className="h-5 w-5" />
          <span className="font-hand text-base text-[#eef4ff]">
            {t.patterns[patternFlash.mode].label}
          </span>
        </div>
      )}

      {/* Top Perimeter Row: Organic Moth-Wing Stats & Utility Controls */}
      <div className="flex items-start justify-between p-2.5 sm:p-5 gap-2 sm:gap-4">
        {/* Top-Left HUD: Silk Progress Bar, Composure Droplets & Typewriter Quest Tracker */}
        <div
          className={`hc-panel relative rounded-xl border border-[#89ceff]/24 bg-[#0a0d1d]/52 shadow-[0_12px_30px_rgba(7,6,18,0.52)] ${
            showMobileControls
              ? 'max-w-[218px] sm:max-w-[234px] p-2 sm:p-2.5'
              : 'max-w-[210px] sm:max-w-sm p-2 sm:p-4'
          }`}
        >
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <SilkBar
              silk={hud.silk}
              maxSilk={hud.maxSilk}
              silkLabel={t.silkLabel}
              isDamaged={silkDamaged}
              reducedEffects={settings.reducedEffects}
            />

            <div className="h-7 w-px bg-[#89ceff]/18" aria-hidden="true" />

            {/* Nature Composure Icons (3 luminous droplet SVG icons + shatter particles) */}
            <div>
              <div className="text-[10px] font-medium tracking-[0.1em] text-[#89ceff] uppercase drop-shadow-md">
                {t.composureLabel}
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                {Array.from({ length: hud.maxComposure }).map((_, idx) => {
                  const full = idx < hud.composure;
                  const trembling = full && hud.fear > 35 && !settings.reducedEffects;
                  const shattering = shatteredSlot === idx;
                  return (
                    <div key={idx} className="relative flex items-center justify-center">
                      <svg
                        viewBox="0 0 24 24"
                        className={`h-4 w-4 sm:h-[18px] sm:w-[18px] transition-all duration-200 ${
                          trembling ? 'silk-tremor' : full ? 'ui-breathe' : 'opacity-45'
                        }`}
                        aria-hidden="true"
                      >
                        <path
                          d="M12 2.5 C15.2 6.2 19.5 8.8 19.5 13 C19.5 17.5 16.2 21 12 21 C7.8 21 4.5 17.5 4.5 13 C4.5 8.8 8.8 6.2 12 2.5 Z"
                          fill={full ? 'rgba(137, 206, 255, 0.34)' : 'rgba(18, 16, 36, 0.7)'}
                          stroke={full ? '#dce6f5' : '#526282'}
                          strokeWidth="1.4"
                        />
                        <circle
                          cx="12"
                          cy="13.2"
                          r={full ? 3.2 : 1.8}
                          fill={full ? '#6cc997' : '#3a4661'}
                        />
                      </svg>
                      {shattering &&
                        SHATTER_VECTORS.map(([sx, sy], pIdx) => (
                          <span
                            key={pIdx}
                            className="shatter-particle pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-[#89ceff]"
                            style={
                              {
                                '--sx': `${sx}px`,
                                '--sy': `${sy}px`,
                              } as React.CSSProperties
                            }
                          />
                        ))}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="hidden sm:block h-7 w-px bg-[#89ceff]/18" aria-hidden="true" />

            {/* Trapped-Fly Organic Counter */}
            <div className="hidden sm:flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#6cc997]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <ellipse cx="12" cy="14" rx="3.4" ry="4.5" fill="rgba(108,201,151,0.22)" />
                <path d="M9 11 C4 6 3 11 8 13 M15 11 C20 6 21 11 16 13" />
                <circle cx="12" cy="8.5" r="1.5" fill="#dce6f5" stroke="none" />
              </svg>
              <div>
                <div className="text-[10px] font-medium tracking-[0.1em] text-[#89ceff] uppercase drop-shadow-md">
                  {t.patternsFliesLabel}
                </div>
                <div className="font-mono-num text-sm font-semibold leading-tight text-[#dce6f5]">
                  {hud.patternsCount}
                  <span className="mx-1 text-[#687ea3]">/</span>
                  {hud.fliesCaught}
                </div>
              </div>
            </div>
          </div>

          {/* Typewriter Quest Tracker */}
          <QuestTracker
            title={chapterText.title}
            detail={objectiveDetail}
            zoneLabel={zoneLabel}
            reducedEffects={settings.reducedEffects}
            chapter={hud.chapter}
            silk={hud.silk}
            pantryCounterText={pantryText}
            ch3Compass={hud.ch3Compass}
            ch3StepState={hud.ch3StepState}
            ch3Steps={t.ch3Steps}
            compassTargetLabel={compassLabel}
            distanceUnit={t.waspDistUnit}
            guideMode={settings.guideMode}
          />

          {/* Live Stealth / Tightrope / Wasp Alert / Acoustic / Resonance / Dash Status */}
          {(hud.hiddenInNettle ||
            hud.fear > 12 ||
            !hud.isGrounded ||
            hud.onSilkBridge ||
            hud.acousticAttuned ||
            hud.acousticCharge > 0.14 ||
            hud.nearMoonBudCalm ||
            hud.resonanceLevel > 1 ||
            Boolean(waspAlertText) ||
            hud.dashCooldownSec > 0) && (
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
              {hud.hiddenInNettle && (
                <span className="font-medium text-[#6cc997]">
                  {t.hiddenInNettle}
                </span>
              )}
              {hud.nearMoonBudCalm && (
                <span data-testid="hud-bud-calm" className="font-medium text-[#70f2d2]">
                  {t.moonBudCalmTag}
                </span>
              )}
              {hud.resonanceLevel > 1 && (
                <span data-testid="hud-resonance-level" className="font-mono-num font-semibold text-[#ffe38a]">
                  {t.resonanceLabel} ×{hud.resonanceLevel}
                </span>
              )}
              {hud.acousticAttuned ? (
                <span data-testid="hud-acoustic-status" className="font-medium text-[#70f2d2]">
                  {t.acousticAttunedTag}
                </span>
              ) : hud.acousticCharge > 0.14 ? (
                <span data-testid="hud-acoustic-status" className="font-medium text-[#89ceff]">
                  {t.acousticChargingTag} ({Math.round(hud.acousticCharge * 100)}%)
                </span>
              ) : null}
              {hud.onSilkBridge && (
                <span className="font-medium text-[#89ceff]">
                  {t.silkBridgeTag}
                </span>
              )}
              {!hud.isGrounded && (
                <span className="font-medium text-[#b5d4ff]">
                  {hud.isSailGliding ? t.sailGlidingTag : t.airborneTag}
                </span>
              )}
              {waspAlertText && (
                <span
                  data-testid="hud-wasp-alert"
                  className={`font-medium ${
                    hud.waspState === 'dive'
                      ? 'text-[#f59273]'
                      : hud.waspState === 'investigate'
                        ? 'text-[#e8b85b]'
                        : hud.waspState === 'perch'
                          ? 'text-[#6cc997]'
                          : hud.waspState === 'lured'
                            ? 'text-[#f2d085]'
                            : 'text-[#9ec5ff]'
                  }`}
                >
                  {waspAlertText}
                  {hud.fear > 12 ? ` (${hud.waspDistance}${t.waspDistUnit})` : ''}
                </span>
              )}
              {!waspAlertText && hud.fear > 12 && (
                <span className="font-medium text-[#e8b85b] font-mono-num">
                  {t.tremorLabel}: {hud.fear}% ({hud.waspDistance}{t.waspDistUnit})
                </span>
              )}
              {(Boolean(waspAlertText) || hud.dashCooldownSec > 0) && (
                <span
                  className={`font-mono-num ${
                    hud.dashCooldownSec > 0 ? 'text-[#7c94b8]' : 'text-[#6cc997]'
                  }`}
                >
                  [{dashKey}] {hud.dashCooldownSec > 0 ? `${hud.dashCooldownSec}s` : t.dashReadyTag}
                </span>
              )}
            </div>
          )}

          {/* Conditional Act II–IV Status Chips (only when active beyond Act I or wet/stormy) */}
          {(hud.actId !== 'act1' || hud.wetness > 0.04 || hud.weather === 'rainy' || hud.weather === 'stormy') && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 border-t border-[#89ceff]/14 pt-1.5 text-[11px]">
              {hud.weather === 'rainy' && (
                <span className="rounded-md bg-[#12263e]/80 px-1.5 py-0.5 text-[#89ceff]">
                  {t.weatherRainy}
                </span>
              )}
              {hud.weather === 'stormy' && (
                <span className="rounded-md bg-[#261a38]/85 px-1.5 py-0.5 text-[#c7b3ff]">
                  {t.weatherStormy}
                </span>
              )}
              {hud.wetness > 0.04 && (
                <span className="font-mono-num rounded-md bg-[#12233b]/80 px-1.5 py-0.5 text-[#9ee0ff]">
                  {t.wetnessLabel}: {Math.round(hud.wetness * 100)}%
                </span>
              )}
              {hud.underShelterLeaf && (
                <span className="rounded-md bg-[#133228]/85 px-1.5 py-0.5 font-medium text-[#70f2b4]">
                  {t.underLeafTag}
                </span>
              )}

              {hud.actId === 'act2' && (
                <span className="font-mono-num rounded-md bg-[#162238]/80 px-1.5 py-0.5 text-[#a8d6ff]">
                  {t.shardsLabel}: {hud.act2State.fieldShardsFound.length}/4
                </span>
              )}

              {hud.actId === 'act3' && (
                <>
                  <span className="rounded-md bg-[#1f1c2e]/85 px-1.5 py-0.5 text-[#e8b85b] font-mono-num">
                    {t.queenNoiseLabel}: {Math.round(hud.act3State.queenSleepNoise * 100)}%
                  </span>
                  <span className="rounded-md bg-[#161a32]/85 px-1.5 py-0.5 text-[#b5d4ff] font-mono-num">
                    {t.sleepPartsShort}:{' '}
                    {Number(hud.act3State.sleepParts.queenWax) +
                      Number(hud.act3State.sleepParts.uspokhSilk) +
                      Number(hud.act3State.sleepParts.tearbearer)}
                    /3
                  </span>
                  {hud.snareUnlocked && onReleaseWasp && (
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        playUiSilkClick();
                        onReleaseWasp();
                      }}
                      className="pointer-events-auto rounded-md border border-[#f3c969]/55 bg-[#2a2112]/88 px-1.5 py-0.5 text-[10px] font-medium text-[#ffe3a0] hover:border-[#f3c969]"
                    >
                      ❖ {t.releaseWaspBtn}
                    </button>
                  )}
                </>
              )}

              {hud.actId === 'act4' && (
                <>
                  <span
                    className={`font-mono-num rounded-md px-1.5 py-0.5 ${
                      hud.sailIntegrity < 0.6
                        ? 'bg-[#361c22]/85 text-[#ffa899]'
                        : 'bg-[#122638]/85 text-[#89ceff]'
                    }`}
                  >
                    {t.sailIntegrityLabel}: {Math.round(hud.sailIntegrity * 100)}%
                  </span>
                  {hud.sailIntegrity < 0.92 && onRepairSail && (
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        playUiSilkClick();
                        onRepairSail();
                      }}
                      className="pointer-events-auto rounded-md border border-[#7ce8ff]/65 bg-[#123240]/90 px-1.5 py-0.5 text-[10px] font-semibold text-[#d6fbff]"
                    >
                      [{harvestKey}] ✦
                    </button>
                  )}
                  <span className="font-mono-num rounded-md bg-[#162238]/85 px-1.5 py-0.5 text-[#6cc997]">
                    {t.seamsLabel}: {hud.act4State.lunarSeamsDone}/5
                  </span>
                  {hud.chapter === 'ch12_shadow_finale' && (
                    <span className="font-mono-num rounded-md bg-[#26162e]/85 px-1.5 py-0.5 text-[#f0c4ff]">
                      {t.zereshkiLabel}: {hud.act4State.zereshkiUnwoven.filter(Boolean).length}/5 ·{' '}
                      {Math.round(hud.act4State.shadowFearSignal * 100)}%
                    </span>
                  )}
                </>
              )}

              {hud.actId === 'greenhouse' && (
                <>
                  <span className="font-mono-num rounded-md bg-[#122638]/85 px-1.5 py-0.5 text-[#89f0ff]">
                    {t.ghPrismsLabel}: {hud.greenhouseState.prismsAligned.filter(Boolean).length}/3
                  </span>
                  {hud.greenhouseState.verzilClueFound && (
                    <span className="rounded-md bg-[#262014]/85 px-1.5 py-0.5 text-[#ffe3a0]">
                      {t.ghClueFoundTag}
                    </span>
                  )}
                </>
              )}

              {hud.actId === 'underhive' && (
                <>
                  <span className="font-mono-num rounded-md bg-[#1c1a32]/85 px-1.5 py-0.5 text-[#9ee0ff]">
                    {t.uhVentsLabel}: {hud.underhiveState.ventsMuffled.filter(Boolean).length}/3
                  </span>
                  <span className="font-mono-num rounded-md bg-[#24182c]/85 px-1.5 py-0.5 text-[#f5b48a]">
                    {t.uhQueenCalmLabel}: {Math.round(hud.underhiveState.queenCalmProgress * 100)}%
                  </span>
                  {hud.underhiveState.araneaSnareCharged && (
                    <span className="rounded-md bg-[#11302a]/85 px-1.5 py-0.5 text-[#70f2d2]">
                      {t.uhAraneaChargedTag}
                    </span>
                  )}
                  {hud.underhiveState.queenCalmProgress >= 1 &&
                    !hud.underhiveState.completed &&
                    onChooseUnderhiveEnding && (
                      <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          tabIndex={-1}
                          data-testid="uh-choice-pact"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            playUiSilkClick();
                            onChooseUnderhiveEnding('pact');
                          }}
                          className="rounded-md border border-[#6cc997]/75 bg-[#123328]/92 px-2 py-0.5 text-[10px] font-semibold text-[#b8ffe2] hover:border-[#9effdb]"
                        >
                          ✦ {t.uhPactBtn}
                        </button>
                        <button
                          type="button"
                          tabIndex={-1}
                          data-testid="uh-choice-seal"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            playUiSilkClick();
                            onChooseUnderhiveEnding('seal');
                          }}
                          className="rounded-md border border-[#89ceff]/70 bg-[#142240]/92 px-2 py-0.5 text-[10px] font-semibold text-[#dcebff] hover:border-[#b7e2ff]"
                        >
                          ◈ {t.uhSealBtn}
                        </button>
                      </div>
                    )}
                </>
              )}

              {hud.actId === 'memory' && (
                <span className="font-mono-num rounded-md bg-[#13223b]/85 px-1.5 py-0.5 text-[#9effdb]">
                  {t.memTrialsLabel}: {hud.memoryState.dualEchoStacks}/4
                </span>
              )}

              {hud.actId === 'winter' && (
                <>
                  <span
                    className={`font-mono-num rounded-md px-1.5 py-0.5 ${
                      hud.winterState.frostLevel >= 0.72
                        ? 'bg-[#2c192b]/90 text-[#ffaec4]'
                        : 'bg-[#122638]/85 text-[#9ce3ff]'
                    }`}
                  >
                    {t.winFrostLabel}: {Math.round(hud.winterState.frostLevel * 100)}%
                  </span>
                  {hud.winterState.nearAmberBrazier && (
                    <span className="rounded-md bg-[#2f1e10]/90 px-1.5 py-0.5 font-medium text-[#ffd990]">
                      {t.winWarmthTag}
                    </span>
                  )}
                  <span className="font-mono-num rounded-md bg-[#1b1a30]/85 px-1.5 py-0.5 text-[#ffd990]">
                    {t.winBraziersLabel}: {hud.winterState.braziersLit.filter(Boolean).length}/3
                  </span>
                  <span className="font-mono-num rounded-md bg-[#14263b]/85 px-1.5 py-0.5 text-[#b8f0ff]">
                    {t.winCrownStarsLabel}: {hud.winterState.crownStarsWoven.filter(Boolean).length}/4
                  </span>
                </>
              )}

              {hud.patternMemoryTotal > 0 && (
                <span className="font-mono-num rounded-md bg-[#152038]/80 px-1.5 py-0.5 text-[#8be3b5]">
                  {t.patternMemoryLabel}: {hud.patternMemoryTotal}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Top-Right Compact Utility Controls + Guide Mode + Journal Toggle */}
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-end gap-1.5 sm:gap-2 max-w-[172px] sm:max-w-none shrink-0 pointer-events-auto">
          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-guide-toggle"
            aria-pressed={settings.guideMode}
            data-guide-mode={settings.guideMode ? 'on' : 'off'}
            aria-label={`${t.guideModeBtn}: ${settings.guideMode ? t.guideModeOnTag : t.guideModeOffTag}`}
            title={t.guideModeDesc}
            onMouseEnter={() => playUiLeafHover()}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onToggleGuideMode();
            }}
            className={`moth-wing-panel flex h-7 sm:h-9 items-center gap-1.5 px-2 sm:px-2.5 text-[11px] sm:text-xs font-medium hover:scale-110 active:scale-95 transition-transform hover:shadow-[0_0_14px_rgba(137,206,255,0.42)] ${
              settings.guideMode
                ? 'border-[#ffdf70]/65 text-[#eef4ff]'
                : 'border-[#89ceff]/22 text-[#8ca3c4] opacity-80 hover:opacity-100 hover:border-[#89ceff]/50 hover:text-[#dce6f5]'
            }`}
          >
            <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 ${settings.guideMode ? 'text-[#ffdf70]' : 'text-[#8ca3c4]'}`} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M9 18h6" />
              <path d="M10 22h4" />
              <path d="M12 2a7 7 0 0 0-4 12.7c.7.5 1.2 1.4 1.3 2.3h5.4c.1-.9.6-1.8 1.3-2.3A7 7 0 0 0 12 2z" />
            </svg>
            <span className="hidden md:inline">{t.guideModeBtn}</span>
            <span
              className={`font-mono-num text-[10px] font-semibold ${
                settings.guideMode ? 'text-[#6cc997]' : 'text-[#8ca3c4]'
              }`}
            >
              {settings.guideMode ? t.guideModeOnTag : t.guideModeOffTag}
            </span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-journal-toggle"
            aria-expanded={journalOpen}
            aria-label={t.journalToggleBtn}
            title={t.journalToggleBtn}
            onMouseEnter={() => playUiLeafHover()}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onToggleJournal();
            }}
            className={`moth-wing-panel flex h-7 sm:h-9 items-center gap-1.5 px-2 sm:px-2.5 text-[11px] sm:text-xs font-medium hover:scale-110 active:scale-95 transition-transform hover:shadow-[0_0_14px_rgba(137,206,255,0.42)] ${
              journalOpen
                ? 'border-[#6cc997]/70 text-[#eef4ff]'
                : 'text-[#dce6f5] hover:border-[#89ceff]/60 hover:text-[#eef4ff]'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-[#89ceff]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            <span className="hidden md:inline">{t.journalToggleBtn}</span>
            <span className="font-mono-num text-[10px] text-[#6cc997]">
              {unlockedLoreCount}/{LORE_ENTRY_IDS.length}
            </span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-menu-btn"
            aria-label={t.mainMenuBtn}
            title={t.mainMenuBtn}
            onMouseEnter={() => playUiLeafHover()}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onReturnToTitle();
            }}
            className="moth-wing-panel flex h-7 w-7 sm:h-9 sm:w-auto items-center justify-center gap-1.5 sm:px-2.5 text-xs font-medium text-[#dce6f5] hover:border-[#89ceff]/60 hover:text-[#eef4ff] hover:scale-110 active:scale-95 transition-transform hover:shadow-[0_0_14px_rgba(137,206,255,0.42)]"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M3 10.5L12 3l9 7.5" />
              <path d="M5 9.5V20h14V9.5" />
            </svg>
            <span className="hidden md:inline">{t.menuShortBtn}</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-settings-btn"
            aria-label={t.settingsBtn}
            title={t.settingsBtn}
            onMouseEnter={() => playUiLeafHover()}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onOpenSettings();
            }}
            className="moth-wing-panel flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center text-[#dce6f5] hover:border-[#89ceff]/60 hover:text-[#eef4ff] hover:scale-110 active:scale-95 transition-transform hover:shadow-[0_0_14px_rgba(137,206,255,0.42)]"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-fullscreen-btn"
            aria-label={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
            title={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
            onMouseEnter={() => playUiLeafHover()}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onToggleFullscreen();
            }}
            className="moth-wing-panel flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center text-[#dce6f5] hover:border-[#89ceff]/60 hover:text-[#eef4ff] hover:scale-110 active:scale-95 transition-transform hover:shadow-[0_0_14px_rgba(137,206,255,0.42)]"
          >
            {isFullscreen ? (
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
              </svg>
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-mute-btn"
            aria-label={hud.muted ? t.unmuteLabel : t.muteLabel}
            title={hud.muted ? t.unmuteLabel : t.muteLabel}
            onMouseEnter={() => playUiLeafHover()}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onToggleMute();
            }}
            className="moth-wing-panel flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center text-[#dce6f5] hover:border-[#89ceff]/60 hover:text-[#eef4ff] hover:scale-110 active:scale-95 transition-transform hover:shadow-[0_0_14px_rgba(137,206,255,0.42)]"
          >
            {hud.muted ? (
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="22" y1="9" x2="16" y2="15" />
                <line x1="16" y1="9" x2="22" y2="15" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              </svg>
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label={t.restartBtn}
            title={t.restartBtn}
            onMouseEnter={() => playUiLeafHover()}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onRestart();
            }}
            className="moth-wing-panel hidden sm:flex h-9 w-9 items-center justify-center text-[#dce6f5] hover:border-[#89ceff]/60 hover:text-[#eef4ff] hover:scale-110 active:scale-95 transition-transform hover:shadow-[0_0_14px_rgba(137,206,255,0.42)]"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <polyline points="3 3 3 8 8 8" />
            </svg>
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-pause-btn"
            aria-label={t.pauseShortBtn}
            title={t.pauseShortBtn}
            onMouseEnter={() => playUiLeafHover()}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onPause();
            }}
            className="moth-wing-panel flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center text-[#dce6f5] hover:border-[#89ceff]/60 hover:text-[#eef4ff] hover:scale-110 active:scale-95 transition-transform hover:shadow-[0_0_14px_rgba(137,206,255,0.42)]"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="9" y1="5" x2="9" y2="19" />
              <line x1="15" y1="5" x2="15" y2="19" />
            </svg>
          </button>
        </div>
      </div>

      {/* Collapsible [Tab] Spider Journal Slide-Out Moth-Wing Drawer */}
      {journalOpen && (
        <aside
          data-testid="hud-journal-drawer"
          className={`dew-reveal moth-wing-panel pointer-events-auto fixed top-[74px] sm:top-20 ${
            rtl ? 'left-3 sm:left-5' : 'right-3 sm:right-5'
          } z-20 max-h-[68vh] w-[min(340px,92vw)] overflow-y-auto p-4`}
        >
          <div className="flex items-center justify-between border-b border-[#89ceff]/18 pb-2">
            <span className="font-display text-lg font-semibold text-[#eef4ff]">
              {t.tabJournal}
            </span>
            <button
              type="button"
              onClick={() => {
                playUiSilkClick();
                onCloseJournal();
              }}
              className="btn-jelly rounded-full border border-[#89ceff]/25 px-2 py-0.5 text-[11px] text-[#dce6f5] hover:border-[#89ceff]/60"
            >
              {t.closeBtn}
            </button>
          </div>

          {/* Glossary ("Words" / "Слова") */}
          <div className="mt-3 space-y-2" data-testid="hud-glossary-section">
            <div className="text-[10px] tracking-[0.14em] text-[#ffdf70] uppercase">
              {t.glossaryTitle}
            </div>
            {GLOSSARY_TERM_IDS.map((termId) => {
              const unlocked = unlockedGlossarySet.has(termId);
              const entry = t.glossaryTerms[termId];
              return (
                <div
                  key={termId}
                  className={`rounded-xl border p-2.5 text-xs ${
                    unlocked
                      ? 'border-[#ffdf70]/35 bg-[#151428]/80'
                      : 'border-[#89ceff]/10 bg-[#0d0c1d]/50 opacity-60'
                  }`}
                >
                  <div className="font-semibold text-[#ffe899]">
                    {unlocked ? entry.term : '•••'}
                  </div>
                  <p className="mt-0.5 leading-relaxed text-[#b8cee8]">
                    {unlocked ? entry.desc.replace('{k}', echoKey) : t.glossaryLockedHint}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Chapter 3 Great Pattern Anchors & Wind */}
          {hud.chapter === 'ch3_great_pattern' && (
            <div className="mt-3 rounded-xl border border-[#89ceff]/20 bg-[#0d0c1d]/70 p-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-[#b8cee8]">
                <span className={hud.greatAnchorsDone.stump ? 'text-[#6cc997]' : ''}>
                  {hud.greatAnchorsDone.stump ? '✓' : '○'} {t.stumpLabel}
                </span>
                <span className={hud.greatAnchorsDone.leftBirch ? 'text-[#6cc997]' : ''}>
                  {hud.greatAnchorsDone.leftBirch ? '✓' : '○'} {t.leftBirchLabel}
                </span>
                <span className={hud.greatAnchorsDone.rightBirch ? 'text-[#6cc997]' : ''}>
                  {hud.greatAnchorsDone.rightBirch ? '✓' : '○'} {t.rightBirchLabel}
                </span>
              </div>
              <div className="mt-1.5 text-[11px] text-[#89ceff]">
                {hud.weather === 'gusty'
                  ? t.windGusty
                  : hud.windWarning
                    ? t.windRising
                    : t.windCalm}
              </div>
            </div>
          )}

          {/* Three Drops of Moon Dew Side-Quest */}
          <div className="mt-3 rounded-xl border border-[#89ceff]/18 bg-[#0d0c1d]/65 p-3">
            <div className="flex items-center justify-between text-[10px] tracking-[0.14em] text-[#89ceff] uppercase">
              <span>{t.questSectionTitle}</span>
              <span className="font-mono-num text-[#6cc997]">
                {hud.dewQuest.completed ? t.dewQuestDoneTag : `${dewStepsDone}/3`}
              </span>
            </div>
            <div className="mt-1 font-display text-base font-semibold text-[#eef4ff]">
              {t.dewQuestTitle}
            </div>
            <div className="mt-2 space-y-1 text-xs">
              <div className={hud.dewQuest.fatbellyTriangle ? 'text-[#6cc997]' : 'text-[#b8cee8]'}>
                {hud.dewQuest.fatbellyTriangle ? '✓' : '○'} {t.dewQuestSteps.fatbellyTriangle}
              </div>
              <div className={hud.dewQuest.nimbleStar ? 'text-[#6cc997]' : 'text-[#b8cee8]'}>
                {hud.dewQuest.nimbleStar ? '✓' : '○'} {t.dewQuestSteps.nimbleStar}
              </div>
              <div className={hud.dewQuest.greenieCircle ? 'text-[#6cc997]' : 'text-[#b8cee8]'}>
                {hud.dewQuest.greenieCircle ? '✓' : '○'} {t.dewQuestSteps.greenieCircle}
              </div>
            </div>
          </div>

          {/* 12-Fly Archive & Dew Alchemy + Sound-Weave Mist Trial */}
          <div className="mt-3 rounded-xl border border-[#89ceff]/18 bg-[#0d0c1d]/65 p-3">
            <div className="flex items-center justify-between text-[10px] tracking-[0.14em] text-[#70f2d2] uppercase">
              <span>{t.archiveQuestTitle}</span>
              <span className="font-mono-num text-[#6cc997]">
                {hud.archiveQuest.alchemyUnlocked
                  ? t.archiveQuestDoneTag
                  : `${hud.archiveQuest.totalCaught}/${hud.archiveQuest.goalTotal}`}
              </span>
            </div>
            <div className="mt-2 space-y-1 text-xs">
              <div className={hud.archiveQuest.totalCaught >= hud.archiveQuest.goalTotal ? 'text-[#6cc997]' : 'text-[#b8cee8]'}>
                • {t.archiveTotalStep}: {hud.archiveQuest.totalCaught}/{hud.archiveQuest.goalTotal}
              </div>
              <div className={hud.archiveQuest.resonantCaught >= hud.archiveQuest.goalResonant ? 'text-[#6cc997]' : 'text-[#b8cee8]'}>
                • {t.archiveResonantStep}: {hud.archiveQuest.resonantCaught}/{hud.archiveQuest.goalResonant}
              </div>
            </div>
            <div className="mt-1.5 text-[11px] text-[#8ca4c7]">
              {t.archiveRewardHint}
            </div>
            <div className="mt-2.5 border-t border-[#89ceff]/14 pt-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#dce6f5]">
                <span>{t.soundWeaveTitle}</span>
                <span className={hud.acousticAttuned ? 'text-[#70f2d2]' : 'text-[#89ceff]'}>
                  {hud.acousticAttuned
                    ? t.acousticAttunedTag
                    : `${Math.round(hud.acousticCharge * 100)}%`}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-[#9bb1cf]">
                {t.soundWeaveDesc}
              </p>
            </div>
          </div>

          {/* Echo Guardian: Phantom Bait Quest */}
          <div className="mt-3 rounded-xl border border-[#7ce8ff]/22 bg-[#0d0c1d]/65 p-3">
            <div className="flex items-center justify-between text-[10px] tracking-[0.14em] text-[#7ce8ff] uppercase">
              <span>{t.echoQuestTitle}</span>
              <span className="font-mono-num text-[#6cc997]">
                {hud.echoQuest.completed
                  ? t.echoQuestDoneTag
                  : `${hud.echoQuest.luresCount}/${hud.echoQuest.goalLures}`}
              </span>
            </div>
            <div className="mt-1.5 text-xs text-[#dce9fb]">
              {hud.echoQuest.completed ? '✓' : '○'} {t.echoQuestStep}:{' '}
              <span className="font-mono-num">
                {hud.echoQuest.luresCount}/{hud.echoQuest.goalLures}
              </span>
            </div>
            <div className="mt-1.5 text-[11px] text-[#8ca4c7]">
              {t.echoQuestRewardHint}
            </div>
          </div>

          {/* Elder Uspokh's Root Caches & Moon-Buds */}
          <div className="mt-3 rounded-xl border border-[#ffcb6b]/24 bg-[#0d0c1d]/65 p-3">
            <div className="flex items-center justify-between text-[10px] tracking-[0.14em] text-[#ffcb6b] uppercase">
              <span>{t.rootCacheTitle}</span>
              <span className="font-mono-num text-[#6cc997]">
                {hud.rootCacheQuest.completed
                  ? t.rootCacheDoneTag
                  : `${hud.rootCacheQuest.foundIds.length}/${hud.rootCacheQuest.totalCount}`}
              </span>
            </div>
            <div className="mt-1.5 text-xs text-[#dce9fb]">
              {hud.rootCacheQuest.completed ? '✓' : '○'} {t.rootCacheStep}:{' '}
              <span className="font-mono-num">
                {hud.rootCacheQuest.foundIds.length}/{hud.rootCacheQuest.totalCount}
              </span>
            </div>
            <div className="mt-1 text-[11px] text-[#8ca4c7]">
              {t.rootCacheRewardHint}
            </div>
            <div className="mt-2.5 border-t border-[#89ceff]/14 pt-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#70f2d2]">
                <span>{t.moonBudsTitle}</span>
                <span className="font-mono-num">
                  {hud.moonBuds.bloomedIds.length}/{hud.moonBuds.totalCount}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-[#9bb1cf]">
                {t.moonBudsRewardHint}
              </div>
            </div>
          </div>

          {/* Voices of Forgotten Moths (Outer Glades) */}
          <div className="mt-3 rounded-xl border border-[#b4e6ff]/22 bg-[#0d0c1d]/65 p-3">
            <div className="flex items-center justify-between text-[10px] tracking-[0.14em] text-[#b4e6ff] uppercase">
              <span>{t.mothQuestTitle}</span>
              <span className="font-mono-num text-[#6cc997]">
                {hud.mothMemory.completed
                  ? t.mothQuestDoneTag
                  : `${hud.mothMemory.foundIds.length}/${hud.mothMemory.totalCount}`}
              </span>
            </div>
            <div className="mt-1.5 text-xs text-[#dce9fb]">
              {hud.mothMemory.completed ? '✓' : '○'} {t.mothQuestStep}:{' '}
              <span className="font-mono-num">
                {hud.mothMemory.foundIds.length}/{hud.mothMemory.totalCount}
              </span>
            </div>
            <div className="mt-1 text-[11px] text-[#8ca4c7]">
              {t.mothQuestRewardHint}
            </div>
          </div>

          {/* Pattern Guardians' Resonance Quest */}
          <div className="mt-3 rounded-xl border border-[#70f2d2]/22 bg-[#0d0c1d]/65 p-3">
            <div className="flex items-center justify-between text-[10px] tracking-[0.14em] text-[#70f2d2] uppercase">
              <span>{t.guardianQuestTitle}</span>
              <span className="font-mono-num text-[#6cc997]">
                {hud.guardianQuest.completed
                  ? t.guardianQuestDoneTag
                  : `${hud.guardianQuest.distinctShapesDone.length}/${hud.guardianQuest.distinctShapesGoal}`}
              </span>
            </div>
            <div className="mt-2 space-y-1 text-xs">
              <div
                className={
                  hud.guardianQuest.distinctShapesDone.length >= hud.guardianQuest.distinctShapesGoal
                    ? 'text-[#6cc997]'
                    : 'text-[#b8cee8]'
                }
              >
                • {t.guardianShapesStep}: {hud.guardianQuest.distinctShapesDone.length}/
                {hud.guardianQuest.distinctShapesGoal}
              </div>
              <div
                className={
                  hud.guardianQuest.patternsCount >= hud.guardianQuest.patternsGoal
                    ? 'text-[#6cc997]'
                    : 'text-[#b8cee8]'
                }
              >
                • {t.guardianTotalStep}: {hud.guardianQuest.patternsCount}/
                {hud.guardianQuest.patternsGoal}
              </div>
              <div
                className={
                  hud.moonBuds.bloomedIds.length >= hud.guardianQuest.moonBudsGoal
                    ? 'text-[#6cc997]'
                    : 'text-[#b8cee8]'
                }
              >
                • {t.guardianBudsStep}: {hud.moonBuds.bloomedIds.length}/
                {hud.guardianQuest.moonBudsGoal}
              </div>
            </div>
            <div className="mt-1 text-[11px] text-[#8ca4c7]">
              {t.guardianQuestRewardHint}
            </div>
          </div>

          {/* Five Great Patterns & Pattern Memory */}
          <div className="mt-3 rounded-xl border border-[#89ceff]/22 bg-[#0d0c1d]/65 p-3">
            <div className="flex items-center justify-between text-[10px] tracking-[0.14em] text-[#89ceff] uppercase">
              <span>{t.greatPatternsTitle}</span>
              <span className="font-mono-num text-[#6cc997]">
                {t.patternMemoryLabel}: {hud.patternMemoryTotal}
              </span>
            </div>
            <div className="mt-2 space-y-1 text-xs">
              {hud.greatPatterns.map((done, idx) => (
                <div key={idx} className={done ? 'text-[#6cc997]' : 'text-[#9bb1cf]'}>
                  {done ? '✓' : '○'} {t.greatPatternNames[idx]}
                </div>
              ))}
            </div>
          </div>

          {/* Hollow & Beyond Bestiary (12 Species) */}
          <div className="mt-3 rounded-xl border border-[#89ceff]/18 bg-[#0d0c1d]/65 p-3">
            <div className="text-[10px] tracking-[0.14em] text-[#89ceff] uppercase">
              {t.bestiaryTitle}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {ALL_FLY_SPECIES.map((sp) => (
                <div
                  key={sp}
                  className="flex items-center justify-between rounded-lg border border-[#89ceff]/14 bg-[#121028]/70 px-2 py-1 text-[11px]"
                >
                  <span className="truncate text-[#dce6f5]">{t.speciesLabels[sp]}</span>
                  <span className="font-mono-num font-semibold text-[#6cc997]">
                    {hud.caughtSpecies[sp] ?? 0}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Chronicles of the Hollow */}
          <div className="mt-3 space-y-2">
            <div className="text-[10px] tracking-[0.14em] text-[#89ceff] uppercase">
              {t.loreSectionTitle}
            </div>
            {LORE_ENTRY_IDS.map((loreId) => {
              const unlocked = unlockedLoreSet.has(loreId);
              const entry = t.loreEntries[loreId];
              if (!entry) return null;
              return (
                <div
                  key={loreId}
                  className={`rounded-xl border p-2.5 text-xs ${
                    unlocked
                      ? 'border-[#89ceff]/22 bg-[#121028]/75'
                      : 'border-[#89ceff]/10 bg-[#0d0c1d]/50 opacity-65'
                  }`}
                >
                  <div className="font-semibold text-[#eef4ff]">
                    {unlocked ? entry.title : '•••'}
                  </div>
                  <p className="mt-0.5 leading-relaxed text-[#a8bedb]">
                    {unlocked ? entry.body : t.loreLockedHint}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Chronicles of Fields, Fortress & Sky */}
          <div className="mt-3 space-y-2">
            <div className="text-[10px] tracking-[0.14em] text-[#e8b85b] uppercase">
              {t.chroniclesTitle}
            </div>
            {CAMPAIGN_CHRONICLE_IDS.map((cid) => {
              const unlocked = unlockedLoreSet.has(cid);
              const entry = t.chronicleEntries[cid];
              if (!entry) return null;
              return (
                <div
                  key={cid}
                  className={`rounded-xl border p-2.5 text-xs ${
                    unlocked
                      ? 'border-[#e8b85b]/28 bg-[#151228]/75'
                      : 'border-[#89ceff]/10 bg-[#0d0c1d]/50 opacity-60'
                  }`}
                >
                  <div className="font-semibold text-[#eef4ff]">
                    {unlocked ? entry.title : '•••'}
                  </div>
                  <p className="mt-0.5 leading-relaxed text-[#a8bedb]">
                    {unlocked ? entry.body : t.loreLockedHint}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Chronicles of Expansion Realms */}
          <div className="mt-3 space-y-2" data-testid="hud-expansion-chronicles">
            <div className="text-[10px] tracking-[0.14em] text-[#70f2d2] uppercase">
              {t.expansionChroniclesTitle}
            </div>
            {EXPANSION_CHRONICLE_IDS.map((cid) => {
              const unlocked = unlockedLoreSet.has(cid);
              const entry = t.chronicleEntries[cid];
              if (!entry) return null;
              return (
                <div
                  key={cid}
                  className={`rounded-xl border p-2.5 text-xs ${
                    unlocked
                      ? 'border-[#70f2d2]/28 bg-[#101c28]/78'
                      : 'border-[#89ceff]/10 bg-[#0d0c1d]/50 opacity-60'
                  }`}
                >
                  <div className="font-semibold text-[#eef4ff]">
                    {unlocked ? entry.title : '•••'}
                  </div>
                  <p className="mt-0.5 leading-relaxed text-[#a8bedb]">
                    {unlocked ? entry.body : t.loreLockedHint}
                  </p>
                </div>
              );
            })}
          </div>
        </aside>
      )}

      {/* Fallback top-center prompt only when carrying an active silk thread while no 3D target is projected */}
      {settings.guideMode && !worldPromptVisible && hud.activeThreadFromLabel && (
        <div
          data-testid="hud-action-prompt"
          className="fixed top-[104px] sm:top-5 left-1/2 -translate-x-1/2 max-w-[min(410px,92vw)] sm:max-w-[min(420px,38vw)] pointer-events-none"
        >
          <div className="dew-reveal hc-panel moth-wing-panel px-3.5 py-1.5 text-[11px] sm:text-xs text-[#eef4ff] text-center">
            <span>
              {formatPromptText(t.promptThreadActive, {
                anchor: activeFromText,
              })}
            </span>
          </div>
        </div>
      )}

      {/* Adaptive Bottom-Left Minimap + Dialogue/Whisper Box */}
      {showMobileControls ? (
        <>
          {whisperText && (
            <div
              data-testid="hud-whisper"
              data-whisper-kind={hud.whisperKind}
              className={`fixed top-[114px] sm:top-20 left-1/2 -translate-x-1/2 z-10 pointer-events-none ${
                isKeyWhisper
                  ? 'max-w-[min(360px,90vw)] sm:max-w-[380px]'
                  : 'max-w-[min(300px,84vw)] sm:max-w-[290px]'
              }`}
            >
              <div
                className={`hc-panel dew-reveal rounded-2xl bg-[#0a0d1d]/52 text-center font-hand text-[#eef4ff] drop-shadow-md ${
                  isKeyWhisper
                    ? 'border-2 border-[#ffdf70]/75 px-4 py-3 text-base leading-snug shadow-[0_0_26px_rgba(255,216,102,0.28)]'
                    : 'border border-[#89ceff]/35 px-3.5 py-2 text-sm leading-tight shadow-[0_8px_22px_rgba(8,7,20,0.48)]'
                }`}
                style={{ textShadow: '0 1px 6px rgba(0, 0, 0, 0.95)' }}
              >
                {isKeyWhisper && (
                  <span className="mr-1.5 inline-flex align-middle text-[#ffdf70]" aria-hidden="true">
                    ✦
                  </span>
                )}
                <span
                  className={`font-sans text-[11px] font-semibold uppercase tracking-[0.08em] ${
                    isKeyWhisper ? 'text-[#ffdf70]' : 'text-[#89ceff]'
                  }`}
                >
                  {speakerLabel}:{' '}
                </span>
                <span>{whisperText}</span>
              </div>
            </div>
          )}

          {/* Mobile Compact Circular Minimap centered away from thumbstick and weave button */}
          <div
            data-testid="hud-web-radar"
            title={t.radarTitle}
            className="fixed bottom-3 left-1/2 -translate-x-1/2 pointer-events-none"
          >
            <div
              className={`hc-panel moth-wing-panel relative flex h-[58px] w-[58px] items-center justify-center overflow-hidden rounded-full p-1 ${
                hud.waspAlertLevel > 0.55 && !settings.reducedEffects ? 'silk-tremor' : ''
              }`}
              style={{
                borderRadius: '9999px',
                background:
                  'radial-gradient(circle at 50% 45%, rgba(28, 36, 70, 0.84) 0%, rgba(12, 16, 36, 0.88) 100%)',
                borderColor: 'rgba(110, 224, 255, 0.42)',
              }}
            >
              <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
                <circle cx="50" cy="50" r="44" stroke="#74d8ff" strokeOpacity="0.34" strokeWidth="1.05" fill="none" />
                <circle cx="50" cy="50" r="29" stroke="#74d8ff" strokeOpacity="0.32" strokeWidth="0.95" fill="none" />
                <circle cx="50" cy="50" r="14" stroke="#8fffa8" strokeOpacity="0.34" strokeWidth="0.95" fill="none" />
                <path
                  d="M50 4V96M4 50H96M18 18L82 82M82 18L18 82"
                  stroke={hud.waspAlertLevel > 0.45 ? '#ffae52' : '#74d8ff'}
                  strokeOpacity={hud.waspAlertLevel > 0.45 ? 0.52 : 0.28}
                  strokeWidth="0.95"
                />
                <circle cx="50" cy="50" r="5.5" fill="rgba(137, 206, 255, 0.25)" />
                <circle cx="50" cy="50" r="3.4" fill="#f2f8ff" />
                {(hud.radarBlips || []).map((b, i) => {
                  const px = 50 + b.x * 40;
                  const py = 50 + b.z * 40;
                  if (b.kind === 'wasp') {
                    return (
                      <g key={`mw-${i}`} transform={`translate(${px}, ${py})`}>
                        <circle r="7.5" fill="rgba(255, 102, 70, 0.36)" />
                        <polygon points="0,-5 4.5,4 -4.5,4" fill="#ff6646" stroke="#ffffff" strokeWidth="0.9" />
                      </g>
                    );
                  }
                  if (b.kind === 'anchor') {
                    return (
                      <g key={`ma-${i}`} transform={`translate(${px}, ${py})`}>
                        <circle r="5.2" fill="rgba(72, 224, 255, 0.28)" />
                        <circle r={b.active ? '3.5' : '3'} fill="#4ae4ff" stroke="#ffffff" strokeWidth="0.85" />
                      </g>
                    );
                  }
                  if (b.kind === 'nettle') {
                    return (
                      <rect
                        key={`mn-${i}`}
                        x={px - 2.6}
                        y={py - 2.6}
                        width="5.2"
                        height="5.2"
                        rx="1.2"
                        fill="#34ff9a"
                        stroke="#d4ffea"
                        strokeWidth="0.55"
                      />
                    );
                  }
                  if (b.kind === 'decoy') {
                    return (
                      <polygon
                        key={`md-${i}`}
                        points={`${px},${py - 3.8} ${px + 3.8},${py} ${px},${py + 3.8} ${px - 3.8},${py}`}
                        fill="#ffd454"
                        stroke="#fff6d1"
                        strokeWidth="0.6"
                      />
                    );
                  }
                  if (b.kind === 'cache') {
                    return (
                      <polygon
                        key={`mc-${i}`}
                        points={`${px},${py - 3.4} ${px + 3.4},${py} ${px},${py + 3.4} ${px - 3.4},${py}`}
                        fill="#ffb347"
                        stroke="#fff0c9"
                        strokeWidth="0.65"
                      />
                    );
                  }
                  if (b.kind === 'bud') {
                    return (
                      <circle
                        key={`mb-${i}`}
                        cx={px}
                        cy={py}
                        r={b.active ? '2.5' : '1.9'}
                        fill={b.active ? '#6effdc' : '#3a7a85'}
                        stroke="#d8fff5"
                        strokeWidth="0.45"
                      />
                    );
                  }
                  return (
                    <circle
                      key={`mf-${i}`}
                      cx={px}
                      cy={py}
                      r={b.active ? '2.8' : '2.3'}
                      fill={b.active ? '#ffdf6b' : '#7aff8c'}
                      stroke="#f4fff7"
                      strokeWidth="0.55"
                    />
                  );
                })}
              </svg>
            </div>
          </div>
        </>
      ) : (
        /* Desktop Bottom-Left Cluster: Circular Overflow-Hidden Minimap + Dialogue/Whisper Box at fixed bottom-4 left-4 */
        <div className="fixed bottom-4 left-4 z-10 flex items-end gap-3 pointer-events-none">
          <div
            data-testid="hud-web-radar"
            title={t.radarTitle}
            className="shrink-0"
          >
            <div
              className={`hc-panel moth-wing-panel relative flex h-[84px] w-[84px] sm:h-[94px] sm:w-[94px] items-center justify-center overflow-hidden rounded-full p-1 ${
                hud.waspAlertLevel > 0.55 && !settings.reducedEffects ? 'silk-tremor' : ''
              }`}
              style={{
                borderRadius: '9999px',
                background:
                  'radial-gradient(circle at 50% 45%, rgba(28, 36, 70, 0.84) 0%, rgba(12, 16, 36, 0.88) 100%)',
                borderColor: 'rgba(110, 224, 255, 0.42)',
              }}
            >
              <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
                <circle cx="50" cy="50" r="44" stroke={hud.acousticAttuned ? '#70f2d2' : '#74d8ff'} strokeOpacity={hud.acousticAttuned ? '0.68' : '0.34'} strokeWidth="1.05" fill="none" />
                <circle cx="50" cy="50" r="29" stroke="#74d8ff" strokeOpacity="0.32" strokeWidth="0.95" fill="none" />
                <circle cx="50" cy="50" r="14" stroke="#8fffa8" strokeOpacity="0.34" strokeWidth="0.95" fill="none" />
                {hud.acousticCharge > 0.08 && (
                  <circle
                    cx="50"
                    cy="50"
                    r={Math.max(10, Math.round(12 + hud.acousticCharge * 30))}
                    stroke="#70f2d2"
                    strokeOpacity={hud.acousticAttuned ? '0.55' : '0.32'}
                    strokeDasharray="4 3"
                    strokeWidth="1.2"
                    fill="none"
                  />
                )}
                <path
                  d="M50 4V96M4 50H96M18 18L82 82M82 18L18 82"
                  stroke={hud.waspAlertLevel > 0.45 ? '#ffae52' : '#74d8ff'}
                  strokeOpacity={hud.waspAlertLevel > 0.45 ? 0.52 : 0.28}
                  strokeWidth="0.95"
                />
                <circle cx="50" cy="50" r="5.5" fill="rgba(137, 206, 255, 0.25)" />
                <circle cx="50" cy="50" r="3.4" fill="#f2f8ff" />

                {(hud.radarBlips || []).map((b, i) => {
                  const px = 50 + b.x * 40;
                  const py = 50 + b.z * 40;
                  if (b.kind === 'wasp') {
                    return (
                      <g key={`w-${i}`} transform={`translate(${px}, ${py})`}>
                        <circle r="7.5" fill="rgba(255, 102, 70, 0.36)" />
                        <polygon points="0,-5 4.5,4 -4.5,4" fill="#ff6646" stroke="#ffffff" strokeWidth="0.9" />
                      </g>
                    );
                  }
                  if (b.kind === 'anchor') {
                    return (
                      <g key={`a-${i}`} transform={`translate(${px}, ${py})`}>
                        <circle r="5.2" fill="rgba(72, 224, 255, 0.28)" />
                        <circle
                          r={b.active ? '3.5' : '3'}
                          fill="#4ae4ff"
                          stroke="#ffffff"
                          strokeWidth="0.85"
                        />
                      </g>
                    );
                  }
                  if (b.kind === 'nettle') {
                    return (
                      <rect
                        key={`n-${i}`}
                        x={px - 2.6}
                        y={py - 2.6}
                        width="5.2"
                        height="5.2"
                        rx="1.2"
                        fill="#34ff9a"
                        stroke="#d4ffea"
                        strokeWidth="0.55"
                      />
                    );
                  }
                  if (b.kind === 'boss') {
                    return (
                      <g key={`boss-${i}`} transform={`translate(${px}, ${py})`}>
                        <circle r="8" fill="rgba(255, 86, 118, 0.35)" />
                        <polygon points="0,-5.5 5.5,0 0,5.5 -5.5,0" fill="#ff5a7a" stroke="#fff2f5" strokeWidth="0.9" />
                      </g>
                    );
                  }
                  if (b.kind === 'shard') {
                    return (
                      <polygon
                        key={`sh-${i}`}
                        points={`${px},${py - 3.6} ${px + 3.6},${py} ${px},${py + 3.6} ${px - 3.6},${py}`}
                        fill="#7ce8ff"
                        stroke="#ffffff"
                        strokeWidth="0.65"
                      />
                    );
                  }
                  if (b.kind === 'decoy') {
                    return (
                      <polygon
                        key={`d-${i}`}
                        points={`${px},${py - 3.8} ${px + 3.8},${py} ${px},${py + 3.8} ${px - 3.8},${py}`}
                        fill="#ffd454"
                        stroke="#fff6d1"
                        strokeWidth="0.6"
                      />
                    );
                  }
                  if (b.kind === 'cache') {
                    return (
                      <polygon
                        key={`c-${i}`}
                        points={`${px},${py - 3.5} ${px + 3.5},${py} ${px},${py + 3.5} ${px - 3.5},${py}`}
                        fill="#ffb347"
                        stroke="#fff0c9"
                        strokeWidth="0.65"
                      />
                    );
                  }
                  if (b.kind === 'bud') {
                    return (
                      <circle
                        key={`b-${i}`}
                        cx={px}
                        cy={py}
                        r={b.active ? '2.5' : '1.9'}
                        fill={b.active ? '#6effdc' : '#3a7a85'}
                        stroke="#d8fff5"
                        strokeWidth="0.45"
                      />
                    );
                  }
                  return (
                    <circle
                      key={`f-${i}`}
                      cx={px}
                      cy={py}
                      r={b.active ? '2.8' : '2.3'}
                      fill={b.active ? '#ffdf6b' : '#7aff8c'}
                      stroke="#f4fff7"
                      strokeWidth="0.55"
                    />
                  );
                })}
              </svg>
            </div>
          </div>

          {whisperText && (
            <div
              data-testid="hud-whisper"
              data-whisper-kind={hud.whisperKind}
              className={
                isKeyWhisper
                  ? 'max-w-[min(430px,46vw)]'
                  : 'max-w-[min(320px,36vw)]'
              }
            >
              <div
                className={`hc-panel dew-reveal rounded-2xl rounded-bl-sm bg-[#0a0d1d]/52 font-hand text-[#eef4ff] drop-shadow-md flex items-start gap-2.5 ${
                  isKeyWhisper
                    ? 'border-2 border-[#ffdf70]/80 px-4 py-3 text-base sm:text-xl leading-snug shadow-[0_0_28px_rgba(255,216,102,0.28)]'
                    : 'border border-[#89ceff]/38 px-3.5 py-2 text-sm sm:text-lg leading-tight shadow-[0_8px_22px_rgba(8,7,20,0.48)]'
                }`}
                style={{ textShadow: '0 1px 6px rgba(0, 0, 0, 0.95), 0 0 12px rgba(4, 6, 16, 0.78)' }}
              >
                {isKeyWhisper && (
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#ffdf70]/70 bg-[#2a210f]/65 text-[#ffe48c]"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 3l2.4 5.2L20 9.1l-4 4 1 5.6L12 16l-5 2.7 1-5.6-4-4 5.6-.9L12 3z" />
                    </svg>
                  </span>
                )}
                <div>
                  <span
                    className={`font-sans text-[11px] font-semibold uppercase tracking-[0.08em] ${
                      isKeyWhisper ? 'text-[#ffdf70]' : 'text-[#89ceff]'
                    }`}
                  >
                    {speakerLabel}:{' '}
                  </span>
                  <span>{whisperText}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

