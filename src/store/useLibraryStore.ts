"use client";

import { create } from "zustand";
import {
  deletePlaylistFromCloud,
  deleteTrackFromCloud,
  fetchCloudLibrary,
  syncLikedIdsToCloud,
  syncPlaylistToCloud,
  syncTrackToCloud,
  uploadAudioToCloud,
} from "@/lib/firebase/cloud-service";
import { musicDB } from "@/lib/storage/indexeddb";
import { SAMPLE_PLAYLISTS, SAMPLE_TRACKS } from "@/lib/storage/sample-catalog";
import { generateId } from "@/lib/utils";
import { useAuthStore } from "./useAuthStore";
import type { AppView, PlayHistoryEntry, Playlist, Track } from "@/types/music";

interface LibraryState {
  isHydrated: boolean;
  tracks: Track[];
  playlists: Playlist[];
  likedTrackIds: string[];
  history: PlayHistoryEntry[];
  activeView: AppView;
  selectedPlaylistId: string | null;
  searchQuery: string;

  hydrate: () => Promise<void>;
  syncFromCloud: (uid: string) => Promise<void>;
  registerExternalTracks: (tracks: Track[]) => void;
  setActiveView: (view: AppView, playlistId?: string | null) => void;
  setSearchQuery: (q: string) => void;
  addLocalFiles: (files: FileList | File[]) => Promise<Track[]>;
  deleteTrack: (trackId: string) => Promise<void>;
  toggleLike: (trackId: string) => Promise<void>;
  createPlaylist: (name: string, description?: string) => Promise<Playlist>;
  updatePlaylist: (playlistId: string, patch: { name?: string; description?: string }) => Promise<void>;
  importPlaylistJson: (rawJson: string) => Promise<Playlist | null>;
  moveTrackInPlaylist: (playlistId: string, trackId: string, direction: "up" | "down") => Promise<void>;
  deletePlaylist: (playlistId: string) => Promise<void>;
  addTrackToPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  updateTrackMetadata: (
    trackId: string,
    patch: { title?: string; artist?: string; album?: string; genre?: string }
  ) => Promise<void>;
  updateTrackLyrics: (trackId: string, lyrics: string) => Promise<void>;
  recordPlay: (trackId: string, durationListened?: number) => Promise<void>;
}

const DEFAULT_COVERS = [
  "/covers/midnight-lofi.svg",
  "/covers/neon-horizon.svg",
  "/covers/velvet-jazz.svg",
  "/covers/deep-focus.svg",
];

function parseAudioMetadataFromFilename(filename: string): { title: string; artist: string } {
  const withoutExt = filename.replace(/\.[^/.]+$/, "");
  const parts = withoutExt.split(" - ");
  if (parts.length >= 2) {
    return {
      artist: parts[0].trim() || "Unknown Artist",
      title: parts.slice(1).join(" - ").trim() || withoutExt,
    };
  }
  return { title: withoutExt.trim() || "Untitled Track", artist: "Local Library" };
}

function probeAudioDuration(url: string): Promise<number> {
  return new Promise((resolve) => {
    const audio = new Audio();
    audio.preload = "metadata";
    audio.src = url;
    audio.onloadedmetadata = () => resolve(Number.isFinite(audio.duration) ? audio.duration : 0);
    audio.onerror = () => resolve(0);
  });
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  isHydrated: false,
  tracks: SAMPLE_TRACKS,
  playlists: SAMPLE_PLAYLISTS,
  likedTrackIds: ["sample_midnight_lofi", "sample_neon_horizon"],
  history: [],
  activeView: "home",
  selectedPlaylistId: null,
  searchQuery: "",

  hydrate: async () => {
    if (get().isHydrated || typeof window === "undefined") return;
    try {
      const [dbTracks, dbPlaylists, dbLiked, dbHistory] = await Promise.all([
        musicDB.getAllTracks(),
        musicDB.getAllPlaylists(),
        musicDB.getLikedIds(),
        musicDB.getHistory(),
      ]);

      const mergedTracks = [...SAMPLE_TRACKS];
      for (const t of dbTracks) {
        if (!mergedTracks.some((s) => s.id === t.id)) {
          mergedTracks.unshift(t);
        } else {
          const idx = mergedTracks.findIndex((s) => s.id === t.id);
          mergedTracks[idx] = { ...mergedTracks[idx], ...t };
        }
      }

      const mergedPlaylists = dbPlaylists.length > 0 ? dbPlaylists : SAMPLE_PLAYLISTS;
      if (dbPlaylists.length === 0) {
        for (const pl of SAMPLE_PLAYLISTS) {
          await musicDB.savePlaylist(pl);
        }
      }

      set({
        isHydrated: true,
        tracks: mergedTracks,
        playlists: mergedPlaylists,
        likedTrackIds: dbLiked.length > 0 ? dbLiked : get().likedTrackIds,
        history: dbHistory,
      });
    } catch {
      set({ isHydrated: true });
    }
  },

  syncFromCloud: async (uid) => {
    try {
      const cloud = await fetchCloudLibrary(uid);
      set((state) => {
        const trackMap = new Map<string, Track>();
        for (const t of state.tracks) trackMap.set(t.id, t);
        for (const t of cloud.tracks) trackMap.set(t.id, t);

        const plMap = new Map<string, Playlist>();
        for (const p of state.playlists) plMap.set(p.id, p);
        for (const p of cloud.playlists) plMap.set(p.id, p);

        const likedSet = new Set([...state.likedTrackIds, ...cloud.likedTrackIds]);

        return {
          tracks: Array.from(trackMap.values()),
          playlists: Array.from(plMap.values()),
          likedTrackIds: Array.from(likedSet),
        };
      });
    } catch {
      // Keep local library intact if cloud fetch fails
    }
  },

  setActiveView: (view, playlistId = null) =>
    set({ activeView: view, selectedPlaylistId: playlistId }),

  registerExternalTracks: (incoming) =>
    set((state) => {
      const existingIds = new Set(state.tracks.map((t) => t.id));
      const newOnes = incoming.filter((t) => !existingIds.has(t.id));
      if (newOnes.length === 0) return state;
      return { tracks: [...state.tracks, ...newOnes] };
    }),

  setSearchQuery: (q) => set({ searchQuery: q }),

  addLocalFiles: async (files) => {
    const fileArray = Array.from(files).filter(
      (f) => f.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(f.name)
    );
    const added: Track[] = [];

    for (const file of fileArray) {
      const id = generateId("track");
      const localUrl = URL.createObjectURL(file);
      const duration = await probeAudioDuration(localUrl);
      const { title, artist } = parseAudioMetadataFromFilename(file.name);

      let finalUrl = localUrl;
      let storagePath: string | undefined;
      const uid = useAuthStore.getState().user?.uid;

      if (uid) {
        const uploaded = await uploadAudioToCloud(uid, id, file).catch(() => null);
        if (uploaded) {
          finalUrl = uploaded.url;
          storagePath = uploaded.storagePath;
        }
      }

      const track: Track = {
        id,
        title,
        artist,
        album: uid ? "Cloud Library" : "Tải lên từ máy",
        genre: uid ? "Cloud" : "Local",
        duration,
        url: finalUrl,
        coverUrl: DEFAULT_COVERS[added.length % DEFAULT_COVERS.length],
        isLocal: true,
        storagePath,
        createdAt: Date.now(),
        playCount: 0,
      };
      await musicDB.saveTrack(track, file);
      if (uid) {
        await syncTrackToCloud(uid, track).catch(() => undefined);
      }
      added.push(track);
    }

    if (added.length > 0) {
      set((state) => ({ tracks: [...added, ...state.tracks] }));
    }
    return added;
  },

  deleteTrack: async (trackId) => {
    const target = get().tracks.find((t) => t.id === trackId);
    await musicDB.deleteTrack(trackId);
    const uid = useAuthStore.getState().user?.uid;
    if (uid) {
      await deleteTrackFromCloud(uid, trackId, target?.storagePath).catch(() => undefined);
    }
    set((state) => ({
      tracks: state.tracks.filter((t) => t.id !== trackId),
      likedTrackIds: state.likedTrackIds.filter((id) => id !== trackId),
      playlists: state.playlists.map((pl) => ({
        ...pl,
        trackIds: pl.trackIds.filter((id) => id !== trackId),
      })),
    }));
  },

  toggleLike: async (trackId) => {
    const current = get().likedTrackIds;
    const next = current.includes(trackId)
      ? current.filter((id) => id !== trackId)
      : [...current, trackId];
    set({ likedTrackIds: next });
    await musicDB.saveLikedIds(next);
    const uid = useAuthStore.getState().user?.uid;
    if (uid) {
      await syncLikedIdsToCloud(uid, next).catch(() => undefined);
    }
  },

  createPlaylist: async (name, description = "") => {
    const now = Date.now();
    const playlist: Playlist = {
      id: generateId("pl"),
      name: name.trim() || "Playlist mới",
      description: description.trim() || "Danh sách phát cá nhân",
      coverUrl: DEFAULT_COVERS[get().playlists.length % DEFAULT_COVERS.length],
      trackIds: [],
      createdAt: now,
      updatedAt: now,
    };
    await musicDB.savePlaylist(playlist);
    const uid = useAuthStore.getState().user?.uid;
    if (uid) {
      await syncPlaylistToCloud(uid, playlist).catch(() => undefined);
    }
    set((state) => ({ playlists: [...state.playlists, playlist] }));
    return playlist;
  },

  updatePlaylist: async (playlistId, patch) => {
    const pl = get().playlists.find((p) => p.id === playlistId);
    if (!pl) return;
    const updated: Playlist = {
      ...pl,
      name: patch.name?.trim() || pl.name,
      description: patch.description !== undefined ? patch.description.trim() : pl.description,
      updatedAt: Date.now(),
    };
    await musicDB.savePlaylist(updated);
    const uid = useAuthStore.getState().user?.uid;
    if (uid) {
      await syncPlaylistToCloud(uid, updated).catch(() => undefined);
    }
    set((state) => ({
      playlists: state.playlists.map((p) => (p.id === playlistId ? updated : p)),
    }));
  },

  importPlaylistJson: async (rawJson) => {
    try {
      const parsed = JSON.parse(rawJson) as {
        playlist?: Partial<Playlist>;
        tracks?: Track[];
      };
      if (!parsed.playlist?.name) return null;

      const importedTracks = Array.isArray(parsed.tracks) ? parsed.tracks : [];
      if (importedTracks.length > 0) {
        get().registerExternalTracks(importedTracks);
      }

      const now = Date.now();
      const newPl: Playlist = {
        id: generateId("pl"),
        name: `${parsed.playlist.name} (Imported)`,
        description: parsed.playlist.description || "Playlist đã nhập từ JSON",
        coverUrl: parsed.playlist.coverUrl || DEFAULT_COVERS[0],
        trackIds:
          parsed.playlist.trackIds && parsed.playlist.trackIds.length > 0
            ? parsed.playlist.trackIds
            : importedTracks.map((t) => t.id),
        createdAt: now,
        updatedAt: now,
      };
      await musicDB.savePlaylist(newPl);
      const uid = useAuthStore.getState().user?.uid;
      if (uid) {
        await syncPlaylistToCloud(uid, newPl).catch(() => undefined);
      }
      set((state) => ({ playlists: [...state.playlists, newPl] }));
      return newPl;
    } catch {
      return null;
    }
  },

  moveTrackInPlaylist: async (playlistId, trackId, direction) => {
    const pl = get().playlists.find((p) => p.id === playlistId);
    if (!pl) return;
    const idx = pl.trackIds.indexOf(trackId);
    if (idx === -1) return;
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= pl.trackIds.length) return;

    const nextIds = [...pl.trackIds];
    const [moved] = nextIds.splice(idx, 1);
    nextIds.splice(targetIdx, 0, moved);

    const updated: Playlist = { ...pl, trackIds: nextIds, updatedAt: Date.now() };
    await musicDB.savePlaylist(updated);
    const uid = useAuthStore.getState().user?.uid;
    if (uid) {
      await syncPlaylistToCloud(uid, updated).catch(() => undefined);
    }
    set((state) => ({
      playlists: state.playlists.map((p) => (p.id === playlistId ? updated : p)),
    }));
  },

  deletePlaylist: async (playlistId) => {
    await musicDB.deletePlaylist(playlistId);
    const uid = useAuthStore.getState().user?.uid;
    if (uid) {
      await deletePlaylistFromCloud(uid, playlistId).catch(() => undefined);
    }
    set((state) => ({
      playlists: state.playlists.filter((p) => p.id !== playlistId),
      activeView:
        state.selectedPlaylistId === playlistId ? "library" : state.activeView,
      selectedPlaylistId:
        state.selectedPlaylistId === playlistId ? null : state.selectedPlaylistId,
    }));
  },

  addTrackToPlaylist: async (playlistId, trackId) => {
    const pl = get().playlists.find((p) => p.id === playlistId);
    if (!pl || pl.trackIds.includes(trackId)) return;
    const updated: Playlist = {
      ...pl,
      trackIds: [...pl.trackIds, trackId],
      updatedAt: Date.now(),
    };
    await musicDB.savePlaylist(updated);
    const uid = useAuthStore.getState().user?.uid;
    if (uid) {
      await syncPlaylistToCloud(uid, updated).catch(() => undefined);
    }
    set((state) => ({
      playlists: state.playlists.map((p) => (p.id === playlistId ? updated : p)),
    }));
  },

  removeTrackFromPlaylist: async (playlistId, trackId) => {
    const pl = get().playlists.find((p) => p.id === playlistId);
    if (!pl) return;
    const updated: Playlist = {
      ...pl,
      trackIds: pl.trackIds.filter((id) => id !== trackId),
      updatedAt: Date.now(),
    };
    await musicDB.savePlaylist(updated);
    const uid = useAuthStore.getState().user?.uid;
    if (uid) {
      await syncPlaylistToCloud(uid, updated).catch(() => undefined);
    }
    set((state) => ({
      playlists: state.playlists.map((p) => (p.id === playlistId ? updated : p)),
    }));
  },

  updateTrackMetadata: async (trackId, patch) => {
    const track = get().tracks.find((t) => t.id === trackId);
    if (!track) return;
    const updated: Track = {
      ...track,
      title: patch.title?.trim() || track.title,
      artist: patch.artist?.trim() || track.artist,
      album: patch.album?.trim() || track.album,
      genre: patch.genre?.trim() || track.genre,
    };
    await musicDB.saveTrack(updated);
    const uid = useAuthStore.getState().user?.uid;
    if (uid) {
      await syncTrackToCloud(uid, updated).catch(() => undefined);
    }
    set((state) => ({
      tracks: state.tracks.map((t) => (t.id === trackId ? updated : t)),
    }));
  },

  updateTrackLyrics: async (trackId, lyrics) => {
    const track = get().tracks.find((t) => t.id === trackId);
    if (!track) return;
    const updated = { ...track, lyrics };
    await musicDB.saveTrack(updated);
    const uid = useAuthStore.getState().user?.uid;
    if (uid) {
      await syncTrackToCloud(uid, updated).catch(() => undefined);
    }
    set((state) => ({
      tracks: state.tracks.map((t) => (t.id === trackId ? updated : t)),
    }));
  },

  recordPlay: async (trackId, durationListened = 0) => {
    const entry: PlayHistoryEntry = {
      trackId,
      playedAt: Date.now(),
      durationListened,
    };
    await musicDB.addHistory(entry);
    set((state) => ({
      history: [entry, ...state.history].slice(0, 200),
      tracks: state.tracks.map((t) =>
        t.id === trackId ? { ...t, playCount: (t.playCount ?? 0) + 1 } : t
      ),
    }));
  },
}));
