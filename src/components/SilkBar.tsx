import React from 'react';
import { computeSilkPercent } from '../game/uiMath';

export interface SilkBarProps {
  silk: number;
  maxSilk: number;
  silkLabel: string;
  isDamaged?: boolean;
  reducedEffects?: boolean;
}

export const SilkBar: React.FC<SilkBarProps> = React.memo(({
  silk,
  maxSilk,
  silkLabel,
  isDamaged = false,
  reducedEffects = false,
}) => {
  const pct = computeSilkPercent(silk, maxSilk);

  return (
    <div
      data-testid="silk-bar"
      className={`min-w-[116px] sm:min-w-[144px] ${
        isDamaged && !reducedEffects ? 'silk-damage-shake' : ''
      }`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[10px] font-semibold tracking-[0.14em] text-[#89ceff] uppercase drop-shadow-md">
          {silkLabel}
        </span>
        <span className="font-mono-num text-sm sm:text-base font-semibold text-[#eef4ff] hud-text-stroke drop-shadow-md">
          {Math.round(silk)}
          <span className="text-[10px] font-normal text-[#8fa7cb]">
            /{maxSilk}
          </span>
        </span>
      </div>

      {/* Luminous Silk Progress Track (no backdrop-filter over WebGL canvas) */}
      <div
        role="progressbar"
        aria-label={silkLabel}
        aria-valuemin={0}
        aria-valuemax={maxSilk}
        aria-valuenow={Math.round(silk)}
        className="mt-1 h-2.5 w-full overflow-hidden rounded-full border border-[#89ceff]/35 bg-[#070b18]/85 p-[1px]"
      >
        <div
          className="h-full rounded-full bg-cyan-400/50 transition-all duration-300 shadow-[0_0_12px_rgba(34,211,238,0.55)]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
});
