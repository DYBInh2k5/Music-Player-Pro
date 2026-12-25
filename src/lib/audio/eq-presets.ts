import type { EqualizerPreset } from "@/types/music";

export const EQ_FREQUENCIES: { frequency: number; label: string }[] = [
  { frequency: 60, label: "60 Hz" },
  { frequency: 170, label: "170 Hz" },
  { frequency: 350, label: "350 Hz" },
  { frequency: 1000, label: "1 kHz" },
  { frequency: 3500, label: "3.5 kHz" },
  { frequency: 10000, label: "10 kHz" },
];

export const EQ_PRESETS: EqualizerPreset[] = [
  { id: "flat", name: "Flat", gains: [0, 0, 0, 0, 0, 0] },
  { id: "bass-boost", name: "Bass Boost", gains: [6, 4.5, 1.5, 0, 0.5, 1] },
  { id: "pop", name: "Pop", gains: [-1, 2, 4, 3, 1, -1] },
  { id: "rock", name: "Rock", gains: [4.5, 2.5, -1, 1.5, 3.5, 4.5] },
  { id: "jazz", name: "Jazz", gains: [3, 2, -1.5, 2, 3, 3.5] },
  { id: "classical", name: "Classical", gains: [3.5, 2.5, 0, 1, 2.5, 4] },
  { id: "electronic", name: "Electronic", gains: [5, 3.5, 0, -1, 3, 5] },
  { id: "vocal", name: "Vocal Clarity", gains: [-2, -1, 2.5, 4.5, 3, 1] },
];
