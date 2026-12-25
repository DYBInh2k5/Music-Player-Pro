import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

const UPLOAD_ROOT = process.env.VERCEL
  ? path.join("/tmp", "uploads")
  : path.resolve(process.cwd(), "uploads");
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
const ALLOWED_EXT = /\.(mp3|wav|ogg|m4a|aac|flac)$/i;

function sanitizeSegment(input: string): string {
  return input.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/\.{2,}/g, "_");
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const rawTrackId = String(formData.get("trackId") ?? "track");
    const rawUid = String(formData.get("uid") ?? "public");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Thiếu file âm thanh." }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Kích thước file vượt quá giới hạn 50MB." },
        { status: 413 }
      );
    }

    if (!file.type.startsWith("audio/") && !ALLOWED_EXT.test(file.name)) {
      return NextResponse.json(
        { error: "Định dạng file không được hỗ trợ." },
        { status: 400 }
      );
    }

    const uid = sanitizeSegment(rawUid) || "public";
    const trackId = sanitizeSegment(rawTrackId) || "track";
    const safeName = sanitizeSegment(path.basename(file.name)) || "audio.mp3";
    const fileName = `${trackId}_${safeName}`;

    const targetDir = path.join(UPLOAD_ROOT, uid);
    await fs.mkdir(targetDir, { recursive: true });

    const targetPath = path.join(targetDir, fileName);
    const bytes = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(targetPath, bytes);

    const storagePath = `${uid}/${fileName}`;
    return NextResponse.json({
      url: `/api/audio/${uid}/${fileName}`,
      storagePath,
    });
  } catch {
    return NextResponse.json(
      { error: "Không thể lưu file trên server." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const storagePath = request.nextUrl.searchParams.get("path");
  if (!storagePath) {
    return NextResponse.json({ error: "Thiếu tham số path." }, { status: 400 });
  }

  const normalized = path.normalize(storagePath).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.resolve(UPLOAD_ROOT, normalized);

  if (!fullPath.startsWith(UPLOAD_ROOT + path.sep)) {
    return NextResponse.json({ error: "Đường dẫn không hợp lệ." }, { status: 400 });
  }

  await fs.unlink(fullPath).catch(() => undefined);
  return NextResponse.json({ deleted: true });
}
