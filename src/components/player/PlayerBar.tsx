"use client";

import {
  Heart,
  ListMusic,
  Maximize2,
  Mic2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Timer,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useState } from "react";
import { cn, formatTime } from "@/lib/utils";
import { useLibraryStore } from "@/store/useLibraryStore";
import { usePlayerStore } from "@/store/usePlayerStore";

export function PlayerBar() {
  const [timerMenuOpen, setTimerMenuOpen] = useState(false);

  const currentTrackId = usePlayerStore((s) => s.currentTrackId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const duration = usePlayerStore((s) => s.duration);
  const volume = usePlayerStore((s) => s.volume);
  const isMuted = usePlayerStore((s) => s.isMuted);
  const playbackRate = usePlayerStore((s) => s.playbackRate);
  const repeatMode = usePlayerStore((s) => s.repeatMode);
  const isShuffled = usePlayerStore((s) => s.isShuffled);
  const rightPanel = usePlayerStore((s) => s.rightPanel);
  const sleepTimerEndAt = usePlayerStore((s) => s.sleepTimerEndAt);

  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const nextTrack = usePlayerStore((s) => s.nextTrack);
  const prevTrack = usePlayerStore((s) => s.prevTrack);
  const seek = usePlayerStore((s) => s.seek);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const toggleMute = usePlayerStore((s) => s.toggleMute);
  const setPlaybackRate = usePlayerStore((s) => s.setPlaybackRate);
  const cycleRepeat = usePlayerStore((s) => s.cycleRepeat);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const toggleRightPanel = usePlayerStore((s) => s.toggleRightPanel);
  const setFullscreen = usePlayerStore((s) => s.setFullscreen);
  const setSleepTimer = usePlayerStore((s) => s.setSleepTimer);

  const tracks = useLibraryStore((s) => s.tracks);
  const likedTrackIds = useLibraryStore((s) => s.likedTrackIds);
  const toggleLike = useLibraryStore((s) => s.toggleLike);

  const currentTrack = tracks.find((t) => t.id === currentTrackId) ?? tracks[0] ?? null;
  const isLiked = currentTrack ? likedTrackIds.includes(currentTrack.id) : false;
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <footer className="h-22 shrink-0 bg-zinc-950/95 backdrop-blur-xl border-t border-zinc-900 px-4 flex items-center justify-between gap-4">
      {/* Left: Current track info */}
      <div className="flex items-center gap-3 min-w-0 w-1/4">
        {currentTrack ? (
          <>
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              className="relative group shrink-0"
              title="Mở toàn màn hình"
            >
              <img
                src={currentTrack.coverUrl}
                alt={currentTrack.title}
                className="w-13 h-13 rounded-lg object-cover bg-zinc-800"
              />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {currentTrack.title}
              </p>
              <p className="text-xs text-zinc-400 truncate">{currentTrack.artist}</p>
            </div>
            <button
              type="button"
              onClick={() => void toggleLike(currentTrack.id)}
              className={cn(
                "p-1.5 rounded-full transition-colors shrink-0",
                isLiked ? "text-emerald-400" : "text-zinc-400 hover:text-white"
              )}
              title={isLiked ? "Bỏ thích" : "Yêu thích"}
            >
              <Heart className={cn("w-4 h-4", isLiked && "fill-current")} />
            </button>
          </>
        ) : (
          <p className="text-xs text-zinc-500">Chưa chọn bài hát</p>
        )}
      </div>

      {/* Center: Transport controls + Seek bar */}
      <div className="flex flex-col items-center gap-1.5 flex-1 max-w-xl">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={toggleShuffle}
            title="Phát ngẫu nhiên"
            className={cn(
              "p-1.5 rounded-full transition-colors",
              isShuffled ? "text-emerald-400" : "text-zinc-400 hover:text-white"
            )}
          >
            <Shuffle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => void prevTrack()}
            title="Bài trước"
            className="p-1.5 text-zinc-300 hover:text-white transition-colors"
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>

          <button
            type="button"
            onClick={() => void togglePlay()}
            title={isPlaying ? "Tạm dừng" : "Phát"}
            className="w-9 h-9 rounded-full bg-white hover:scale-105 text-zinc-950 flex items-center justify-center transition-transform shadow-md"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => void nextTrack()}
            title="Bài tiếp theo"
            className="p-1.5 text-zinc-300 hover:text-white transition-colors"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>

          <button
            type="button"
            onClick={cycleRepeat}
            title={`Lặp lại: ${repeatMode}`}
            className={cn(
              "p-1.5 rounded-full transition-colors",
              repeatMode !== "off" ? "text-emerald-400" : "text-zinc-400 hover:text-white"
            )}
          >
            {repeatMode === "one" ? (
              <Repeat1 className="w-4 h-4" />
            ) : (
              <Repeat className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="w-full flex items-center gap-2.5">
          <span className="text-[11px] text-zinc-400 tabular-nums w-9 text-right">
            {formatTime(currentTime)}
          </span>
          <div className="relative flex-1 h-1.5 bg-zinc-800 rounded-full flex items-center">
            <div
              className="absolute left-0 top-0 bottom-0 bg-emerald-400 rounded-full pointer-events-none"
              style={{ width: `${progressPct}%` }}
            />
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              onChange={(e) => seek(parseFloat(e.target.value))}
              className="player-range relative z-10 w-full h-3"
              aria-label="Thanh tiến trình"
            />
          </div>
          <span className="text-[11px] text-zinc-400 tabular-nums w-9">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Right: Panels, Speed, Sleep Timer, Volume, Fullscreen */}
      <div className="hidden sm:flex items-center justify-end gap-2 w-1/4">
        <select
          value={playbackRate}
          onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
          title="Tốc độ phát"
          className="bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300 rounded-lg px-1.5 py-1 focus:outline-none"
        >
          {[0.75, 1, 1.25, 1.5, 2].map((r) => (
            <option key={r} value={r}>
              {r}x
            </option>
          ))}
        </select>

        <div className="relative">
          <button
            type="button"
            onClick={() => setTimerMenuOpen((o) => !o)}
            title="Hẹn giờ tắt nhạc"
            className={cn(
              "p-1.5 rounded-lg transition-colors",
              sleepTimerEndAt ? "text-emerald-400" : "text-zinc-400 hover:text-white"
            )}
          >
            <Timer className="w-4 h-4" />
          </button>
          {timerMenuOpen && (
            <div
              onMouseLeave={() => setTimerMenuOpen(false)}
              className="absolute right-0 bottom-9 z-30 w-36 rounded-xl bg-zinc-900 border border-zinc-800 shadow-2xl p-1 text-xs"
            >
              {[15, 30, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setSleepTimer(m);
                    setTimerMenuOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 text-zinc-200"
                >
                  Tắt sau {m} phút
                </button>
              ))}
              {sleepTimerEndAt && (
                <button
                  type="button"
                  onClick={() => {
                    setSleepTimer(null);
                    setTimerMenuOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-red-500/15 text-red-400 border-t border-zinc-800 mt-1"
                >
                  Hủy hẹn giờ
                </button>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleRightPanel("lyrics")}
          title="Lời bài hát"
          className={cn(
            "p-1.5 rounded-lg transition-colors",
            rightPanel === "lyrics" ? "text-emerald-400" : "text-zinc-400 hover:text-white"
          )}
        >
          <Mic2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => toggleRightPanel("queue")}
          title="Hàng đợi"
          className={cn(
            "p-1.5 rounded-lg transition-colors",
            rightPanel === "queue" ? "text-emerald-400" : "text-zinc-400 hover:text-white"
          )}
        >
          <ListMusic className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => toggleRightPanel("eq")}
          title="Equalizer"
          className={cn(
            "p-1.5 rounded-lg transition-colors",
            rightPanel === "eq" ? "text-emerald-400" : "text-zinc-400 hover:text-white"
          )}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5 w-24">
          <button
            type="button"
            onClick={toggleMute}
            title={isMuted ? "Bật âm" : "Tắt âm"}
            className="p-1 text-zinc-400 hover:text-white"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={isMuted ? 0 : volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-full accent-emerald-400 h-1 bg-zinc-800 rounded-lg cursor-pointer"
            aria-label="Âm lượng"
          />
        </div>

        <button
          type="button"
          onClick={() => setFullscreen(true)}
          title="Toàn màn hình & Visualizer"
          className="p-1.5 rounded-lg text-zinc-400 hover:text-white"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>
    </footer>
  );
}
