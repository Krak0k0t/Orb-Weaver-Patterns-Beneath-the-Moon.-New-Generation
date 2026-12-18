import React, { useCallback, useState } from 'react';
import type {
  HudSnapshot,
  PatternShape,
  UserSettings,
  WorldPromptData,
} from '../game/types';
import { DesktopControls } from './DesktopControls';
import { GameHUD } from './GameHUD';
import { MobileHUD } from './MobileHUD';
import { WorldPrompt } from './WorldPrompt';

interface HUDProps {
  hud: HudSnapshot;
  settings: UserSettings;
  worldPrompt: WorldPromptData | null;
  isFullscreen: boolean;
  isMobile: boolean;
  inputSuspended: boolean;
  onSelectMode: (mode: PatternShape) => void;
  onTriggerPattern: () => void;
  onRadialActiveChange: (active: boolean) => void;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onToggleFullscreen: () => void;
  onReturnToTitle: () => void;
  onToggleGuideMode: () => void;
  onMove: (x: number, y: number) => void;
  onJump: () => void;
  onDash: () => void;
  onWeave: () => void;
  onHarvest: () => void;
  onGrapple: () => void;
  onEcho: () => void;
  onReleaseWasp?: () => void;
  onRepairSail?: () => void;
  onChooseUnderhiveEnding?: (choice: 'pact' | 'seal') => void;
}

export const HUD: React.FC<HUDProps> = React.memo(({
  hud,
  settings,
  worldPrompt,
  isFullscreen,
  isMobile,
  inputSuspended,
  onSelectMode,
  onTriggerPattern,
  onRadialActiveChange,
  onToggleMute,
  onPause,
  onRestart,
  onOpenSettings,
  onToggleFullscreen,
  onReturnToTitle,
  onToggleGuideMode,
  onMove,
  onJump,
  onDash,
  onWeave,
  onHarvest,
  onGrapple,
  onEcho,
  onReleaseWasp,
  onRepairSail,
  onChooseUnderhiveEnding,
}) => {
  const [journalOpen, setJournalOpen] = useState(false);
  const handleToggleJournal = useCallback(() => setJournalOpen((prev) => !prev), []);
  const handleCloseJournal = useCallback(() => setJournalOpen(false), []);

  const showMobileControls =
    settings.touchControlsMode === 'on'
      ? true
      : settings.touchControlsMode === 'off'
        ? false
        : isMobile;

  const dockHighlighted = Boolean(hud.activeThreadFromId);
  const worldPromptVisible = Boolean(worldPrompt?.visible);

  if (showMobileControls) {
    return (
      <MobileHUD
        hud={hud}
        settings={settings}
        worldPrompt={worldPrompt}
        isFullscreen={isFullscreen}
        onMove={onMove}
        onSelectMode={onSelectMode}
        onWeave={onWeave}
        onHarvest={onHarvest}
        onJump={onJump}
        onDash={onDash}
        onGrapple={onGrapple}
        onEcho={onEcho}
        onReleaseWasp={onReleaseWasp}
        onRepairSail={onRepairSail}
        onChooseUnderhiveEnding={onChooseUnderhiveEnding}
        onToggleMute={onToggleMute}
        onPause={onPause}
        onOpenSettings={onOpenSettings}
        onToggleFullscreen={onToggleFullscreen}
        onReturnToTitle={onReturnToTitle}
        onToggleGuideMode={onToggleGuideMode}
      />
    );
  }

  return (
    <>
      <GameHUD
        hud={hud}
        settings={settings}
        worldPromptVisible={settings.guideMode && worldPromptVisible}
        journalOpen={journalOpen}
        onToggleJournal={handleToggleJournal}
        onCloseJournal={handleCloseJournal}
        isFullscreen={isFullscreen}
        showMobileControls={false}
        onToggleMute={onToggleMute}
        onPause={onPause}
        onRestart={onRestart}
        onOpenSettings={onOpenSettings}
        onToggleFullscreen={onToggleFullscreen}
        onReturnToTitle={onReturnToTitle}
        onToggleGuideMode={onToggleGuideMode}
        onReleaseWasp={onReleaseWasp}
        onRepairSail={onRepairSail}
        onChooseUnderhiveEnding={onChooseUnderhiveEnding}
      />
      <WorldPrompt prompt={journalOpen || !settings.guideMode ? null : worldPrompt} uiScale={settings.uiScale} />
      <DesktopControls
        hud={hud}
        settings={settings}
        dockHighlighted={dockHighlighted}
        inputSuspended={inputSuspended}
        onSelectMode={onSelectMode}
        onTriggerPattern={onTriggerPattern}
        onRadialActiveChange={onRadialActiveChange}
        onWeave={onWeave}
        onHarvest={onHarvest}
        onJump={onJump}
        onDash={onDash}
        onGrapple={onGrapple}
        onEcho={onEcho}
        onReleaseWasp={onReleaseWasp}
        onRepairSail={onRepairSail}
      />
    </>
  );
});
