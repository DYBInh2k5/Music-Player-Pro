import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "music-player-pro",
    timestamp: new Date().toISOString(),
  });
}
