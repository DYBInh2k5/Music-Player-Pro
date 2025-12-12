# Music Player Pro

Một ứng dụng nghe nhạc chuyên nghiệp với nhiều tính năng nâng cao được xây dựng bằng HTML, CSS và JavaScript thuần.

## Tính năng cơ bản

- ✨ Giao diện đẹp và responsive
- 🎵 Thêm nhiều file nhạc cùng lúc
- 📋 Quản lý playlist thông minh
- ⏯️ Điều khiển phát/tạm dừng
- ⏭️ Chuyển bài tiếp theo/trước đó
- 🔀 Chế độ phát ngẫu nhiên (shuffle)
- 🔁 Chế độ lặp lại
- 🔊 Điều chỉnh âm lượng với mute
- ⏱️ Hiển thị thời gian và thanh tiến trình
- ⌨️ Hỗ trợ phím tắt

## Tính năng nâng cao

- 🎛️ **Equalizer 6 băng tần** - Tùy chỉnh âm thanh chi tiết với presets
- 📊 **Visualizer** - Hiệu ứng âm thanh trực quan
- 🔍 **Tìm kiếm** - Tìm bài hát trong playlist
- 📁 **Lưu/Tải playlist** - Export/Import playlist
- 🎚️ **Điều chỉnh tốc độ phát** - 0.5x đến 2x
- 🌙 **Dark/Light theme** - Chuyển đổi giao diện
- 📈 **Thống kê playlist** - Số bài hát và tổng thời lượng
- 🎯 **Drag & Drop** - Kéo thả file nhạc
- 💾 **Lưu trạng thái** - Tự động lưu settings
- 🗑️ **Quản lý bài hát** - Xóa từng bài hoặc toàn bộ

## Tính năng Pro mới

- 📝 **Lyrics Display** - Hiển thị lời bài hát với sync
- ⏰ **Sleep Timer** - Tự động tắt nhạc sau thời gian đặt
- 🔄 **Crossfade** - Chuyển bài mượt mà
- 🎤 **Audio Recorder** - Ghi âm và thêm vào playlist
- 📊 **Spectrum Analyzer** - Phân tích phổ tần số real-time
- 🖥️ **Fullscreen Mode** - Chế độ toàn màn hình
- 🎵 **EQ Presets** - Rock, Pop, Jazz, Classical, Electronic...
- 🎨 **Advanced Visualizer** - Nhiều hiệu ứng âm thanh

## Tính năng AI & Hiện đại

- 🤖 **AI DJ Assistant** - Tạo playlist thông minh theo mood
- 🎙️ **Voice Control** - Điều khiển bằng giọng nói
- 😊 **Mood Detection** - Nhận diện cảm xúc qua camera
- 📱 **Mini Player** - Chế độ player nhỏ gọn
- 📊 **Listening Statistics** - Thống kê chi tiết thói quen nghe nhạc
- 🌐 **Social Sharing** - Chia sẻ nhạc lên mạng xã hội
- ☁️ **Cloud Sync** - Đồng bộ playlist lên cloud
- 📲 **PWA Support** - Cài đặt như app native
- 🔔 **Smart Notifications** - Thông báo thông minh
- 🎯 **Auto Mix** - AI tự động mix nhạc

## Cách sử dụng

1. Mở file `index.html` trong trình duyệt
2. Nhấn nút "Thêm nhạc" để chọn file nhạc từ máy tính
3. Chọn bài hát trong playlist để phát
4. Sử dụng các nút điều khiển để quản lý phát nhạc

## Phím tắt

- `Space`: Phát/Tạm dừng
- `←`: Bài trước
- `→`: Bài tiếp theo

## Hướng dẫn sử dụng nâng cao

### Equalizer
1. Nhấn nút "Equalizer" để mở bảng điều chỉnh
2. Kéo các thanh trượt để tăng/giảm các băng tần
3. Các băng tần: 60Hz, 170Hz, 350Hz, 1kHz, 3.5kHz, 10kHz

### Tìm kiếm và sắp xếp
- Gõ tên bài hát vào ô tìm kiếm
- Nhấn nút sắp xếp để sắp xếp theo alphabet
- Lưu playlist thành file JSON để backup

### Tùy chỉnh phát nhạc
- Thay đổi tốc độ phát từ menu dropdown
- Nhấn vào icon âm lượng để mute/unmute
- Kéo thanh tiến trình để tua nhạc

### Tính năng Pro
- **Lyrics**: Hiển thị lời bài hát, click để jump đến thời điểm
- **Sleep Timer**: Đặt 15-60 phút hoặc custom time
- **Crossfade**: Chuyển bài mượt mà với độ dài tùy chỉnh
- **Recorder**: Ghi âm từ microphone, thêm vào playlist
- **Spectrum**: Phân tích tần số real-time với độ nhạy tùy chỉnh
- **Fullscreen**: Chế độ toàn màn hình với visualizer lớn

### Tính năng AI & Voice
- **AI DJ**: "Create Smart Playlist" - AI tạo playlist theo mood
- **Voice Control**: "Play", "Next", "Volume up" - điều khiển giọng nói
- **Mood Detection**: Camera nhận diện cảm xúc → playlist phù hợp
- **Auto Mix**: AI tự động chuyển bài thông minh
- **Smart Recommendations**: AI gợi ý nhạc dựa trên thói quen

### Tính năng Social & Cloud
- **Social Share**: Chia sẻ bài hát lên Twitter, Facebook, WhatsApp
- **Playlist Link**: Tạo link chia sẻ playlist
- **Cloud Sync**: Đồng bộ playlist và settings
- **Statistics**: Thống kê chi tiết thời gian nghe, bài hát yêu thích
- **Mini Player**: Chế độ compact để multitask

## Định dạng hỗ trợ

Ứng dụng hỗ trợ các định dạng audio mà trình duyệt có thể phát:
- MP3
- WAV
- OGG
- M4A
- AAC

## Cấu trúc dự án

```
music-player/
├── index.html      # Giao diện chính
├── style.css       # Styling
├── script.js       # Logic ứng dụng
└── README.md       # Hướng dẫn
```

## Công nghệ sử dụng

- **HTML5 Audio API** - Phát nhạc
- **Web Audio API** - Equalizer và visualizer  
- **IndexedDB** - Database local để lưu playlist
- **Canvas API** - Hiệu ứng âm thanh
- **LocalStorage** - Lưu trữ cài đặt
- **File API** - Đọc file nhạc
- **CSS Grid/Flexbox** - Layout responsive

## Database và Nhạc mẫu

### IndexedDB Integration
- Tự động lưu playlist vào database local
- Persistent storage không bị mất khi đóng browser
- Hỗ trợ offline hoàn toàn

### Nhạc mẫu có sẵn
- 8 bài nhạc mẫu tự động load khi mở lần đầu
- Nhạc từ Free Music Archive và Kevin MacLeod
- AI Music Generator tạo nhạc tự động

### Deploy lên GitHub Pages
```bash
git init
git add .
git commit -m "Music Player Pro"
git remote add origin https://github.com/username/music-player-pro.git
git push -u origin main
```

Sau đó kích hoạt GitHub Pages trong Settings → Pages

## PWA Features

- 📲 **Installable** - Cài đặt như native app
- 🔄 **Offline Support** - Hoạt động không cần internet
- 🔔 **Push Notifications** - Thông báo recommendations
- 🔄 **Background Sync** - Đồng bộ dữ liệu khi online
- 📱 **Responsive** - Tối ưu cho mọi thiết bị
- ⚡ **Fast Loading** - Service Worker caching

## Công nghệ AI sử dụng

- **Web Speech API** - Voice recognition và control
- **MediaDevices API** - Camera cho mood detection
- **Web Audio API** - Advanced audio processing
- **Machine Learning** - Mood classification (mock)
- **Natural Language Processing** - Voice command parsing
- **Recommendation Engine** - Smart playlist generation

## Tính năng có thể mở rộng thêm

- 🧠 **Real AI Integration** - TensorFlow.js cho mood detection thật
- 🎵 **Music Streaming APIs** - Spotify, Apple Music integration
- 🎨 **Advanced Themes** - Dynamic themes theo mood
- 📊 **Advanced Analytics** - Machine learning insights
- 🌍 **Multi-language** - Hỗ trợ nhiều ngôn ngữ
- 🎮 **Gamification** - Achievement system cho listening habits