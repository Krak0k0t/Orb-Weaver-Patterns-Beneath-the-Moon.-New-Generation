import React, { useEffect } from 'react';

interface CustomCursorProps {
  enabled: boolean;
}

/**
 * Hardware-composited nocturnal spider-tarsus SVG cursor via native CSS `cursor: url(...)`.
 * Never hides the OS cursor or tracks mouse pixels via JS DOM transforms, guaranteeing 0ms
 * hardware-rate mouse responsiveness regardless of WebGL frame load.
 */
export const CustomCursor: React.FC<CustomCursorProps> = ({ enabled }) => {
  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('custom-cursor-active');
      return;
    }

    const mq = window.matchMedia?.('(pointer: fine)');
    if (mq && !mq.matches) {
      document.documentElement.classList.remove('custom-cursor-active');
      return;
    }

    document.documentElement.classList.add('custom-cursor-active');
    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
    };
  }, [enabled]);

  return null;
};
