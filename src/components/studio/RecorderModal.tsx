"use client";

import { Mic, Square, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatTime } from "@/lib/utils";
import { useLibraryStore } from "@/store/useLibraryStore";
import { usePlayerStore } from "@/store/usePlayerStore";

interface RecorderModalProps {
  open: boolean;
  onClose: () => void;
}

export function RecorderModal({ open, onClose }: RecorderModalProps) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState("Bản thu âm mới");
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const addLocalFiles = useLibraryStore((s) => s.addLocalFiles);
  const playTrack = usePlayerStore((s) => s.playTrack);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!open) return null;

  const startRecording = async () => {
    setError(null);
    setAudioBlob(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        setPreviewUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setElapsed(0);
      timerRef.current = setInterval(() => {
        setElapsed((s) => s + 1);
      }, 1000);
    } catch {
      setError("Không thể truy cập Microphone. Vui lòng cấp quyền trên trình duyệt.");
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const saveToLibrary = async () => {
    if (!audioBlob) return;
    const safeName = `${title.trim() || "Ban thu am"}.webm`;
    const file = new File([audioBlob], safeName, { type: "audio/webm" });
    const added = await addLocalFiles([file]);
    if (added.length > 0) {
      await playTrack(added[0], added);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-zinc-950 border border-zinc-800 p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Phòng thu nhanh (Studio)</h2>
              <p className="text-xs text-zinc-400">Ghi âm giọng hát / nhạc cụ lưu vào thư viện</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-red-500/15 border border-red-500/30 px-3 py-2 text-xs text-red-300">
            {error}
          </div>
        )}

        <div className="flex flex-col items-center gap-4 py-4 rounded-2xl bg-zinc-900/60 border border-zinc-800">
          <div className="text-3xl font-bold tabular-nums text-white">
            {formatTime(elapsed)}
          </div>

          {!recording ? (
            <button
              type="button"
              onClick={() => void startRecording()}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-rose-500 hover:bg-rose-400 text-white font-semibold text-sm shadow-lg shadow-rose-500/20"
            >
              <Mic className="w-4 h-4" /> Bắt đầu ghi âm
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-zinc-950 font-semibold text-sm animate-pulse"
            >
              <Square className="w-4 h-4 fill-current" /> Dừng ghi âm
            </button>
          )}
        </div>

        {previewUrl && (
          <div className="space-y-3">
            <audio controls src={previewUrl} className="w-full h-10" />
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tên bản thu..."
              className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
            <button
              type="button"
              onClick={() => void saveToLibrary()}
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4" /> Lưu vào thư viện & Phát ngay
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
