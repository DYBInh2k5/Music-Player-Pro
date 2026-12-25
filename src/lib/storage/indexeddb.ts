import type { PlayHistoryEntry, Playlist, Track } from "@/types/music";

const DB_NAME = "music-player-pro-v2";
const DB_VERSION = 1;

const STORES = {
  TRACKS: "tracks",
  PLAYLISTS: "playlists",
  HISTORY: "history",
  META: "meta",
} as const;

interface StoredTrack extends Omit<Track, "url"> {
  url: string;
  blob?: Blob;
}

class MusicIndexedDB {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private open(): Promise<IDBDatabase> {
    if (typeof window === "undefined") {
      return Promise.reject(new Error("IndexedDB is unavailable on server."));
    }
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORES.TRACKS)) {
          db.createObjectStore(STORES.TRACKS, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORES.PLAYLISTS)) {
          db.createObjectStore(STORES.PLAYLISTS, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORES.HISTORY)) {
          db.createObjectStore(STORES.HISTORY, { keyPath: "id", autoIncrement: true });
        }
        if (!db.objectStoreNames.contains(STORES.META)) {
          db.createObjectStore(STORES.META, { keyPath: "key" });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return this.dbPromise;
  }

  private async runTransaction<T>(
    storeName: string,
    mode: IDBTransactionMode,
    executor: (store: IDBObjectStore) => IDBRequest<T>
  ): Promise<T> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      const req = executor(store);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async getAllTracks(): Promise<Track[]> {
    const rows = await this.runTransaction<StoredTrack[]>(STORES.TRACKS, "readonly", (s) =>
      s.getAll()
    );
    return rows.map((row) => {
      if (row.blob) {
        return { ...row, url: URL.createObjectURL(row.blob) };
      }
      return row;
    });
  }

  async saveTrack(track: Track, blob?: Blob): Promise<void> {
    const record: StoredTrack = blob ? { ...track, url: "", blob } : { ...track };
    await this.runTransaction(STORES.TRACKS, "readwrite", (s) => s.put(record));
  }

  async deleteTrack(trackId: string): Promise<void> {
    await this.runTransaction(STORES.TRACKS, "readwrite", (s) => s.delete(trackId));
  }

  async getAllPlaylists(): Promise<Playlist[]> {
    return this.runTransaction<Playlist[]>(STORES.PLAYLISTS, "readonly", (s) => s.getAll());
  }

  async savePlaylist(playlist: Playlist): Promise<void> {
    await this.runTransaction(STORES.PLAYLISTS, "readwrite", (s) => s.put(playlist));
  }

  async deletePlaylist(playlistId: string): Promise<void> {
    await this.runTransaction(STORES.PLAYLISTS, "readwrite", (s) => s.delete(playlistId));
  }

  async getLikedIds(): Promise<string[]> {
    const row = await this.runTransaction<{ key: string; value: string[] } | undefined>(
      STORES.META,
      "readonly",
      (s) => s.get("likedTrackIds")
    );
    return row?.value ?? [];
  }

  async saveLikedIds(ids: string[]): Promise<void> {
    await this.runTransaction(STORES.META, "readwrite", (s) =>
      s.put({ key: "likedTrackIds", value: ids })
    );
  }

  async addHistory(entry: PlayHistoryEntry): Promise<void> {
    await this.runTransaction(STORES.HISTORY, "readwrite", (s) => s.add(entry));
  }

  async getHistory(): Promise<PlayHistoryEntry[]> {
    const rows = await this.runTransaction<PlayHistoryEntry[]>(STORES.HISTORY, "readonly", (s) =>
      s.getAll()
    );
    return rows.sort((a, b) => b.playedAt - a.playedAt);
  }
}

export const musicDB = new MusicIndexedDB();
