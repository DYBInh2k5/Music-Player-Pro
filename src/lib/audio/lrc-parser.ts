import type { LyricLine } from "@/types/music";

const LRC_TIME_REGEX = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;

/**
 * Parses LRC-formatted lyrics into sorted time-synced lines.
 * Falls back to plain-text lines with time = -1 when no timestamps exist.
 */
export function parseLyrics(raw?: string): { synced: boolean; lines: LyricLine[] } {
  if (!raw || !raw.trim()) {
    return { synced: false, lines: [] };
  }

  const rawLines = raw.split(/\r?\n/);
  const syncedLines: LyricLine[] = [];
  const plainLines: LyricLine[] = [];

  for (const line of rawLines) {
    const matches = [...line.matchAll(LRC_TIME_REGEX)];
    const cleanText = line.replace(LRC_TIME_REGEX, "").trim();

    if (matches.length > 0) {
      if (!cleanText) continue;
      for (const m of matches) {
        const min = parseInt(m[1], 10);
        const sec = parseInt(m[2], 10);
        const msStr = (m[3] ?? "0").padEnd(3, "0").slice(0, 3);
        const ms = parseInt(msStr, 10);
        syncedLines.push({
          time: min * 60 + sec + ms / 1000,
          text: cleanText,
        });
      }
    } else if (cleanText && !/^\[(ti|ar|al|by|offset):/i.test(line.trim())) {
      plainLines.push({ time: -1, text: cleanText });
    }
  }

  if (syncedLines.length > 0) {
    syncedLines.sort((a, b) => a.time - b.time);
    return { synced: true, lines: syncedLines };
  }

  return { synced: false, lines: plainLines };
}
