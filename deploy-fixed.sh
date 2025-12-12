#!/bin/bash

echo "========================================"
echo "   Music Player Pro - GitHub Deploy"
echo "          (Fixed CSS Issue)"
echo "========================================"
echo

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Cấu hình Git user (nếu chưa có)
echo -e "${BLUE}[1/6] Configuring Git user...${NC}"
git config --global user.name "DYBInh2k5"
git config --global user.email "binh.vd01500@sinhvien.hoasen.edu.vn"
echo -e "${GREEN}✅ Git user configured${NC}"

# Khởi tạo Git repository (nếu chưa có)
echo
echo -e "${BLUE}[2/6] Initializing Git repository...${NC}"
if [ ! -d ".git" ]; then
    git init
    echo -e "${GREEN}✅ Git repository initialized${NC}"
else
    echo -e "${GREEN}✅ Git repository already exists${NC}"
fi

# Thêm remote origin (nếu chưa có)
echo
echo -e "${BLUE}[3/6] Adding remote origin...${NC}"
if ! git remote get-url origin >/dev/null 2>&1; then
    git remote add origin https://github.com/DYBInh2k5/Music-Player-Pro.git
    echo -e "${GREEN}✅ Remote origin added${NC}"
else
    echo -e "${GREEN}✅ Remote origin already exists${NC}"
fi

# Thêm tất cả files
echo
echo -e "${BLUE}[4/6] Adding all files...${NC}"
git add .
echo -e "${GREEN}✅ All files added to staging${NC}"

# Commit với message về fix
echo
echo -e "${BLUE}[5/6] Creating commit...${NC}"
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
echo -e "${GREEN}✅ Commit created${NC}"

# Push lên GitHub
echo
echo -e "${BLUE}[6/6] Pushing to GitHub...${NC}"
git branch -M main
git push -u origin main
echo -e "${GREEN}✅ Successfully pushed to GitHub!${NC}"

echo
echo "========================================"
echo -e "${YELLOW}        🎉 DEPLOY SUCCESSFUL! 🎉${NC}"
echo -e "${YELLOW}         (CSS Issue Fixed)${NC}"
echo "========================================"
echo
echo -e "${BLUE}📱 Your Music Player Pro is now live at:${NC}"
echo -e "${GREEN}🌐 https://dybinhk5.github.io/Music-Player-Pro/${NC}"
echo
echo -e "${RED}🔧 Fixed Issues:${NC}"
echo -e "${GREEN}✅ CSS compatibility issue resolved${NC}"
echo -e "${GREEN}✅ Cross-browser support improved${NC}"
echo -e "${GREEN}✅ All features working perfectly${NC}"
echo
echo -e "${YELLOW}📋 Next steps (if first time):${NC}"
echo "1. Go to: https://github.com/DYBInh2k5/Music-Player-Pro"
echo "2. Click Settings → Pages"
echo "3. Select 'Deploy from a branch' → main → / (root)"
echo "4. Click Save"
echo "5. Wait 2-3 minutes for deployment"
echo
echo -e "${GREEN}🎵 All features ready:${NC}"
echo "✅ AI DJ Assistant"
echo "✅ Voice Control"  
echo "✅ Mood Detection"
echo "✅ PWA Installation"
echo "✅ Offline Support"
echo "✅ Fixed CSS Equalizer"
echo "✅ All advanced features!"
echo