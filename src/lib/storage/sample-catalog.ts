import type { Playlist, Track } from "@/types/music";

export const SAMPLE_TRACKS: Track[] = [
  {
    id: "sample_midnight_lofi",
    title: "Midnight Study Session",
    artist: "Lo-Fi Collective",
    album: "Late Night Beats",
    genre: "Lofi",
    duration: 24,
    url: "/audio/midnight-lofi.wav",
    coverUrl: "/covers/midnight-lofi.svg",
    isSample: true,
    createdAt: 1700000001000,
    playCount: 42,
    lyrics: `[00:00.00] Ánh đèn bàn hắt nhẹ qua khung cửa
[00:04.50] Tiếng mưa rơi đều trên mái hiên khuya
[00:09.00] Nhịp beat chậm rãi đưa tâm trí trôi xa
[00:14.00] Từng hợp âm ấm áp xua tan mệt nhoài
[00:19.00] Giữ lại khoảnh khắc yên bình của riêng ta`,
  },
  {
    id: "sample_neon_horizon",
    title: "Neon Horizon",
    artist: "Synthwave Runner",
    album: "Electric Dreams",
    genre: "Electronic",
    duration: 24,
    url: "/audio/neon-horizon.wav",
    coverUrl: "/covers/neon-horizon.svg",
    isSample: true,
    createdAt: 1700000002000,
    playCount: 68,
    lyrics: `[00:00.00] Driving down the midnight highway
[00:05.00] City lights reflecting on the glass
[00:10.00] Synthesizers pulsing through the dark
[00:15.00] Chasing echoes of a neon sky
[00:20.00] Until the morning breaks`,
  },
  {
    id: "sample_velvet_jazz",
    title: "Velvet Espresso",
    artist: "Blue Note Trio",
    album: "Rainy Cafe",
    genre: "Jazz",
    duration: 24,
    url: "/audio/velvet-jazz.wav",
    coverUrl: "/covers/velvet-jazz.svg",
    isSample: true,
    createdAt: 1700000003000,
    playCount: 31,
    lyrics: `[00:00.00] Góc quán nhỏ hương cà phê thoang thoảng
[00:05.50] Tiếng piano ngân vang điệu jazz dịu êm
[00:11.00] Ngoài kia phố xá vẫn vội vã trôi
[00:16.50] Còn nơi đây thời gian như ngừng lại`,
  },
  {
    id: "sample_deep_focus",
    title: "Deep Focus Drift",
    artist: "Ambient Lab",
    album: "Soundscapes Vol. 1",
    genre: "Ambient",
    duration: 24,
    url: "/audio/deep-focus.wav",
    coverUrl: "/covers/deep-focus.svg",
    isSample: true,
    createdAt: 1700000004000,
    playCount: 55,
    lyrics: `[00:00.00] Hít thở sâu và thả lỏng tâm trí
[00:06.00] Âm thanh không gian lan tỏa nhẹ nhàng
[00:12.00] Tập trung vào từng dòng suy nghĩ
[00:18.00] Sáng tạo bắt đầu từ sự tĩnh lặng`,
  },
];

export const SAMPLE_PLAYLISTS: Playlist[] = [
  {
    id: "pl_chill_vibes",
    name: "Chill & Focus",
    description: "Giai điệu nhẹ nhàng giúp tập trung làm việc và học tập.",
    coverUrl: "/covers/midnight-lofi.svg",
    trackIds: ["sample_midnight_lofi", "sample_deep_focus", "sample_velvet_jazz"],
    createdAt: 1700000001000,
    updatedAt: 1700000001000,
  },
  {
    id: "pl_night_drive",
    name: "Night Drive Synth",
    description: "Âm thanh điện tử và jazz cho những chuyến đi đêm.",
    coverUrl: "/covers/neon-horizon.svg",
    trackIds: ["sample_neon_horizon", "sample_velvet_jazz"],
    createdAt: 1700000002000,
    updatedAt: 1700000002000,
  },
];
