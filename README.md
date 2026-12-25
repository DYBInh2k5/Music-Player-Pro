# Music Player Pro (v2.0 — Next.js Studio Edition)

Nền tảng nghe nhạc trực tuyến & quản lý thư viện cá nhân được tái cấu trúc hoàn toàn bằng **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Zustand**, **Web Audio API**, và **IndexedDB**.

## Tính năng chính

- **Phát nhạc chuyên nghiệp**: Phát/tạm dừng, chuyển bài, tua chính xác, phát ngẫu nhiên (Shuffle), lặp lại (`off` / `all` / `one`), điều chỉnh tốc độ (`0.75x` – `2x`), phím tắt (`Space`, `←`, `→`, `M`), tích hợp Media Session API.
- **Web Audio 6-Band Equalizer**: Điều chỉnh 6 băng tần (`60 Hz`, `170 Hz`, `350 Hz`, `1 kHz`, `3.5 kHz`, `10 kHz`) kèm các preset (Flat, Bass Boost, Pop, Rock, Jazz, Classical, Electronic, Vocal Clarity).
- **Audio Visualizer 60fps**: Hiển thị phổ tần số (`Spectrum`), sóng âm (`Waveform`), và vòng tròn (`Radial`) ở chế độ toàn màn hình.
- **Synced LRC Lyrics**: Hiển thị lời bài hát đồng bộ thời gian thực, click vào câu để tua, hỗ trợ chỉnh sửa & lưu lời LRC trực tiếp.
- **Quản lý thư viện & Playlist (IndexedDB)**: Kéo thả hoặc tải lên nhiều file nhạc (`MP3`, `WAV`, `OGG`, `M4A`, `AAC`, `FLAC`) lưu bền vững trên trình duyệt; tạo/xóa playlist, yêu thích, export playlist JSON.
- **Thống kê & Hẹn giờ tắt nhạc**: Theo dõi lượt nghe, thời lượng nghe, top bài hát và Sleep Timer (`15`–`60` phút).

## Cấu trúc dự án

```text
src/
├── app/
│   ├── api/            # Next.js API routes (/api/health, /api/catalog)
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── layout/         # AppShell, Sidebar, RightPanel
│   ├── player/         # PlayerBar, FullscreenPlayer
│   ├── tracks/         # TrackRow
│   ├── views/          # Home, Search, Library, Playlist, Stats
│   └── visualizer/     # AudioVisualizer (Canvas)
├── lib/
│   ├── audio/          # AudioEngine, EQ presets, LRC parser
│   └── storage/        # IndexedDB wrapper & sample catalog
├── store/              # Zustand stores (usePlayerStore, useLibraryStore)
└── types/              # TypeScript domain models
```

## Chạy ở môi trường phát triển

```bash
npm install
npm run dev
```

Mở `http://localhost:3000` trên trình duyệt.

## Ghi chú nhánh Git

- `legacy-v1`: Lưu trữ mã nguồn HTML/CSS/JS thuần ban đầu.
- `refactor/nextjs-platform`: Phiên bản tái cấu trúc Next.js + TypeScript.
