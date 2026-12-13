import React, { useEffect, useState } from 'react';
import type { TranslationBundle } from '../game/i18n';
import type { Ch3CompassTarget, Ch3StepState, ChapterPhase } from '../game/types';

export interface QuestTrackerProps {
  title: string;
  detail: string;
  zoneLabel: string;
  reducedEffects?: boolean;
  chapter?: ChapterPhase;
  silk?: number;
  pantryCounterText?: string;
  ch3Compass?: Ch3CompassTarget | null;
  ch3StepState?: Ch3StepState | null;
  ch3Steps?: TranslationBundle['ch3Steps'];
  compassTargetLabel?: string;
  distanceUnit?: string;
  guideMode?: boolean;
}

export const QuestTracker: React.FC<QuestTrackerProps> = React.memo(({
  title,
  detail,
  zoneLabel,
  reducedEffects = false,
  chapter,
  silk = 0,
  pantryCounterText,
  ch3Compass,
  ch3StepState,
  ch3Steps,
  compassTargetLabel,
  distanceUnit = 'м',
  guideMode = true,
}) => {
  const [visibleChars, setVisibleChars] = useState<number>(() =>
    reducedEffects ? detail.length : Math.min(8, detail.length),
  );

  useEffect(() => {
    if (reducedEffects) {
      setVisibleChars(detail.length);
      return;
    }
    setVisibleChars(0);
    if (!detail) return;
    let cursor = 0;
    const stepMs = 16;
    const timer = setInterval(() => {
      cursor += 2;
      if (cursor >= detail.length) {
        setVisibleChars(detail.length);
        clearInterval(timer);
      } else {
        setVisibleChars(cursor);
      }
    }, stepMs);
    return () => clearInterval(timer);
  }, [detail, reducedEffects]);

  const typedText = detail.slice(0, visibleChars);
  const showCh3Stats = chapter === 'ch3_great_pattern';

  let activeStepText = '';
  if (showCh3Stats && ch3StepState && ch3Steps) {
    if (ch3StepState.activeStep === 1) {
      activeStepText = ch3Steps.step1
        .replace('{count}', String(ch3StepState.anchorsConnected))
        .replace('{total}', String(ch3StepState.anchorsTotal));
    } else if (ch3StepState.activeStep === 2) {
      activeStepText = ch3Steps.step2
        .replace('{count}', String(ch3StepState.bearingCount))
        .replace('{total}', String(ch3StepState.bearingTotal));
    } else {
      activeStepText = ch3StepState.step3Done
        ? ch3Steps.step3Done
        : ch3Steps.step3
            .replace('{count}', String(ch3StepState.silk))
            .replace('{total}', String(ch3StepState.silkGoal));
    }
  }

  return (
    <div
      data-testid="quest-tracker"
      className="mt-1.5 sm:mt-2 border-t border-[#89ceff]/18 pt-1.5 sm:pt-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] sm:text-xs">
        <span className="font-display text-[13px] sm:text-base font-semibold text-[#eef4ff] drop-shadow-md leading-tight">
          {title}
        </span>
        <span className="shrink-0 text-[10px] sm:text-[11px] font-medium text-[#8be3b5] drop-shadow-md">
          {zoneLabel}
        </span>
      </div>

      {guideMode && !(showCh3Stats && ch3StepState && ch3Steps) && (
        <p
          className="hidden [@media(min-width:640px)_and_(min-height:500px)]:block mt-1 min-h-[2.2em] text-xs leading-snug text-[#c6d9f2] drop-shadow-md"
          style={{
            textShadow: '0 1px 6px rgba(4, 5, 16, 0.95)',
          }}
        >
          {typedText}
        </p>
      )}

      {showCh3Stats && (
        <div className="mt-1.5 space-y-1.5">
          {guideMode && ch3StepState && ch3Steps && (
            <div
              data-testid="ch3-step-tracker"
              data-active-step={ch3StepState.activeStep}
              className="space-y-1"
            >
              {(ch3StepState.step1Done || ch3StepState.step2Done || ch3StepState.step3Done) && (
                <div className="flex flex-wrap items-center gap-1 text-[10px] font-semibold">
                  {ch3StepState.step1Done && (
                    <span className="rounded-md border border-[#6cc997]/50 bg-[#102d24]/85 px-1.5 py-0.5 text-[#9effdb]">
                      ✓ ① {ch3StepState.anchorsConnected}/{ch3StepState.anchorsTotal}
                    </span>
                  )}
                  {ch3StepState.step2Done && (
                    <span className="rounded-md border border-[#6cc997]/50 bg-[#102d24]/85 px-1.5 py-0.5 text-[#9effdb]">
                      ✓ ② {ch3StepState.bearingCount}/{ch3StepState.bearingTotal}
                    </span>
                  )}
                  {ch3StepState.step3Done && (
                    <span className="rounded-md border border-[#6cc997]/50 bg-[#102d24]/85 px-1.5 py-0.5 text-[#9effdb]">
                      ✓ ③ {ch3StepState.silk}/{ch3StepState.silkGoal}
                    </span>
                  )}
                </div>
              )}

              <div className="rounded-lg border border-[#ffdf70]/60 bg-[#16192c]/90 px-2.5 py-1.5 text-xs sm:text-[13px] font-semibold text-[#fff3c7] shadow-[0_0_16px_rgba(255,223,112,0.18)]">
                {activeStepText}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {pantryCounterText && (!guideMode || !ch3StepState || ch3StepState.activeStep === 3) && (
              <span
                data-testid="ch3-pantry-counter"
                className={`font-mono-num inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-semibold ${
                  silk >= 100
                    ? 'border-[#6cc997]/70 bg-[#113128]/85 text-[#9effdb]'
                    : 'border-[#ffdf70]/55 bg-[#261f10]/85 text-[#ffe899]'
                }`}
              >
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <circle cx="8" cy="8" r="5.5" />
                  <circle cx="8" cy="8" r="2.1" fill="currentColor" stroke="none" />
                </svg>
                <span>{pantryCounterText}</span>
              </span>
            )}

            {guideMode && ch3Compass && compassTargetLabel && (
              <div
                data-testid="ch3-compass"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#70f2ff]/45 bg-[#0e2038]/85 px-2 py-0.5 text-[#c7f6ff]"
              >
                <svg
                  viewBox="0 0 20 20"
                  className="h-4 w-4 shrink-0 text-[#70f2ff] transition-transform duration-150"
                  style={{ transform: `rotate(${ch3Compass.bearingDeg}deg)` }}
                  fill="none"
                  aria-hidden="true"
                >
                  <polygon points="10,2 15.5,16 10,13 4.5,16" fill="currentColor" />
                </svg>
                <span className="font-medium truncate max-w-[165px]">{compassTargetLabel}</span>
                <span className="font-mono-num font-semibold text-[#ffe899]">
                  {ch3Compass.distanceM}{distanceUnit}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
});
