"use client";

import { create } from "zustand";
import { audioEngine } from "@/lib/audio/audio-engine";
import { EQ_PRESETS } from "@/lib/audio/eq-presets";
import { useLibraryStore } from "./useLibraryStore";
import type { RepeatMode, RightPanelMode, Track, VisualizerMode } from "@/types/music";

interface PlayerState {
  currentTrackId: string | null;
  queueIds: string[];
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  repeatMode: RepeatMode;
  isShuffled: boolean;
  rightPanel: RightPanelMode;
  isFullscreen: boolean;
  visualizerMode: VisualizerMode;
  eqEnabled: boolean;
  eqPresetId: string;
  eqGains: [number, number, number, number, number, number];
  sleepTimerEndAt: number | null;
  errorMessage: string | null;

  initEngineListeners: () => void;
  playTrack: (track: Track, queueTracks?: Track[]) => Promise<void>;
  togglePlay: () => Promise<void>;
  nextTrack: () => Promise<void>;
  prevTrack: () => Promise<void>;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setPlaybackRate: (rate: number) => void;
  cycleRepeat: () => void;
  toggleShuffle: () => void;
  setRightPanel: (panel: RightPanelMode) => void;
  toggleRightPanel: (panel: Exclude<RightPanelMode, "none">) => void;
  setFullscreen: (open: boolean) => void;
  setVisualizerMode: (mode: VisualizerMode) => void;
  setEqEnabled: (enabled: boolean) => void;
  setEqPreset: (presetId: string) => void;
  setEqBandGain: (index: number, gain: number) => void;
  addToQueue: (trackId: string) => void;
  removeFromQueue: (trackId: string) => void;
  setSleepTimer: (minutes: number | null) => void;
  clearError: () => void;
}

let listenersBound = false;

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrackId: null,
  queueIds: [],
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.8,
  isMuted: false,
  playbackRate: 1,
  repeatMode: "all",
  isShuffled: false,
  rightPanel: "none",
  isFullscreen: false,
  visualizerMode: "bars",
  eqEnabled: true,
  eqPresetId: "flat",
  eqGains: [0, 0, 0, 0, 0, 0],
  sleepTimerEndAt: null,
  errorMessage: null,

  initEngineListeners: () => {
    if (listenersBound) return;
    listenersBound = true;

    audioEngine.setListeners({
      onTimeUpdate: (currentTime, duration) => {
        const endAt = get().sleepTimerEndAt;
        if (endAt && Date.now() >= endAt) {
          audioEngine.pause();
          set({ sleepTimerEndAt: null, isPlaying: false });
          return;
        }
        set({ currentTime, duration: duration || get().duration });
      },
      onLoadedMetadata: (duration) => {
        set({ duration });
      },
      onPlayStateChange: (isPlaying) => {
        set({ isPlaying });
      },
      onEnded: () => {
        const { repeatMode } = get();
        if (repeatMode === "one") {
          audioEngine.seek(0);
          void audioEngine.play();
        } else {
          void get().nextTrack();
        }
      },
      onError: (message) => {
        set({ errorMessage: message, isPlaying: false });
      },
    });
  },

  playTrack: async (track, queueTracks) => {
    get().initEngineListeners();
    const libraryTracks = useLibraryStore.getState().tracks;
    const nextQueue =
      queueTracks && queueTracks.length > 0
        ? queueTracks.map((t) => t.id)
        : get().queueIds.length > 0
        ? get().queueIds
        : libraryTracks.map((t) => t.id);

    if (!nextQueue.includes(track.id)) {
      nextQueue.unshift(track.id);
    }

    set({
      currentTrackId: track.id,
      queueIds: nextQueue,
      currentTime: 0,
      duration: track.duration || 0,
      errorMessage: null,
    });

    try {
      await audioEngine.loadAndPlay(track);
      void useLibraryStore.getState().recordPlay(track.id, track.duration);
    } catch {
      set({ errorMessage: "Không thể phát bài hát này.", isPlaying: false });
    }
  },

  togglePlay: async () => {
    get().initEngineListeners();
    const { currentTrackId, isPlaying } = get();
    const tracks = useLibraryStore.getState().tracks;

    if (!currentTrackId) {
      if (tracks.length > 0) {
        await get().playTrack(tracks[0], tracks);
      }
      return;
    }

    if (isPlaying) {
      audioEngine.pause();
    } else {
      await audioEngine.play().catch(() => {
        set({ errorMessage: "Trình duyệt chặn tự động phát, hãy thử lại." });
      });
    }
  },

  nextTrack: async () => {
    const { currentTrackId, queueIds, isShuffled, repeatMode } = get();
    const tracks = useLibraryStore.getState().tracks;
    const ids = queueIds.length > 0 ? queueIds : tracks.map((t) => t.id);
    if (ids.length === 0) return;

    let nextId: string;
    if (isShuffled && ids.length > 1) {
      const candidates = ids.filter((id) => id !== currentTrackId);
      nextId = candidates[Math.floor(Math.random() * candidates.length)];
    } else {
      const idx = currentTrackId ? ids.indexOf(currentTrackId) : -1;
      if (idx + 1 >= ids.length) {
        if (repeatMode === "off") {
          audioEngine.pause();
          set({ isPlaying: false });
          return;
        }
        nextId = ids[0];
      } else {
        nextId = ids[idx + 1];
      }
    }

    const next = tracks.find((t) => t.id === nextId);
    if (next) {
      await get().playTrack(next, tracks.filter((t) => ids.includes(t.id)));
    }
  },

  prevTrack: async () => {
    const { currentTrackId, queueIds, currentTime } = get();
    if (currentTime > 3) {
      audioEngine.seek(0);
      set({ currentTime: 0 });
      return;
    }

    const tracks = useLibraryStore.getState().tracks;
    const ids = queueIds.length > 0 ? queueIds : tracks.map((t) => t.id);
    if (ids.length === 0) return;

    const idx = currentTrackId ? ids.indexOf(currentTrackId) : 0;
    const prevIdx = (idx - 1 + ids.length) % ids.length;
    const prev = tracks.find((t) => t.id === ids[prevIdx]);
    if (prev) {
      await get().playTrack(prev, tracks.filter((t) => ids.includes(t.id)));
    }
  },

  seek: (time) => {
    audioEngine.seek(time);
    set({ currentTime: time });
  },

  setVolume: (volume) => {
    const clamped = Math.max(0, Math.min(1, volume));
    audioEngine.setVolume(clamped, clamped === 0);
    set({ volume: clamped, isMuted: clamped === 0 });
  },

  toggleMute: () => {
    const nextMuted = !get().isMuted;
    audioEngine.setVolume(get().volume, nextMuted);
    set({ isMuted: nextMuted });
  },

  setPlaybackRate: (rate) => {
    audioEngine.setPlaybackRate(rate);
    set({ playbackRate: rate });
  },

  cycleRepeat: () => {
    const order: RepeatMode[] = ["off", "all", "one"];
    const next = order[(order.indexOf(get().repeatMode) + 1) % order.length];
    set({ repeatMode: next });
  },

  toggleShuffle: () => set((s) => ({ isShuffled: !s.isShuffled })),

  setRightPanel: (panel) => set({ rightPanel: panel }),

  toggleRightPanel: (panel) =>
    set((s) => ({ rightPanel: s.rightPanel === panel ? "none" : panel })),

  setFullscreen: (open) => set({ isFullscreen: open }),

  setVisualizerMode: (mode) => set({ visualizerMode: mode }),

  setEqEnabled: (enabled) => {
    audioEngine.setEqualizer(enabled, get().eqGains);
    set({ eqEnabled: enabled });
  },

  setEqPreset: (presetId) => {
    const preset = EQ_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    audioEngine.setEqualizer(get().eqEnabled, preset.gains);
    set({ eqPresetId: presetId, eqGains: [...preset.gains] });
  },

  setEqBandGain: (index, gain) => {
    const next = [...get().eqGains] as [number, number, number, number, number, number];
    next[index] = Math.max(-12, Math.min(12, gain));
    audioEngine.setEqualizer(get().eqEnabled, next);
    set({ eqGains: next, eqPresetId: "custom" });
  },

  addToQueue: (trackId) =>
    set((s) => ({
      queueIds: s.queueIds.includes(trackId) ? s.queueIds : [...s.queueIds, trackId],
    })),

  removeFromQueue: (trackId) =>
    set((s) => ({
      queueIds: s.queueIds.filter((id) => id !== trackId),
    })),

  setSleepTimer: (minutes) =>
    set({
      sleepTimerEndAt: minutes ? Date.now() + minutes * 60 * 1000 : null,
    }),

  clearError: () => set({ errorMessage: null }),
}));
