"use client";

import {
  Minimize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sparkles,
} from "lucide-react";
import { useMemo } from "react";
import { AudioVisualizer } from "@/components/visualizer/AudioVisualizer";
import { parseLyrics } from "@/lib/audio/lrc-parser";
import { cn, formatTime } from "@/lib/utils";
import { useLibraryStore } from "@/store/useLibraryStore";
import { usePlayerStore } from "@/store/usePlayerStore";
import type { VisualizerMode } from "@/types/music";

export function FullscreenPlayer() {
  const isFullscreen = usePlayerStore((s) => s.isFullscreen);
  const currentTrackId = usePlayerStore((s) => s.currentTrackId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const duration = usePlayerStore((s) => s.duration);
  const visualizerMode = usePlayerStore((s) => s.visualizerMode);

  const setFullscreen = usePlayerStore((s) => s.setFullscreen);
  const setVisualizerMode = usePlayerStore((s) => s.setVisualizerMode);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const nextTrack = usePlayerStore((s) => s.nextTrack);
  const prevTrack = usePlayerStore((s) => s.prevTrack);
  const seek = usePlayerStore((s) => s.seek);

  const tracks = useLibraryStore((s) => s.tracks);
  const currentTrack = tracks.find((t) => t.id === currentTrackId) ?? tracks[0] ?? null;

  const parsedLyrics = useMemo(
    () => parseLyrics(currentTrack?.lyrics),
    [currentTrack?.lyrics]
  );

  const activeIndex = useMemo(() => {
    if (!parsedLyrics.synced) return -1;
    let idx = -1;
    for (let i = 0; i < parsedLyrics.lines.length; i++) {
      if (currentTime >= parsedLyrics.lines[i].time) idx = i;
      else break;
    }
    return idx;
  }, [parsedLyrics, currentTime]);

  if (!isFullscreen || !currentTrack) return null;

  const modes: { id: VisualizerMode; label: string }[] = [
    { id: "bars", label: "Spectrum" },
    { id: "wave", label: "Waveform" },
    { id: "radial", label: "Radial" },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black flex flex-col p-6 md:p-10">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
            Immersive Studio Mode
          </span>
        </div>

        <div className="flex items-center gap-2">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setVisualizerMode(m.id)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                visualizerMode === m.id
                  ? "bg-emerald-500 text-zinc-950"
                  : "bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700"
              )}
            >
              {m.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFullscreen(false)}
            className="ml-2 p-2 rounded-full bg-zinc-800/80 hover:bg-zinc-700 text-white"
            title="Thu nhỏ"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center min-h-0 py-6">
        <div className="flex flex-col items-center gap-6">
          <img
            src={currentTrack.coverUrl}
            alt={currentTrack.title}
            className={cn(
              "w-56 h-56 md:w-72 md:h-72 rounded-2xl object-cover shadow-2xl shadow-emerald-500/10 transition-transform duration-700",
              isPlaying && "scale-[1.03]"
            )}
          />
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white">{currentTrack.title}</h2>
            <p className="text-sm text-zinc-400 mt-1">
              {currentTrack.artist} • {currentTrack.album}
            </p>
          </div>
          <div className="w-full max-w-lg h-32">
            <AudioVisualizer />
          </div>
        </div>

        {/* Synced Lyrics */}
        <div className="h-full max-h-[60vh] overflow-y-auto px-4 flex flex-col justify-center space-y-3">
          {parsedLyrics.lines.length === 0 ? (
            <p className="text-center text-zinc-500 text-sm">
              Bài hát này chưa có lời đồng bộ.
            </p>
          ) : (
            parsedLyrics.lines.map((line, i) => (
              <button
                key={`${line.time}-${i}`}
                type="button"
                onClick={() => line.time >= 0 && seek(line.time)}
                className={cn(
                  "text-left text-lg md:text-2xl font-semibold transition-all duration-300",
                  i === activeIndex
                    ? "text-emerald-400 scale-[1.02]"
                    : "text-zinc-600 hover:text-zinc-300"
                )}
              >
                {line.text}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Bottom controls */}
      <div className="max-w-2xl w-full mx-auto space-y-3">
        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-400 tabular-nums w-10 text-right">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={(e) => seek(parseFloat(e.target.value))}
            className="flex-1 accent-emerald-400 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
          />
          <span className="text-xs text-zinc-400 tabular-nums w-10">
            {formatTime(duration)}
          </span>
        </div>

        <div className="flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => void prevTrack()}
            className="p-2 text-zinc-300 hover:text-white"
          >
            <SkipBack className="w-6 h-6 fill-current" />
          </button>
          <button
            type="button"
            onClick={() => void togglePlay()}
            className="w-12 h-12 rounded-full bg-white text-zinc-950 flex items-center justify-center hover:scale-105 transition-transform"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => void nextTrack()}
            className="p-2 text-zinc-300 hover:text-white"
          >
            <SkipForward className="w-6 h-6 fill-current" />
          </button>
        </div>
      </div>
    </div>
  );
}
