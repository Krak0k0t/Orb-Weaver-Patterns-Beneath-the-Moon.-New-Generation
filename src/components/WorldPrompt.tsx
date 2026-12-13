import React, { useMemo } from 'react';
import type { WorldPromptData } from '../game/types';

export interface WorldPromptProps {
  prompt: WorldPromptData | null;
  uiScale?: number;
}

export const WorldPrompt: React.FC<WorldPromptProps> = React.memo(({
  prompt,
  uiScale = 1,
}) => {
  const promptText = prompt?.visible ? prompt.text : '';
  const parts = useMemo(
    () => (promptText ? promptText.split(/(\[[^\]]+\])/g).filter(Boolean) : []),
    [promptText],
  );

  if (!prompt || !prompt.visible || !prompt.text) return null;

  const scaleInv = uiScale > 0 ? 1 / uiScale : 1;
  const x = Math.round(prompt.screenX * scaleInv);
  const y = Math.round(prompt.screenY * scaleInv);

  const accentClasses =
    prompt.accent === 'harvest'
      ? 'border-[#ffdf70]/90 bg-[#0d0a04]/56 text-[#ffeaa8] shadow-[0_0_24px_rgba(255,212,84,0.3),0_10px_24px_rgba(4,6,18,0.55)]'
      : prompt.accent === 'close'
        ? 'border-[#6cc997]/90 bg-[#061410]/56 text-[#c8ffea] shadow-[0_0_24px_rgba(108,201,151,0.3),0_10px_24px_rgba(4,6,18,0.55)]'
        : prompt.accent === 'grapple'
          ? 'border-[#70f2ff]/90 bg-[#06111c]/56 text-[#d9f7ff] shadow-[0_0_24px_rgba(112,242,255,0.3),0_10px_24px_rgba(4,6,18,0.55)]'
          : 'border-[#89ceff]/80 bg-[#070a18]/56 text-[#f4f8ff] shadow-[0_0_20px_rgba(137,206,255,0.25),0_10px_24px_rgba(4,6,18,0.55)]';

  return (
    <div
      data-testid="world-prompt"
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed left-0 top-0 z-30 will-change-transform"
      style={{
        transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`,
      }}
    >
      <div
        className={`hc-panel dew-reveal flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2 text-sm sm:text-base font-semibold tracking-wide whitespace-nowrap ${accentClasses}`}
        style={{
          textShadow: '0 1px 6px rgba(0, 0, 0, 0.96)',
        }}
      >
        {parts.map((part, idx) =>
          part.startsWith('[') && part.endsWith(']') ? (
            <span
              key={idx}
              data-testid="world-prompt-keycap"
              className="animate-pulse inline-flex items-center justify-center rounded-lg border-2 border-[#ffdf70] bg-[#2a210d] px-2 py-0.5 font-mono-num text-sm sm:text-base font-bold text-[#fff4c2] shadow-[0_0_14px_rgba(255,223,112,0.55)]"
            >
              {part.slice(1, -1)}
            </span>
          ) : (
            <span key={idx}>{part}</span>
          ),
        )}
      </div>
      {/* Downward pointer stem toward 3D twig / target */}
      <div className="mx-auto h-3 w-0.5 bg-gradient-to-b from-[#ffdf70]/90 to-transparent" />
    </div>
  );
});
