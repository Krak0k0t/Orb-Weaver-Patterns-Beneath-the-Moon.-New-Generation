import { useEffect, useState } from 'react';
import type { DeviceType } from '../game/types';

function detectDeviceType(): DeviceType {
  if (typeof window === 'undefined') return 'desktop';
  const hasTouch =
    'ontouchstart' in window ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0);
  const coarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const isLandscapePhone =
    window.innerHeight <= 480 && window.innerWidth < 1024;
  if (
    window.innerWidth < 768 ||
    isLandscapePhone ||
    ((hasTouch || coarsePointer) && window.innerWidth < 1024)
  ) {
    return 'mobile';
  }
  return 'desktop';
}

export function useDeviceType(): DeviceType {
  const [deviceType, setDeviceType] = useState<DeviceType>(() => detectDeviceType());

  useEffect(() => {
    const handleResize = () => {
      setDeviceType(detectDeviceType());
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return deviceType;
}
