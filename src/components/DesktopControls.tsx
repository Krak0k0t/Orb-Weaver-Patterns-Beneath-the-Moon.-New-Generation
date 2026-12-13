import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getTranslations, isRtlLanguage } from '../game/i18n';
import { formatInputCode } from '../game/settings';
import type { HudSnapshot, PatternShape, UserSettings } from '../game/types';
import { playUiLeafHover, playUiSilkClick } from '../game/uiAudio';
import { RADIAL_PATTERN_ORDER } from '../game/uiMath';
import { useAutoHide } from '../hooks/useAutoHide';
import { ALL_PATTERN_MODES, PatternGlyphSvg } from './PatternGlyphSvg';
import { RadialMenu } from './RadialMenu';

interface DesktopControlsProps {
  hud: HudSnapshot;
  settings: UserSettings;
  dockHighlighted: boolean;
  inputSuspended: boolean;
  onSelectMode: (mode: PatternShape) => void;
  onTriggerPattern: () => void;
  onRadialActiveChange: (active: boolean) => void;
  onWeave: () => void;
  onHarvest: () => void;
  onJump: () => void;
  onDash: () => void;
  onGrapple: () => void;
  onEcho: () => void;
  onReleaseWasp?: () => void;
  onRepairSail?: () => void;
}

const SPARK_VECTORS: [number, number][] = [
  [-18, -16],
  [0, -22],
  [18, -15],
  [-22, 4],
  [21, 5],
  [-12, 16],
  [14, 15],
];

export const DesktopControls: React.FC<DesktopControlsProps> = React.memo(({
  hud,
  settings,
  dockHighlighted,
  inputSuspended,
  onSelectMode,
  onTriggerPattern,
  onRadialActiveChange,
  onWeave,
  onHarvest,
  onJump,
  onDash,
  onGrapple,
  onEcho,
  onReleaseWasp,
  onRepairSail,
}) => {
  const t = getTranslations(hud.language);
  const rtl = isRtlLanguage(hud.language);

  const { isVisible: autoHideVisible, show: showDock } = useAutoHide(1500, false);

  const [switchBurst, setSwitchBurst] = useState<{
    mode: PatternShape;
    key: number;
  } | null>(null);
  const prevModeRef = useRef<PatternShape>(hud.selectedMode);

  // Radial menu state centered at mouse coordinates on Q / Tab press
  const [radialOpen, setRadialOpen] = useState(false);
  const [radialCenter, setRadialCenter] = useState<{ x: number; y: number }>({
    x: 640,
    y: 360,
  });
  const [hoveredSector, setHoveredSector] = useState<number | null>(null);
  const hoveredModeRef = useRef<PatternShape | null>(null);
  const pointerPosRef = useRef<{ x: number; y: number }>({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 640,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.5 : 360,
  });

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerPosRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  useEffect(() => {
    if (hud.screen === 'playing' && hud.actId !== 'act1') {
      showDock();
    }
  }, [hud.screen, hud.actId, showDock]);

  // Show auto-hide bottom-right bar when switching patterns via Digit1..Digit6
  useEffect(() => {
    if (hud.selectedMode !== prevModeRef.current) {
      prevModeRef.current = hud.selectedMode;
      showDock();
      const key = Date.now();
      setSwitchBurst({ mode: hud.selectedMode, key });
      const timer = setTimeout(() => {
        setSwitchBurst((cur) => (cur?.key === key ? null : cur));
      }, 520);
      return () => clearTimeout(timer);
    }
  }, [hud.selectedMode, showDock]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (hud.screen !== 'playing' || inputSuspended) return;

      if (
        e.code === 'Digit1' ||
        e.code === 'Digit2' ||
        e.code === 'Digit3' ||
        e.code === 'Digit4' ||
        (e.code === 'Digit5' && hud.unlockedModes.includes('fan')) ||
        e.code === 'Digit6'
      ) {
        showDock();
        return;
      }

      if ((e.code === 'KeyQ' || e.code === 'Tab') && !e.repeat) {
        e.preventDefault();
        const scale = settings.uiScale > 0 ? settings.uiScale : 1;
        setRadialCenter({
          x: Math.round(pointerPosRef.current.x / scale),
          y: Math.round(pointerPosRef.current.y / scale),
        });
        setHoveredSector(null);
        hoveredModeRef.current = null;
        setRadialOpen(true);
        onRadialActiveChange(true);
        playUiSilkClick();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if ((e.code === 'KeyQ' || e.code === 'Tab') && radialOpen) {
        e.preventDefault();
        const chosen = hoveredModeRef.current ?? hud.selectedMode;
        setRadialOpen(false);
        setHoveredSector(null);
        hoveredModeRef.current = null;
        onRadialActiveChange(false);
        onSelectMode(chosen);
        onTriggerPattern();
        showDock();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    hud.screen,
    hud.selectedMode,
    hud.unlockedModes,
    inputSuspended,
    radialOpen,
    settings.uiScale,
    onRadialActiveChange,
    onSelectMode,
    onTriggerPattern,
    showDock,
  ]);

  useEffect(() => {
    return () => {
      onRadialActiveChange(false);
    };
  }, [onRadialActiveChange]);

  const unlockedModesRef = useRef(hud.unlockedModes);
  unlockedModesRef.current = hud.unlockedModes;

  const handleRadialHover = useCallback((idx: number | null, mode: PatternShape | null) => {
    setHoveredSector(idx);
    hoveredModeRef.current =
      mode ??
      (idx !== null ? unlockedModesRef.current[idx] ?? RADIAL_PATTERN_ORDER[idx] ?? null : null);
  }, []);

  const handleRadialSelect = useCallback(
    (mode: PatternShape) => {
      playUiSilkClick();
      setRadialOpen(false);
      setHoveredSector(null);
      hoveredModeRef.current = null;
      onRadialActiveChange(false);
      onSelectMode(mode);
      onTriggerPattern();
      showDock();
    },
    [onRadialActiveChange, onSelectMode, onTriggerPattern, showDock],
  );

  const interactKey = formatInputCode(settings.bindings.interact[0] || 'KeyE');
  const harvestKey = formatInputCode(settings.bindings.harvest[0] || 'KeyF');
  const grappleKey = formatInputCode(settings.bindings.grapple[0] || 'KeyQ');
  const echoKey = formatInputCode(settings.bindings.echo?.[0] || 'KeyG');
  const jumpKey = formatInputCode(settings.bindings.jump[0] || 'Space');
  const dashKey = formatInputCode(settings.bindings.dash[0] || 'ShiftLeft');

  const unlockedPatternModes = useMemo(
    () => ALL_PATTERN_MODES.filter((m) => hud.unlockedModes.includes(m.id)),
    [hud.unlockedModes],
  );

  const isWeaveContext = Boolean(
    hud.nearAnchorLabel ||
      hud.canClosePattern ||
      hud.canRepairPattern ||
      hud.activeThreadFromLabel,
  );
  const dockVisible =
    autoHideVisible ||
    dockHighlighted ||
    Boolean(switchBurst) ||
    (settings.guideMode && hud.ch2FightPromptVisible);

  return (
    <div
      data-testid="desktop-controls"
      dir={rtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-10 pointer-events-none"
    >
      {/* Fixed Cursor-Centered Radial Pattern Menu (Q / Tab) */}
      <RadialMenu
        isOpen={radialOpen}
        centerX={radialCenter.x}
        centerY={radialCenter.y}
        hoveredIndex={hoveredSector}
        activePattern={hud.selectedMode}
        unlockedModes={hud.unlockedModes}
        language={hud.language}
        onHoverSector={handleRadialHover}
        onSelectSector={handleRadialSelect}
      />

      {/* Bottom-Right Auto-Hide Horizontal Pattern Bar (reveals on 1-6 / context / Ch2 wasp fight) */}
      <div
        data-testid="hud-pattern-dock"
        data-visible={dockVisible ? 'true' : 'false'}
        onMouseEnter={() => showDock()}
        className={`fixed bottom-4 right-4 sm:bottom-5 sm:right-5 flex flex-col items-end gap-1.5 max-w-2xl transition-opacity duration-500 ease-out ${
          dockVisible
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        {settings.guideMode && hud.ch2FightPromptVisible && (
          <div
            data-testid="ch2-fight-prompt"
            className="hc-panel flex flex-col items-end gap-1 rounded-2xl border-2 border-[#ffdf70]/85 bg-[#1b150c]/58 px-3.5 py-2 text-right shadow-[0_0_24px_rgba(255,216,102,0.38)]"
          >
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#ffe899]">
              <PatternGlyphSvg shape="decoy" active className="h-4 w-4 shrink-0 text-[#ffdf70]" />
              <span>{t.ch2PromptDecoy.replace('{k}', '4')}</span>
            </div>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                playUiSilkClick();
                onEcho();
              }}
              className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-[#8ef2ff] hover:text-white"
            >
              <span>{t.ch2PromptEcho.replace('{k}', `${echoKey} / 6`)}</span>
            </button>
          </div>
        )}

        {/* Full PC Pattern Selector Bar (1-6) */}
        <div className="hc-panel moth-wing-panel relative flex flex-wrap items-center justify-end gap-1.5 px-2.5 py-2">
          {/* Glowing constellation filament behind medallions */}
          <svg
            aria-hidden="true"
            viewBox="0 0 280 20"
            preserveAspectRatio="none"
            className="pointer-events-none hidden sm:block absolute left-4 right-4 top-1/2 -translate-y-1/2 h-4 opacity-30 text-[#89ceff]"
            fill="none"
          >
            <path
              d="M0 10 Q70 2 140 10 T280 10"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          </svg>

          {unlockedPatternModes.map((m) => {
            const active = hud.selectedMode === m.id;
            const justSwitched = switchBurst?.mode === m.id && !settings.reducedEffects;
            const syncedWithWorldWeb =
              hud.gazeWebShape === m.id && !settings.reducedEffects;
            const isRecommended =
              settings.guideMode && hud.recommendedPatterns.includes(m.id);

            return (
              <button
                key={m.id}
                type="button"
                tabIndex={-1}
                data-world-synced={syncedWithWorldWeb ? 'true' : 'false'}
                data-recommended={isRecommended ? 'true' : 'false'}
                onMouseEnter={() => playUiLeafHover()}
                onClick={(e) => {
                  e.currentTarget.blur();
                  playUiSilkClick();
                  onSelectMode(m.id);
                  showDock();
                }}
                className={`btn-jelly relative z-10 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 border ${
                  isRecommended
                    ? active
                      ? 'border-[#ffdf70] bg-[#2a2312]/94 text-[#fff6d6] shadow-[0_0_18px_rgba(255,216,102,0.58)] ring-1 ring-[#ffdf70]/75'
                      : 'border-[#ffdf70]/85 bg-[#20190d]/88 text-[#ffe9a8] shadow-[0_0_14px_rgba(255,216,102,0.42)] hover:border-[#ffdf70]'
                    : active
                      ? 'border-[#89ceff]/80 bg-[#1e2d54]/92 text-[#f2f7ff] shadow-[0_0_16px_rgba(137,206,255,0.32)]'
                      : syncedWithWorldWeb
                        ? 'border-[#6cc997]/75 bg-[#152d36]/86 text-[#dcfaf0]'
                        : 'border-[#89ceff]/22 bg-[#121028]/78 text-[#b8cce8] hover:border-[#89ceff]/52 hover:text-[#eef4ff]'
                }`}
              >
                <span className="relative inline-flex items-center justify-center">
                  <PatternGlyphSvg
                    shape={m.id}
                    active={active || syncedWithWorldWeb}
                    className={`h-4 w-4 shrink-0 ${
                      justSwitched
                        ? 'silk-icon-pop'
                        : syncedWithWorldWeb
                          ? 'web-sync-pulse'
                          : ''
                    }`}
                  />
                  {justSwitched &&
                    SPARK_VECTORS.map(([sx, sy], idx) => (
                      <span
                        key={`${switchBurst.key}-${idx}`}
                        aria-hidden="true"
                        className="silk-spark-particle pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-[#a8e6ff] shadow-[0_0_6px_#6cc997]"
                        style={
                          {
                            '--sp-x': `${sx}px`,
                            '--sp-y': `${sy}px`,
                          } as React.CSSProperties
                        }
                      />
                    ))}
                </span>

                {settings.colorblindMode && (
                  <span className="font-mono-num text-xs font-bold text-[#e8b85b]">
                    {m.cbSymbol}
                  </span>
                )}
                <span className="font-mono-num rounded border border-[#89ceff]/48 bg-[#182c52] px-1.5 py-0.5 text-xs font-bold leading-none text-[#f4f9ff]">
                  {m.keyNum}
                </span>
                <span>{t.patterns[m.id].label}</span>
              </button>
            );
          })}
        </div>

        {/* Full PC Action & Ability Keycap Strip */}
        <div className="hc-panel moth-wing-panel flex flex-wrap items-center justify-end gap-1.5 px-2.5 py-1.5 text-xs">
          <button
            type="button"
            tabIndex={-1}
            onMouseEnter={() => playUiLeafHover()}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onWeave();
            }}
            className={`btn-jelly flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${
              isWeaveContext
                ? 'border-[#6cc997]/85 bg-[#13322b]/94 text-[#ccffea] shadow-[0_0_14px_rgba(108,201,151,0.34)]'
                : 'border-[#89ceff]/22 bg-[#110f26]/78 text-[#c2d6f0] hover:border-[#89ceff]/52'
            }`}
          >
            <span className="font-mono-num text-[11px] font-bold text-[#9de3ff]">
              [{interactKey}]
            </span>
            <span>{t.weaveBtnLabel}</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            onMouseEnter={() => playUiLeafHover()}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onHarvest();
            }}
            className={`btn-jelly flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${
              hud.canHarvestFly
                ? 'border-[#e8b85b]/80 bg-[#2e2412]/92 text-[#ffe5a8] shadow-[0_0_14px_rgba(232,184,91,0.3)]'
                : 'border-[#89ceff]/22 bg-[#110f26]/78 text-[#c2d6f0] hover:border-[#89ceff]/52'
            }`}
          >
            <span className="font-mono-num text-[11px] font-bold text-[#9de3ff]">
              [{harvestKey}]
            </span>
            <span>{t.harvestBtnLabel}</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            onMouseEnter={() => playUiLeafHover()}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onJump();
            }}
            className="btn-jelly flex items-center gap-1.5 rounded-full border border-[#89ceff]/22 bg-[#110f26]/78 px-2.5 py-1 font-medium text-[#c2d6f0] hover:border-[#89ceff]/52"
          >
            <span className="font-mono-num text-[11px] font-bold text-[#9de3ff]">
              [{jumpKey}]
            </span>
            <span>{t.jumpBtnLabel}</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            onMouseEnter={() => playUiLeafHover()}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onDash();
            }}
            className={`btn-jelly flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${
              hud.dashCooldownSec > 0
                ? 'border-[#6d85a8]/28 bg-[#0c0e1c]/72 text-[#7288ab]'
                : hud.waspState === 'dive'
                  ? 'border-[#f59273]/85 bg-[#321814]/92 text-[#ffd8cc]'
                  : 'border-[#89ceff]/22 bg-[#110f26]/78 text-[#c2d6f0] hover:border-[#89ceff]/52'
            }`}
          >
            <span className="font-mono-num text-[11px] font-bold text-[#9de3ff]">
              [{dashKey}]
            </span>
            <span>
              {hud.dashCooldownSec > 0
                ? `${hud.dashCooldownSec}s`
                : t.dashBtnLabel}
            </span>
          </button>

          {hud.hasGrapple && (
            <button
              type="button"
              tabIndex={-1}
              onMouseEnter={() => playUiLeafHover()}
              onClick={(e) => {
                e.currentTarget.blur();
                playUiSilkClick();
                onGrapple();
              }}
              className={`btn-jelly flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${
                hud.canGrappleLabel
                  ? 'border-[#6cc997]/85 bg-[#13322c]/92 text-[#9effdb]'
                  : 'border-[#6cc997]/32 bg-[#111e26]/82 text-[#8ad9b5]'
              }`}
            >
              <span className="font-mono-num text-[11px] font-bold text-[#6cc997]">
                [{grappleKey}]
              </span>
              <span>{t.grappleBtnLabel}</span>
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            data-testid="desktop-echo-btn"
            onMouseEnter={() => playUiLeafHover()}
            onClick={(e) => {
              e.currentTarget.blur();
              playUiSilkClick();
              onEcho();
            }}
            className={`btn-jelly flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${
              hud.echoActive
                ? 'border-[#7ce8ff]/90 bg-[#103647]/94 text-[#d6fbff] shadow-[0_0_14px_rgba(124,232,255,0.36)]'
                : hud.echoCooldownSec > 0 || hud.silk < hud.echoCost
                  ? 'border-[#6d85a8]/28 bg-[#0c0e1c]/72 text-[#7288ab]'
                  : 'border-[#7ce8ff]/35 bg-[#101c34]/84 text-[#bceaff] hover:border-[#7ce8ff]/65'
            }`}
          >
            <span className="font-mono-num text-[11px] font-bold text-[#7ce8ff]">
              [{echoKey}]
            </span>
            <span>
              {hud.echoActive
                ? `${hud.echoRemainingSec.toFixed(1)}s`
                : hud.echoCooldownSec > 0
                  ? `${hud.echoCooldownSec}s`
                  : `${t.echoBtnLabel} · ${hud.echoCost}`}
            </span>
          </button>

          {hud.snareUnlocked && onReleaseWasp && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="desktop-release-wasp-btn"
              onMouseEnter={() => playUiLeafHover()}
              onClick={(e) => {
                e.currentTarget.blur();
                playUiSilkClick();
                onReleaseWasp();
              }}
              className="btn-jelly flex items-center gap-1 rounded-full border border-[#f3c969]/55 bg-[#2a2112]/88 px-2.5 py-1 font-medium text-[#ffe3a0] hover:border-[#f3c969]"
            >
              <span>❖ {t.releaseWaspBtn}</span>
            </button>
          )}

          {hud.realm === 'sky' && hud.sailIntegrity < 0.92 && onRepairSail && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="desktop-repair-sail-btn"
              onMouseEnter={() => playUiLeafHover()}
              onClick={(e) => {
                e.currentTarget.blur();
                playUiSilkClick();
                onRepairSail();
              }}
              className="btn-jelly flex items-center gap-1 rounded-full border border-[#7ce8ff]/65 bg-[#122e3d]/90 px-2.5 py-1 font-medium text-[#d6fbff] hover:border-[#7ce8ff]"
            >
              <span>{t.sailIntegrityLabel} ✦</span>
            </button>
          )}
        </div>

        {/* Active Pattern Tactical Tip */}
        {settings.guideMode && (
          <div
            data-testid="desktop-pattern-tip"
            className="hc-panel rounded-full border border-[#89ceff]/20 bg-[#0e0c1f]/74 px-3 py-0.5 text-[11px] text-[#bfd2ee] text-right"
          >
            {t.patterns[hud.selectedMode].hint}
          </div>
        )}
      </div>
    </div>
  );
});
