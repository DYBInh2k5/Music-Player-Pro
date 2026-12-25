"use client";

import {
  Check,
  Clock,
  Compass,
  Download,
  Edit3,
  Flame,
  Globe,
  Headphones,
  Heart,
  History,
  ListMusic,
  Loader2,
  Play,
  Radio,
  RefreshCw,
  Search,
  Shuffle,
  TrendingUp,
  Upload,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { TrackRow } from "@/components/tracks/TrackRow";
import { AudioVisualizer } from "@/components/visualizer/AudioVisualizer";
import { cn, formatTotalDuration } from "@/lib/utils";
import { useLibraryStore } from "@/store/useLibraryStore";
import { usePlayerStore } from "@/store/usePlayerStore";
import type { Track } from "@/types/music";

export function MainViews() {
  const activeView = useLibraryStore((s) => s.activeView);

  if (activeView === "search") return <SearchView />;
  if (activeView === "library") return <LibraryView />;
  if (activeView === "playlist") return <PlaylistView />;
  if (activeView === "stats") return <StatsView />;
  return <HomeView />;
}

const MOOD_CARDS = [
  { id: "vpop", label: "V-Pop Thịnh Hành", query: "nhac tre vpop hot official audio", color: "from-rose-600/80 to-orange-500/70" },
  { id: "usuk", label: "US-UK Billboard", query: "us uk billboard hits official audio", color: "from-blue-600/80 to-indigo-600/70" },
  { id: "lofi", label: "Lofi & Chill", query: "lofi chill beats study", color: "from-emerald-600/80 to-teal-600/70" },
  { id: "rap", label: "Rap & Hip-Hop", query: "rap viet hip hop official audio", color: "from-amber-600/80 to-red-600/70" },
  { id: "ballad", label: "Ballad Sâu Lắng", query: "nhac ballad viet nam buon official audio", color: "from-purple-600/80 to-pink-600/70" },
  { id: "edm", label: "EDM & Remix", query: "edm remix festival bass", color: "from-cyan-600/80 to-sky-600/70" },
];

function HomeView() {
  const tracks = useLibraryStore((s) => s.tracks);
  const playlists = useLibraryStore((s) => s.playlists);
  const history = useLibraryStore((s) => s.history);
  const setActiveView = useLibraryStore((s) => s.setActiveView);
  const setSearchQuery = useLibraryStore((s) => s.setSearchQuery);
  const registerExternalTracks = useLibraryStore((s) => s.registerExternalTracks);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const currentTrackId = usePlayerStore((s) => s.currentTrackId);

  const [audiusTrending, setAudiusTrending] = useState<Track[]>([]);
  const [marketCharts, setMarketCharts] = useState<Track[]>([]);
  const [loadingDiscover, setLoadingDiscover] = useState(true);
  const [creatingMix, setCreatingMix] = useState(false);

  const loadDiscover = async () => {
    setLoadingDiscover(true);
    try {
      const res = await fetch("/api/discover?mode=trending");
      if (res.ok) {
        const data = (await res.json()) as { audius?: Track[]; market?: Track[] };
        const a = data.audius ?? [];
        const m = data.market ?? [];
        setAudiusTrending(a);
        setMarketCharts(m);
        registerExternalTracks([...a, ...m]);
      }
    } catch {
      // Keep local catalog if offline
    } finally {
      setLoadingDiscover(false);
    }
  };

  useEffect(() => {
    void loadDiscover();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const localOrSampleTracks = useMemo(
    () => tracks.filter((t) => t.source !== "audius" && t.source !== "itunes"),
    [tracks]
  );

  const featured = tracks.find((t) => t.id === currentTrackId) ?? localOrSampleTracks[0] ?? tracks[0];

  const recentTracks = useMemo(() => {
    const seen = new Set<string>();
    const list: Track[] = [];
    for (const h of history) {
      if (seen.has(h.trackId)) continue;
      const found = tracks.find((t) => t.id === h.trackId);
      if (found) {
        seen.add(h.trackId);
        list.push(found);
      }
      if (list.length >= 4) break;
    }
    return list;
  }, [history, tracks]);

  const handleSmartMix = async () => {
    if (!featured) return;
    setCreatingMix(true);
    try {
      const q = `${featured.artist} ${featured.genre} mix`;
      const res = await fetch(`/api/discover?mode=search&q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = (await res.json()) as { tracks?: Track[] };
        const mixTracks = data.tracks ?? [];
        if (mixTracks.length > 0) {
          registerExternalTracks(mixTracks);
          await playTrack(mixTracks[0], mixTracks);
          return;
        }
      }
      await playTrack(featured, tracks);
    } finally {
      setCreatingMix(false);
    }
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Hero Banner */}
      {featured && (
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900/60 via-zinc-900 to-zinc-950 border border-emerald-500/20 p-6 md:p-8">
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <img
                src={featured.coverUrl}
                alt={featured.title}
                className="w-24 h-24 md:w-32 md:h-32 rounded-2xl object-cover shadow-2xl"
              />
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold uppercase tracking-wider mb-2">
                  <Headphones className="w-3.5 h-3.5" /> Nổi bật hôm nay
                </span>
                <h2 className="text-2xl md:text-4xl font-bold text-white tracking-tight">
                  {featured.title}
                </h2>
                <p className="text-sm text-zinc-300 mt-1">
                  {featured.artist} • {featured.album}
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => void playTrack(featured, tracks)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition-colors shadow-lg shadow-emerald-500/20"
                  >
                    <Play className="w-4 h-4 fill-current" /> Phát ngay
                  </button>
                  <button
                    type="button"
                    disabled={creatingMix}
                    onClick={() => void handleSmartMix()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors"
                  >
                    <Radio className={cn("w-4 h-4 text-emerald-400", creatingMix && "animate-spin")} />
                    {creatingMix ? "Đang tạo Mix..." : "Smart Mix"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView("library")}
                    className="px-4 py-2.5 rounded-full bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 text-sm font-medium transition-colors"
                  >
                    Thư viện
                  </button>
                </div>
              </div>
            </div>

            <div className="hidden lg:block w-64 h-24 rounded-2xl bg-black/30 border border-white/10 p-3">
              <AudioVisualizer mode="bars" />
            </div>
          </div>
        </section>
      )}

      {/* Moods & Genres Hub */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-emerald-400" />
          <h3 className="text-lg font-bold text-white">Khám phá theo Chủ đề & Tâm trạng</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {MOOD_CARDS.map((mood) => (
            <button
              key={mood.id}
              type="button"
              onClick={() => {
                setSearchQuery(mood.query);
                setActiveView("search");
              }}
              className={cn(
                "text-left p-4 rounded-2xl bg-gradient-to-br border border-white/10 hover:scale-[1.02] transition-transform shadow-lg",
                mood.color
              )}
            >
              <p className="text-sm font-bold text-white leading-snug">{mood.label}</p>
              <p className="text-[11px] text-white/75 mt-1">Nghe ngay →</p>
            </button>
          ))}
        </div>
      </section>

      {/* Recently Played */}
      {recentTracks.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-bold text-white">Nghe gần đây</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recentTracks.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => void playTrack(t, recentTracks)}
                className="flex items-center gap-3 p-2.5 rounded-2xl bg-zinc-900/70 hover:bg-zinc-900 border border-zinc-800/80 text-left transition-colors"
              >
                <img
                  src={t.coverUrl}
                  alt={t.title}
                  className="w-12 h-12 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{t.title}</p>
                  <p className="text-[11px] text-zinc-400 truncate">{t.artist}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Playlists Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">Playlist tuyển chọn</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {playlists.map((pl) => {
            const firstTrack = tracks.find((t) => pl.trackIds.includes(t.id));
            return (
              <div
                key={pl.id}
                onClick={() => setActiveView("playlist", pl.id)}
                className="group cursor-pointer flex items-center gap-4 p-3 rounded-2xl bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-800/80 transition-all"
              >
                <img
                  src={pl.coverUrl || "/covers/midnight-lofi.svg"}
                  alt={pl.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{pl.name}</p>
                  <p className="text-xs text-zinc-400 truncate mt-0.5">{pl.description}</p>
                  <p className="text-[11px] text-emerald-400 mt-1">
                    {pl.trackIds.length} bài hát
                  </p>
                </div>
                {firstTrack && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const plTracks = tracks.filter((t) => pl.trackIds.includes(t.id));
                      void playTrack(firstTrack, plTracks);
                    }}
                    className="w-10 h-10 rounded-full bg-emerald-500 text-zinc-950 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                  >
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Audius Trending (Full Streams) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-bold text-white">Trending Toàn Cầu (Phát Full)</h3>
          </div>
          <button
            type="button"
            onClick={() => void loadDiscover()}
            disabled={loadingDiscover}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={cn("w-3.5 h-3.5", loadingDiscover && "animate-spin")} />
            Cập nhật
          </button>
        </div>
        {loadingDiscover && audiusTrending.length === 0 ? (
          <div className="flex items-center gap-2 text-xs text-zinc-400 py-6">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
            Đang tải bảng xếp hạng mới nhất...
          </div>
        ) : audiusTrending.length > 0 ? (
          <div className="rounded-2xl bg-zinc-900/30 border border-zinc-900 p-2">
            {audiusTrending.slice(0, 6).map((track, idx) => (
              <TrackRow
                key={track.id}
                track={track}
                index={idx}
                contextTracks={audiusTrending}
              />
            ))}
          </div>
        ) : null}
      </section>

      {/* Market Charts (Full Tracks via YouTube) */}
      {marketCharts.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-bold text-white">BXH Thị Trường V-Pop & Global (Phát Full)</h3>
          </div>
          <div className="rounded-2xl bg-zinc-900/30 border border-zinc-900 p-2">
            {marketCharts.slice(0, 8).map((track, idx) => (
              <TrackRow
                key={track.id}
                track={track}
                index={idx}
                contextTracks={marketCharts}
              />
            ))}
          </div>
        </section>
      )}

      {/* Catalog Tracks */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">
            Thư viện & Nhạc mẫu ({localOrSampleTracks.length})
          </h3>
        </div>
        <div className="rounded-2xl bg-zinc-900/30 border border-zinc-900 p-2">
          {localOrSampleTracks.map((track, idx) => (
            <TrackRow
              key={track.id}
              track={track}
              index={idx}
              contextTracks={localOrSampleTracks}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function SearchView() {
  const tracks = useLibraryStore((s) => s.tracks);
  const searchQuery = useLibraryStore((s) => s.searchQuery);
  const setSearchQuery = useLibraryStore((s) => s.setSearchQuery);
  const registerExternalTracks = useLibraryStore((s) => s.registerExternalTracks);
  const [selectedGenre, setSelectedGenre] = useState<string>("all");
  const [marketResults, setMarketResults] = useState<Track[]>([]);
  const [searchingMarket, setSearchingMarket] = useState(false);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setMarketResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchingMarket(true);
      try {
        const res = await fetch(`/api/discover?mode=search&q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = (await res.json()) as { tracks?: Track[] };
          const list = data.tracks ?? [];
          setMarketResults(list);
          registerExternalTracks(list);
        }
      } catch {
        // Ignore network errors
      } finally {
        setSearchingMarket(false);
      }
    }, 400);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  const genres = useMemo(() => {
    const set = new Set(tracks.map((t) => t.genre));
    return ["all", ...Array.from(set)];
  }, [tracks]);

  const filteredLocal = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tracks.filter((t) => {
      if (t.source === "audius" || t.source === "itunes" || t.source === "youtube") return false;
      const matchGenre = selectedGenre === "all" || t.genre === selectedGenre;
      const matchQ =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q);
      return matchGenre && matchQ;
    });
  }, [tracks, searchQuery, selectedGenre]);

  return (
    <div className="space-y-6 pb-8">
      <div className="relative max-w-xl">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Tìm mọi bài hát thị trường (Sơn Tùng, Taylor Swift, Lofi...)..."
          autoFocus
          className="w-full pl-10 pr-4 py-3 rounded-2xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
        />
      </div>

      {searchQuery.trim().length >= 2 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Kết quả từ thị trường & Audius</h3>
            {searchingMarket && <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />}
          </div>
          <div className="rounded-2xl bg-zinc-900/30 border border-zinc-900 p-2">
            {marketResults.length === 0 && !searchingMarket ? (
              <p className="text-xs text-zinc-400 text-center py-8">
                Không tìm thấy kết quả trực tuyến cho &ldquo;{searchQuery}&rdquo;.
              </p>
            ) : (
              marketResults.map((track, idx) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  index={idx}
                  contextTracks={marketResults}
                />
              ))
            )}
          </div>
        </section>
      )}

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {genres.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGenre(g)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors",
                selectedGenre === g
                  ? "bg-emerald-500 text-zinc-950"
                  : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
              )}
            >
              {g === "all" ? "Thư viện cá nhân" : g}
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-zinc-900/30 border border-zinc-900 p-2">
          {filteredLocal.length === 0 ? (
            <p className="text-sm text-zinc-400 text-center py-8">
              Không có bài hát phù hợp trong thư viện cá nhân.
            </p>
          ) : (
            filteredLocal.map((track, idx) => (
              <TrackRow
                key={track.id}
                track={track}
                index={idx}
                contextTracks={filteredLocal}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function LibraryView() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [tab, setTab] = useState<"all" | "liked" | "local">("all");

  const tracks = useLibraryStore((s) => s.tracks);
  const likedTrackIds = useLibraryStore((s) => s.likedTrackIds);
  const addLocalFiles = useLibraryStore((s) => s.addLocalFiles);
  const playTrack = usePlayerStore((s) => s.playTrack);

  const displayed = useMemo(() => {
    if (tab === "liked") return tracks.filter((t) => likedTrackIds.includes(t.id));
    if (tab === "local") return tracks.filter((t) => t.isLocal);
    return tracks;
  }, [tracks, likedTrackIds, tab]);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const added = await addLocalFiles(e.target.files);
    if (added.length > 0) await playTrack(added[0], added);
    e.target.value = "";
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {[
            { id: "all" as const, label: `Tất cả (${tracks.length})` },
            { id: "liked" as const, label: `Yêu thích (${likedTrackIds.length})` },
            { id: "local" as const, label: `Đã tải lên (${tracks.filter((t) => t.isLocal).length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "px-4 py-2 rounded-full text-xs font-semibold transition-colors",
                tab === item.id
                  ? "bg-white text-zinc-950"
                  : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac"
            multiple
            onChange={handleFiles}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold transition-colors"
          >
            <Upload className="w-4 h-4" /> Thêm file nhạc
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-zinc-900/30 border border-zinc-900 p-2">
        {displayed.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <Heart className="w-8 h-8 text-zinc-600 mx-auto" />
            <p className="text-sm text-zinc-400">
              Chưa có bài hát nào trong mục này. Kéo thả file nhạc vào cửa sổ để thêm!
            </p>
          </div>
        ) : (
          displayed.map((track, idx) => (
            <TrackRow
              key={track.id}
              track={track}
              index={idx}
              contextTracks={displayed}
            />
          ))
        )}
      </div>
    </div>
  );
}

function PlaylistView() {
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const selectedPlaylistId = useLibraryStore((s) => s.selectedPlaylistId);
  const playlists = useLibraryStore((s) => s.playlists);
  const tracks = useLibraryStore((s) => s.tracks);
  const removeTrackFromPlaylist = useLibraryStore((s) => s.removeTrackFromPlaylist);
  const updatePlaylist = useLibraryStore((s) => s.updatePlaylist);
  const moveTrackInPlaylist = useLibraryStore((s) => s.moveTrackInPlaylist);
  const importPlaylistJson = useLibraryStore((s) => s.importPlaylistJson);
  const setActiveView = useLibraryStore((s) => s.setActiveView);
  const playTrack = usePlayerStore((s) => s.playTrack);

  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [descDraft, setDescDraft] = useState("");

  const playlist = playlists.find((p) => p.id === selectedPlaylistId);
  if (!playlist) {
    return (
      <div className="text-center py-16 text-zinc-400 text-sm">
        Không tìm thấy playlist.
      </div>
    );
  }

  const plTracks = playlist.trackIds
    .map((id) => tracks.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const totalSec = plTracks.reduce((sum, t) => sum + (t.duration || 0), 0);

  const handleExport = () => {
    const payload = JSON.stringify({ playlist, tracks: plTracks }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${playlist.name.replace(/\s+/g, "-").toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const created = await importPlaylistJson(text);
    if (created) {
      setActiveView("playlist", created.id);
    }
    e.target.value = "";
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6 p-6 rounded-3xl bg-gradient-to-b from-zinc-800/60 to-zinc-950 border border-zinc-800">
        <img
          src={playlist.coverUrl || "/covers/midnight-lofi.svg"}
          alt={playlist.name}
          className="w-36 h-36 rounded-2xl object-cover shadow-2xl"
        />
        <div className="space-y-2 flex-1 min-w-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Playlist
          </span>
          {editing ? (
            <div className="space-y-2 max-w-md">
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-700 text-lg font-bold text-white focus:outline-none focus:border-emerald-500"
              />
              <input
                type="text"
                value={descDraft}
                onChange={(e) => setDescDraft(e.target.value)}
                placeholder="Mô tả playlist..."
                className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={() => {
                  void updatePlaylist(playlist.id, { name: nameDraft, description: descDraft });
                  setEditing(false);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 text-zinc-950 text-xs font-semibold"
              >
                <Check className="w-3.5 h-3.5" /> Lưu thay đổi
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <h2 className="text-3xl font-bold text-white truncate">{playlist.name}</h2>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(playlist.name);
                    setDescDraft(playlist.description);
                    setEditing(true);
                  }}
                  title="Chỉnh sửa playlist"
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-zinc-400">{playlist.description}</p>
            </>
          )}
          <p className="text-xs text-zinc-300">
            {plTracks.length} bài hát • {formatTotalDuration(totalSec)}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={plTracks.length === 0}
              onClick={() => plTracks[0] && void playTrack(plTracks[0], plTracks)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-zinc-950 font-semibold text-sm"
            >
              <Play className="w-4 h-4 fill-current" /> Phát tất cả
            </button>
            <button
              type="button"
              disabled={plTracks.length === 0}
              onClick={() => {
                if (plTracks.length === 0) return;
                const rand = plTracks[Math.floor(Math.random() * plTracks.length)];
                void playTrack(rand, plTracks);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-white text-sm"
            >
              <Shuffle className="w-4 h-4" /> Ngẫu nhiên
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 text-sm"
            >
              <Download className="w-4 h-4" /> Export JSON
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 text-sm"
            >
              <Upload className="w-4 h-4" /> Import JSON
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-zinc-900/30 border border-zinc-900 p-2">
        {plTracks.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <ListMusic className="w-8 h-8 text-zinc-600 mx-auto" />
            <p className="text-sm text-zinc-400">
              Playlist đang trống. Nhấn dấu + ở mỗi bài hát để thêm vào đây.
            </p>
          </div>
        ) : (
          plTracks.map((track, idx) => (
            <TrackRow
              key={track.id}
              track={track}
              index={idx}
              contextTracks={plTracks}
              onMoveUp={
                idx > 0
                  ? () => void moveTrackInPlaylist(playlist.id, track.id, "up")
                  : undefined
              }
              onMoveDown={
                idx < plTracks.length - 1
                  ? () => void moveTrackInPlaylist(playlist.id, track.id, "down")
                  : undefined
              }
              onRemoveFromPlaylist={() =>
                void removeTrackFromPlaylist(playlist.id, track.id)
              }
            />
          ))
        )}
      </div>
    </div>
  );
}

function StatsView() {
  const tracks = useLibraryStore((s) => s.tracks);
  const history = useLibraryStore((s) => s.history);
  const likedCount = useLibraryStore((s) => s.likedTrackIds.length);
  const playlistsCount = useLibraryStore((s) => s.playlists.length);
  const playTrack = usePlayerStore((s) => s.playTrack);

  const totalListenedSec = history.reduce((acc, h) => acc + (h.durationListened || 0), 0);
  const topTracks = [...tracks]
    .sort((a, b) => (b.playCount ?? 0) - (a.playCount ?? 0))
    .slice(0, 5);

  const genreBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of tracks) {
      const weight = (t.playCount ?? 0) + 1;
      counts.set(t.genre || "Khác", (counts.get(t.genre || "Khác") ?? 0) + weight);
    }
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const maxVal = sorted[0]?.[1] ?? 1;
    return sorted.map(([genre, score]) => ({
      genre,
      score,
      pct: Math.round((score / maxVal) * 100),
    }));
  }, [tracks]);

  return (
    <div className="space-y-6 pb-8">
      <h2 className="text-2xl font-bold text-white">Phân tích & Thống kê nghe nhạc</h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-1">
          <div className="flex items-center gap-2 text-zinc-400 text-xs">
            <TrendingUp className="w-4 h-4 text-emerald-400" /> Tổng lượt phát
          </div>
          <p className="text-3xl font-bold text-white">{history.length}</p>
        </div>
        <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-1">
          <div className="flex items-center gap-2 text-zinc-400 text-xs">
            <Clock className="w-4 h-4 text-emerald-400" /> Thời gian đã nghe
          </div>
          <p className="text-3xl font-bold text-white">
            {formatTotalDuration(totalListenedSec)}
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-1">
          <div className="flex items-center gap-2 text-zinc-400 text-xs">
            <Heart className="w-4 h-4 text-emerald-400" /> Bài hát yêu thích
          </div>
          <p className="text-3xl font-bold text-white">{likedCount}</p>
        </div>
        <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-1">
          <div className="flex items-center gap-2 text-zinc-400 text-xs">
            <ListMusic className="w-4 h-4 text-emerald-400" /> Playlists
          </div>
          <p className="text-3xl font-bold text-white">{playlistsCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-white">Nghe nhiều nhất</h3>
          <div className="rounded-2xl bg-zinc-900/30 border border-zinc-900 p-2 space-y-1">
            {topTracks.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                onClick={() => void playTrack(t, topTracks)}
                className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-zinc-900 transition-colors text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 text-center text-sm font-bold text-emerald-400">
                    #{idx + 1}
                  </span>
                  <img
                    src={t.coverUrl}
                    alt={t.title}
                    className="w-10 h-10 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{t.title}</p>
                    <p className="text-xs text-zinc-400 truncate">{t.artist}</p>
                  </div>
                </div>
                <span className="text-xs text-zinc-400 tabular-nums">
                  {t.playCount ?? 0} lượt
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-white">Phân bố thể loại</h3>
          <div className="rounded-2xl bg-zinc-900/30 border border-zinc-900 p-4 space-y-3">
            {genreBreakdown.map((item) => (
              <div key={item.genre} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-200 font-medium">{item.genre}</span>
                  <span className="text-emerald-400 tabular-nums">{item.pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
