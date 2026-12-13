import React, { useMemo } from 'react';
import { getTranslations } from '../game/i18n';
import type { LanguageCode, PatternShape } from '../game/types';
import {
  clampRadialCenter,
  computeRadialSectorDynamic,
  RADIAL_PATTERN_ORDER,
} from '../game/uiMath';
import { PatternGlyphSvg } from './PatternGlyphSvg';

export interface RadialMenuProps {
  isOpen: boolean;
  centerX: number;
  centerY: number;
  hoveredIndex: number | null;
  activePattern: PatternShape;
  unlockedModes?: PatternShape[];
  language: LanguageCode;
  onHoverSector: (index: number | null, mode: PatternShape | null) => void;
  onSelectSector: (mode: PatternShape) => void;
}

function computeSectorGeometries(count: number) {
  const n = Math.max(1, count);
  const slice = 360 / n;
  const cx = 140;
  const cy = 140;
  const labelR = n >= 6 ? 86 : 84;
  return Array.from({ length: n }, (_, idx) => {
    const centerDeg = -90 + idx * slice;
    const rad = (centerDeg * Math.PI) / 180;
    const startDeg = centerDeg - slice / 2;
    const endDeg = centerDeg + slice / 2;
    return {
      startDeg,
      endDeg,
      pathD: describeAnnularSector(cx, cy, 42, 126, startDeg + 2.5, endDeg - 2.5),
      labelX: cx + labelR * Math.cos(rad),
      labelY: cy + labelR * Math.sin(rad),
    };
  });
}

function describeAnnularSector(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  endDeg: number,
): string {
  const rad = (d: number) => (d * Math.PI) / 180;
  const x1 = cx + outerR * Math.cos(rad(startDeg));
  const y1 = cy + outerR * Math.sin(rad(startDeg));
  const x2 = cx + outerR * Math.cos(rad(endDeg));
  const y2 = cy + outerR * Math.sin(rad(endDeg));
  const x3 = cx + innerR * Math.cos(rad(endDeg));
  const y3 = cy + innerR * Math.sin(rad(endDeg));
  const x4 = cx + innerR * Math.cos(rad(startDeg));
  const y4 = cy + innerR * Math.sin(rad(startDeg));
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${x1.toFixed(1)} ${y1.toFixed(1)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    `L ${x3.toFixed(1)} ${y3.toFixed(1)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${x4.toFixed(1)} ${y4.toFixed(1)}`,
    'Z',
  ].join(' ');
}

const RadialMenuInner: React.FC<RadialMenuProps> = ({
  isOpen,
  centerX,
  centerY,
  hoveredIndex,
  activePattern,
  unlockedModes,
  language,
  onHoverSector,
  onSelectSector,
}) => {
  const t = getTranslations(language);
  const modes =
    unlockedModes && unlockedModes.length > 0 ? unlockedModes : RADIAL_PATTERN_ORDER;
  const sectorGeos = useMemo(() => computeSectorGeometries(modes.length), [modes.length]);

  const clamped = useMemo(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
    return clampRadialCenter(centerX, centerY, vw, vh, 148);
  }, [centerX, centerY]);

  if (!isOpen) return null;

  const size = 280;
  const cx = 140;
  const cy = 140;

  return (
    <div
      data-testid="desktop-radial-menu"
      className="fixed z-40 pointer-events-auto select-none"
      style={{
        left: `${clamped.x}px`,
        top: `${clamped.y}px`,
        width: `${size}px`,
        height: `${size}px`,
        transform: 'translate(-50%, -50%)',
      }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        const idx = computeRadialSectorDynamic(dx, dy, modes.length, 18);
        onHoverSector(idx, idx !== null ? modes[idx] ?? null : null);
      }}
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="h-full w-full drop-shadow-[0_12px_32px_rgba(4,6,18,0.88)]"
        role="menu"
        aria-label={t.patternWheelLabel}
      >
        <circle
          cx={cx}
          cy={cy}
          r={132}
          fill="rgba(8, 10, 24, 0.42)"
          stroke="rgba(137, 206, 255, 0.25)"
          strokeWidth="1"
        />

        {modes.map((mode, idx) => {
          const geo = sectorGeos[idx];
          const isHovered = hoveredIndex === idx;
          const isActive = activePattern === mode;
          return (
            <g
              key={mode}
              role="menuitem"
              data-radial-sector={mode}
              className="cursor-pointer"
              onMouseEnter={() => onHoverSector(idx, mode)}
              onClick={(e) => {
                e.stopPropagation();
                onSelectSector(mode);
              }}
            >
              <path
                d={geo.pathD}
                fill={
                  isHovered
                    ? 'rgba(34, 72, 118, 0.92)'
                    : isActive
                      ? 'rgba(24, 44, 82, 0.86)'
                      : 'rgba(12, 14, 32, 0.84)'
                }
                stroke={
                  isHovered
                    ? '#8be3b5'
                    : isActive
                      ? '#89ceff'
                      : 'rgba(137, 206, 255, 0.34)'
                }
                strokeWidth={isHovered || isActive ? 2 : 1.2}
                className="transition-colors duration-150"
              />
            </g>
          );
        })}

        <circle
          cx={cx}
          cy={cy}
          r={34}
          fill="rgba(10, 11, 26, 0.94)"
          stroke="rgba(137, 206, 255, 0.55)"
          strokeWidth="1.5"
        />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <PatternGlyphSvg
          shape={
            hoveredIndex !== null && modes[hoveredIndex]
              ? modes[hoveredIndex]
              : activePattern
          }
          active
          className="h-7 w-7"
        />
      </div>

      {modes.map((mode, idx) => {
        const geo = sectorGeos[idx];
        const isHovered = hoveredIndex === idx;
        const isActive = activePattern === mode;
        return (
          <div
            key={mode}
            className="pointer-events-none absolute flex flex-col items-center justify-center text-center"
            style={{
              left: `${geo.labelX}px`,
              top: `${geo.labelY}px`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <PatternGlyphSvg
              shape={mode}
              active={isHovered || isActive}
              className="h-4 w-4 sm:h-5 sm:w-5"
            />
            <span
              className={`mt-0.5 text-[10px] font-semibold tracking-wide whitespace-nowrap drop-shadow-md ${
                isHovered ? 'text-[#a8ffdd]' : isActive ? 'text-[#eef4ff]' : 'text-[#b8cee8]'
              }`}
            >
              {t.patterns[mode].label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const RadialMenu = React.memo(RadialMenuInner, (prev, next) => {
  if (!prev.isOpen && !next.isOpen) return true;
  return (
    prev.isOpen === next.isOpen &&
    prev.centerX === next.centerX &&
    prev.centerY === next.centerY &&
    prev.hoveredIndex === next.hoveredIndex &&
    prev.activePattern === next.activePattern &&
    prev.unlockedModes === next.unlockedModes &&
    prev.language === next.language &&
    prev.onHoverSector === next.onHoverSector &&
    prev.onSelectSector === next.onSelectSector
  );
});
