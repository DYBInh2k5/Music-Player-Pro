export type RepeatMode = "off" | "all" | "one";

export type RightPanelMode = "none" | "queue" | "lyrics" | "eq";

export type VisualizerMode = "bars" | "wave" | "radial";

export type AppView = "home" | "search" | "library" | "playlist" | "stats";

export interface LyricLine {
  time: number; // seconds
  text: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number; // seconds
  url: string;
  coverUrl: string;
  isLocal?: boolean;
  isSample?: boolean;
  isPreview?: boolean;
  source?: "local" | "sample" | "audius" | "itunes" | "youtube";
  youtubeId?: string;
  storagePath?: string;
  lyrics?: string; // raw LRC or plain text
  createdAt: number;
  playCount?: number;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl?: string;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface EqualizerBand {
  frequency: number;
  label: string;
  gain: number; // -12 to +12 dB
}

export interface EqualizerPreset {
  id: string;
  name: string;
  gains: [number, number, number, number, number, number];
}

export interface PlayHistoryEntry {
  trackId: string;
  playedAt: number;
  durationListened: number; // seconds
}

export interface UserPreferences {
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  repeatMode: RepeatMode;
  isShuffled: boolean;
  crossfadeSeconds: number;
  eqEnabled: boolean;
  eqPresetId: string;
  eqGains: [number, number, number, number, number, number];
  visualizerMode: VisualizerMode;
}
