import { EQ_FREQUENCIES } from "./eq-presets";
import { youtubeBridge } from "./youtube-bridge";
import type { Track } from "@/types/music";

type EngineListener = {
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onEnded?: () => void;
  onPlayStateChange?: (isPlaying: boolean) => void;
  onError?: (message: string) => void;
  onLoadedMetadata?: (duration: number) => void;
};

class AudioEngine {
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private filters: BiquadFilterNode[] = [];
  private gainNode: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private listeners: EngineListener = {};
  private eqEnabled = true;
  private eqGains: number[] = [0, 0, 0, 0, 0, 0];
  private volume = 0.8;
  private isMuted = false;
  private playbackRate = 1;
  private graphConnected = false;
  private activeMode: "audio" | "youtube" = "audio";

  private ensureAudio(): HTMLAudioElement {
    if (this.audio) return this.audio;
    if (typeof window === "undefined") {
      throw new Error("AudioEngine can only be used in the browser.");
    }

    const audio = new Audio();
    audio.preload = "metadata";
    audio.crossOrigin = "anonymous";

    audio.addEventListener("timeupdate", () => {
      this.listeners.onTimeUpdate?.(audio.currentTime, audio.duration || 0);
    });

    audio.addEventListener("loadedmetadata", () => {
      this.listeners.onLoadedMetadata?.(audio.duration || 0);
    });

    audio.addEventListener("ended", () => {
      this.listeners.onEnded?.();
    });

    audio.addEventListener("play", () => {
      this.listeners.onPlayStateChange?.(true);
    });

    audio.addEventListener("pause", () => {
      this.listeners.onPlayStateChange?.(false);
    });

    audio.addEventListener("error", () => {
      this.listeners.onError?.("Không thể phát tệp âm thanh này.");
    });

    this.audio = audio;
    return audio;
  }

  private ensureGraph(): void {
    if (this.graphConnected || !this.audio || typeof window === "undefined") return;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(this.audio);
      const gainNode = ctx.createGain();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;

      const filters = EQ_FREQUENCIES.map((band, index) => {
        const filter = ctx.createBiquadFilter();
        if (index === 0) {
          filter.type = "lowshelf";
        } else if (index === EQ_FREQUENCIES.length - 1) {
          filter.type = "highshelf";
        } else {
          filter.type = "peaking";
          filter.Q.value = 1.2;
        }
        filter.frequency.value = band.frequency;
        filter.gain.value = this.eqEnabled ? (this.eqGains[index] ?? 0) : 0;
        return filter;
      });

      let lastNode: AudioNode = source;
      for (const filter of filters) {
        lastNode.connect(filter);
        lastNode = filter;
      }
      lastNode.connect(gainNode);
      gainNode.connect(analyser);
      analyser.connect(ctx.destination);

      gainNode.gain.value = this.isMuted ? 0 : this.volume;

      this.ctx = ctx;
      this.source = source;
      this.filters = filters;
      this.gainNode = gainNode;
      this.analyser = analyser;
      this.graphConnected = true;
    } catch {
      // Fallback to native HTMLAudioElement playback if Web Audio graph fails
      this.graphConnected = false;
    }
  }

  setListeners(listeners: EngineListener): void {
    this.listeners = listeners;
    youtubeBridge.setCallbacks({
      onTimeUpdate: (t, d) => {
        if (this.activeMode === "youtube") this.listeners.onTimeUpdate?.(t, d);
      },
      onPlayStateChange: (playing) => {
        if (this.activeMode === "youtube") this.listeners.onPlayStateChange?.(playing);
      },
      onEnded: () => {
        if (this.activeMode === "youtube") this.listeners.onEnded?.();
      },
      onError: (msg) => {
        if (this.activeMode === "youtube") this.listeners.onError?.(msg);
      },
    });
  }

  async loadAndPlay(track: Track): Promise<void> {
    this.updateMediaSession(track);

    if (track.source === "youtube" || track.youtubeId) {
      this.activeMode = "youtube";
      this.audio?.pause();
      const vid = track.youtubeId || track.id.replace(/^yt_/, "");
      await youtubeBridge.loadAndPlay(vid, this.volume, this.isMuted, this.playbackRate);
      return;
    }

    this.activeMode = "audio";
    youtubeBridge.pause();
    const audio = this.ensureAudio();
    const isCorsFriendly =
      track.url.startsWith("/") ||
      track.url.startsWith("blob:") ||
      track.source === "audius";

    if (isCorsFriendly) {
      audio.crossOrigin = "anonymous";
      this.ensureGraph();
    } else {
      audio.removeAttribute("crossorigin");
    }

    if (this.ctx && this.ctx.state === "suspended") {
      await this.ctx.resume().catch(() => undefined);
    }

    if (audio.src !== track.url) {
      audio.src = track.url;
      audio.load();
    }

    audio.playbackRate = this.playbackRate;
    this.applyVolume();

    await audio.play();
  }

  async play(): Promise<void> {
    if (this.activeMode === "youtube") {
      youtubeBridge.play();
      return;
    }
    const audio = this.ensureAudio();
    this.ensureGraph();
    if (this.ctx && this.ctx.state === "suspended") {
      await this.ctx.resume().catch(() => undefined);
    }
    await audio.play();
  }

  pause(): void {
    if (this.activeMode === "youtube") {
      youtubeBridge.pause();
      return;
    }
    this.audio?.pause();
  }

  seek(time: number): void {
    if (this.activeMode === "youtube") {
      youtubeBridge.seek(time);
      return;
    }
    if (!this.audio) return;
    const duration = this.audio.duration || 0;
    this.audio.currentTime = Math.max(0, Math.min(time, duration));
  }

  setVolume(volume: number, isMuted = this.isMuted): void {
    this.volume = Math.max(0, Math.min(1, volume));
    this.isMuted = isMuted;
    this.applyVolume();
    youtubeBridge.setVolume(this.volume, this.isMuted);
  }

  private applyVolume(): void {
    const effective = this.isMuted ? 0 : this.volume;
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(effective, this.ctx.currentTime, 0.02);
    } else if (this.audio) {
      this.audio.volume = effective;
    }
  }

  setPlaybackRate(rate: number): void {
    this.playbackRate = rate;
    if (this.audio) {
      this.audio.playbackRate = rate;
    }
    youtubeBridge.setPlaybackRate(rate);
  }

  setEqualizer(enabled: boolean, gains: number[]): void {
    this.eqEnabled = enabled;
    this.eqGains = [...gains];
    if (!this.ctx) return;
    this.filters.forEach((filter, idx) => {
      const target = enabled ? (gains[idx] ?? 0) : 0;
      filter.gain.setTargetAtTime(target, this.ctx!.currentTime, 0.02);
    });
  }

  getFrequencyData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser) return false;
    this.analyser.getByteFrequencyData(target);
    return true;
  }

  getTimeDomainData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser) return false;
    this.analyser.getByteTimeDomainData(target);
    return true;
  }

  private updateMediaSession(track: Track): void {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist,
        album: track.album,
        artwork: track.coverUrl
          ? [{ src: track.coverUrl, sizes: "512x512", type: "image/png" }]
          : [],
      });
    } catch {
      // Ignore environments with partial MediaSession support
    }
  }
}

export const audioEngine = new AudioEngine();
