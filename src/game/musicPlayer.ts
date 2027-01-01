import { useSyncExternalStore } from 'react';
import { VOLNA_TRACKS } from './playlist';

interface MusicSnapshot {
  trackId: string | null;
  title: string;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
}

interface PlayableTrack {
  id: string;
  title: string;
  src: string;
  durationSec: number;
}

const INITIAL_SNAPSHOT: MusicSnapshot = {
  trackId: null,
  title: '',
  isPlaying: false,
  currentTime: 0,
  duration: 0,
};

let snapshot: MusicSnapshot = INITIAL_SNAPSHOT;
let audioEl: HTMLAudioElement | null = null;
let isMuted = false;
let targetVolume = 0.85;
let autoplayEnabled = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

function setSnapshot(partial: Partial<MusicSnapshot>) {
  snapshot = { ...snapshot, ...partial };
  emit();
}

function pickRandomNextTrack(excludeId: string | null): PlayableTrack | null {
  if (VOLNA_TRACKS.length === 0) return null;
  const candidates =
    VOLNA_TRACKS.length > 1
      ? VOLNA_TRACKS.filter((t) => t.id !== excludeId)
      : VOLNA_TRACKS;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  return {
    id: chosen.id,
    title: `${chosen.artist} – ${chosen.title}`,
    src: chosen.src,
    durationSec: chosen.durationSec,
  };
}

function startTrack(el: HTMLAudioElement, track: PlayableTrack, loop: boolean, vol: number) {
  el.pause();
  el.src = track.src;
  el.loop = loop;
  el.currentTime = 0;
  targetVolume = vol;
  el.muted = isMuted;
  el.volume = isMuted ? 0 : vol;
  setSnapshot({
    trackId: track.id,
    title: track.title,
    isPlaying: true,
    currentTime: 0,
    duration: track.durationSec,
  });
  el.play().catch(() => {
    setSnapshot({ isPlaying: false });
  });
}

function ensureAudio(): HTMLAudioElement {
  if (audioEl) return audioEl;
  const el = new Audio();
  el.preload = 'auto';
  el.volume = isMuted ? 0 : targetVolume;

  el.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(el.duration) && el.duration > 0) {
      setSnapshot({ duration: el.duration });
    }
  });
  el.addEventListener('timeupdate', () => {
    setSnapshot({ currentTime: el.currentTime });
  });
  el.addEventListener('play', () => {
    setSnapshot({ isPlaying: true });
  });
  el.addEventListener('pause', () => {
    if (snapshot.trackId !== null) {
      setSnapshot({ isPlaying: false });
    }
  });
  el.addEventListener('ended', () => {
    if (el.loop) return;
    if (autoplayEnabled) {
      const next = pickRandomNextTrack(snapshot.trackId);
      if (next) {
        startTrack(el, next, false, 0.85);
        return;
      }
    }
    setSnapshot({
      trackId: null,
      title: '',
      isPlaying: false,
      currentTime: 0,
      duration: 0,
    });
  });
  el.addEventListener('error', () => {
    setSnapshot({
      trackId: null,
      title: '',
      isPlaying: false,
      currentTime: 0,
      duration: 0,
    });
  });

  audioEl = el;
  return el;
}

export const musicPlayer = {
  setMuted(muted: boolean) {
    isMuted = muted;
    if (audioEl) {
      audioEl.muted = muted;
      audioEl.volume = muted ? 0 : targetVolume;
    }
  },

  toggle(track: PlayableTrack) {
    const el = ensureAudio();
    autoplayEnabled = true;
    el.loop = false;
    targetVolume = 0.85;
    el.muted = isMuted;
    el.volume = isMuted ? 0 : targetVolume;
    if (snapshot.trackId === track.id) {
      if (el.paused) {
        el.play().catch(() => setSnapshot({ isPlaying: false }));
      } else {
        el.pause();
      }
      return;
    }

    startTrack(el, track, false, 0.85);
  },

  /** Starts a quiet looping ambient track (used for the New Year's letter and fireworks finale). */
  playAmbientLoop(track: { id: string; title: string; src: string; volume?: number }) {
    const el = ensureAudio();
    const vol = track.volume ?? 0.24;
    autoplayEnabled = false;
    if (snapshot.trackId === track.id && el.loop) {
      targetVolume = vol;
      el.muted = isMuted;
      el.volume = isMuted ? 0 : vol;
      if (el.paused) {
        el.play().catch(() => setSnapshot({ isPlaying: false }));
      }
      return;
    }

    startTrack(
      el,
      { id: track.id, title: track.title, src: track.src, durationSec: 0 },
      true,
      vol
    );
  },

  seek(targetSec: number) {
    if (!audioEl || snapshot.trackId === null) return;
    const clamped = Math.max(0, Math.min(targetSec, snapshot.duration || targetSec));
    audioEl.currentTime = clamped;
    setSnapshot({ currentTime: clamped });
  },

  /** Called when BSOD happens or when exiting after the fireworks finale. */
  stop() {
    autoplayEnabled = false;
    if (audioEl) {
      audioEl.loop = false;
      audioEl.pause();
      audioEl.currentTime = 0;
    }
    targetVolume = 0.85;
    snapshot = INITIAL_SNAPSHOT;
    emit();
  },

  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getSnapshot(): MusicSnapshot {
    return snapshot;
  },
};

export function useMusicPlayer(): MusicSnapshot {
  return useSyncExternalStore(musicPlayer.subscribe, musicPlayer.getSnapshot);
}
