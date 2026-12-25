import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
} from "firebase/firestore";
import { getFirebaseDb } from "./config";
import type { Playlist, Track } from "@/types/music";

export async function uploadAudioToCloud(
  uid: string,
  trackId: string,
  file: File
): Promise<{ url: string; storagePath: string } | null> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("trackId", trackId);
  formData.append("uid", uid);

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) return null;
  const data = (await res.json()) as { url?: string; storagePath?: string };
  if (!data.url || !data.storagePath) return null;
  return { url: data.url, storagePath: data.storagePath };
}

export async function syncTrackToCloud(uid: string, track: Track): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;
  await setDoc(doc(db, "users", uid, "tracks", track.id), track, { merge: true });
}

export async function deleteTrackFromCloud(
  uid: string,
  trackId: string,
  storagePath?: string
): Promise<void> {
  const db = getFirebaseDb();
  if (db) {
    await deleteDoc(doc(db, "users", uid, "tracks", trackId));
  }
  if (storagePath) {
    await fetch(`/api/upload?path=${encodeURIComponent(storagePath)}`, {
      method: "DELETE",
    }).catch(() => undefined);
  }
}

export async function syncPlaylistToCloud(uid: string, playlist: Playlist): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;
  await setDoc(doc(db, "users", uid, "playlists", playlist.id), playlist, { merge: true });
}

export async function deletePlaylistFromCloud(uid: string, playlistId: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;
  await deleteDoc(doc(db, "users", uid, "playlists", playlistId));
}

export async function syncLikedIdsToCloud(uid: string, likedTrackIds: string[]): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;
  await setDoc(doc(db, "users", uid, "meta", "likes"), { likedTrackIds }, { merge: true });
}

export async function fetchCloudLibrary(uid: string): Promise<{
  tracks: Track[];
  playlists: Playlist[];
  likedTrackIds: string[];
}> {
  const db = getFirebaseDb();
  if (!db) return { tracks: [], playlists: [], likedTrackIds: [] };

  const [tracksSnap, playlistsSnap, likesSnap] = await Promise.all([
    getDocs(collection(db, "users", uid, "tracks")),
    getDocs(collection(db, "users", uid, "playlists")),
    getDoc(doc(db, "users", uid, "meta", "likes")),
  ]);

  const tracks = tracksSnap.docs.map((d) => d.data() as Track);
  const playlists = playlistsSnap.docs.map((d) => d.data() as Playlist);
  const likedTrackIds = likesSnap.exists()
    ? ((likesSnap.data().likedTrackIds as string[]) ?? [])
    : [];

  return { tracks, playlists, likedTrackIds };
}
