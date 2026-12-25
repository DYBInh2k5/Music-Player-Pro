"use client";

import { ListMusic, Mic2, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { EQ_FREQUENCIES, EQ_PRESETS } from "@/lib/audio/eq-presets";
import { parseLyrics } from "@/lib/audio/lrc-parser";
import { cn, formatTime } from "@/lib/utils";
import { useLibraryStore } from "@/store/useLibraryStore";
import { usePlayerStore } from "@/store/usePlayerStore";

export function RightPanel() {
  const rightPanel = usePlayerStore((s) => s.rightPanel);
  const setRightPanel = usePlayerStore((s) => s.setRightPanel);
  const currentTrackId = usePlayerStore((s) => s.currentTrackId);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const queueIds = usePlayerStore((s) => s.queueIds);
  const eqEnabled = usePlayerStore((s) => s.eqEnabled);
  const eqPresetId = usePlayerStore((s) => s.eqPresetId);
  const eqGains = usePlayerStore((s) => s.eqGains);
  const setEqEnabled = usePlayerStore((s) => s.setEqEnabled);
  const setEqPreset = usePlayerStore((s) => s.setEqPreset);
  const setEqBandGain = usePlayerStore((s) => s.setEqBandGain);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const removeFromQueue = usePlayerStore((s) => s.removeFromQueue);
  const seek = usePlayerStore((s) => s.seek);

  const tracks = useLibraryStore((s) => s.tracks);
  const updateTrackLyrics = useLibraryStore((s) => s.updateTrackLyrics);

  const [editingLyrics, setEditingLyrics] = useState(false);
  const [lyricsDraft, setLyricsDraft] = useState("");
  const activeLineRef = useRef<HTMLButtonElement | null>(null);

  const currentTrack = tracks.find((t) => t.id === currentTrackId) ?? null;

  const parsedLyrics = useMemo(
    () => parseLyrics(currentTrack?.lyrics),
    [currentTrack?.lyrics]
  );

  const activeLyricIndex = useMemo(() => {
    if (!parsedLyrics.synced) return -1;
    let idx = -1;
    for (let i = 0; i < parsedLyrics.lines.length; i++) {
      if (currentTime >= parsedLyrics.lines[i].time) {
        idx = i;
      } else {
        break;
      }
    }
    return idx;
  }, [parsedLyrics, currentTime]);

  useEffect(() => {
    if (rightPanel === "lyrics" && activeLyricIndex >= 0) {
      activeLineRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeLyricIndex, rightPanel]);

  if (rightPanel === "none") return null;

  const queueTracks = queueIds
    .map((id) => tracks.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <aside className="w-80 shrink-0 bg-zinc-950 border-l border-zinc-900 flex flex-col">
      {/* Header tabs */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-zinc-900">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setRightPanel("queue")}
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
              rightPanel === "queue"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-white"
            )}
          >
            <ListMusic className="w-3.5 h-3.5" /> Hàng đợi
          </button>
          <button
            type="button"
            onClick={() => setRightPanel("lyrics")}
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
              rightPanel === "lyrics"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-white"
            )}
          >
            <Mic2 className="w-3.5 h-3.5" /> Lời bài hát
          </button>
          <button
            type="button"
            onClick={() => setRightPanel("eq")}
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
              rightPanel === "eq"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-white"
            )}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> EQ
          </button>
        </div>

        <button
          type="button"
          onClick={() => setRightPanel("none")}
          className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3">
        {rightPanel === "queue" && (
          <div className="space-y-4">
            {currentTrack && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                  Đang phát
                </p>
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <img
                    src={currentTrack.coverUrl}
                    alt={currentTrack.title}
                    className="w-11 h-11 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-emerald-400 truncate">
                      {currentTrack.title}
                    </p>
                    <p className="text-xs text-zinc-400 truncate">{currentTrack.artist}</p>
                  </div>
                </div>
              </div>
            )}

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Tiếp theo ({queueTracks.length})
              </p>
              <div className="space-y-1">
                {queueTracks.map((track) => (
                  <div
                    key={track.id}
                    className="group flex items-center gap-2.5 p-2 rounded-xl hover:bg-zinc-900 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => void playTrack(track, queueTracks)}
                      className="flex-1 flex items-center gap-2.5 min-w-0 text-left"
                    >
                      <img
                        src={track.coverUrl}
                        alt={track.title}
                        className="w-9 h-9 rounded-md object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p
                          className={cn(
                            "text-xs font-medium truncate",
                            track.id === currentTrackId ? "text-emerald-400" : "text-zinc-200"
                          )}
                        >
                          {track.title}
                        </p>
                        <p className="text-[11px] text-zinc-400 truncate">
                          {track.artist} • {formatTime(track.duration)}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromQueue(track.id)}
                      className="p-1 text-zinc-500 opacity-0 group-hover:opacity-100 hover:text-red-400"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {rightPanel === "lyrics" && (
          <div className="space-y-3">
            {!currentTrack ? (
              <p className="text-xs text-zinc-400 text-center py-8">
                Chọn một bài hát để xem lời bài hát.
              </p>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">{currentTrack.title}</p>
                    <p className="text-xs text-zinc-400">{currentTrack.artist}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLyricsDraft(currentTrack.lyrics ?? "");
                      setEditingLyrics((v) => !v);
                    }}
                    className="text-xs px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300"
                  >
                    {editingLyrics ? "Đóng" : "Sửa LRC"}
                  </button>
                </div>

                {editingLyrics ? (
                  <div className="space-y-2">
                    <textarea
                      value={lyricsDraft}
                      onChange={(e) => setLyricsDraft(e.target.value)}
                      rows={10}
                      placeholder="[00:00.00] Dòng lời bài hát..."
                      className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        void updateTrackLyrics(currentTrack.id, lyricsDraft);
                        setEditingLyrics(false);
                      }}
                      className="w-full py-2 rounded-xl bg-emerald-500 text-zinc-950 font-semibold text-xs"
                    >
                      Lưu lời bài hát
                    </button>
                  </div>
                ) : parsedLyrics.lines.length === 0 ? (
                  <p className="text-xs text-zinc-400 text-center py-8">
                    Chưa có lời bài hát. Nhấn &ldquo;Sửa LRC&rdquo; để thêm.
                  </p>
                ) : (
                  <div className="space-y-2 py-2">
                    {parsedLyrics.lines.map((line, i) => {
                      const active = i === activeLyricIndex;
                      return (
                        <button
                          key={`${line.time}-${i}`}
                          ref={active ? activeLineRef : undefined}
                          type="button"
                          onClick={() => {
                            if (line.time >= 0) seek(line.time);
                          }}
                          className={cn(
                            "w-full text-left px-2.5 py-1.5 rounded-lg text-sm transition-all",
                            active
                              ? "text-emerald-400 font-semibold bg-emerald-500/10 scale-[1.01]"
                              : "text-zinc-400 hover:text-zinc-200"
                          )}
                        >
                          {line.text}
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {rightPanel === "eq" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-200">Equalizer 6 băng tần</span>
              <button
                type="button"
                onClick={() => setEqEnabled(!eqEnabled)}
                className={cn(
                  "px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors",
                  eqEnabled
                    ? "bg-emerald-500 text-zinc-950"
                    : "bg-zinc-800 text-zinc-400"
                )}
              >
                {eqEnabled ? "Đang bật" : "Đã tắt"}
              </button>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1.5">Preset âm thanh</label>
              <select
                value={eqPresetId}
                onChange={(e) => setEqPreset(e.target.value)}
                className="w-full rounded-xl bg-zinc-900 border border-zinc-800 px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                {EQ_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
                {eqPresetId === "custom" && <option value="custom">Tùy chỉnh</option>}
              </select>
            </div>

            <div className="space-y-3 pt-1">
              {EQ_FREQUENCIES.map((band, idx) => (
                <div key={band.frequency} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-zinc-300 font-medium">{band.label}</span>
                    <span className="text-emerald-400 tabular-nums">
                      {eqGains[idx] > 0 ? `+${eqGains[idx]}` : eqGains[idx]} dB
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-12}
                    max={12}
                    step={0.5}
                    disabled={!eqEnabled}
                    value={eqGains[idx]}
                    onChange={(e) => setEqBandGain(idx, parseFloat(e.target.value))}
                    className="w-full accent-emerald-500 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
