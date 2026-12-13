import { useCallback, useEffect, useRef, useState } from 'react';

export interface AutoHideState {
  isVisible: boolean;
  show: () => void;
  hide: () => void;
}

export function useAutoHide(delayMs = 1500, initialVisible = false): AutoHideState {
  const [isVisible, setIsVisible] = useState(initialVisible);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearHideTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const hide = useCallback(() => {
    clearHideTimer();
    setIsVisible(false);
  }, [clearHideTimer]);

  const show = useCallback(() => {
    clearHideTimer();
    setIsVisible(true);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setIsVisible(false);
    }, delayMs);
  }, [clearHideTimer, delayMs]);

  useEffect(() => clearHideTimer, [clearHideTimer]);

  return { isVisible, show, hide };
}
