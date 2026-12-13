import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
} from 'react';
import type { DeviceType, PatternShape } from '../game/types';
import { clampUiScale } from '../game/uiMath';

export interface UIStateContextValue {
  deviceType: DeviceType;
  uiScale: number;
  isHighContrast: boolean;
  selectedPattern: PatternShape;
  setUiScale: (scale: number) => void;
  setHighContrast: (enabled: boolean) => void;
  selectPattern: (pattern: PatternShape) => void;
  triggerPattern: () => void;
}

const UIStateContext = createContext<UIStateContextValue | null>(null);

interface UIStateProviderProps {
  deviceType: DeviceType;
  uiScale: number;
  isHighContrast: boolean;
  selectedPattern: PatternShape;
  onChangeUiScale: (scale: number) => void;
  onChangeHighContrast: (enabled: boolean) => void;
  onSelectPattern: (pattern: PatternShape) => void;
  onTriggerPattern: () => void;
  children: React.ReactNode;
}

export const UIStateProvider: React.FC<UIStateProviderProps> = ({
  deviceType,
  uiScale,
  isHighContrast,
  selectedPattern,
  onChangeUiScale,
  onChangeHighContrast,
  onSelectPattern,
  onTriggerPattern,
  children,
}) => {
  // Toggle body.high-contrast class cleanly whenever isHighContrast changes
  useEffect(() => {
    document.body.classList.toggle('high-contrast', isHighContrast);
    return () => {
      document.body.classList.remove('high-contrast');
    };
  }, [isHighContrast]);

  const setUiScale = useCallback(
    (scale: number) => {
      onChangeUiScale(clampUiScale(scale));
    },
    [onChangeUiScale],
  );

  const value = useMemo<UIStateContextValue>(
    () => ({
      deviceType,
      uiScale: clampUiScale(uiScale),
      isHighContrast,
      selectedPattern,
      setUiScale,
      setHighContrast: onChangeHighContrast,
      selectPattern: onSelectPattern,
      triggerPattern: onTriggerPattern,
    }),
    [
      deviceType,
      uiScale,
      isHighContrast,
      selectedPattern,
      setUiScale,
      onChangeHighContrast,
      onSelectPattern,
      onTriggerPattern,
    ],
  );

  return (
    <UIStateContext.Provider value={value}>{children}</UIStateContext.Provider>
  );
};

export function useUIState(): UIStateContextValue {
  const ctx = useContext(UIStateContext);
  if (!ctx) {
    throw new Error('useUIState must be used inside UIStateProvider');
  }
  return ctx;
}
