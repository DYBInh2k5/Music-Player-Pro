type YTPlayerState = -1 | 0 | 1 | 2 | 3 | 5;

interface YTPlayer {
  loadVideoById: (videoId: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  setPlaybackRate: (rate: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string,
        options: {
          height?: string | number;
          width?: string | number;
          videoId?: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: () => void;
            onStateChange?: (e: { data: YTPlayerState }) => void;
            onError?: () => void;
          };
        }
      ) => YTPlayer;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

type YtCallbacks = {
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onPlayStateChange?: (isPlaying: boolean) => void;
  onEnded?: () => void;
  onError?: (msg: string) => void;
};

class YouTubeBridge {
  private player: YTPlayer | null = null;
  private ready = false;
  private initPromise: Promise<void> | null = null;
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private callbacks: YtCallbacks = {};
  private pendingVideoId: string | null = null;

  setCallbacks(callbacks: YtCallbacks): void {
    this.callbacks = callbacks;
  }

  private ensureContainer(): void {
    if (typeof document === "undefined") return;
    if (!document.getElementById("yt-hidden-player")) {
      const div = document.createElement("div");
      div.id = "yt-hidden-player";
      div.style.position = "fixed";
      div.style.width = "1px";
      div.style.height = "1px";
      div.style.opacity = "0";
      div.style.pointerEvents = "none";
      div.style.bottom = "0";
      div.style.right = "0";
      document.body.appendChild(div);
    }
  }

  private loadApi(): Promise<void> {
    if (typeof window === "undefined") return Promise.reject();
    if (this.ready && this.player) return Promise.resolve();
    if (this.initPromise) return this.initPromise;

    this.ensureContainer();

    this.initPromise = new Promise<void>((resolve) => {
      const createPlayer = () => {
        if (!window.YT?.Player) return;
        this.player = new window.YT.Player("yt-hidden-player", {
          height: 1,
          width: 1,
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
          },
          events: {
            onReady: () => {
              this.ready = true;
              if (this.pendingVideoId) {
                const vid = this.pendingVideoId;
                this.pendingVideoId = null;
                this.player?.loadVideoById(vid);
              }
              resolve();
            },
            onStateChange: (event) => {
              if (event.data === 1) {
                this.startPolling();
                this.callbacks.onPlayStateChange?.(true);
              } else if (event.data === 2) {
                this.stopPolling();
                this.callbacks.onPlayStateChange?.(false);
              } else if (event.data === 0) {
                this.stopPolling();
                this.callbacks.onEnded?.();
              }
            },
            onError: () => {
              this.stopPolling();
              this.callbacks.onError?.("Video YouTube này không cho phép nhúng phát trực tiếp.");
            },
          },
        });
      };

      if (window.YT?.Player) {
        createPlayer();
      } else {
        const prevReady = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          prevReady?.();
          createPlayer();
        };
        if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
          const tag = document.createElement("script");
          tag.src = "https://www.youtube.com/iframe_api";
          document.head.appendChild(tag);
        }
      }
    });

    return this.initPromise;
  }

  private startPolling(): void {
    this.stopPolling();
    this.pollTimer = setInterval(() => {
      if (!this.player || !this.ready) return;
      try {
        const current = this.player.getCurrentTime() || 0;
        const duration = this.player.getDuration() || 0;
        this.callbacks.onTimeUpdate?.(current, duration);
      } catch {
        // Ignore transient player reads
      }
    }, 250);
  }

  private stopPolling(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  async loadAndPlay(videoId: string, volume: number, isMuted: boolean, rate: number): Promise<void> {
    this.pendingVideoId = videoId;
    await this.loadApi();
    if (!this.player) return;
    if (this.pendingVideoId === videoId) {
      this.pendingVideoId = null;
      this.player.loadVideoById(videoId);
    }
    this.setVolume(volume, isMuted);
    this.setPlaybackRate(rate);
    this.player.playVideo();
  }

  play(): void {
    if (this.ready) this.player?.playVideo();
  }

  pause(): void {
    this.stopPolling();
    if (this.ready) this.player?.pauseVideo();
  }

  seek(seconds: number): void {
    if (this.ready) this.player?.seekTo(seconds, true);
  }

  setVolume(volume: number, isMuted: boolean): void {
    if (!this.ready || !this.player) return;
    if (isMuted || volume <= 0) {
      this.player.mute();
    } else {
      this.player.unMute();
      this.player.setVolume(Math.round(volume * 100));
    }
  }

  setPlaybackRate(rate: number): void {
    if (this.ready) {
      try {
        this.player?.setPlaybackRate(rate);
      } catch {
        // Some tracks restrict playback rates
      }
    }
  }
}

export const youtubeBridge = new YouTubeBridge();
