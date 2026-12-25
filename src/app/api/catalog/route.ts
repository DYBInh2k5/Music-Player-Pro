import { NextRequest, NextResponse } from "next/server";
import { SAMPLE_PLAYLISTS, SAMPLE_TRACKS } from "@/lib/storage/sample-catalog";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";
  const genre = request.nextUrl.searchParams.get("genre")?.trim().toLowerCase() ?? "";

  const tracks = SAMPLE_TRACKS.filter((track) => {
    const matchesQuery =
      !q ||
      track.title.toLowerCase().includes(q) ||
      track.artist.toLowerCase().includes(q) ||
      track.album.toLowerCase().includes(q) ||
      track.genre.toLowerCase().includes(q);
    const matchesGenre = !genre || track.genre.toLowerCase() === genre;
    return matchesQuery && matchesGenre;
  });

  return NextResponse.json({
    tracks,
    playlists: SAMPLE_PLAYLISTS,
    total: tracks.length,
  });
}
