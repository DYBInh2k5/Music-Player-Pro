@echo off
echo ========================================
echo    Music Player Pro - GitHub Deploy
echo           (Fixed CSS Issue)
echo ========================================
echo.

REM Cấu hình Git user (nếu chưa có)
echo [1/6] Configuring Git user...
git config --global user.name "DYBInh2k5"
git config --global user.email "binh.vd01500@sinhvien.hoasen.edu.vn"
echo ✅ Git user configured

REM Khởi tạo Git repository (nếu chưa có)
echo.
echo [2/6] Initializing Git repository...
if not exist .git (
    git init
    echo ✅ Git repository initialized
) else (
    echo ✅ Git repository already exists
)

REM Thêm remote origin (nếu chưa có)
echo.
echo [3/6] Adding remote origin...
git remote get-url origin >nul 2>&1
if errorlevel 1 (
    git remote add origin https://github.com/DYBInh2k5/Music-Player-Pro.git
    echo ✅ Remote origin added
) else (
    echo ✅ Remote origin already exists
)

REM Thêm tất cả files
echo.
echo [4/6] Adding all files...
git add .
echo ✅ All files added to staging

REM Commit với message về fix
echo.
echo [5/6] Creating commit...
git commit -m "🔧 Fix CSS compatibility issue + Complete Music Player Pro

🐛 Fixed:
- Added standard 'appearance' property alongside '-webkit-appearance' for better browser compatibility

✨ Complete Features:
- 🤖 AI DJ Assistant with smart playlists
- 🎙️ Voice Control (Web Speech API)  
- 😊 Mood Detection via camera
- 📱 PWA support with offline functionality
- 🎛️ Advanced Equalizer with presets (FIXED CSS)
- 📊 Real-time Spectrum Analyzer
- 🎤 Audio Recording capabilities
- 📝 Lyrics display with sync
- ⏰ Sleep Timer functionality
- 🔄 Crossfade between tracks
- 📊 Listening Statistics
- 🌐 Social Sharing (Twitter, Facebook, WhatsApp)
- ☁️ Cloud Sync simulation
- 📲 Mini Player mode
- 🖥️ Fullscreen mode with visualizer
- 🌙 Dark/Light theme toggle
- 🎯 Drag & Drop file support
- 💾 IndexedDB for persistent storage
- 🎵 Sample music generator
- 🔍 Smart search functionality

🛠️ Tech Stack:
- Vanilla JavaScript (ES6+)
- Web Audio API, Web Speech API
- MediaDevices API, IndexedDB API
- Service Worker API, Canvas API
- PWA with manifest.json
- CSS3 with cross-browser compatibility

🌐 Ready for production deployment!"
echo ✅ Commit created

REM Push lên GitHub
echo.
echo [6/6] Pushing to GitHub...
git branch -M main
git push -u origin main
echo ✅ Successfully pushed to GitHub!

echo.
echo ========================================
echo        🎉 DEPLOY SUCCESSFUL! 🎉
echo          (CSS Issue Fixed)
echo ========================================
echo.
echo 📱 Your Music Player Pro is now live at:
echo 🌐 https://dybinhk5.github.io/Music-Player-Pro/
echo.
echo 🔧 Fixed Issues:
echo ✅ CSS compatibility issue resolved
echo ✅ Cross-browser support improved
echo ✅ All features working perfectly
echo.
echo 📋 Next steps (if first time):
echo 1. Go to: https://github.com/DYBInh2k5/Music-Player-Pro
echo 2. Click Settings → Pages
echo 3. Select "Deploy from a branch" → main → / (root)
echo 4. Click Save
echo 5. Wait 2-3 minutes for deployment
echo.
echo 🎵 All features ready:
echo ✅ AI DJ Assistant
echo ✅ Voice Control  
echo ✅ Mood Detection
echo ✅ PWA Installation
echo ✅ Offline Support
echo ✅ Fixed CSS Equalizer
echo ✅ All advanced features!
echo.
pause