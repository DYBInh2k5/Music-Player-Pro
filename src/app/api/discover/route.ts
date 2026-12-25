import { NextRequest, NextResponse } from "next/server";
import type { Track } from "@/types/music";

interface AudiusTrackRaw {
  id: string;
  title?: string;
  duration?: number;
  genre?: string;
  play_count?: number;
  user?: { name?: string };
  artwork?: { "480x480"?: string; "150x150"?: string };
}

interface ItunesTrackRaw {
  trackId: number;
  trackName?: string;
  artistName?: string;
  collectionName?: string;
  primaryGenreName?: string;
  trackTimeMillis?: number;
  previewUrl?: string;
  artworkUrl100?: string;
}

const FALLBACK_COVER = "/covers/neon-horizon.svg";

async function getAudiusHost(): Promise<string> {
  try {
    const res = await fetch("https://api.audius.co", {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const json = (await res.json()) as { data?: string[] };
      if (json.data && json.data.length > 0) {
        return json.data[0];
      }
    }
  } catch {
    // Fallback below
  }
  return "https://discoveryprovider.audius.co";
}

function mapAudiusTrack(item: AudiusTrackRaw, host: string): Track {
  const cover =
    item.artwork?.["480x480"] || item.artwork?.["150x150"] || FALLBACK_COVER;
  return {
    id: `audius_${item.id}`,
    title: item.title || "Untitled",
    artist: item.user?.name || "Audius Artist",
    album: "Audius Stream",
    genre: item.genre || "Electronic",
    duration: item.duration || 180,
    url: `${host}/v1/tracks/${item.id}/stream?app_name=MusicPlayerPro`,
    coverUrl: cover,
    source: "audius",
    isPreview: false,
    createdAt: Date.now(),
    playCount: item.play_count ?? 0,
  };
}

function mapItunesTrack(item: ItunesTrackRaw): Track | null {
  if (!item.previewUrl) return null;
  const cover = item.artworkUrl100
    ? item.artworkUrl100.replace("100x100bb", "400x400bb")
    : FALLBACK_COVER;
  return {
    id: `itunes_${item.trackId}`,
    title: item.trackName || "Untitled",
    artist: item.artistName || "Unknown Artist",
    album: item.collectionName || "Single",
    genre: item.primaryGenreName || "Pop",
    duration: 30,
    url: item.previewUrl,
    coverUrl: cover,
    source: "itunes",
    isPreview: true,
    createdAt: Date.now(),
    playCount: 0,
  };
}

async function fetchAudiusTrending(): Promise<Track[]> {
  try {
    const host = await getAudiusHost();
    const res = await fetch(
      `${host}/v1/tracks/trending?limit=12&app_name=MusicPlayerPro`,
      { next: { revalidate: 1800 }, signal: AbortSignal.timeout(6000) }
    );
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: AudiusTrackRaw[] };
    return (json.data ?? []).map((t) => mapAudiusTrack(t, host));
  } catch {
    return [];
  }
}

async function fetchAudiusSearch(query: string): Promise<Track[]> {
  try {
    const host = await getAudiusHost();
    const res = await fetch(
      `${host}/v1/tracks/search?query=${encodeURIComponent(query)}&limit=12&app_name=MusicPlayerPro`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: AudiusTrackRaw[] };
    return (json.data ?? []).map((t) => mapAudiusTrack(t, host));
  } catch {
    return [];
  }
}

async function fetchItunesSearch(query: string, country = "vn"): Promise<Track[]> {
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&country=${country}&limit=15`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (!res.ok) return [];
    const json = (await res.json()) as { results?: ItunesTrackRaw[] };
    return (json.results ?? [])
      .map(mapItunesTrack)
      .filter((t): t is Track => Boolean(t));
  } catch {
    return [];
  }
}

async function fetchMarketCharts(): Promise<Track[]> {
  // Fetch popular V-Pop & Global hits from iTunes Search as reliable chart feed
  const [vnHits, globalHits] = await Promise.all([
    fetchItunesSearch("top hits vietnam", "vn"),
    fetchItunesSearch("billboard hot 100", "us"),
  ]);
  const seen = new Set<string>();
  const combined: Track[] = [];
  for (const t of [...vnHits, ...globalHits]) {
    if (!seen.has(t.id)) {
      seen.add(t.id);
      combined.push(t);
    }
  }
  return combined.slice(0, 16);
}

export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("mode") || "trending";
  const q = request.nextUrl.searchParams.get("q")?.trim() || "";

  if (mode === "search" && q) {
    const [audiusTracks, itunesTracks] = await Promise.all([
      fetchAudiusSearch(q),
      fetchItunesSearch(q, "vn"),
    ]);
    return NextResponse.json({
      audius: audiusTracks,
      market: itunesTracks,
      tracks: [...itunesTracks, ...audiusTracks],
    });
  }

  const [audiusTrending, marketCharts] = await Promise.all([
    fetchAudiusTrending(),
    fetchMarketCharts(),
  ]);

  return NextResponse.json({
    audius: audiusTrending,
    market: marketCharts,
    updatedAt: new Date().toISOString(),
  });
}
