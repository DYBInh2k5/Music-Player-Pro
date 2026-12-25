"use client";

import { ArrowDown, ArrowUp, Heart, ListPlus, Pause, Play, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { cn, formatTime } from "@/lib/utils";
import { useLibraryStore } from "@/store/useLibraryStore";
import { usePlayerStore } from "@/store/usePlayerStore";
import type { Track } from "@/types/music";

interface TrackRowProps {
  track: Track;
  index: number;
  contextTracks: Track[];
  onRemoveFromPlaylist?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export function TrackRow({
  track,
  index,
  contextTracks,
  onRemoveFromPlaylist,
  onMoveUp,
  onMoveDown,
}: TrackRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const currentTrackId = usePlayerStore((s) => s.currentTrackId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const addToQueue = usePlayerStore((s) => s.addToQueue);

  const likedTrackIds = useLibraryStore((s) => s.likedTrackIds);
  const toggleLike = useLibraryStore((s) => s.toggleLike);
  const playlists = useLibraryStore((s) => s.playlists);
  const addTrackToPlaylist = useLibraryStore((s) => s.addTrackToPlaylist);
  const deleteTrack = useLibraryStore((s) => s.deleteTrack);
  const registerExternalTracks = useLibraryStore((s) => s.registerExternalTracks);

  const isCurrent = currentTrackId === track.id;
  const isLiked = likedTrackIds.includes(track.id);

  const handlePlayClick = () => {
    registerExternalTracks(contextTracks.length > 0 ? contextTracks : [track]);
    if (isCurrent) {
      void togglePlay();
    } else {
      void playTrack(track, contextTracks);
    }
  };

  return (
    <div
      onDoubleClick={handlePlayClick}
      className={cn(
        "group relative grid grid-cols-[36px_1fr_auto] md:grid-cols-[36px_1.6fr_1fr_84px_110px] items-center gap-3 px-3 py-2 rounded-lg transition-colors",
        isCurrent
          ? "bg-emerald-500/15 text-emerald-300"
          : "hover:bg-white/5 text-zinc-200"
      )}
    >
      {/* Index / Play toggle */}
      <button
        type="button"
        onClick={handlePlayClick}
        aria-label={isCurrent && isPlaying ? `Tạm dừng ${track.title}` : `Phát ${track.title}`}
        className="flex items-center justify-center w-8 h-8 rounded-full text-sm text-zinc-400 group-hover:text-white"
      >
        <span className={cn("group-hover:hidden", isCurrent && "text-emerald-400 font-semibold")}>
          {isCurrent && isPlaying ? "♫" : index + 1}
        </span>
        <span className="hidden group-hover:inline-flex items-center justify-center text-white">
          {isCurrent && isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
        </span>
      </button>

      {/* Cover + Title + Artist */}
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={track.coverUrl}
          alt={track.title}
          className="w-10 h-10 rounded-md object-cover shrink-0 bg-zinc-800"
        />
        <div className="min-w-0">
          <p className={cn("text-sm font-medium truncate", isCurrent ? "text-emerald-400" : "text-zinc-100")}>
            {track.title}
          </p>
          <p className="text-xs text-zinc-400 truncate">{track.artist}</p>
        </div>
      </div>

      {/* Album / Genre */}
      <div className="hidden md:flex items-center gap-2 min-w-0">
        <span className="text-xs text-zinc-400 truncate">{track.album}</span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 shrink-0">
          {track.genre}
        </span>
        {track.source === "youtube" && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 shrink-0">
            FULL
          </span>
        )}
        {track.source === "itunes" && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 shrink-0">
            30s
          </span>
        )}
        {track.source === "audius" && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-teal-500/15 text-teal-300 shrink-0">
            FULL • EQ
          </span>
        )}
      </div>

      {/* Duration */}
      <div className="hidden md:block text-xs text-zinc-400 text-right tabular-nums">
        {formatTime(track.duration)}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-1">
        {onMoveUp && (
          <button
            type="button"
            onClick={onMoveUp}
            title="Di chuyển lên"
            className="p-1 rounded-full text-zinc-400 opacity-0 group-hover:opacity-100 hover:text-white transition-colors"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        )}
        {onMoveDown && (
          <button
            type="button"
            onClick={onMoveDown}
            title="Di chuyển xuống"
            className="p-1 rounded-full text-zinc-400 opacity-0 group-hover:opacity-100 hover:text-white transition-colors"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={() => void toggleLike(track.id)}
          title={isLiked ? "Bỏ thích" : "Yêu thích"}
          className={cn(
            "p-1.5 rounded-full transition-colors",
            isLiked
              ? "text-emerald-400 hover:text-emerald-300"
              : "text-zinc-400 opacity-0 group-hover:opacity-100 hover:text-white"
          )}
        >
          <Heart className={cn("w-4 h-4", isLiked && "fill-current")} />
        </button>

        <button
          type="button"
          onClick={() => addToQueue(track.id)}
          title="Thêm vào hàng đợi"
          className="p-1.5 rounded-full text-zinc-400 opacity-0 group-hover:opacity-100 hover:text-white transition-colors"
        >
          <ListPlus className="w-4 h-4" />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            title="Thêm vào playlist"
            className="p-1.5 rounded-full text-zinc-400 opacity-0 group-hover:opacity-100 hover:text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div
              onMouseLeave={() => setMenuOpen(false)}
              className="absolute right-0 top-8 z-30 w-48 rounded-xl bg-zinc-900 border border-zinc-800 shadow-2xl p-1.5 text-xs"
            >
              <div className="px-2 py-1 text-zinc-400 font-medium">Thêm vào playlist</div>
              {playlists.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => {
                    void addTrackToPlaylist(pl.id, track.id);
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 text-zinc-200 truncate"
                >
                  {pl.name}
                </button>
              ))}
              {onRemoveFromPlaylist && (
                <button
                  type="button"
                  onClick={() => {
                    onRemoveFromPlaylist();
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-red-500/15 text-red-400 mt-1 border-t border-zinc-800"
                >
                  Xóa khỏi playlist
                </button>
              )}
              {track.isLocal && (
                <button
                  type="button"
                  onClick={() => {
                    void deleteTrack(track.id);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-1.5 text-left px-2.5 py-1.5 rounded-lg hover:bg-red-500/15 text-red-400 mt-1 border-t border-zinc-800"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Xóa bài hát
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
