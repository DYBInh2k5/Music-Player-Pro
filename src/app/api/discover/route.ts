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

interface YoutubeVideoRenderer {
  videoId?: string;
  title?: { runs?: { text?: string }[] };
  ownerText?: { runs?: { text?: string }[] };
  lengthText?: { simpleText?: string };
  thumbnail?: { thumbnails?: { url?: string }[] };
}

const FALLBACK_COVER = "/covers/neon-horizon.svg";

function parseDurationText(text?: string): number {
  if (!text) return 210;
  const parts = text.split(":").map((p) => parseInt(p, 10));
  if (parts.some((n) => Number.isNaN(n))) return 210;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 210;
}

async function fetchYoutubeSearch(query: string, limit = 15): Promise<Track[]> {
  try {
    const res = await fetch(
      `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.8",
        },
        signal: AbortSignal.timeout(7000),
      }
    );
    if (!res.ok) return [];
    const html = await res.text();
    const match = html.match(/var ytInitialData = (\{.+?\});<\/script>/);
    if (!match) return [];

    const data = JSON.parse(match[1]) as {
      contents?: {
        twoColumnSearchResultsRenderer?: {
          primaryContents?: {
            sectionListRenderer?: {
              contents?: {
                itemSectionRenderer?: {
                  contents?: { videoRenderer?: YoutubeVideoRenderer }[];
                };
              }[];
            };
          };
        };
      };
    };

    const sections =
      data.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer
        ?.contents ?? [];

    const rawVideos = sections
      .flatMap((s) => s.itemSectionRenderer?.contents ?? [])
      .map((c) => c.videoRenderer)
      .filter((v): v is YoutubeVideoRenderer => Boolean(v && v.videoId));

    const tracks: Track[] = [];
    for (const v of rawVideos) {
      if (tracks.length >= limit) break;
      const vid = v.videoId!;
      const duration = parseDurationText(v.lengthText?.simpleText);
      // Skip livestreams or > 20min mixes unless explicitly searched
      if (duration <= 0 || duration > 1200) continue;

      const thumbs = v.thumbnail?.thumbnails ?? [];
      const cover =
        thumbs[thumbs.length - 1]?.url ||
        `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`;

      tracks.push({
        id: `yt_${vid}`,
        youtubeId: vid,
        title: v.title?.runs?.[0]?.text || "Untitled Track",
        artist: v.ownerText?.runs?.[0]?.text || "YouTube Music",
        album: "Thị trường",
        genre: "Full Track",
        duration,
        url: `https://www.youtube.com/watch?v=${vid}`,
        coverUrl: cover,
        source: "youtube",
        isPreview: false,
        createdAt: Date.now(),
        playCount: 0,
      });
    }
    return tracks;
  } catch {
    return [];
  }
}

async function getAudiusHost(): Promise<string> {
  try {
    const res = await fetch("https://api.audius.co", {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const json = (await res.json()) as { data?: string[] };
      if (json.data && json.data.length > 0) return json.data[0];
    }
  } catch {
    // Fallback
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
      `${host}/v1/tracks/search?query=${encodeURIComponent(query)}&limit=10&app_name=MusicPlayerPro`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: AudiusTrackRaw[] };
    return (json.data ?? []).map((t) => mapAudiusTrack(t, host));
  } catch {
    return [];
  }
}

export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("mode") || "trending";
  const q = request.nextUrl.searchParams.get("q")?.trim() || "";

  if (mode === "search" && q) {
    const [ytTracks, audiusTracks] = await Promise.all([
      fetchYoutubeSearch(`${q} official audio`, 15),
      fetchAudiusSearch(q),
    ]);
    return NextResponse.json({
      market: ytTracks,
      audius: audiusTracks,
      tracks: [...ytTracks, ...audiusTracks],
    });
  }

  const [vnChart, globalChart, audiusTrending] = await Promise.all([
    fetchYoutubeSearch("nhac tre viet nam hot nhat official audio", 8),
    fetchYoutubeSearch("top global pop hits official audio", 8),
    fetchAudiusTrending(),
  ]);

  const seen = new Set<string>();
  const market: Track[] = [];
  for (const t of [...vnChart, ...globalChart]) {
    if (!seen.has(t.id)) {
      seen.add(t.id);
      market.push(t);
    }
  }

  return NextResponse.json({
    market,
    audius: audiusTrending,
    updatedAt: new Date().toISOString(),
  });
}
