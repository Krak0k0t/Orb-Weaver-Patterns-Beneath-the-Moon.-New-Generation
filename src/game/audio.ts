import { Howl, Howler } from 'howler';
import {
  computeTargetMusicVolume,
  getNextCarouselIndex,
  getPrevCarouselIndex,
  normalizeTrackIndex,
  resolveTrackPlaybackCandidate,
  SOUNDTRACK_TRACKS,
  type SoundtrackTrack,
} from './soundtrack';
import { setUiAudioMuted } from './uiAudio';
import type { LocationZone } from './types';

export interface MusicCarouselStatus {
  trackIndex: number;
  trackId: string;
  isPlaying: boolean;
  paused: boolean;
  availableCount: number;
}

const CUSTOM_DB_NAME = 'orb_weaver_custom_music_v1';
const CUSTOM_STORE_NAME = 'tracks';

function openCustomMusicDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(CUSTOM_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(CUSTOM_STORE_NAME)) {
        db.createObjectStore(CUSTOM_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function matchTrackIndexForFilename(filename: string): number {
  const clean = filename.trim().toLowerCase();
  const exact = SOUNDTRACK_TRACKS.findIndex((t) => t.file.toLowerCase() === clean);
  if (exact !== -1) return exact;
  return SOUNDTRACK_TRACKS.findIndex((t) =>
    clean.includes(t.file.replace(/\.ogg$/i, '').toLowerCase()),
  );
}

/**
 * Spatial SFX + Muffled Nocturnal Soundtrack Carousel for Orb Weaver:
 * - Synthesized music completely removed; replaced by 7-track .ogg carousel playback
 * - Supports user's exact 7 .ogg tracks (via /public/music/ or IndexedDB import)
 *   and immediately plays verified GitHub open-source nocturnal .ogg tracks as active fallback
 * - Routes soundtrack through a soft muffled low-pass filter (~1150 Hz) at subdued gain
 * - Auto-starts cleanly and unlocks on first pointer/key gesture anywhere on window
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private audioEl: HTMLAudioElement | null = null;

  private availableFiles = new Set<string>();
  private ambientFiles = new Set<string>();
  private failedUrls = new Set<string>();
  private customBlobUrls = new Map<string, string>();
  private manifestLoaded = false;
  private manifestPromise: Promise<void> | null = null;
  private currentTrackIndex = 0;
  private userPaused = false;
  private wantsAutoplay = true;
  private activeAttemptUrl: string | null = null;
  private pendingPlayUrl: string | null = null;
  private targetMusicVolume = 0.42;
  private onMusicChange?: () => void;

  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;

  private waspOsc: OscillatorNode | null = null;
  private waspSubOsc: OscillatorNode | null = null;
  private waspFilter: BiquadFilterNode | null = null;
  private waspGain: GainNode | null = null;

  private flyOsc1: OscillatorNode | null = null;
  private flyOsc2: OscillatorNode | null = null;
  private flyFilter: BiquadFilterNode | null = null;
  private flyGain: GainNode | null = null;
  private grassStepBuffer: AudioBuffer | null = null;
  private pawStepHowls: Howl[] = [];
  private pawTapHowl: Howl | null = null;
  private lastPawStepIdx = -1;

  private muted = false;
  private initialized = false;
  private disposed = false;
  private lastAmbienceTime = -1;
  private lastWaspAudioTime = -1;
  private lastFlyAudioTime = -1;

  constructor(onMusicChange?: () => void) {
    this.onMusicChange = onMusicChange;
    this.bindGestureUnlock();
    this.initMusicManifest();
  }

  private initPawHowls(): void {
    if (typeof window === 'undefined') return;
    try {
      const base = import.meta.env?.BASE_URL ?? './';
      this.pawStepHowls = [];
      this.pawTapHowl = new Howl({
        src: [`${base}sfx/paw_tap.wav`],
        volume: 0.014,
        preload: true,
      });
    } catch {
      // Headless or audio-restricted environment
    }
  }

  private onUserGestureUnlock = (): void => {
    if (this.disposed) return;
    this.ensureStarted();
  };

  private bindGestureUnlock(): void {
    if (typeof window === 'undefined') return;
    window.addEventListener('pointerdown', this.onUserGestureUnlock, { passive: true });
    window.addEventListener('click', this.onUserGestureUnlock, { passive: true });
    window.addEventListener('keydown', this.onUserGestureUnlock, { passive: true });
  }

  private unbindGestureUnlock(): void {
    if (typeof window === 'undefined') return;
    window.removeEventListener('pointerdown', this.onUserGestureUnlock);
    window.removeEventListener('click', this.onUserGestureUnlock);
    window.removeEventListener('keydown', this.onUserGestureUnlock);
  }

  private initMusicManifest(): void {
    if (typeof window === 'undefined') return;
    if (typeof __AVAILABLE_MUSIC_FILES__ !== 'undefined' && Array.isArray(__AVAILABLE_MUSIC_FILES__)) {
      for (const rel of __AVAILABLE_MUSIC_FILES__) {
        if (typeof rel !== 'string' || !rel.trim()) continue;
        if (rel.startsWith('ambient/')) {
          this.ambientFiles.add(rel.slice('ambient/'.length));
        } else {
          this.availableFiles.add(rel);
        }
      }
    }
    const base = import.meta.env?.BASE_URL ?? './';
    const manifestTask =
      typeof fetch === 'function'
        ? fetch(`${base}music/manifest.json`, { cache: 'no-cache' })
            .then(async (res) => {
              if (!res.ok) return;
              const data = (await res.json()) as {
                available?: unknown;
                ambient?: unknown;
              };
              if (Array.isArray(data?.available)) {
                data.available.forEach((f) => {
                  if (typeof f === 'string' && f.trim()) {
                    this.availableFiles.add(f.trim());
                  }
                });
              }
              if (Array.isArray(data?.ambient)) {
                data.ambient.forEach((f) => {
                  if (typeof f === 'string' && f.trim()) {
                    this.ambientFiles.add(f.trim());
                  }
                });
              }
            })
            .catch(() => {
              // Ignore fetch errors cleanly
            })
        : Promise.resolve();

    const idbTask = this.loadCustomTracksFromDb();

    this.manifestPromise = Promise.all([manifestTask, idbTask]).then(() => {
      this.manifestLoaded = true;
      if (!this.disposed && this.wantsAutoplay && !this.userPaused) {
        void this.tryStartCurrentTrack();
      }
      this.onMusicChange?.();
    });
  }

  private async loadCustomTracksFromDb(): Promise<void> {
    try {
      const db = await openCustomMusicDb();
      await new Promise<void>((resolve) => {
        const tx = db.transaction(CUSTOM_STORE_NAME, 'readonly');
        const store = tx.objectStore(CUSTOM_STORE_NAME);
        const req = store.openCursor();
        req.onsuccess = () => {
          const cursor = req.result;
          if (!cursor) {
            resolve();
            return;
          }
          const key = String(cursor.key);
          const val = cursor.value;
          if (val instanceof Blob && !this.disposed) {
            const prev = this.customBlobUrls.get(key);
            if (prev) URL.revokeObjectURL(prev);
            this.customBlobUrls.set(key, URL.createObjectURL(val));
          }
          cursor.continue();
        };
        req.onerror = () => resolve();
      });
      db.close();
    } catch {
      // IndexedDB unavailable in private contexts — ignore
    }
  }

  public async importCustomMusicFiles(files: FileList | File[]): Promise<number> {
    const arr = Array.from(files);
    if (arr.length === 0) return 0;

    let imported = 0;
    let db: IDBDatabase | null = null;
    try {
      db = await openCustomMusicDb();
    } catch {
      db = null;
    }

    for (let i = 0; i < arr.length; i++) {
      const file = arr[i];
      const matchedIdx = matchTrackIndexForFilename(file.name);
      const targetTrack =
        matchedIdx !== -1
          ? SOUNDTRACK_TRACKS[matchedIdx]
          : SOUNDTRACK_TRACKS[i % SOUNDTRACK_TRACKS.length];
      if (!targetTrack) continue;

      const prevUrl = this.customBlobUrls.get(targetTrack.file);
      if (prevUrl) URL.revokeObjectURL(prevUrl);
      this.customBlobUrls.set(targetTrack.file, URL.createObjectURL(file));
      imported++;

      if (db) {
        await new Promise<void>((resolve) => {
          const tx = db!.transaction(CUSTOM_STORE_NAME, 'readwrite');
          tx.objectStore(CUSTOM_STORE_NAME).put(file, targetTrack.file);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        });
      }
    }

    db?.close();
    if (imported > 0) {
      this.userPaused = false;
      this.wantsAutoplay = true;
      await this.tryStartCurrentTrack(true);
      this.onMusicChange?.();
    }
    return imported;
  }

  private resolveTrackPlaybackUrl(track: SoundtrackTrack): string | null {
    return resolveTrackPlaybackCandidate({
      track,
      customBlobUrl: this.customBlobUrls.get(track.file) ?? null,
      availableFiles: this.availableFiles,
      ambientFiles: this.ambientFiles,
      failedUrls: this.failedUrls,
    });
  }

  private hasPlayableSource(track: SoundtrackTrack): boolean {
    return this.resolveTrackPlaybackUrl(track) !== null;
  }

  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof Audio === 'undefined') return null;
    if (!this.audioEl) {
      const el = new Audio();
      el.preload = 'auto';
      el.loop = false;
      el.muted = this.muted;
      el.volume = this.muted ? 0 : this.targetMusicVolume;
      el.setAttribute('aria-hidden', 'true');
      el.style.display = 'none';
      if (typeof document !== 'undefined' && document.body && !el.isConnected) {
        document.body.appendChild(el);
      }
      el.addEventListener('ended', () => {
        if (this.disposed) return;
        this.advanceCarousel(1, true);
      });
      el.addEventListener('playing', () => {
        this.unbindGestureUnlock();
        this.onMusicChange?.();
      });
      el.addEventListener('play', () => {
        this.onMusicChange?.();
      });
      el.addEventListener('pause', () => this.onMusicChange?.());
      el.addEventListener('error', () => {
        if (this.disposed) return;
        if (this.activeAttemptUrl) {
          this.failedUrls.add(this.activeAttemptUrl);
        }
        const currentTrack = SOUNDTRACK_TRACKS[this.currentTrackIndex];
        if (currentTrack && this.wantsAutoplay && !this.userPaused) {
          const nextCandidate = this.resolveTrackPlaybackUrl(currentTrack);
          if (nextCandidate) {
            void this.tryStartCurrentTrack(true);
            return;
          }
          // If both primary and fallback URLs failed on this track, try next playable track once
          this.advanceCarousel(1, true);
          return;
        }
        this.onMusicChange?.();
      });
      this.audioEl = el;
    }
    return this.audioEl;
  }

  private async tryStartCurrentTrack(forceRestart = false): Promise<void> {
    if (this.disposed || this.userPaused) return;
    let track = SOUNDTRACK_TRACKS[this.currentTrackIndex];
    if (!track) return;

    // Resolve synchronously first when __AVAILABLE_MUSIC_FILES__ already loaded,
    // preserving user-gesture activation for synchronous el.play().
    let rawUrl = this.resolveTrackPlaybackUrl(track);
    if (!rawUrl && !this.manifestLoaded && this.manifestPromise) {
      await this.manifestPromise;
      if (this.disposed || this.userPaused) return;
      track = SOUNDTRACK_TRACKS[this.currentTrackIndex];
      if (!track) return;
      rawUrl = this.resolveTrackPlaybackUrl(track);
    }
    if (!rawUrl) return;

    const el = this.ensureAudioElement();
    if (!el) return;

    const resolvedHref = rawUrl.startsWith('blob:')
      ? rawUrl
      : new URL(rawUrl, window.location.href).href;

    const sameSrc = el.src === resolvedHref || el.currentSrc === resolvedHref;
    if (!forceRestart && sameSrc && !el.paused && !el.ended) {
      return;
    }
    if (!forceRestart && this.pendingPlayUrl === resolvedHref) {
      return;
    }

    this.activeAttemptUrl = rawUrl;
    this.pendingPlayUrl = resolvedHref;

    if (forceRestart || !sameSrc) {
      if (!sameSrc) {
        el.src = rawUrl;
      } else {
        try {
          el.currentTime = 0;
        } catch {
          // Ignore seek failures before metadata
        }
      }
    }
    el.muted = this.muted;
    el.volume = this.muted ? 0 : this.targetMusicVolume;

    try {
      await el.play();
      this.unbindGestureUnlock();
    } catch {
      // Browser autoplay restriction or aborted load; gesture listener stays active
    } finally {
      if (this.pendingPlayUrl === resolvedHref) {
        this.pendingPlayUrl = null;
      }
    }
    this.onMusicChange?.();
  }

  public getMusicStatus(): MusicCarouselStatus {
    const track = SOUNDTRACK_TRACKS[this.currentTrackIndex] || SOUNDTRACK_TRACKS[0];
    const isPlaying = Boolean(
      this.audioEl &&
        !this.audioEl.paused &&
        !this.audioEl.ended &&
        this.hasPlayableSource(track),
    );
    const playableCount = SOUNDTRACK_TRACKS.filter((t) => this.hasPlayableSource(t)).length;
    return {
      trackIndex: this.currentTrackIndex,
      trackId: track.id,
      isPlaying,
      paused: this.userPaused,
      availableCount: playableCount,
    };
  }

  public selectTrack(index: number, autoplay = true): void {
    this.currentTrackIndex = normalizeTrackIndex(index, SOUNDTRACK_TRACKS.length);
    if (autoplay) {
      this.userPaused = false;
      this.wantsAutoplay = true;
    }
    this.ensureStarted(false);
    if (autoplay) {
      void this.tryStartCurrentTrack(true);
    }
    this.onMusicChange?.();
  }

  public advanceCarousel(delta: -1 | 1, fromAutoEnd = false): void {
    const nextIdx =
      delta >= 0
        ? getNextCarouselIndex(this.currentTrackIndex, SOUNDTRACK_TRACKS.length)
        : getPrevCarouselIndex(this.currentTrackIndex, SOUNDTRACK_TRACKS.length);

    if (fromAutoEnd) {
      let candidate = nextIdx;
      for (let i = 0; i < SOUNDTRACK_TRACKS.length; i++) {
        if (this.hasPlayableSource(SOUNDTRACK_TRACKS[candidate])) {
          this.selectTrack(candidate, true);
          return;
        }
        candidate = getNextCarouselIndex(candidate, SOUNDTRACK_TRACKS.length);
      }
    }
    this.selectTrack(nextIdx, !this.userPaused || !fromAutoEnd);
  }

  public nextTrack(): void {
    this.userPaused = false;
    this.advanceCarousel(1, false);
  }

  public prevTrack(): void {
    this.userPaused = false;
    this.advanceCarousel(-1, false);
  }

  public toggleMusicPlayback(): void {
    if (this.userPaused) {
      this.userPaused = false;
      this.wantsAutoplay = true;
      this.ensureStarted(false);
      void this.tryStartCurrentTrack();
    } else {
      this.userPaused = true;
      this.ensureStarted(false);
      this.audioEl?.pause();
    }
    this.onMusicChange?.();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    setUiAudioMuted(mute);
    Howler.mute(mute);
    if (this.audioEl) {
      this.audioEl.muted = mute;
      this.audioEl.volume = mute ? 0 : this.targetMusicVolume;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        mute ? 0 : 0.44,
        this.ctx.currentTime,
        0.06,
      );
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public ensureStarted(autoStartMusic = true): void {
    if (!this.disposed && !this.pawTapHowl) {
      this.initPawHowls();
    }
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (
        autoStartMusic &&
        this.wantsAutoplay &&
        !this.userPaused &&
        (!this.audioEl || this.audioEl.paused)
      ) {
        void this.tryStartCurrentTrack();
      }
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) {
        if (autoStartMusic && this.wantsAutoplay && !this.userPaused) {
          void this.tryStartCurrentTrack();
        }
        return;
      }

      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.44;
      master.connect(ctx.destination);

      // Filtered wind shimmer bed
      const bufLen = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      let b0 = 0;
      for (let i = 0; i < bufLen; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.96 * b0 + white * 0.04;
        ch[i] = b0 * 1.4;
      }
      const windSource = ctx.createBufferSource();
      windSource.buffer = noiseBuf;
      windSource.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 420;
      windFilter.Q.value = 1.6;

      const windGain = ctx.createGain();
      windGain.gain.value = 0.0;

      windSource.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);
      windSource.start();

      // Continuous spatial wasp hum
      const waspFilter = ctx.createBiquadFilter();
      waspFilter.type = 'lowpass';
      waspFilter.frequency.value = 320;
      waspFilter.Q.value = 2.4;

      const waspGain = ctx.createGain();
      waspGain.gain.value = 0;

      const waspOsc = ctx.createOscillator();
      waspOsc.type = 'sawtooth';
      waspOsc.frequency.value = 132;

      const waspSubOsc = ctx.createOscillator();
      waspSubOsc.type = 'triangle';
      waspSubOsc.frequency.value = 66;

      waspOsc.connect(waspFilter);
      waspSubOsc.connect(waspFilter);
      waspFilter.connect(waspGain);
      waspGain.connect(master);

      waspOsc.start();
      waspSubOsc.start();

      // Quiet spatial fly wing buzz (scales smoothly when approaching a fly)
      const flyFilter = ctx.createBiquadFilter();
      flyFilter.type = 'bandpass';
      flyFilter.frequency.value = 640;
      flyFilter.Q.value = 2.6;

      const flyGain = ctx.createGain();
      flyGain.gain.value = 0;

      const flyOsc1 = ctx.createOscillator();
      flyOsc1.type = 'sawtooth';
      flyOsc1.frequency.value = 216;

      const flyOsc2 = ctx.createOscillator();
      flyOsc2.type = 'triangle';
      flyOsc2.frequency.value = 434;

      flyOsc1.connect(flyFilter);
      flyOsc2.connect(flyFilter);
      flyFilter.connect(flyGain);
      flyGain.connect(master);

      flyOsc1.start();
      flyOsc2.start();

      // Silky dry-leaf / moss micro-rustle buffer (soft smoothed brown-pink noise, zero harsh transients)
      const stepLen = Math.floor(ctx.sampleRate * 0.14);
      const stepBuf = ctx.createBuffer(1, stepLen, ctx.sampleRate);
      const stepData = stepBuf.getChannelData(0);
      let s0 = 0;
      let s1 = 0;
      for (let i = 0; i < stepLen; i++) {
        const u = i / stepLen;
        // Soft convex Hann-like arch envelope so there is never an artificial click
        const env = Math.sin(u * Math.PI) * (1 - u * 0.35);
        const w = Math.random() * 2 - 1;
        s0 = 0.72 * s0 + w * 0.28;
        s1 = 0.88 * s1 + w * 0.12;
        stepData[i] = (s0 * 0.55 + s1 * 0.45) * env * 0.7;
      }

      this.ctx = ctx;
      this.masterGain = master;
      this.windSource = windSource;
      this.windFilter = windFilter;
      this.windGain = windGain;
      this.waspOsc = waspOsc;
      this.waspSubOsc = waspSubOsc;
      this.waspFilter = waspFilter;
      this.waspGain = waspGain;
      this.flyOsc1 = flyOsc1;
      this.flyOsc2 = flyOsc2;
      this.flyFilter = flyFilter;
      this.flyGain = flyGain;
      this.grassStepBuffer = stepBuf;
      this.initialized = true;

      if (autoStartMusic && this.wantsAutoplay && !this.userPaused) {
        void this.tryStartCurrentTrack();
      }
    } catch {
      // Headless or blocked audio context — still attempt HTMLAudioElement music playback
      if (autoStartMusic && this.wantsAutoplay && !this.userPaused) {
        void this.tryStartCurrentTrack();
      }
    }
  }

  public updateAmbience(params: {
    active: boolean;
    isTitle: boolean;
    zone: LocationZone;
    isGusty: boolean;
    hiddenInNettle: boolean;
  }): void {
    const nextVol = computeTargetMusicVolume({
      active: params.active,
      isTitle: params.isTitle,
      hiddenInNettle: params.hiddenInNettle,
      muted: this.muted,
    });
    this.targetMusicVolume = nextVol;
    if (this.audioEl) {
      const target = this.muted ? 0 : nextVol;
      if (Math.abs(this.audioEl.volume - target) > 0.008) {
        this.audioEl.volume += (target - this.audioEl.volume) * 0.14;
      } else {
        this.audioEl.volume = target;
      }
    }

    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (this.lastAmbienceTime >= 0 && t - this.lastAmbienceTime < 0.065) {
      return;
    }
    this.lastAmbienceTime = t;

    if (this.windGain && this.windFilter) {
      if (!params.active) {
        this.windGain.gain.setTargetAtTime(0, t, 0.2);
      } else {
        const targetWind = params.isGusty
          ? 0.115
          : params.zone === 'field'
            ? 0.042
            : 0.016;
        this.windGain.gain.setTargetAtTime(targetWind, t, 0.35);
        this.windFilter.frequency.setTargetAtTime(params.isGusty ? 760 : 380, t, 0.4);
      }
    }
  }

  public updateWaspBuzz(params: {
    active: boolean;
    distance: number;
    hiddenInNettle: boolean;
    hearingMultiplier: number;
    isDiving: boolean;
  }): void {
    if (!this.ctx || !this.waspGain || !this.waspFilter || !this.waspOsc) {
      return;
    }
    const t = this.ctx.currentTime;
    if (this.lastWaspAudioTime >= 0 && t - this.lastWaspAudioTime < 0.06) {
      return;
    }
    this.lastWaspAudioTime = t;
    if (!params.active || params.distance > 22) {
      this.waspGain.gain.setTargetAtTime(0, t, 0.12);
      return;
    }

    const proximity = Math.max(0, Math.min(1, 1 - (params.distance - 2) / 20));
    const gain = proximity * proximity * 0.18 * Math.min(1.8, params.hearingMultiplier);
    const cutoff = params.hiddenInNettle
      ? 240 + proximity * 280
      : 420 + proximity * 950;
    const freq = params.isDiving ? 176 : 126 + proximity * 24;

    this.waspGain.gain.setTargetAtTime(gain, t, 0.08);
    this.waspFilter.frequency.setTargetAtTime(cutoff, t, 0.08);
    this.waspOsc.frequency.setTargetAtTime(freq, t, 0.06);
  }

  public updateFlyBuzz(params: {
    active: boolean;
    nearestDistance: number;
    isCaught: boolean;
    elapsed: number;
  }): void {
    if (
      !this.ctx ||
      !this.flyGain ||
      !this.flyFilter ||
      !this.flyOsc1 ||
      !this.flyOsc2
    ) {
      return;
    }
    const t = this.ctx.currentTime;
    if (this.lastFlyAudioTime >= 0 && t - this.lastFlyAudioTime < 0.06) {
      return;
    }
    this.lastFlyAudioTime = t;
    if (
      !params.active ||
      !Number.isFinite(params.nearestDistance) ||
      params.nearestDistance > 13.5
    ) {
      this.flyGain.gain.setTargetAtTime(0, t, 0.14);
      return;
    }

    const proximity = Math.max(
      0,
      Math.min(1, 1 - (params.nearestDistance - 1.1) / 12.4),
    );
    const flutter =
      1 + Math.sin(params.elapsed * (params.isCaught ? 36 : 19)) * 0.18;
    const gain =
      proximity * proximity * (params.isCaught ? 0.068 : 0.048) * flutter;
    const baseFreq =
      (params.isCaught ? 242 : 212) +
      proximity * 26 +
      Math.sin(params.elapsed * 14) * 6;

    this.flyGain.gain.setTargetAtTime(gain, t, 0.07);
    this.flyFilter.frequency.setTargetAtTime(480 + proximity * 520, t, 0.08);
    this.flyOsc1.frequency.setTargetAtTime(baseFreq, t, 0.05);
    this.flyOsc2.frequency.setTargetAtTime(baseFreq * 2.02, t, 0.05);
  }

  public playGrassStep(hiddenInNettle: boolean, zone: LocationZone): void {
    if (this.muted || this.disposed) return;
    if (!this.ctx || !this.masterGain || !this.grassStepBuffer) return;

    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.grassStepBuffer;
    src.playbackRate.value = 0.82 + Math.random() * 0.34;

    // Warm soft foliage/moss rustle shaping (шорох лапок по мху, траве и коре)
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = zone === 'log' || zone === 'stump' ? 420 : 620;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = hiddenInNettle ? 2200 : 2850;
    lp.Q.value = 0.5;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = hiddenInNettle
      ? 1180 + Math.random() * 340
      : zone === 'log' || zone === 'stump'
        ? 860 + Math.random() * 280
        : 1520 + Math.random() * 520;
    bp.Q.value = 1.05;

    const gain = this.ctx.createGain();
    const peak = hiddenInNettle ? 0.012 : 0.0082;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.032);
    gain.gain.exponentialRampToValueAtTime(0.0002, t + 0.125);

    src.connect(hp);
    hp.connect(bp);
    bp.connect(lp);
    lp.connect(gain);
    gain.connect(this.masterGain);
    src.start(t);
    src.stop(t + 0.135);
  }

  public playPawTap(): void {
    if (this.muted || this.disposed || !this.initialized || !this.pawTapHowl) return;
    const id = this.pawTapHowl.play();
    this.pawTapHowl.volume(0.011 + Math.random() * 0.006, id);
    this.pawTapHowl.rate(0.88 + Math.random() * 0.2, id);
  }

  public silenceLoops(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.waspGain?.gain.setTargetAtTime(0, t, 0.05);
    this.flyGain?.gain.setTargetAtTime(0, t, 0.05);
    this.windGain?.gain.setTargetAtTime(0, t, 0.05);
  }

  public playJump(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175, t);
    osc.frequency.exponentialRampToValueAtTime(340, t + 0.12);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  public playLand(): void {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.09);
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  public playSilkStep(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const pitch = 540 + (Math.random() - 0.5) * 90;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.12, t + 0.06);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.022, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0006, t + 0.12);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.13);
  }

  public playSilkPluck(strandLength: number): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const baseFreq = Math.max(220, Math.min(740, 680 - strandLength * 36));
    const osc = this.ctx.createOscillator();
    const harm = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.008, t + 0.18);

    harm.type = 'sine';
    harm.frequency.setValueAtTime(baseFreq * 2, t);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(baseFreq * 2.2, t);
    filter.Q.value = 1.6;

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.24, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.42);

    osc.connect(filter);
    harm.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    harm.start(t);
    osc.stop(t + 0.44);
    harm.stop(t + 0.44);
  }

  public playPatternClosed(isDecoy: boolean): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const notes = isDecoy ? [392, 466.16, 587.33] : [329.63, 493.88, 659.25];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = t + idx * 0.06;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.72);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.75);
    });
  }

  public playFlyCapture(isAerial = false): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isAerial ? 659.25 : 523.25, t);
    osc.frequency.exponentialRampToValueAtTime(isAerial ? 1046.5 : 783.99, t + 0.16);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(isAerial ? 0.24 : 0.2, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.32);
  }

  public playWebMend(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    [587.33, 880].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = t + i * 0.045;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.38);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  }

  public playGrappleZip(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, t);
    osc.frequency.exponentialRampToValueAtTime(620, t + 0.22);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.22, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.34);
  }

  public playSnapWarning(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(72, t + 0.25);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  public playDash(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(310, t);
    osc.frequency.exponentialRampToValueAtTime(640, t + 0.08);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.19);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.21);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.22);
  }

  public playWaspDiveTelegraph(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, t);
    osc.frequency.exponentialRampToValueAtTime(560, t + 0.38);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.13, t + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.46);
  }

  public playLunarTriumph(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const chord = [220, 329.63, 440, 554.37, 659.25];
    chord.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = t + i * 0.09;
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 2.2);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 2.25);
    });
  }

  public playAcousticPing(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    [740, 1110].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = t + i * 0.07;
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, start + 0.35);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(i === 0 ? 0.14 : 0.085, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.65);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.7);
    });
  }

  public playSilkEcho(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const notes = [523.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = t + i * 0.055;
      osc.type = i === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.045, start + 0.48);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11 - i * 0.02, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.75);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.8);
    });
  }

  public playBloomChime(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const notes = [587.33, 880, 1174.66];
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = t + i * 0.065;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11 - i * 0.02, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.58);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.62);
    });
  }

  public playAnchorProximityChime(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    [740, 1108.73].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = t + i * 0.055;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(i === 0 ? 0.075 : 0.055, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0006, start + 0.28);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  }

  public playAnchorLockChime(lockedCount = 1): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const pitchMult = 1 + Math.max(0, Math.min(3, lockedCount - 1)) * 0.08;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = t + i * 0.045;
      osc.type = i === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * pitchMult, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14 - i * 0.02, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.48);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.5);
    });
  }

  public playCacheDiscovered(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const notes = [392.0, 587.33, 783.99, 987.77];
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = t + i * 0.08;
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.13 - i * 0.018, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.9);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.95);
    });
  }

  public updateRainSound(raining: boolean, stormy: boolean): void {
    if (!this.ctx || !this.windGain || !this.windFilter) return;
    if (this.muted) return;
    const t = this.ctx.currentTime;
    if (stormy) {
      this.windFilter.frequency.setTargetAtTime(720, t, 0.3);
      this.windGain.gain.setTargetAtTime(0.085, t, 0.3);
    } else if (raining) {
      this.windFilter.frequency.setTargetAtTime(540, t, 0.35);
      this.windGain.gain.setTargetAtTime(0.055, t, 0.35);
    }
  }

  public playThunderRoll(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(92, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + 1.45);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, t);
    filter.frequency.exponentialRampToValueAtTime(70, t + 1.45);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.24, t + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 1.55);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 1.6);
  }

  public playSoundStringPluck(noteIdx = 0): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const scale = [293.66, 349.23, 440.0, 523.25, 659.25, 783.99];
    const freq = scale[Math.abs(noteIdx) % scale.length];
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const oscHar = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    oscHar.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    oscHar.frequency.setValueAtTime(freq * 2, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 1.1);
    osc.connect(gain);
    oscHar.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    oscHar.start(t);
    osc.stop(t + 1.15);
    oscHar.stop(t + 1.15);
  }

  public playMowerStall(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 0.9);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 1.0);
  }

  public playQueenWarning(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    [110, 116.54].forEach((f) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.7);
    });
  }

  public playMoonCatchFinale(): void {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const notes = [261.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = t + i * 0.11;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 2.8);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 2.85);
    });
  }

  public dispose(): void {
    this.disposed = true;
    this.unbindGestureUnlock();
    try {
      this.pawStepHowls.forEach((h) => h.unload());
      this.pawStepHowls = [];
      this.pawTapHowl?.unload();
      this.pawTapHowl = null;
      this.customBlobUrls.forEach((u) => URL.revokeObjectURL(u));
      this.customBlobUrls.clear();
      if (this.audioEl) {
        this.audioEl.pause();
        this.audioEl.removeAttribute('src');
        this.audioEl.load();
        this.audioEl.remove();
        this.audioEl = null;
      }
      this.waspOsc?.stop();
      this.waspSubOsc?.stop();
      this.flyOsc1?.stop();
      this.flyOsc2?.stop();
      this.windSource?.stop();
      void this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
    this.ctx = null;
    this.initialized = false;
  }
}
