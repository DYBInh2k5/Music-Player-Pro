"use client";

import { useEffect, useRef } from "react";
import { audioEngine } from "@/lib/audio/audio-engine";
import { usePlayerStore } from "@/store/usePlayerStore";
import type { VisualizerMode } from "@/types/music";

interface AudioVisualizerProps {
  mode?: VisualizerMode;
  className?: string;
}

export function AudioVisualizer({ mode, className = "" }: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const storeMode = usePlayerStore((s) => s.visualizerMode);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const activeMode = mode ?? storeMode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bufferLength = 128;
    const dataArray = new Uint8Array(bufferLength);
    let animId = 0;
    let phase = 0;

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.floor(rect.width * dpr) || canvas.height !== Math.floor(rect.height * dpr)) {
        canvas.width = Math.max(1, Math.floor(rect.width * dpr));
        canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      let hasData = false;
      if (activeMode === "wave") {
        hasData = audioEngine.getTimeDomainData(dataArray);
      } else {
        hasData = audioEngine.getFrequencyData(dataArray);
      }

      phase += 0.03;

      if (activeMode === "bars") {
        const barCount = 48;
        const gap = w * 0.006;
        const barWidth = (w - gap * (barCount - 1)) / barCount;

        for (let i = 0; i < barCount; i++) {
          const val = hasData && isPlaying
            ? dataArray[Math.floor((i / barCount) * (bufferLength * 0.75))] / 255
            : 0.08 + 0.06 * Math.sin(phase + i * 0.25);

          const barH = Math.max(4 * dpr, val * h * 0.88);
          const x = i * (barWidth + gap);
          const y = h - barH;

          const grad = ctx.createLinearGradient(0, y, 0, h);
          grad.addColorStop(0, "#34d399");
          grad.addColorStop(0.5, "#10b981");
          grad.addColorStop(1, "#059669");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barH, [4 * dpr, 4 * dpr, 0, 0]);
          ctx.fill();
        }
      } else if (activeMode === "wave") {
        ctx.lineWidth = 2.5 * dpr;
        ctx.strokeStyle = "#34d399";
        ctx.beginPath();

        const slice = w / bufferLength;
        for (let i = 0; i < bufferLength; i++) {
          const v = hasData && isPlaying
            ? dataArray[i] / 128.0
            : 1 + 0.08 * Math.sin(phase * 2 + i * 0.15);
          const y = (v * h) / 2;
          const x = i * slice;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else {
        // radial
        const cx = w / 2;
        const cy = h / 2;
        const baseR = Math.min(w, h) * 0.24;
        const bars = 64;

        for (let i = 0; i < bars; i++) {
          const angle = (i / bars) * Math.PI * 2 - Math.PI / 2;
          const val = hasData && isPlaying
            ? dataArray[Math.floor((i / bars) * (bufferLength * 0.7))] / 255
            : 0.1 + 0.06 * Math.sin(phase + i * 0.2);

          const len = baseR * 0.2 + val * Math.min(w, h) * 0.22;
          const x1 = cx + Math.cos(angle) * baseR;
          const y1 = cy + Math.sin(angle) * baseR;
          const x2 = cx + Math.cos(angle) * (baseR + len);
          const y2 = cy + Math.sin(angle) * (baseR + len);

          ctx.strokeStyle = `hsla(${152 + (i / bars) * 45}, 80%, 58%, 0.9)`;
          ctx.lineWidth = 3 * dpr;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [activeMode, isPlaying]);

  return <canvas ref={canvasRef} className={`w-full h-full block ${className}`} />;
}
