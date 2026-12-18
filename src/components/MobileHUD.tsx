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
  WorldPromptData,
} from '../game/types';
import { playUiBarkWhisper, playUiSilkClick } from '../game/uiAudio';
import { ALL_PATTERN_MODES, PatternGlyphSvg } from './PatternGlyphSvg';
import { SilkBar } from './SilkBar';
import { WorldPrompt } from './WorldPrompt';

interface MobileHUDProps {
  hud: HudSnapshot;
  settings: UserSettings;
  worldPrompt: WorldPromptData | null;
  isFullscreen: boolean;
  onMove: (x: number, y: number) => void;
  onSelectMode: (mode: PatternShape) => void;
  onWeave: () => void;
  onHarvest: () => void;
  onJump: () => void;
  onDash: () => void;
  onGrapple: () => void;
  onEcho: () => void;
  onReleaseWasp?: () => void;
  onRepairSail?: () => void;
  onChooseUnderhiveEnding?: (choice: 'pact' | 'seal') => void;
  onToggleMute: () => void;
  onPause: () => void;
  onOpenSettings: () => void;
  onToggleFullscreen: () => void;
  onReturnToTitle: () => void;
  onToggleGuideMode: () => void;
}

const SHATTER_VECTORS: [number, number][] = [
  [-14, -12],
  [12, -16],
  [-10, 12],
  [14, 10],
];

/** Dedicated radial-web/spool icon so the primary Weave button is visually distinct from Pattern Selector */
const WeaveSpoolSvg: React.FC<{ className?: string }> = ({
  className = 'h-7 w-7',
}) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="14" cy="14" r="10.5" strokeOpacity="0.45" />
    <circle cx="14" cy="14" r="6" strokeOpacity="0.72" />
    <path d="M14 2.5V25.5M2.5 14H25.5M5.9 5.9L22.1 22.1M22.1 5.9L5.9 22.1" strokeOpacity="0.55" />
    <circle cx="14" cy="14" r="2.2" fill="currentColor" stroke="none" />
  </svg>
);

/** Dedicated snare/fly-catch icon for the Gather/Catch primary state */
const HarvestFlySvg: React.FC<{ className?: string }> = ({
  className = 'h-7 w-7',
}) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <ellipse cx="14" cy="16" rx="4" ry="5.2" fill="currentColor" fillOpacity="0.22" />
    <path d="M10.2 12.5C5 7 3.5 12.5 9.5 14.5M17.8 12.5C23 7 24.5 12.5 18.5 14.5" />
    <circle cx="14" cy="9.2" r="2" fill="currentColor" stroke="none" />
  </svg>
);

export const MobileHUD: React.FC<MobileHUDProps> = React.memo(({
  hud,
  settings,
  worldPrompt,
  isFullscreen,
  onMove,
  onSelectMode,
  onWeave,
  onHarvest,
  onJump,
  onDash,
  onGrapple,
  onEcho,
  onReleaseWasp,
  onRepairSail,
  onChooseUnderhiveEnding,
  onToggleMute,
  onPause,
  onOpenSettings,
  onToggleFullscreen,
  onReturnToTitle,
  onToggleGuideMode,
}) => {
  const t = getTranslations(hud.language);
  const rtl = isRtlLanguage(hud.language);
  const echoKey = formatInputCode(settings.bindings.echo[0] || 'KeyG');

  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [radarOpen, setRadarOpen] = useState(false);
  const [questOpen, setQuestOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [switchKey, setSwitchKey] = useState<number | null>(null);
  const [shatteredSlot, setShatteredSlot] = useState<number | null>(null);
  const [silkDamaged, setSilkDamaged] = useState(false);
  const [dismissedWhisperKey, setDismissedWhisperKey] = useState<string>('');

  const prevModeRef = useRef<PatternShape>(hud.selectedMode);
  const prevComposureRef = useRef(hud.composure);
  const prevSilkRef = useRef(hud.silk);
  const prevWhisperKeyRef = useRef<string>('');
  const stickRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const swipeStartX = useRef<number | null>(null);

  useEffect(() => {
    if (hud.selectedMode !== prevModeRef.current) {
      prevModeRef.current = hud.selectedMode;
      const k = Date.now();
      setSwitchKey(k);
      const timer = setTimeout(() => {
        setSwitchKey((cur) => (cur === k ? null : cur));
      }, 480);
      return () => clearTimeout(timer);
    }
  }, [hud.selectedMode]);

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

  useEffect(() => {
    return () => {
      onMove(0, 0);
    };
  }, [onMove]);

  const whisperText = useMemo(
    () => formatWhisperText(hud.language, hud.whisperId, hud.whisperParams),
    [hud.language, hud.whisperId, hud.whisperParams],
  );
  const whisperKey = useMemo(
    () => `${hud.whisperId}:${JSON.stringify(hud.whisperParams || {})}`,
    [hud.whisperId, hud.whisperParams],
  );
  const speakerLabel = t.speakers[hud.whisperSpeaker];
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

  useEffect(() => {
    if (whisperText && whisperKey !== prevWhisperKeyRef.current) {
      prevWhisperKeyRef.current = whisperKey;
      setDismissedWhisperKey('');
      playUiBarkWhisper();
    }
  }, [whisperKey, whisperText]);

  const showWhisper = Boolean(whisperText) && dismissedWhisperKey !== whisperKey;

  const chapterText = t.chapters[hud.chapter];
  const objectiveDetail = chapterText.detail
    .replace('{silk}', String(hud.silk))
    .replace('{count}', String(hud.greatStrandsDone));
  const zoneLabel = t.zones[hud.zone] || hud.zone;
  const activeFromText =
    (hud.activeThreadFromId && t.anchors[hud.activeThreadFromId]) ||
    hud.activeThreadFromLabel ||
    '';

  const waspAlertText =
    hud.waspState !== 'absent' && hud.waspState !== 'departed'
      ? t.waspAlerts[hud.waspState]
      : '';
  const isKeyWhisper =
    hud.whisperKind === 'unlock' || hud.whisperKind === 'chapter';
  const compassLabel = hud.ch3Compass
    ? t.ch3CompassTargets[hud.ch3Compass.targetKind]
    : undefined;
  const pantryText =
    hud.chapter === 'ch3_great_pattern'
      ? t.ch3PantryCounter.replace('{silk}', String(hud.silk))
      : undefined;

  const fearOpacity = settings.reducedEffects
    ? Math.min(0.28, (hud.fear / 100) * 0.28)
    : Math.min(0.58, (hud.fear / 100) * 0.58);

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

  const maxR = 34;
  const updateFromClient = (clientX: number, clientY: number) => {
    const el = stickRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnobOffset({ x: dx, y: dy });
    onMove(dx / maxR, -dy / maxR);
  };

  const handleDrawerSwipeStart = (clientX: number) => {
    swipeStartX.current = clientX;
  };

  const handleDrawerSwipeEnd = (clientX: number) => {
    if (swipeStartX.current === null) return;
    const dx = clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (dx < -22) {
      playUiSilkClick();
      setDrawerOpen(true);
    } else if (dx > 22) {
      playUiSilkClick();
      setDrawerOpen(false);
    }
  };

  const dewStepsDone =
    Number(hud.dewQuest.fatbellyTriangle) +
    Number(hud.dewQuest.nimbleStar) +
    Number(hud.dewQuest.greenieCircle);

  const isHarvestAction = hud.canHarvestFly;

  const mobileWorldPrompt: WorldPromptData | null = worldPrompt
    ? {
        ...worldPrompt,
        text: worldPrompt.text.replace(/^\[[^\]]+\]\s*/, ''),
      }
    : null;

  const radarSvg = (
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
        if (b.kind === 'boss') {
          return (
            <g key={`mboss-${i}`} transform={`translate(${px}, ${py})`}>
              <circle r="8" fill="rgba(255, 86, 118, 0.35)" />
              <polygon points="0,-5.5 5.5,0 0,5.5 -5.5,0" fill="#ff5a7a" stroke="#fff2f5" strokeWidth="0.9" />
            </g>
          );
        }
        if (b.kind === 'shard') {
          return (
            <polygon
              key={`msh-${i}`}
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
              key={`md-${i}`}
              points={`${px},${py - 3.8} ${px + 3.8},${py} ${px},${py + 3.8} ${px - 3.8},${py}`}
              fill="#ffd454"
              stroke="#fff6d1"
              strokeWidth="0.6"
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
  );

  return (
    <div
      data-testid="mobile-hud"
      dir={rtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-10 pointer-events-none select-none"
    >
      {/* Guaranteed Non-Skippable Chapter 2 -> Chapter 3 Transition Banner */}
      {hud.chapterBanner && (
        <div
          data-testid="chapter-transition-banner"
          role="status"
          aria-live="assertive"
          className="fixed inset-0 z-40 flex items-center justify-center p-3 pointer-events-none"
        >
          <div className="hc-panel dew-reveal w-full max-w-md rounded-2xl border-2 border-[#ffdf70]/85 bg-[#090d1f]/95 p-4 shadow-[0_0_45px_rgba(112,242,255,0.28),0_18px_40px_rgba(0,0,0,0.9)]">
            <div className="text-center font-display text-base font-bold text-[#eef6ff]">
              {t.ch2BannerTitle}
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#6cc997]/65 bg-[#102924]/92 px-3 py-2.5">
              <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0 text-[#9effdb]" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 27C10 21 15 16 21 10" strokeDasharray="3 2.5" />
                <path d="M21 10L25 6M25 6H18.5M25 6V12.5" />
                <circle cx="6.5" cy="25.5" r="2.5" fill="currentColor" stroke="none" />
              </svg>
              <div className="text-xs font-semibold text-[#b8ffe2] leading-snug">
                {t.ch2RewardTitle.replace('{k}', hud.chapterBanner.grappleKey)}
              </div>
            </div>
            <div className="mt-2.5 rounded-xl border border-[#70f2ff]/45 bg-[#0d1933]/90 px-3 py-2">
              <div className="font-display text-xs font-bold text-[#8ef2ff]">
                {t.ch2NextGoalTitle}
              </div>
              <div className="mt-0.5 text-[11px] leading-snug text-[#d9e9ff]">
                {t.ch2NextGoalSteps}
              </div>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1a2645]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#6cc997] via-[#70f2ff] to-[#ffdf70]"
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

      {/* Mobile Action Toast */}
      {settings.guideMode && hud.actionToast && !hud.chapterBanner && (
        <div
          data-testid="hud-action-toast"
          role="status"
          aria-live="polite"
          className="fixed top-[56px] left-1/2 -translate-x-1/2 z-40 max-w-[90vw] pointer-events-none"
        >
          <div className="dew-reveal hc-panel rounded-xl border-2 border-[#ffdf70]/85 bg-[#0e1528]/95 px-3 py-1.5 text-center text-xs font-bold text-[#fff3be] shadow-[0_0_20px_rgba(255,223,112,0.34)]">
            {t.actionToasts[hud.actionToast.id]
              .replace('{count}', String(hud.actionToast.count ?? 0))
              .replace('{total}', String(hud.actionToast.total ?? 6))}
          </div>
        </div>
      )}

      {/* Mobile Centered Teaching Overlay */}
      {settings.guideMode && hud.tutorialOverlay && !hud.chapterBanner && (
        <div
          data-testid="hud-tutorial-overlay"
          data-tutorial-id={hud.tutorialOverlay.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-[148px] left-1/2 -translate-x-1/2 z-40 w-[min(360px,90vw)] pointer-events-none"
        >
          <div className="dew-reveal hc-panel rounded-2xl border-2 border-[#ffdf70]/80 bg-[#080d1e]/95 px-4 py-3 text-center shadow-[0_0_28px_rgba(112,242,255,0.22),0_14px_32px_rgba(0,0,0,0.9)]">
            <div className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#ffdf70]">
              {t.speakers[hud.tutorialOverlay.speaker]}
            </div>
            <p className="mt-1 text-sm font-semibold leading-snug text-[#f2f7ff]">
              {t.tutorialOverlays[hud.tutorialOverlay.id].replace(
                '{k}',
                hud.tutorialOverlay.echoKey || echoKey,
              )}
            </p>
            <div className="mt-1.5 text-[10px] text-[#89ceff]/85">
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
            boxShadow: 'inset 0 0 95px rgba(232, 184, 91, 0.5)',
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

      {/* TOP ZONE: Safe-Area Perimeter Bar */}
      <div className="fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-1.5 px-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] pt-[max(0.5rem,env(safe-area-inset-top))] pointer-events-none">
        {/* TOP-LEFT: Compact Status ONLY (Silk + Composure) + Collapsible Minimap below */}
        <div className="flex flex-col items-start gap-1.5 pointer-events-none">
          <div className="hc-panel pointer-events-auto flex items-center gap-1.5 min-[430px]:gap-2 rounded-xl border border-[#89ceff]/25 bg-[#090c1a]/78 px-2 py-1 min-[430px]:px-2.5 min-[430px]:py-1.5 shadow-[0_6px_18px_rgba(4,5,14,0.65)]">
            <div className="w-[74px] min-[430px]:w-[96px] [&_div[data-testid='silk-bar']]:min-w-0">
              <SilkBar
                silk={hud.silk}
                maxSilk={hud.maxSilk}
                silkLabel={t.silkLabel}
                isDamaged={silkDamaged}
                reducedEffects={settings.reducedEffects}
              />
            </div>

            <div className="h-5 w-px bg-[#89ceff]/18" aria-hidden="true" />

            {/* Compact 3 Composure Droplets */}
            <div className="flex items-center gap-0.5 min-[430px]:gap-1" aria-label={t.composureLabel}>
              {Array.from({ length: hud.maxComposure }).map((_, idx) => {
                const full = idx < hud.composure;
                const trembling = full && hud.fear > 35 && !settings.reducedEffects;
                const shattering = shatteredSlot === idx;
                return (
                  <div key={idx} className="relative flex items-center justify-center">
                    <svg
                      viewBox="0 0 24 24"
                      className={`h-3.5 w-3.5 min-[430px]:h-4 min-[430px]:w-4 transition-all duration-200 ${
                        trembling ? 'silk-tremor' : full ? 'ui-breathe' : 'opacity-40'
                      }`}
                      aria-hidden="true"
                    >
                      <path
                        d="M12 2.5 C15.2 6.2 19.5 8.8 19.5 13 C19.5 17.5 16.2 21 12 21 C7.8 21 4.5 17.5 4.5 13 C4.5 8.8 8.8 6.2 12 2.5 Z"
                        fill={full ? 'rgba(137, 206, 255, 0.34)' : 'rgba(18, 16, 36, 0.7)'}
                        stroke={full ? '#dce6f5' : '#526282'}
                        strokeWidth="1.5"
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

          {/* Collapsible Radar/Minimap directly under Top-Left Silk status */}
          <div className="pointer-events-auto flex flex-col items-start gap-1">
            {radarOpen ? (
              <button
                type="button"
                tabIndex={-1}
                data-testid="hud-web-radar"
                aria-label={t.radarTitle}
                title={t.radarTitle}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  playUiSilkClick();
                  setRadarOpen(false);
                }}
                className={`hc-panel relative flex h-[78px] w-[78px] items-center justify-center overflow-hidden rounded-full border p-1 shadow-[0_8px_22px_rgba(4,6,18,0.75)] ${
                  hud.waspAlertLevel > 0.55 && !settings.reducedEffects
                    ? 'silk-tremor border-[#ff9d5c]/75'
                    : 'border-[#6ee0ff]/45'
                }`}
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(28, 36, 70, 0.86) 0%, rgba(12, 16, 36, 0.9) 100%)',
                }}
              >
                {radarSvg}
              </button>
            ) : (
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-radar-toggle"
                aria-expanded={false}
                aria-label={t.radarTitle}
                title={t.radarTitle}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  playUiSilkClick();
                  setRadarOpen(true);
                }}
                className={`flex h-8 w-8 items-center justify-center rounded-full border bg-[#0c1124]/75 shadow-[0_4px_14px_rgba(4,5,16,0.65)] active:scale-95 ${
                  hud.waspAlertLevel > 0.45
                    ? 'border-[#ff9d5c]/80 text-[#ffba80]'
                    : 'border-[#89ceff]/35 text-[#89ceff]'
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <circle cx="12" cy="12" r="8.5" strokeOpacity="0.65" />
                  <circle cx="12" cy="12" r="4.5" strokeOpacity="0.5" />
                  <path d="M12 3.5V20.5M3.5 12H20.5" strokeOpacity="0.35" />
                  <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
                  {hud.waspAlertLevel > 0.35 && (
                    <circle cx="16.5" cy="7.5" r="2" fill="#ff6646" stroke="none" />
                  )}
                </svg>
              </button>
            )}
          </div>

          {(hud.actId === 'greenhouse' ||
            hud.actId === 'underhive' ||
            hud.actId === 'memory' ||
            hud.actId === 'winter') && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-lg border border-[#89ceff]/25 bg-[#090c1c]/82 px-2 py-0.5 text-[10px]">
              {hud.actId === 'greenhouse' && (
                <>
                  <span className="font-mono-num text-[#89f0ff]">
                    {t.ghPrismsLabel}: {hud.greenhouseState.prismsAligned.filter(Boolean).length}/3
                  </span>
                  {hud.greenhouseState.verzilClueFound && (
                    <span className="text-[#ffe3a0]">{t.ghClueFoundTag}</span>
                  )}
                </>
              )}
              {hud.actId === 'underhive' && (
                <>
                  <span className="font-mono-num text-[#9ee0ff]">
                    {t.uhVentsLabel}: {hud.underhiveState.ventsMuffled.filter(Boolean).length}/3
                  </span>
                  <span className="font-mono-num text-[#f5b48a]">
                    {Math.round(hud.underhiveState.queenCalmProgress * 100)}%
                  </span>
                  {hud.underhiveState.queenCalmProgress >= 1 &&
                    !hud.underhiveState.completed &&
                    onChooseUnderhiveEnding && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          tabIndex={-1}
                          data-testid="uh-choice-pact"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            playUiSilkClick();
                            onChooseUnderhiveEnding('pact');
                          }}
                          className="rounded border border-[#6cc997]/75 bg-[#123328]/92 px-1.5 py-0.5 font-semibold text-[#b8ffe2]"
                        >
                          {t.uhPactBtn}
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
                          className="rounded border border-[#89ceff]/70 bg-[#142240]/92 px-1.5 py-0.5 font-semibold text-[#dcebff]"
                        >
                          {t.uhSealBtn}
                        </button>
                      </div>
                    )}
                </>
              )}
              {hud.actId === 'memory' && (
                <span className="font-mono-num text-[#9effdb]">
                  {t.memTrialsLabel}: {hud.memoryState.dualEchoStacks}/4
                </span>
              )}
              {hud.actId === 'winter' && (
                <>
                  <span
                    className={`font-mono-num ${
                      hud.winterState.frostLevel >= 0.72 ? 'text-[#ffaec4]' : 'text-[#9ce3ff]'
                    }`}
                  >
                    {t.winFrostLabel}: {Math.round(hud.winterState.frostLevel * 100)}%
                  </span>
                  <span className="font-mono-num text-[#ffd990]">
                    {t.winBraziersLabel}: {hud.winterState.braziersLit.filter(Boolean).length}/3
                  </span>
                  <span className="font-mono-num text-[#b8f0ff]">
                    {t.winCrownStarsLabel}: {hud.winterState.crownStarsWoven.filter(Boolean).length}/4
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {/* TOP-RIGHT: Icon-Only Menu & Utility Controls (NO [Tab] 1/6 clutter) */}
        <div className="flex items-center justify-end gap-1 min-[430px]:gap-1.5 shrink-0 pointer-events-auto">
          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-guide-toggle"
            aria-pressed={settings.guideMode}
            data-guide-mode={settings.guideMode ? 'on' : 'off'}
            aria-label={`${t.guideModeBtn}: ${settings.guideMode ? t.guideModeOnTag : t.guideModeOffTag}`}
            title={t.guideModeDesc}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onToggleGuideMode();
            }}
            className={`moth-wing-panel flex h-7 w-7 min-[430px]:h-8 min-[430px]:w-8 items-center justify-center active:scale-95 transition-transform ${
              settings.guideMode
                ? 'border-[#ffdf70]/75 text-[#ffdf70]'
                : 'text-[#8ca3c4] opacity-75 hover:border-[#89ceff]/50'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 min-[430px]:h-4 min-[430px]:w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M9 18h6" />
              <path d="M10 22h4" />
              <path d="M12 2a7 7 0 0 0-4 12.7c.7.5 1.2 1.4 1.3 2.3h5.4c.1-.9.6-1.8 1.3-2.3A7 7 0 0 0 12 2z" />
            </svg>
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-journal-toggle"
            aria-expanded={journalOpen}
            aria-label={t.journalToggleBtn}
            title={t.journalToggleBtn}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              setJournalOpen((prev) => !prev);
            }}
            className={`moth-wing-panel flex h-7 w-7 min-[430px]:h-8 min-[430px]:w-8 items-center justify-center active:scale-95 transition-transform ${
              journalOpen
                ? 'border-[#6cc997]/75 text-[#6cc997]'
                : 'text-[#dce6f5] hover:border-[#89ceff]/60'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 min-[430px]:h-4 min-[430px]:w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-menu-btn"
            aria-label={t.mainMenuBtn}
            title={t.mainMenuBtn}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onReturnToTitle();
            }}
            className="moth-wing-panel flex h-7 w-7 min-[430px]:h-8 min-[430px]:w-8 items-center justify-center text-[#dce6f5] active:scale-95 transition-transform"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 min-[430px]:h-4 min-[430px]:w-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <path d="M3 10.5L12 3l9 7.5" />
              <path d="M5 9.5V20h14V9.5" />
            </svg>
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-settings-btn"
            aria-label={t.settingsBtn}
            title={t.settingsBtn}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onOpenSettings();
            }}
            className="moth-wing-panel flex h-7 w-7 min-[430px]:h-8 min-[430px]:w-8 items-center justify-center text-[#dce6f5] active:scale-95 transition-transform"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 min-[430px]:h-4 min-[430px]:w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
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
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onToggleFullscreen();
            }}
            className="moth-wing-panel flex h-7 w-7 min-[430px]:h-8 min-[430px]:w-8 items-center justify-center text-[#dce6f5] active:scale-95 transition-transform"
          >
            {isFullscreen ? (
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 min-[430px]:h-4 min-[430px]:w-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 min-[430px]:h-4 min-[430px]:w-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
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
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onToggleMute();
            }}
            className="moth-wing-panel flex h-7 w-7 min-[430px]:h-8 min-[430px]:w-8 items-center justify-center text-[#dce6f5] active:scale-95 transition-transform"
          >
            {hud.muted ? (
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 min-[430px]:h-4 min-[430px]:w-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="22" y1="9" x2="16" y2="15" />
                <line x1="16" y1="9" x2="22" y2="15" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 min-[430px]:h-4 min-[430px]:w-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              </svg>
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-pause-btn"
            aria-label={t.pauseShortBtn}
            title={t.pauseShortBtn}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onPause();
            }}
            className="moth-wing-panel flex h-7 w-7 min-[430px]:h-8 min-[430px]:w-8 items-center justify-center text-[#dce6f5] active:scale-95 transition-transform"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 min-[430px]:h-4 min-[430px]:w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <line x1="9" y1="5" x2="9" y2="19" />
              <line x1="15" y1="5" x2="15" y2="19" />
            </svg>
          </button>
        </div>
      </div>

      {/* TOP-CENTER FLEXBOX DIALOGUE (z-50): Renders ONLY when active, clears portrait top bar + radar button */}
      {(showWhisper || (settings.guideMode && !worldPrompt?.visible && hud.activeThreadFromLabel)) && (
        <div className="fixed inset-x-0 top-[max(0.5rem,env(safe-area-inset-top))] z-50 flex flex-col items-center gap-1.5 px-3 pointer-events-none">
          {showWhisper && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-whisper"
              data-whisper-kind={hud.whisperKind}
              onClick={() => setDismissedWhisperKey(whisperKey)}
              className={`pointer-events-auto mt-[86px] min-[560px]:mt-0 hc-panel dew-reveal rounded-2xl bg-[#0b0d1f]/95 text-center font-hand text-[#dce6f5] active:scale-98 ${
                isKeyWhisper
                  ? 'max-w-[min(360px,92vw)] border-2 border-[#ffdf70]/80 px-4 py-2.5 text-base leading-snug shadow-[0_0_24px_rgba(255,216,102,0.34)]'
                  : 'max-w-[min(340px,88vw)] min-[560px]:max-w-[min(340px,44vw)] border border-[#89ceff]/42 px-3.5 py-2 text-sm leading-tight shadow-[0_10px_28px_rgba(4,5,16,0.82)]'
              }`}
              style={{ textShadow: '0 1px 6px rgba(0, 0, 0, 0.92)' }}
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
            </button>
          )}

          {settings.guideMode && !worldPrompt?.visible && hud.activeThreadFromLabel && (
            <div
              data-testid="hud-action-prompt"
              className="max-w-[min(340px,88vw)] pointer-events-none"
            >
              <div className="dew-reveal hc-panel rounded-full border border-[#89ceff]/45 bg-[#0b0e1f]/90 px-3 py-1 text-[11px] text-[#eef4ff] text-center">
                {formatPromptText(t.promptThreadActive, {
                  anchor: activeFromText,
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3D World-Space Projected Action Prompt (clean mobile text without desktop keycaps) */}
      <WorldPrompt prompt={settings.guideMode ? mobileWorldPrompt : null} uiScale={settings.uiScale} />

      {/* Mobile Journal Drawer (z-[70]) */}
      {journalOpen && (
        <aside
          data-testid="hud-journal-drawer"
          className={`dew-reveal moth-wing-panel pointer-events-auto fixed top-[max(3.5rem,calc(env(safe-area-inset-top)+2.75rem))] ${
            rtl ? 'left-3' : 'right-3'
          } z-[70] max-h-[68vh] w-[min(330px,90vw)] overflow-y-auto p-4`}
        >
          <div className="flex items-center justify-between border-b border-[#89ceff]/18 pb-2">
            <span className="font-display text-lg font-semibold text-[#eef4ff]">
              {t.tabJournal}{' '}
              <span className="font-mono-num text-xs text-[#6cc997]">
                {unlockedLoreCount}/{LORE_ENTRY_IDS.length}
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                playUiSilkClick();
                setJournalOpen(false);
              }}
              className="btn-jelly rounded-full border border-[#89ceff]/25 px-2.5 py-0.5 text-[11px] text-[#dce6f5]"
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
              {hud.echoQuest.completed ? '✓' : '○'} {t.echoQuestStep} (
              {hud.echoQuest.luresCount}/{hud.echoQuest.goalLures})
            </div>
            <div className="mt-1 text-[11px] text-[#8ca4c7]">
              {t.echoQuestRewardHint}
            </div>
          </div>

          <div className="mt-3 rounded-xl border border-[#89ceff]/18 bg-[#0d0c1d]/65 p-3">
            <div className="flex items-center justify-between text-[10px] tracking-[0.14em] text-[#89ceff] uppercase">
              <span>{t.greatPatternsTitle}</span>
              <span className="font-mono-num text-[#6cc997]">
                {t.patternMemoryLabel}: {hud.patternMemoryTotal}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-1 gap-1 text-[11px]">
              {hud.greatPatterns.map((done, idx) => (
                <div key={idx} className={done ? 'text-[#6cc997]' : 'text-[#8ea6c7]'}>
                  {done ? '✓' : '○'} {t.greatPatternNames[idx]}
                </div>
              ))}
            </div>
          </div>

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
                      ? 'border-[#e8b85b]/28 bg-[#161228]/75'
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

          <div className="mt-3 space-y-2" data-testid="mobile-expansion-chronicles">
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

      {/* BOTTOM-LEFT THUMB ZONE: Collapsible Quest Pill ABOVE Compact Semi-Transparent Thumbstick */}
      <div className="fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] left-[max(0.875rem,env(safe-area-inset-left))] z-20 flex flex-col items-start gap-2 pointer-events-none">
        {/* Live Stealth / Wasp micro-tag above Quest Pill only when triggered */}
        {(hud.hiddenInNettle || hud.onSilkBridge || Boolean(waspAlertText)) && (
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#89ceff]/25 bg-[#090c1c]/82 px-2 py-0.5 text-[10px] font-medium">
            {hud.hiddenInNettle && (
              <span className="text-[#6cc997]">{t.hiddenInNettle}</span>
            )}
            {hud.onSilkBridge && (
              <span className="text-[#89ceff]">{t.silkBridgeTag}</span>
            )}
            {waspAlertText && (
              <span
                data-testid="hud-wasp-alert"
                className={
                  hud.waspState === 'dive'
                    ? 'text-[#f59273]'
                    : hud.waspState === 'investigate'
                      ? 'text-[#e8b85b]'
                      : 'text-[#9ec5ff]'
                }
              >
                {waspAlertText}
              </span>
            )}
          </div>
        )}

        {/* Upward-expanding Quest Details Popover */}
        {questOpen && (
          <div
            data-testid="mobile-quest-popover"
            className="pointer-events-auto max-w-[min(248px,60vw)] rounded-xl border border-[#89ceff]/35 bg-[#0b0e1f]/94 p-2.5 shadow-[0_8px_24px_rgba(4,6,18,0.85)]"
          >
            <div className="flex items-center justify-between gap-2 text-[10px] font-medium text-[#8be3b5]">
              <span className="truncate">{zoneLabel}</span>
              <button
                type="button"
                onClick={() => setQuestOpen(false)}
                className="text-[#89ceff]"
                aria-label={t.closeBtn}
              >
                ✕
              </button>
            </div>
            {settings.guideMode && (
              <p className="mt-1 text-[11px] leading-snug text-[#d4e2f7]">
                {hud.chapter === 'ch3_great_pattern' && hud.ch3StepState
                  ? hud.ch3StepState.activeStep === 1
                    ? t.ch3Steps.step1
                        .replace('{count}', String(hud.ch3StepState.anchorsConnected))
                        .replace('{total}', String(hud.ch3StepState.anchorsTotal))
                    : hud.ch3StepState.activeStep === 2
                      ? t.ch3Steps.step2
                          .replace('{count}', String(hud.ch3StepState.bearingCount))
                          .replace('{total}', String(hud.ch3StepState.bearingTotal))
                      : hud.ch3StepState.step3Done
                        ? t.ch3Steps.step3Done
                        : t.ch3Steps.step3
                            .replace('{count}', String(hud.ch3StepState.silk))
                            .replace('{total}', String(hud.ch3StepState.silkGoal))
                  : objectiveDetail}
              </p>
            )}
            {hud.chapter === 'ch3_great_pattern' && (
              <div className="mt-1.5 flex flex-col gap-1 text-[10px]">
                {pantryText && (
                  <span data-testid="ch3-pantry-counter" className="font-mono-num font-semibold text-[#ffe899]">
                    {pantryText}
                  </span>
                )}
                {settings.guideMode && hud.ch3Compass && compassLabel && (
                  <div data-testid="ch3-compass" className="flex items-center gap-1 text-[#8ef2ff]">
                    <svg
                      viewBox="0 0 20 20"
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ transform: `rotate(${hud.ch3Compass.bearingDeg}deg)` }}
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <polygon points="10,2 15.5,16 10,13 4.5,16" />
                    </svg>
                    <span className="truncate">{compassLabel}</span>
                    <span className="font-mono-num text-[#ffe899]">
                      {hud.ch3Compass.distanceM}{t.waspDistUnit}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Compact Tap-to-Expand Quest Pill */}
        <button
          type="button"
          tabIndex={-1}
          data-testid="mobile-quest-pill"
          aria-expanded={questOpen}
          onClick={(e) => {
            e.stopPropagation();
            e.currentTarget.blur();
            playUiSilkClick();
            setQuestOpen((prev) => !prev);
          }}
          className="pointer-events-auto flex max-w-[min(220px,54vw)] items-center gap-1.5 rounded-full border border-[#89ceff]/30 bg-[#0b0e1f]/78 px-2.5 py-1 text-left shadow-[0_4px_14px_rgba(4,5,16,0.65)] active:scale-98"
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#6cc997]" />
          <span className="truncate text-[11px] font-medium text-[#eef4ff]">
            {settings.guideMode && hud.chapter === 'ch3_great_pattern' && hud.ch3StepState
              ? hud.ch3StepState.activeStep === 1
                ? t.ch3Steps.step1
                    .replace('{count}', String(hud.ch3StepState.anchorsConnected))
                    .replace('{total}', String(hud.ch3StepState.anchorsTotal))
                : hud.ch3StepState.activeStep === 2 && hud.ch3Compass && compassLabel
                  ? `${compassLabel} (${hud.ch3Compass.distanceM}${t.waspDistUnit})`
                  : hud.ch3StepState.step3Done
                    ? t.ch3Steps.step3Done
                    : t.ch3Steps.step3
                        .replace('{count}', String(hud.ch3StepState.silk))
                        .replace('{total}', String(hud.ch3StepState.silkGoal))
              : settings.guideMode && hud.chapter === 'ch3_great_pattern' && hud.ch3Compass && compassLabel
                ? `${compassLabel} (${hud.ch3Compass.distanceM}${t.waspDistUnit})`
                : chapterText.title}
          </span>
          <span className="text-[10px] text-[#89ceff]">
            {questOpen ? '▾' : '▴'}
          </span>
        </button>

        {/* Compact, Semi-Transparent Virtual Thumbstick (w-24 h-24) */}
        <div className="pointer-events-auto touch-none">
          <div
            ref={stickRef}
            data-testid="mobile-thumbstick"
            onPointerDown={(e) => {
              e.stopPropagation();
              activePointerId.current = e.pointerId;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateFromClient(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (activePointerId.current !== e.pointerId) return;
              e.stopPropagation();
              updateFromClient(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              if (activePointerId.current !== e.pointerId) return;
              e.stopPropagation();
              activePointerId.current = null;
              setKnobOffset({ x: 0, y: 0 });
              onMove(0, 0);
            }}
            onPointerCancel={(e) => {
              if (activePointerId.current !== e.pointerId) return;
              activePointerId.current = null;
              setKnobOffset({ x: 0, y: 0 });
              onMove(0, 0);
            }}
            className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/30 bg-white/15 opacity-70 transition-opacity active:opacity-95"
            aria-label="Movement thumbstick"
          >
            <div className="pointer-events-none absolute inset-2.5 rounded-full border border-dashed border-white/25" />
            <div
              className="h-10 w-10 rounded-full border border-white/70 bg-[#89ceff]/35 shadow-[0_0_12px_rgba(137,206,255,0.35)]"
              style={{
                transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
              }}
            />
          </div>
        </div>
      </div>

      {/* RIGHT EDGE: Swipeable Secondary Abilities Drawer (Jump, Dodge, Grapple) */}
      <div
        data-testid="mobile-swipe-drawer"
        onTouchStart={(e) => {
          if (e.touches[0]) handleDrawerSwipeStart(e.touches[0].clientX);
        }}
        onTouchEnd={(e) => {
          if (e.changedTouches[0]) handleDrawerSwipeEnd(e.changedTouches[0].clientX);
        }}
        className={`fixed right-0 bottom-[168px] z-20 flex items-center pointer-events-none transition-transform duration-300 ease-out ${
          drawerOpen ? 'translate-x-0' : 'translate-x-[calc(100%-30px)]'
        }`}
      >
        <button
          type="button"
          tabIndex={-1}
          data-testid="mobile-drawer-toggle"
          aria-expanded={drawerOpen}
          aria-label={t.abilitiesMenuLabel}
          onClick={(e) => {
            e.stopPropagation();
            e.currentTarget.blur();
            playUiSilkClick();
            setDrawerOpen((prev) => !prev);
          }}
          className="pointer-events-auto flex h-12 w-[30px] items-center justify-center rounded-l-2xl border border-r-0 border-[#89ceff]/38 bg-[#121633]/88 text-[#89ceff] shadow-[-4px_4px_16px_rgba(5,6,18,0.68)]"
        >
          <span className="text-sm font-bold leading-none">
            {drawerOpen ? '›' : '‹'}
          </span>
        </button>

        <div
          className={`hc-panel moth-wing-panel flex items-center gap-2 rounded-l-2xl rounded-r-none border-r-0 px-2.5 py-2 shadow-[0_8px_24px_rgba(4,5,16,0.8)] transition-opacity duration-200 ${
            drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          <button
            type="button"
            tabIndex={-1}
            onPointerDown={(e) => {
              e.stopPropagation();
              playUiSilkClick();
              onJump();
            }}
            className="btn-jelly flex h-11 w-11 items-center justify-center rounded-full border border-[#cde2ff]/55 bg-[#1b2f54]/92 text-[11px] font-semibold text-[#eef4ff] active:scale-95"
          >
            {t.jumpBtnLabel}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onPointerDown={(e) => {
              e.stopPropagation();
              playUiSilkClick();
              onDash();
            }}
            className={`btn-jelly flex h-11 w-11 items-center justify-center rounded-full border text-[11px] font-semibold active:scale-95 ${
              hud.dashCooldownSec > 0
                ? 'border-[#6d85a8]/35 bg-[#0c1422]/82 text-[#7892b5]'
                : hud.waspState === 'dive'
                  ? 'border-[#ff8e6b]/85 bg-[#361712]/94 text-[#ffd8cc]'
                  : 'border-[#89ceff]/48 bg-[#13223e]/92 text-[#dcebff]'
            }`}
          >
            {hud.dashCooldownSec > 0 ? `${hud.dashCooldownSec}s` : t.dashBtnLabel}
          </button>

          {hud.hasGrapple && (
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={(e) => {
                e.stopPropagation();
                playUiSilkClick();
                onGrapple();
              }}
              className="btn-jelly flex h-11 w-11 items-center justify-center rounded-full border border-[#6cc997]/60 bg-[#112f2a]/92 text-[11px] font-semibold text-[#9effdb] active:scale-95"
            >
              {t.grappleBtnLabel}
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            data-testid="mobile-echo-btn"
            onPointerDown={(e) => {
              e.stopPropagation();
              playUiSilkClick();
              onEcho();
            }}
            className={`btn-jelly flex h-11 w-11 items-center justify-center rounded-full border text-[11px] font-semibold active:scale-95 ${
              hud.echoActive
                ? 'border-[#7ce8ff]/85 bg-[#113a47]/94 text-[#d6fbff]'
                : hud.echoCooldownSec > 0 || hud.silk < hud.echoCost
                  ? 'border-[#6d85a8]/35 bg-[#0c1422]/82 text-[#7892b5]'
                  : 'border-[#7ce8ff]/52 bg-[#11233e]/92 text-[#bceaff]'
            }`}
          >
            {hud.echoActive
              ? `${hud.echoRemainingSec.toFixed(0)}s`
              : hud.echoCooldownSec > 0
                ? `${hud.echoCooldownSec}s`
                : t.echoBtnLabel}
          </button>

          {hud.snareUnlocked && onReleaseWasp && (
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={(e) => {
                e.stopPropagation();
                playUiSilkClick();
                onReleaseWasp();
              }}
              className="btn-jelly flex h-11 px-2.5 items-center justify-center rounded-full border border-[#f3c969]/65 bg-[#292011]/92 text-[10px] font-semibold text-[#ffe3a0] active:scale-95"
            >
              ❖
            </button>
          )}

          {hud.realm === 'sky' && hud.sailIntegrity < 0.92 && onRepairSail && (
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={(e) => {
                e.stopPropagation();
                playUiSilkClick();
                onRepairSail();
              }}
              className="btn-jelly flex h-11 px-2.5 items-center justify-center rounded-full border border-[#7ce8ff]/70 bg-[#122e3d]/92 text-[10px] font-semibold text-[#d6fbff] active:scale-95"
            >
              ✦
            </button>
          )}
        </div>
      </div>

      {/* BOTTOM-RIGHT THUMB ZONE: Distinct Small Pattern Button + Large Distinct Weave/Catch Button */}
      <div
        className={`fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] right-[max(0.875rem,env(safe-area-inset-right))] z-20 flex flex-col items-end gap-3 pointer-events-none transition-opacity duration-300 ${
          sheetOpen ||
          hud.nearAnchorLabel ||
          hud.canHarvestFly ||
          hud.canClosePattern ||
          hud.activeThreadFromLabel ||
          hud.gazeWebShape
            ? 'opacity-100'
            : 'opacity-85'
        }`}
      >
        {settings.guideMode && hud.ch2FightPromptVisible && (
          <div
            data-testid="ch2-fight-prompt"
            className="pointer-events-auto mb-1 max-w-[230px] rounded-xl border-2 border-[#ffdf70]/85 bg-[#1b150c]/92 px-2.5 py-1.5 text-right text-[11px] shadow-[0_0_18px_rgba(255,216,102,0.42)]"
          >
            <div className="font-semibold text-[#ffe899]">
              {t.ch2PromptDecoy.replace('{k}', '4')}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                playUiSilkClick();
                onEcho();
              }}
              className="mt-0.5 text-[10px] font-medium text-[#8ef2ff]"
            >
              {t.ch2PromptEcho.replace('{k}', 'Эхо')}
            </button>
          </div>
        )}

        {/* Pattern Switcher Button (w-12 h-12) with 4-dot selector badge */}
        <button
          type="button"
          tabIndex={-1}
          data-testid="mobile-pattern-sheet-btn"
          aria-expanded={sheetOpen}
          aria-label={t.patternWheelLabel}
          onClick={(e) => {
            e.stopPropagation();
            e.currentTarget.blur();
            playUiSilkClick();
            setSheetOpen((prev) => !prev);
          }}
          className={`btn-jelly pointer-events-auto relative flex h-12 w-12 items-center justify-center rounded-full border shadow-[0_6px_18px_rgba(6,8,20,0.78)] ${
            sheetOpen
              ? 'border-[#6cc997]/80 bg-[#15313a]/95 text-[#eef4ff]'
              : settings.guideMode &&
                  hud.recommendedPatterns.length > 0 &&
                  !hud.recommendedPatterns.includes(hud.selectedMode)
                ? 'border-[#ffdf70] bg-[#261d0e]/94 text-[#ffe899] shadow-[0_0_16px_rgba(255,216,102,0.5)]'
                : hud.gazeWebShape === hud.selectedMode
                  ? 'border-[#6cc997]/75 bg-[#172c46]/92 text-[#eef4ff]'
                  : 'border-[#89ceff]/50 bg-[#141b36]/88 text-[#dcebff]'
          }`}
        >
          <PatternGlyphSvg
            shape={hud.selectedMode}
            active
            className={`h-5 w-5 ${
              switchKey && !settings.reducedEffects
                ? 'silk-icon-pop'
                : hud.gazeWebShape === hud.selectedMode && !settings.reducedEffects
                  ? 'web-sync-pulse'
                  : ''
            }`}
          />
          {/* Subtle 2x2 grid badge indicating this button opens the 4-pattern switcher */}
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 grid grid-cols-2 gap-[2px] rounded-full border border-[#89ceff]/45 bg-[#0c1124] p-1"
          >
            <span className="h-1 w-1 rounded-full bg-[#89ceff]" />
            <span className="h-1 w-1 rounded-full bg-[#6cc997]" />
            <span className="h-1 w-1 rounded-full bg-[#eef4ff]" />
            <span className="h-1 w-1 rounded-full bg-[#e8b85b]" />
          </span>
        </button>

        {/* Primary Action Weave / Catch Button (w-20 h-20) with distinct Orb-Web / Fly icon */}
        <button
          type="button"
          tabIndex={-1}
          data-testid="mobile-primary-btn"
          onPointerDown={(e) => {
            e.stopPropagation();
            if (isHarvestAction) {
              onHarvest();
            } else {
              onWeave();
            }
          }}
          className={`btn-jelly pointer-events-auto flex h-20 w-20 flex-col items-center justify-center gap-0.5 rounded-full border-2 text-xs font-semibold tracking-wide shadow-[0_10px_28px_rgba(4,5,16,0.85)] active:scale-95 ${
            isHarvestAction
              ? 'border-[#e8b85b]/85 bg-[#332512]/94 text-[#ffe4a6]'
              : hud.nearAnchorLabel || hud.canClosePattern
                ? 'border-[#6cc997]/85 bg-[#12332c]/94 text-[#b8ffe2]'
                : 'border-[#89ceff]/60 bg-[#142242]/90 text-[#eef4ff]'
          }`}
        >
          {isHarvestAction ? (
            <HarvestFlySvg className="h-7 w-7" />
          ) : (
            <WeaveSpoolSvg className="h-7 w-7" />
          )}
          <span>{isHarvestAction ? t.harvestBtnLabel : t.weaveBtnLabel}</span>
        </button>
      </div>

      {/* MOBILE PATTERN SELECTOR BOTTOM SHEET (z-[60]) */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-[60] pointer-events-auto bg-black/55"
          onClick={() => setSheetOpen(false)}
        >
          <div
            data-testid="mobile-pattern-sheet"
            role="dialog"
            aria-label={t.patternWheelLabel}
            onClick={(e) => e.stopPropagation()}
            className="hc-panel fixed inset-x-0 bottom-0 z-[60] rounded-t-2xl border-t border-[#89ceff]/45 bg-[#0b0e1f]/96 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-14px_40px_rgba(0,0,0,0.85)]"
          >
            <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-[#89ceff]/40" />
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-lg font-semibold text-[#eef4ff]">
                {t.patternWheelLabel}
              </span>
              <button
                type="button"
                onClick={() => {
                  playUiSilkClick();
                  setSheetOpen(false);
                }}
                className="rounded-full border border-[#89ceff]/35 px-3 py-1 text-xs font-medium text-[#dce6f5]"
              >
                {t.closeBtn}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ALL_PATTERN_MODES.filter((m) => hud.unlockedModes.includes(m.id)).map((m) => {
                const active = hud.selectedMode === m.id;
                const isRecommended = settings.guideMode && hud.recommendedPatterns.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    data-mobile-pattern-item={m.id}
                    data-recommended={isRecommended ? 'true' : 'false'}
                    onClick={(e) => {
                      e.stopPropagation();
                      playUiSilkClick();
                      onSelectMode(m.id);
                      setSheetOpen(false);
                    }}
                    className={`flex min-h-[54px] w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-transform active:scale-98 ${
                      isRecommended
                        ? 'border-[#ffdf70] bg-[#261d0e] text-[#fff6d6] shadow-[0_0_16px_rgba(255,216,102,0.45)]'
                        : active
                          ? 'border-[#89ceff] bg-[#1b2c52] text-[#eef4ff]'
                          : 'border-[#89ceff]/22 bg-[#12162e] text-[#c2d4ea]'
                    }`}
                  >
                    <PatternGlyphSvg
                      shape={m.id}
                      active={active}
                      className="h-6 w-6 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold">
                        {t.patterns[m.id].label}
                      </div>
                      <div className="truncate text-[11px] text-[#9cb2cf]">
                        {t.patterns[m.id].hint}
                      </div>
                    </div>
                    {settings.colorblindMode && (
                      <span className="font-mono-num text-sm font-bold text-[#e8b85b]">
                        {m.cbSymbol}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
