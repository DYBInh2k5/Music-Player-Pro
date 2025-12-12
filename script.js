class MusicPlayer {
    constructor() {
        this.audio = document.getElementById('audioPlayer');
        this.playlist = [];
        this.filteredPlaylist = [];
        this.currentIndex = 0;
        this.isPlaying = false;
        this.isShuffled = false;
        this.isRepeated = false;
        this.isDragging = false;
        this.audioContext = null;
        this.analyser = null;
        this.equalizer = {};
        this.visualizerBars = [];
        this.database = null;
        this.sampleProvider = null;
        
        // New feature states
        this.sleepTimer = null;
        this.crossfadeDuration = 3;
        this.crossfadeEnabled = false;
        this.mediaRecorder = null;
        this.recordedChunks = [];
        this.isRecording = false;
        this.spectrumCanvas = null;
        this.spectrumCtx = null;
        this.isFullscreen = false;
        this.currentLyrics = null;
        
        // Modern feature states
        this.voiceRecognition = null;
        this.isVoiceActive = false;
        this.moodDetection = null;
        this.isMiniPlayer = false;
        this.listeningStats = {
            totalPlays: 0,
            totalTime: 0,
            songPlays: {},
            genreStats: {},
            dailyStats: {}
        };
        this.aiDJ = {
            isActive: false,
            currentMood: 'energetic',
            recommendations: []
        };
        this.cloudSync = {
            isEnabled: false,
            lastSync: null
        };
        this.pwaPrompt = null;
        
        this.initializeElements();
        this.bindEvents();
        this.initializeDatabase();
        this.setInitialVolume();
        this.initializeAudioContext();
        this.createVisualizer();
        this.loadTheme();
    }
    
    initializeElements() {
        this.fileInput = document.getElementById('fileInput');
        this.playlistEl = document.getElementById('playlist');
        this.playBtn = document.getElementById('playBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.shuffleBtn = document.getElementById('shuffleBtn');
        this.repeatBtn = document.getElementById('repeatBtn');
        this.progressBar = document.querySelector('.progress-bar');
        this.progress = document.getElementById('progress');
        this.currentTimeEl = document.getElementById('currentTime');
        this.durationEl = document.getElementById('duration');
        this.songTitle = document.getElementById('songTitle');
        this.songArtist = document.getElementById('songArtist');
        this.volumeSlider = document.getElementById('volumeSlider');
        this.volumeIcon = document.getElementById('volumeIcon');
        this.volumeValue = document.getElementById('volumeValue');
        this.speedSelect = document.getElementById('speedSelect');
        this.searchInput = document.getElementById('searchInput');
        this.sortBtn = document.getElementById('sortBtn');
        this.savePlaylistBtn = document.getElementById('savePlaylistBtn');
        this.loadPlaylistBtn = document.getElementById('loadPlaylistBtn');
        this.loadSamplesBtn = document.getElementById('loadSamplesBtn');
        this.generateMusicBtn = document.getElementById('generateMusicBtn');
        this.playlistCount = document.getElementById('playlistCount');
        this.totalDuration = document.getElementById('totalDuration');
        this.equalizerBtn = document.getElementById('equalizerBtn');
        this.equalizerPanel = document.getElementById('equalizerPanel');
        this.eqSliders = document.querySelectorAll('.eq-slider');
        this.eqPresets = document.getElementById('eqPresets');
        
        // New feature elements
        this.lyricsBtn = document.getElementById('lyricsBtn');
        this.sleepTimerBtn = document.getElementById('sleepTimerBtn');
        this.crossfadeBtn = document.getElementById('crossfadeBtn');
        this.recordBtn = document.getElementById('recordBtn');
        this.spectrumBtn = document.getElementById('spectrumBtn');
        this.fullscreenBtn = document.getElementById('fullscreenBtn');
        
        // Modern feature elements
        this.aiDjBtn = document.getElementById('aiDjBtn');
        this.voiceControlBtn = document.getElementById('voiceControlBtn');
        this.moodDetectorBtn = document.getElementById('moodDetectorBtn');
        this.socialShareBtn = document.getElementById('socialShareBtn');
        this.cloudSyncBtn = document.getElementById('cloudSyncBtn');
        this.statsBtn = document.getElementById('statsBtn');
        this.miniPlayerBtn = document.getElementById('miniPlayerBtn');
    }
    
    bindEvents() {
        // File input
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // Player controls
        this.playBtn.addEventListener('click', () => this.togglePlay());
        this.prevBtn.addEventListener('click', () => this.previousSong());
        this.nextBtn.addEventListener('click', () => this.nextSong());
        this.shuffleBtn.addEventListener('click', () => this.toggleShuffle());
        this.repeatBtn.addEventListener('click', () => this.toggleRepeat());
        
        // Progress bar - improved with drag support
        this.progressBar.addEventListener('click', (e) => this.setProgress(e));
        this.progressBar.addEventListener('mousedown', (e) => this.startDrag(e));
        document.addEventListener('mousemove', (e) => this.onDrag(e));
        document.addEventListener('mouseup', () => this.endDrag());
        
        // Volume
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e));
        this.volumeIcon.addEventListener('click', () => this.toggleMute());
        
        // Speed control
        this.speedSelect.addEventListener('change', (e) => this.setPlaybackSpeed(e));
        
        // Search
        this.searchInput.addEventListener('input', (e) => this.searchPlaylist(e));
        
        // Playlist actions
        this.sortBtn.addEventListener('click', () => this.sortPlaylist());
        this.savePlaylistBtn.addEventListener('click', () => this.savePlaylistToFile());
        this.loadPlaylistBtn.addEventListener('click', () => this.loadPlaylistFromFile());
        this.loadSamplesBtn.addEventListener('click', () => this.loadSampleMusic());
        this.generateMusicBtn.addEventListener('click', () => this.generateAIMusic());
        
        // Equalizer
        this.equalizerBtn.addEventListener('click', () => this.toggleEqualizer());
        this.eqSliders.forEach(slider => {
            slider.addEventListener('input', (e) => this.updateEqualizer(e));
        });
        this.eqPresets.addEventListener('change', (e) => this.applyEQPreset(e.target.value));
        
        // New feature events
        this.lyricsBtn.addEventListener('click', () => this.toggleLyrics());
        this.sleepTimerBtn.addEventListener('click', () => this.openSleepTimer());
        this.crossfadeBtn.addEventListener('click', () => this.openCrossfadeSettings());
        this.recordBtn.addEventListener('click', () => this.openRecorder());
        this.spectrumBtn.addEventListener('click', () => this.toggleSpectrum());
        this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        
        // Modal events
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', (e) => this.closeModal(e.target.dataset.modal));
        });
        
        // Sleep timer events
        document.querySelectorAll('.timer-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setSleepTimer(parseInt(e.target.dataset.minutes)));
        });
        
        document.getElementById('setCustomTimer').addEventListener('click', () => {
            const minutes = parseInt(document.getElementById('customMinutes').value);
            if (minutes > 0) this.setSleepTimer(minutes);
        });
        
        // Crossfade events
        document.getElementById('crossfadeSlider').addEventListener('input', (e) => {
            this.crossfadeDuration = parseFloat(e.target.value);
            document.getElementById('crossfadeValue').textContent = `${this.crossfadeDuration}s`;
        });
        
        document.getElementById('crossfadeEnabled').addEventListener('change', (e) => {
            this.crossfadeEnabled = e.target.checked;
        });
        
        // Recording events
        document.getElementById('startRecordBtn').addEventListener('click', () => this.startRecording());
        document.getElementById('stopRecordBtn').addEventListener('click', () => this.stopRecording());
        
        // Fullscreen events
        document.getElementById('exitFullscreenBtn').addEventListener('click', () => this.exitFullscreen());
        document.getElementById('fullscreenPlayBtn').addEventListener('click', () => this.togglePlay());
        document.getElementById('fullscreenPrevBtn').addEventListener('click', () => this.previousSong());
        document.getElementById('fullscreenNextBtn').addEventListener('click', () => this.nextSong());
        
        // Lyrics events
        document.getElementById('closeLyricsBtn').addEventListener('click', () => this.closeLyrics());
        
        // Modern feature events
        this.aiDjBtn.addEventListener('click', () => this.openAIDJ());
        this.voiceControlBtn.addEventListener('click', () => this.openVoiceControl());
        this.moodDetectorBtn.addEventListener('click', () => this.openMoodDetector());
        this.socialShareBtn.addEventListener('click', () => this.openSocialShare());
        this.cloudSyncBtn.addEventListener('click', () => this.toggleCloudSync());
        this.statsBtn.addEventListener('click', () => this.openStats());
        this.miniPlayerBtn.addEventListener('click', () => this.toggleMiniPlayer());
        
        // AI DJ events
        document.getElementById('aiCreatePlaylistBtn').addEventListener('click', () => this.createSmartPlaylist());
        document.getElementById('aiRecommendBtn').addEventListener('click', () => this.getAIRecommendations());
        document.getElementById('aiAutoMixBtn').addEventListener('click', () => this.startAutoMix());
        
        // Voice control events
        document.getElementById('toggleVoiceBtn').addEventListener('click', () => this.toggleVoiceControl());
        
        // Mood detection events
        document.getElementById('startMoodDetectionBtn').addEventListener('click', () => this.startMoodDetection());
        document.getElementById('stopMoodDetectionBtn').addEventListener('click', () => this.stopMoodDetection());
        document.getElementById('playMoodPlaylistBtn').addEventListener('click', () => this.playMoodPlaylist());
        
        // Social share events
        document.querySelectorAll('.share-btn[data-platform]').forEach(btn => {
            btn.addEventListener('click', (e) => this.shareToSocial(e.target.dataset.platform));
        });
        document.getElementById('generatePlaylistLinkBtn').addEventListener('click', () => this.generatePlaylistLink());
        
        // Mini player events
        document.getElementById('miniPlayBtn').addEventListener('click', () => this.togglePlay());
        document.getElementById('miniPrevBtn').addEventListener('click', () => this.previousSong());
        document.getElementById('miniNextBtn').addEventListener('click', () => this.nextSong());
        document.getElementById('closeMiniPlayerBtn').addEventListener('click', () => this.closeMiniPlayer());
        
        // PWA events
        window.addEventListener('beforeinstallprompt', (e) => this.handlePWAPrompt(e));
        document.getElementById('installPwaBtn').addEventListener('click', () => this.installPWA());
        document.getElementById('dismissPwaBtn').addEventListener('click', () => this.dismissPWA());
        
        // Audio events
        this.audio.addEventListener('loadedmetadata', () => this.updateDuration());
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('ended', () => this.handleSongEnd());
        this.audio.addEventListener('error', (e) => this.handleAudioError(e));
        this.audio.addEventListener('canplay', () => this.handleCanPlay());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Drag and drop support
        document.addEventListener('dragover', (e) => {
            e.preventDefault();
            document.body.classList.add('drag-over');
        });
        document.addEventListener('dragleave', (e) => {
            if (!e.relatedTarget) {
                document.body.classList.remove('drag-over');
            }
        });
        document.addEventListener('drop', (e) => {
            e.preventDefault();
            document.body.classList.remove('drag-over');
            this.handleDrop(e);
        });
        
        // Window events
        window.addEventListener('beforeunload', () => this.saveToStorage());
        
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());
    }
    
    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.addFilesToPlaylist(files);
    }
    
    addFilesToPlaylist(files) {
        const wasEmpty = this.playlist.length === 0;
        let addedCount = 0;
        
        files.forEach(file => {
            if (file.type.startsWith('audio/')) {
                // Check if file already exists
                const exists = this.playlist.some(song => 
                    song.name === file.name.replace(/\.[^/.]+$/, "") && 
                    song.size === file.size
                );
                
                if (!exists) {
                    const song = {
                        id: Date.now() + Math.random(),
                        name: file.name.replace(/\.[^/.]+$/, ""),
                        file: file,
                        url: URL.createObjectURL(file),
                        size: file.size,
                        duration: 0
                    };
                    this.playlist.push(song);
                    addedCount++;
                }
            }
        });
        
        if (addedCount > 0) {
            this.renderPlaylist();
            this.saveToStorage();
            
            // Auto load first song if playlist was empty
            if (wasEmpty) {
                this.loadSong(0);
            }
            
            this.showNotification(`Đã thêm ${addedCount} bài hát`);
            this.saveToDatabase();
        } else {
            this.showNotification('Không có file nhạc mới nào được thêm');
        }
    }
    
    renderPlaylist() {
        this.renderFilteredPlaylist();
    }
    
    selectSong(index) {
        this.currentIndex = index;
        this.loadSong(index);
        this.renderPlaylist();
    }
    
    loadSong(index) {
        if (this.playlist.length === 0) return;
        
        // Validate index
        if (index < 0 || index >= this.playlist.length) {
            index = 0;
        }
        
        this.currentIndex = index;
        const song = this.playlist[index];
        
        // Clean up previous URL
        if (this.audio.src && this.audio.src.startsWith('blob:')) {
            URL.revokeObjectURL(this.audio.src);
        }
        
        this.audio.src = song.url;
        this.songTitle.textContent = song.name;
        this.songArtist.textContent = song.artist || 'Local File';
        
        // Reset progress
        this.progress.style.width = '0%';
        this.currentTimeEl.textContent = '0:00';
        
        // Update fullscreen info
        if (this.isFullscreen) {
            this.syncFullscreenControls();
        }
        
        // Update lyrics if panel is open
        if (document.getElementById('lyricsPanel').classList.contains('active')) {
            this.loadLyrics();
        }
        
        // Update active playlist item
        this.renderPlaylist();
        this.saveToStorage();
    }
    
    async togglePlay() {
        if (this.playlist.length === 0) {
            this.showNotification('Vui lòng thêm nhạc vào playlist!');
            return;
        }
        
        try {
            if (this.isPlaying) {
                this.audio.pause();
                this.playBtn.innerHTML = '<i class="fas fa-play"></i>';
                this.isPlaying = false;
                
                // Update fullscreen button
                if (this.isFullscreen) {
                    document.getElementById('fullscreenPlayBtn').innerHTML = '<i class="fas fa-play"></i>';
                }
            } else {
                await this.audio.play();
                this.playBtn.innerHTML = '<i class="fas fa-pause"></i>';
                this.isPlaying = true;
                
                // Update fullscreen button
                if (this.isFullscreen) {
                    document.getElementById('fullscreenPlayBtn').innerHTML = '<i class="fas fa-pause"></i>';
                }
            }
        } catch (error) {
            console.error('Playback error:', error);
            this.showNotification('Không thể phát nhạc. Vui lòng thử lại.');
            this.isPlaying = false;
            this.playBtn.innerHTML = '<i class="fas fa-play"></i>';
            
            if (this.isFullscreen) {
                document.getElementById('fullscreenPlayBtn').innerHTML = '<i class="fas fa-play"></i>';
            }
        }
    }
    
    previousSong() {
        if (this.playlist.length === 0) return;
        
        if (this.isShuffled) {
            this.currentIndex = Math.floor(Math.random() * this.playlist.length);
        } else {
            this.currentIndex = this.currentIndex > 0 ? this.currentIndex - 1 : this.playlist.length - 1;
        }
        
        this.loadSong(this.currentIndex);
        if (this.isPlaying) {
            this.audio.play();
        }
    }
    
    nextSong() {
        if (this.playlist.length === 0) return;
        
        if (this.isShuffled) {
            this.currentIndex = Math.floor(Math.random() * this.playlist.length);
        } else {
            this.currentIndex = this.currentIndex < this.playlist.length - 1 ? this.currentIndex + 1 : 0;
        }
        
        this.loadSong(this.currentIndex);
        if (this.isPlaying) {
            this.audio.play();
        }
    }
    
    toggleShuffle() {
        this.isShuffled = !this.isShuffled;
        this.shuffleBtn.classList.toggle('active', this.isShuffled);
    }
    
    toggleRepeat() {
        this.isRepeated = !this.isRepeated;
        this.repeatBtn.classList.toggle('active', this.isRepeated);
    }
    
    setProgress(e) {
        if (!this.audio.duration) return;
        
        const rect = this.progressBar.getBoundingClientRect();
        const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        this.audio.currentTime = percent * this.audio.duration;
    }
    
    startDrag(e) {
        this.isDragging = true;
        this.setProgress(e);
    }
    
    onDrag(e) {
        if (this.isDragging) {
            this.setProgress(e);
        }
    }
    
    endDrag() {
        this.isDragging = false;
    }
    
    setVolume(e) {
        this.audio.volume = e.target.value / 100;
    }
    
    updateDuration() {
        this.durationEl.textContent = this.formatTime(this.audio.duration);
    }
    
    updateProgress() {
        if (!this.isDragging && this.audio.duration) {
            const percent = (this.audio.currentTime / this.audio.duration) * 100;
            this.progress.style.width = `${percent}%`;
            
            // Update fullscreen progress
            if (this.isFullscreen) {
                document.getElementById('fullscreenProgress').style.width = `${percent}%`;
                document.getElementById('fullscreenCurrentTime').textContent = this.formatTime(this.audio.currentTime);
                document.getElementById('fullscreenDuration').textContent = this.formatTime(this.audio.duration);
            }
        }
        this.currentTimeEl.textContent = this.formatTime(this.audio.currentTime);
        
        // Update sleep timer
        if (this.sleepTimer) {
            this.updateTimerStatus();
        }
    }
    
    handleSongEnd() {
        if (this.isRepeated) {
            this.audio.currentTime = 0;
            this.audio.play().catch(e => console.error('Repeat play error:', e));
        } else {
            this.nextSong();
        }
    }
    
    handleKeyboard(e) {
        switch(e.code) {
            case 'Space':
                e.preventDefault();
                this.togglePlay();
                break;
            case 'ArrowLeft':
                this.previousSong();
                break;
            case 'ArrowRight':
                this.nextSong();
                break;
        }
    }
    
    formatTime(seconds) {
        if (isNaN(seconds) || seconds === 0) return '0:00';
        
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    
    // New methods for enhanced functionality
    removeSong(index) {
        if (index < 0 || index >= this.playlist.length) return;
        
        // Clean up URL
        const song = this.playlist[index];
        if (song.url) {
            URL.revokeObjectURL(song.url);
        }
        
        this.playlist.splice(index, 1);
        
        // Adjust current index
        if (index === this.currentIndex) {
            if (this.playlist.length === 0) {
                this.audio.src = '';
                this.songTitle.textContent = 'Chọn bài hát';
                this.songArtist.textContent = 'Không có nghệ sĩ';
                this.isPlaying = false;
                this.playBtn.innerHTML = '<i class="fas fa-play"></i>';
            } else {
                this.currentIndex = Math.min(this.currentIndex, this.playlist.length - 1);
                this.loadSong(this.currentIndex);
            }
        } else if (index < this.currentIndex) {
            this.currentIndex--;
        }
        
        this.renderPlaylist();
        this.saveToStorage();
        this.saveToDatabase();
        this.showNotification('Đã xóa bài hát');
    }
    
    clearPlaylist() {
        // Clean up all URLs
        this.playlist.forEach(song => {
            if (song.url) {
                URL.revokeObjectURL(song.url);
            }
        });
        
        this.playlist = [];
        this.currentIndex = 0;
        this.audio.src = '';
        this.songTitle.textContent = 'Chọn bài hát';
        this.songArtist.textContent = 'Không có nghệ sĩ';
        this.isPlaying = false;
        this.playBtn.innerHTML = '<i class="fas fa-play"></i>';
        
        this.renderPlaylist();
        this.saveToStorage();
        this.saveToDatabase();
        this.showNotification('Đã xóa toàn bộ playlist');
    }
    
    handleDrop(e) {
        e.preventDefault();
        const files = Array.from(e.dataTransfer.files);
        this.addFilesToPlaylist(files);
    }
    
    handleAudioError(e) {
        console.error('Audio error:', e);
        this.showNotification('Lỗi phát nhạc. Đang chuyển bài tiếp theo...');
        setTimeout(() => this.nextSong(), 1000);
    }
    
    handleCanPlay() {
        // Update song duration when metadata is loaded
        if (this.playlist[this.currentIndex]) {
            this.playlist[this.currentIndex].duration = this.audio.duration;
            this.renderPlaylist();
        }
    }
    
    setInitialVolume() {
        const savedVolume = localStorage.getItem('musicPlayerVolume') || 50;
        this.volumeSlider.value = savedVolume;
        this.audio.volume = savedVolume / 100;
    }
    
    setVolume(e) {
        this.audio.volume = e.target.value / 100;
        localStorage.setItem('musicPlayerVolume', e.target.value);
    }
    
    saveToStorage() {
        const data = {
            currentIndex: this.currentIndex,
            isShuffled: this.isShuffled,
            isRepeated: this.isRepeated,
            playlistNames: this.playlist.map(song => ({
                name: song.name,
                size: song.size
            }))
        };
        localStorage.setItem('musicPlayerData', JSON.stringify(data));
    }
    
    loadFromStorage() {
        try {
            const data = JSON.parse(localStorage.getItem('musicPlayerData') || '{}');
            this.currentIndex = data.currentIndex || 0;
            this.isShuffled = data.isShuffled || false;
            this.isRepeated = data.isRepeated || false;
            
            // Update UI
            this.shuffleBtn.classList.toggle('active', this.isShuffled);
            this.repeatBtn.classList.toggle('active', this.isRepeated);
        } catch (e) {
            console.error('Error loading from storage:', e);
        }
    }
    
    showNotification(message) {
        // Remove existing notification
        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }
        
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    }
    
    // New advanced features
    initializeAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 256;
            
            const source = this.audioContext.createMediaElementSource(this.audio);
            source.connect(this.analyser);
            this.analyser.connect(this.audioContext.destination);
            
            // Create equalizer bands
            const frequencies = [60, 170, 350, 1000, 3500, 10000];
            frequencies.forEach(freq => {
                const filter = this.audioContext.createBiquadFilter();
                filter.type = 'peaking';
                filter.frequency.value = freq;
                filter.Q.value = 1;
                filter.gain.value = 0;
                this.equalizer[freq] = filter;
            });
            
            // Connect filters in series
            let previousNode = source;
            Object.values(this.equalizer).forEach(filter => {
                previousNode.connect(filter);
                previousNode = filter;
            });
            previousNode.connect(this.analyser);
            
        } catch (error) {
            console.warn('Web Audio API not supported:', error);
        }
    }
    
    createVisualizer() {
        const albumArt = document.querySelector('.album-art');
        const visualizer = document.createElement('div');
        visualizer.className = 'visualizer';
        
        for (let i = 0; i < 32; i++) {
            const bar = document.createElement('div');
            bar.className = 'visualizer-bar';
            visualizer.appendChild(bar);
            this.visualizerBars.push(bar);
        }
        
        albumArt.appendChild(visualizer);
        this.startVisualizer();
    }
    
    startVisualizer() {
        if (!this.analyser) return;
        
        const animate = () => {
            const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
            this.analyser.getByteFrequencyData(dataArray);
            
            this.visualizerBars.forEach((bar, index) => {
                const value = dataArray[index * 4] || 0;
                const height = (value / 255) * 50;
                bar.style.height = `${height}px`;
            });
            
            requestAnimationFrame(animate);
        };
        animate();
    }
    
    setPlaybackSpeed(e) {
        this.audio.playbackRate = parseFloat(e.target.value);
        this.showNotification(`Tốc độ phát: ${e.target.value}x`);
    }
    
    toggleMute() {
        if (this.audio.volume > 0) {
            this.previousVolume = this.audio.volume;
            this.audio.volume = 0;
            this.volumeSlider.value = 0;
            this.volumeIcon.className = 'fas fa-volume-mute';
            this.volumeValue.textContent = '0%';
        } else {
            const volume = this.previousVolume || 0.5;
            this.audio.volume = volume;
            this.volumeSlider.value = volume * 100;
            this.volumeIcon.className = 'fas fa-volume-up';
            this.volumeValue.textContent = `${Math.round(volume * 100)}%`;
        }
    }
    
    setVolume(e) {
        const volume = e.target.value / 100;
        this.audio.volume = volume;
        this.volumeValue.textContent = `${e.target.value}%`;
        
        // Update volume icon
        if (volume === 0) {
            this.volumeIcon.className = 'fas fa-volume-mute';
        } else if (volume < 0.5) {
            this.volumeIcon.className = 'fas fa-volume-down';
        } else {
            this.volumeIcon.className = 'fas fa-volume-up';
        }
        
        localStorage.setItem('musicPlayerVolume', e.target.value);
    }
    
    searchPlaylist(e) {
        const query = e.target.value.toLowerCase();
        this.filteredPlaylist = this.playlist.filter(song => 
            song.name.toLowerCase().includes(query)
        );
        this.renderFilteredPlaylist();
    }
    
    renderFilteredPlaylist() {
        const displayList = this.filteredPlaylist.length > 0 || this.searchInput.value 
            ? this.filteredPlaylist 
            : this.playlist;
            
        this.playlistEl.innerHTML = '';
        
        if (displayList.length === 0) {
            const emptyMsg = document.createElement('div');
            emptyMsg.className = 'empty-playlist';
            emptyMsg.innerHTML = this.searchInput.value 
                ? `<i class="fas fa-search"></i><p>Không tìm thấy bài hát</p>`
                : `<i class="fas fa-music"></i><p>Playlist trống</p><p>Kéo thả file nhạc hoặc nhấn "Thêm nhạc"</p>`;
            this.playlistEl.appendChild(emptyMsg);
            return;
        }
        
        displayList.forEach((song, displayIndex) => {
            const actualIndex = this.playlist.indexOf(song);
            const li = document.createElement('li');
            li.innerHTML = `
                <i class="fas fa-music"></i>
                <div class="song-details">
                    <span class="song-name">${song.name}</span>
                    <span class="song-duration">${this.formatTime(song.duration)}</span>
                </div>
                <button class="remove-btn" onclick="event.stopPropagation(); musicPlayer.removeSong(${actualIndex})">
                    <i class="fas fa-times"></i>
                </button>
            `;
            li.addEventListener('click', () => this.selectSong(actualIndex));
            
            if (actualIndex === this.currentIndex) {
                li.classList.add('active');
            }
            
            this.playlistEl.appendChild(li);
        });
        
        this.updatePlaylistStats();
    }
    
    sortPlaylist() {
        this.playlist.sort((a, b) => a.name.localeCompare(b.name));
        this.renderPlaylist();
        this.saveToStorage();
        this.showNotification('Đã sắp xếp playlist theo tên');
    }
    
    savePlaylistToFile() {
        if (this.playlist.length === 0) {
            this.showNotification('Playlist trống!');
            return;
        }
        
        const playlistData = {
            name: 'My Playlist',
            created: new Date().toISOString(),
            songs: this.playlist.map(song => ({
                name: song.name,
                size: song.size,
                duration: song.duration
            }))
        };
        
        const blob = new Blob([JSON.stringify(playlistData, null, 2)], {
            type: 'application/json'
        });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'playlist.json';
        a.click();
        URL.revokeObjectURL(url);
        
        this.showNotification('Đã lưu playlist');
    }
    
    loadPlaylistFromFile() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const data = JSON.parse(e.target.result);
                        this.showNotification(`Đã tải playlist: ${data.name}`);
                        // Note: Can only load metadata, not actual audio files
                    } catch (error) {
                        this.showNotification('Lỗi đọc file playlist');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }
    
    toggleEqualizer() {
        this.equalizerPanel.classList.toggle('active');
    }
    
    updateEqualizer(e) {
        const freq = parseInt(e.target.dataset.freq);
        const gain = parseFloat(e.target.value);
        
        if (this.equalizer[freq]) {
            this.equalizer[freq].gain.value = gain;
        }
        
        // Update display
        const span = e.target.nextElementSibling;
        span.textContent = `${gain > 0 ? '+' : ''}${gain}dB`;
    }
    
    updatePlaylistStats() {
        const count = this.playlist.length;
        const totalSeconds = this.playlist.reduce((sum, song) => sum + (song.duration || 0), 0);
        
        this.playlistCount.textContent = `${count} bài hát`;
        this.totalDuration.textContent = this.formatTime(totalSeconds);
    }
    
    toggleTheme() {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        const themeIcon = document.querySelector('#themeToggle i');
        
        themeIcon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
        localStorage.setItem('darkTheme', isDark);
        
        this.showNotification(`Đã chuyển sang theme ${isDark ? 'tối' : 'sáng'}`);
    }
    
    loadTheme() {
        const isDark = localStorage.getItem('darkTheme') === 'true';
        if (isDark) {
            document.body.classList.add('dark-theme');
            document.querySelector('#themeToggle i').className = 'fas fa-sun';
        }
    }
    
    // Database and sample music methods
    async initializeDatabase() {
        try {
            this.database = new MusicDatabase();
            this.sampleProvider = new SampleMusicProvider();
            
            await this.database.init();
            console.log('Database initialized successfully');
            
            // Load existing data
            await this.loadFromDatabase();
            
            // Auto-load sample music if playlist is empty
            if (this.playlist.length === 0) {
                await this.loadSampleMusic(false); // Don't show notification on auto-load
            }
        } catch (error) {
            console.error('Database initialization failed:', error);
            this.showNotification('Không thể khởi tạo database');
        }
    }
    
    async loadFromDatabase() {
        try {
            const songs = await this.database.getAllSongs();
            if (songs.length > 0) {
                this.playlist = songs.map(song => ({
                    id: song.id,
                    name: song.name,
                    artist: song.artist || 'Unknown Artist',
                    url: song.url,
                    duration: song.duration || 0,
                    size: song.size || 0,
                    isDefault: song.isDefault || false,
                    cover: song.cover
                }));
                
                this.renderPlaylist();
                this.updatePlaylistStats();
                
                // Load first song if available
                if (this.playlist.length > 0) {
                    this.loadSong(0);
                }
            }
        } catch (error) {
            console.error('Error loading from database:', error);
        }
    }
    
    async saveToDatabase() {
        if (!this.database) return;
        
        try {
            // Clear existing songs
            await this.database.clearAllData();
            
            // Save current playlist
            for (const song of this.playlist) {
                await this.database.addSong({
                    name: song.name,
                    artist: song.artist,
                    url: song.url,
                    duration: song.duration,
                    size: song.size,
                    isDefault: song.isDefault || false,
                    cover: song.cover
                });
            }
            
            console.log('Playlist saved to database');
        } catch (error) {
            console.error('Error saving to database:', error);
        }
    }
    
    async loadSampleMusic(showNotification = true) {
        if (!this.sampleProvider) {
            this.showNotification('Sample provider not available');
            return;
        }
        
        try {
            const samples = this.sampleProvider.getPlaylistSamples();
            
            // Add samples to playlist if they don't exist
            let addedCount = 0;
            for (const sample of samples) {
                const exists = this.playlist.some(song => song.id === sample.id);
                if (!exists) {
                    this.playlist.push(sample);
                    addedCount++;
                }
            }
            
            if (addedCount > 0) {
                this.renderPlaylist();
                this.updatePlaylistStats();
                await this.saveToDatabase();
                
                if (showNotification) {
                    this.showNotification(`Đã thêm ${addedCount} bài nhạc mẫu`);
                }
                
                // Auto-load first song if playlist was empty
                if (this.playlist.length === addedCount) {
                    this.loadSong(0);
                }
            } else if (showNotification) {
                this.showNotification('Nhạc mẫu đã có trong playlist');
            }
        } catch (error) {
            console.error('Error loading sample music:', error);
            this.showNotification('Lỗi khi tải nhạc mẫu');
        }
    }
    
    async generateAIMusic() {
        if (!this.sampleProvider) {
            this.showNotification('AI music generator not available');
            return;
        }
        
        try {
            this.showNotification('Đang tạo nhạc AI...');
            
            const musicNames = [
                'AI Symphony', 'Digital Dreams', 'Synthetic Melody', 
                'Algorithmic Harmony', 'Neural Network Beat', 'Code Music'
            ];
            
            const randomName = musicNames[Math.floor(Math.random() * musicNames.length)];
            const duration = 20 + Math.random() * 40; // 20-60 seconds
            
            const generatedTrack = await this.sampleProvider.generateProceduralTrack(randomName, duration);
            
            if (generatedTrack) {
                this.playlist.push(generatedTrack);
                this.renderPlaylist();
                this.updatePlaylistStats();
                await this.saveToDatabase();
                
                this.showNotification(`Đã tạo: ${generatedTrack.name}`);
            } else {
                this.showNotification('Không thể tạo nhạc AI');
            }
        } catch (error) {
            console.error('Error generating AI music:', error);
            this.showNotification('Lỗi khi tạo nhạc AI');
        }
    }
    
    // EQ Presets
    applyEQPreset(preset) {
        const presets = {
            flat: [0, 0, 0, 0, 0, 0],
            rock: [5, 3, -1, 1, 3, 5],
            pop: [2, 1, 0, 1, 2, 3],
            jazz: [4, 2, 1, 2, 1, 4],
            classical: [3, 2, 0, 1, 2, 3],
            electronic: [6, 4, 0, 2, 4, 6],
            'bass-boost': [8, 6, 3, 0, 0, 0],
            vocal: [0, 1, 3, 4, 3, 1]
        };
        
        const values = presets[preset] || presets.flat;
        this.eqSliders.forEach((slider, index) => {
            if (values[index] !== undefined) {
                slider.value = values[index];
                this.updateEqualizer({ target: slider });
            }
        });
        
        this.showNotification(`Applied ${preset} preset`);
    }
    
    // Lyrics functionality
    toggleLyrics() {
        const panel = document.getElementById('lyricsPanel');
        panel.classList.toggle('active');
        this.lyricsBtn.classList.toggle('active');
        
        if (panel.classList.contains('active')) {
            this.loadLyrics();
        }
    }
    
    closeLyrics() {
        document.getElementById('lyricsPanel').classList.remove('active');
        this.lyricsBtn.classList.remove('active');
    }
    
    async loadLyrics() {
        const content = document.getElementById('lyricsContent');
        const currentSong = this.playlist[this.currentIndex];
        
        if (!currentSong) {
            content.innerHTML = '<p>Không có bài hát nào được chọn</p>';
            return;
        }
        
        // Mock lyrics - in real app, you'd fetch from lyrics API
        const mockLyrics = [
            "This is a sample song",
            "With some example lyrics",
            "Music Player Pro is awesome",
            "It has many cool features",
            "Enjoy your music experience"
        ];
        
        content.innerHTML = mockLyrics.map((line, index) => 
            `<div class="lyrics-line" data-time="${index * 5}">${line}</div>`
        ).join('');
        
        // Add click events to lyrics lines
        content.querySelectorAll('.lyrics-line').forEach(line => {
            line.addEventListener('click', () => {
                const time = parseFloat(line.dataset.time);
                this.audio.currentTime = time;
            });
        });
    }
    
    // Sleep Timer
    openSleepTimer() {
        document.getElementById('sleepTimerModal').classList.add('active');
        this.updateTimerStatus();
    }
    
    setSleepTimer(minutes) {
        if (this.sleepTimer) {
            clearTimeout(this.sleepTimer);
        }
        
        const milliseconds = minutes * 60 * 1000;
        this.sleepTimer = setTimeout(() => {
            this.audio.pause();
            this.isPlaying = false;
            this.playBtn.innerHTML = '<i class="fas fa-play"></i>';
            this.showNotification('Sleep timer activated - Music paused');
            this.sleepTimer = null;
            this.updateTimerStatus();
        }, milliseconds);
        
        this.sleepTimerEnd = Date.now() + milliseconds;
        this.updateTimerStatus();
        this.closeModal('sleepTimerModal');
        this.showNotification(`Sleep timer set for ${minutes} minutes`);
    }
    
    updateTimerStatus() {
        const status = document.getElementById('timerStatus');
        if (this.sleepTimer) {
            const remaining = Math.ceil((this.sleepTimerEnd - Date.now()) / 1000 / 60);
            status.textContent = `Timer active: ${remaining} minutes remaining`;
            status.style.color = '#28a745';
        } else {
            status.textContent = 'No timer set';
            status.style.color = '#666';
        }
    }
    
    // Crossfade Settings
    openCrossfadeSettings() {
        document.getElementById('crossfadeModal').classList.add('active');
        document.getElementById('crossfadeSlider').value = this.crossfadeDuration;
        document.getElementById('crossfadeEnabled').checked = this.crossfadeEnabled;
        document.getElementById('crossfadeValue').textContent = `${this.crossfadeDuration}s`;
    }
    
    // Audio Recording
    openRecorder() {
        document.getElementById('recordModal').classList.add('active');
        this.initializeRecorder();
    }
    
    async initializeRecorder() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            this.mediaRecorder = new MediaRecorder(stream);
            
            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.recordedChunks.push(event.data);
                }
            };
            
            this.mediaRecorder.onstop = () => {
                this.saveRecording();
            };
            
            document.getElementById('recordStatus').textContent = 'Microphone ready';
        } catch (error) {
            console.error('Error accessing microphone:', error);
            document.getElementById('recordStatus').textContent = 'Microphone access denied';
        }
    }
    
    startRecording() {
        if (this.mediaRecorder && this.mediaRecorder.state === 'inactive') {
            this.recordedChunks = [];
            this.mediaRecorder.start();
            this.isRecording = true;
            
            document.getElementById('startRecordBtn').disabled = true;
            document.getElementById('stopRecordBtn').disabled = false;
            document.getElementById('recordStatus').textContent = 'Recording...';
            document.getElementById('recordStatus').style.color = '#dc3545';
        }
    }
    
    stopRecording() {
        if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
            this.mediaRecorder.stop();
            this.isRecording = false;
            
            document.getElementById('startRecordBtn').disabled = false;
            document.getElementById('stopRecordBtn').disabled = true;
            document.getElementById('recordStatus').textContent = 'Processing...';
        }
    }
    
    saveRecording() {
        const blob = new Blob(this.recordedChunks, { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        const timestamp = new Date().toLocaleString();
        
        const recordedFile = {
            name: `Recording ${timestamp}`,
            url: url,
            blob: blob,
            size: blob.size
        };
        
        this.displayRecordedFile(recordedFile);
        document.getElementById('recordStatus').textContent = 'Recording saved';
        document.getElementById('recordStatus').style.color = '#28a745';
    }
    
    displayRecordedFile(file) {
        const container = document.getElementById('recordedFiles');
        const fileEl = document.createElement('div');
        fileEl.className = 'recorded-file';
        fileEl.innerHTML = `
            <span>${file.name}</span>
            <div>
                <button onclick="musicPlayer.playRecording('${file.url}')">Play</button>
                <button onclick="musicPlayer.addRecordingToPlaylist('${file.url}', '${file.name}')">Add to Playlist</button>
                <button onclick="musicPlayer.downloadRecording('${file.url}', '${file.name}')">Download</button>
            </div>
        `;
        container.appendChild(fileEl);
    }
    
    playRecording(url) {
        this.audio.src = url;
        this.audio.play();
    }
    
    addRecordingToPlaylist(url, name) {
        const song = {
            id: Date.now() + Math.random(),
            name: name,
            url: url,
            duration: 0,
            size: 0,
            isRecording: true
        };
        
        this.playlist.push(song);
        this.renderPlaylist();
        this.updatePlaylistStats();
        this.saveToDatabase();
        this.showNotification('Recording added to playlist');
    }
    
    downloadRecording(url, name) {
        const a = document.createElement('a');
        a.href = url;
        a.download = `${name}.wav`;
        a.click();
    }
    
    // Spectrum Analyzer
    toggleSpectrum() {
        const panel = document.getElementById('spectrumPanel');
        panel.classList.toggle('active');
        this.spectrumBtn.classList.toggle('active');
        
        if (panel.classList.contains('active')) {
            this.initializeSpectrum();
        }
    }
    
    initializeSpectrum() {
        this.spectrumCanvas = document.getElementById('spectrumCanvas');
        this.spectrumCtx = this.spectrumCanvas.getContext('2d');
        
        document.getElementById('closeSpectrumBtn').addEventListener('click', () => {
            document.getElementById('spectrumPanel').classList.remove('active');
            this.spectrumBtn.classList.remove('active');
        });
        
        this.drawSpectrum();
    }
    
    drawSpectrum() {
        if (!this.analyser || !this.spectrumCtx) return;
        
        const animate = () => {
            if (!document.getElementById('spectrumPanel').classList.contains('active')) return;
            
            const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
            this.analyser.getByteFrequencyData(dataArray);
            
            const width = this.spectrumCanvas.width;
            const height = this.spectrumCanvas.height;
            const sensitivity = document.getElementById('spectrumSensitivity').value;
            
            this.spectrumCtx.clearRect(0, 0, width, height);
            
            const barWidth = width / dataArray.length * 2;
            let x = 0;
            
            for (let i = 0; i < dataArray.length; i++) {
                const barHeight = (dataArray[i] / 255) * height * (sensitivity / 5);
                
                const hue = (i / dataArray.length) * 360;
                this.spectrumCtx.fillStyle = `hsl(${hue}, 70%, 50%)`;
                this.spectrumCtx.fillRect(x, height - barHeight, barWidth, barHeight);
                
                x += barWidth + 1;
            }
            
            requestAnimationFrame(animate);
        };
        animate();
    }
    
    // Fullscreen Mode
    toggleFullscreen() {
        if (this.isFullscreen) {
            this.exitFullscreen();
        } else {
            this.enterFullscreen();
        }
    }
    
    enterFullscreen() {
        document.getElementById('fullscreenOverlay').classList.add('active');
        this.isFullscreen = true;
        this.fullscreenBtn.classList.add('active');
        
        // Sync fullscreen controls with main player
        this.syncFullscreenControls();
        this.createFullscreenVisualizer();
        
        // Hide main player
        document.querySelector('.music-player').style.display = 'none';
    }
    
    exitFullscreen() {
        document.getElementById('fullscreenOverlay').classList.remove('active');
        this.isFullscreen = false;
        this.fullscreenBtn.classList.remove('active');
        
        // Show main player
        document.querySelector('.music-player').style.display = 'block';
    }
    
    syncFullscreenControls() {
        const currentSong = this.playlist[this.currentIndex];
        if (currentSong) {
            document.getElementById('fullscreenSongTitle').textContent = currentSong.name;
            document.getElementById('fullscreenSongArtist').textContent = currentSong.artist || 'Unknown Artist';
        }
        
        document.getElementById('fullscreenPlayBtn').innerHTML = this.isPlaying ? 
            '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
    }
    
    createFullscreenVisualizer() {
        const container = document.getElementById('fullscreenVisualizer');
        container.innerHTML = '';
        
        for (let i = 0; i < 50; i++) {
            const bar = document.createElement('div');
            bar.className = 'visualizer-bar';
            container.appendChild(bar);
        }
        
        this.animateFullscreenVisualizer(container);
    }
    
    animateFullscreenVisualizer(container) {
        if (!this.analyser) return;
        
        const animate = () => {
            if (!this.isFullscreen) return;
            
            const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
            this.analyser.getByteFrequencyData(dataArray);
            
            const bars = container.querySelectorAll('.visualizer-bar');
            bars.forEach((bar, index) => {
                const value = dataArray[index * 5] || 0;
                const height = (value / 255) * 100;
                bar.style.height = `${height}px`;
            });
            
            requestAnimationFrame(animate);
        };
        animate();
    }
    
    // Modal Management
    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }
    
    // AI DJ Features
    openAIDJ() {
        document.getElementById('aiDjModal').classList.add('active');
        this.aiDjBtn.classList.add('active');
    }
    
    async createSmartPlaylist() {
        const mood = document.getElementById('aiMoodSelect').value;
        document.getElementById('aiStatus').textContent = 'Creating smart playlist...';
        
        // Simulate AI playlist creation
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const moodPlaylists = {
            energetic: ['Electronic Pulse', 'Rock Anthem'],
            chill: ['Chill Lofi Beat', 'Acoustic Dreams'],
            focus: ['Ambient Space', 'Peaceful Piano'],
            party: ['Electronic Pulse', 'Rock Anthem'],
            romantic: ['Acoustic Dreams', 'Jazz Cafe'],
            workout: ['Electronic Pulse', 'Rock Anthem']
        };
        
        const suggestedSongs = moodPlaylists[mood] || [];
        const smartPlaylist = this.playlist.filter(song => 
            suggestedSongs.some(suggested => song.name.includes(suggested.split(' ')[0]))
        );
        
        if (smartPlaylist.length > 0) {
            this.playlist = [...smartPlaylist, ...this.playlist.filter(song => 
                !smartPlaylist.includes(song)
            )];
            this.renderPlaylist();
            document.getElementById('aiStatus').textContent = `Smart ${mood} playlist created with ${smartPlaylist.length} songs!`;
        } else {
            document.getElementById('aiStatus').textContent = 'No matching songs found. Try adding more music!';
        }
        
        this.closeModal('aiDjModal');
        this.showNotification(`AI created ${mood} playlist`, 'success');
    }
    
    async getAIRecommendations() {
        document.getElementById('aiStatus').textContent = 'Getting AI recommendations...';
        
        // Simulate AI recommendations
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const recommendations = [
            'Based on your listening history, try adding some Jazz',
            'You might enjoy Classical music during focus sessions',
            'Electronic music pairs well with your workout routine',
            'Consider adding some Ambient tracks for relaxation'
        ];
        
        const randomRec = recommendations[Math.floor(Math.random() * recommendations.length)];
        document.getElementById('aiStatus').textContent = randomRec;
        
        setTimeout(() => {
            this.closeModal('aiDjModal');
            this.showNotification('AI recommendation ready!', 'info');
        }, 3000);
    }
    
    startAutoMix() {
        this.aiDJ.isActive = true;
        this.isShuffled = true;
        this.shuffleBtn.classList.add('active');
        
        document.getElementById('aiStatus').textContent = 'Auto Mix activated! AI is now controlling your music flow.';
        this.closeModal('aiDjModal');
        this.showNotification('AI Auto Mix started', 'success');
        
        // Auto-advance songs with smart timing
        this.startSmartAutoAdvance();
    }
    
    startSmartAutoAdvance() {
        if (!this.aiDJ.isActive) return;
        
        const smartInterval = setInterval(() => {
            if (!this.aiDJ.isActive || !this.isPlaying) {
                clearInterval(smartInterval);
                return;
            }
            
            // Smart logic: advance when song is 80% complete
            if (this.audio.currentTime / this.audio.duration > 0.8) {
                this.nextSong();
            }
        }, 5000);
    }
    
    // Voice Control
    openVoiceControl() {
        document.getElementById('voiceControlModal').classList.add('active');
        this.initializeVoiceRecognition();
    }
    
    initializeVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.voiceRecognition = new SpeechRecognition();
            
            this.voiceRecognition.continuous = true;
            this.voiceRecognition.interimResults = false;
            this.voiceRecognition.lang = 'en-US';
            
            this.voiceRecognition.onresult = (event) => {
                const command = event.results[event.results.length - 1][0].transcript.toLowerCase();
                this.processVoiceCommand(command);
            };
            
            this.voiceRecognition.onerror = (event) => {
                console.error('Voice recognition error:', event.error);
                this.showNotification('Voice recognition error', 'error');
            };
            
            document.getElementById('voiceStatus').innerHTML = 
                '<i class="fas fa-microphone"></i><span>Voice recognition ready</span>';
        } else {
            document.getElementById('voiceStatus').innerHTML = 
                '<i class="fas fa-microphone-slash"></i><span>Voice recognition not supported</span>';
        }
    }
    
    toggleVoiceControl() {
        if (!this.voiceRecognition) return;
        
        if (this.isVoiceActive) {
            this.voiceRecognition.stop();
            this.isVoiceActive = false;
            document.getElementById('toggleVoiceBtn').innerHTML = 
                '<i class="fas fa-microphone"></i> Start Listening';
            document.getElementById('voiceStatus').classList.remove('active');
            document.getElementById('toggleVoiceBtn').classList.remove('active');
        } else {
            this.voiceRecognition.start();
            this.isVoiceActive = true;
            document.getElementById('toggleVoiceBtn').innerHTML = 
                '<i class="fas fa-microphone-slash"></i> Stop Listening';
            document.getElementById('voiceStatus').classList.add('active');
            document.getElementById('toggleVoiceBtn').classList.add('active');
        }
    }
    
    processVoiceCommand(command) {
        console.log('Voice command:', command);
        
        if (command.includes('play') && !command.includes('playlist')) {
            this.togglePlay();
            this.showNotification('Voice: Play/Pause', 'info');
        } else if (command.includes('pause') || command.includes('stop')) {
            if (this.isPlaying) this.togglePlay();
            this.showNotification('Voice: Paused', 'info');
        } else if (command.includes('next')) {
            this.nextSong();
            this.showNotification('Voice: Next song', 'info');
        } else if (command.includes('previous') || command.includes('back')) {
            this.previousSong();
            this.showNotification('Voice: Previous song', 'info');
        } else if (command.includes('volume up')) {
            const newVolume = Math.min(100, parseInt(this.volumeSlider.value) + 10);
            this.volumeSlider.value = newVolume;
            this.setVolume({ target: { value: newVolume } });
            this.showNotification('Voice: Volume up', 'info');
        } else if (command.includes('volume down')) {
            const newVolume = Math.max(0, parseInt(this.volumeSlider.value) - 10);
            this.volumeSlider.value = newVolume;
            this.setVolume({ target: { value: newVolume } });
            this.showNotification('Voice: Volume down', 'info');
        } else if (command.includes('shuffle')) {
            this.toggleShuffle();
            this.showNotification('Voice: Shuffle toggled', 'info');
        }
    }
    
    // Mood Detection
    openMoodDetector() {
        document.getElementById('moodDetectorModal').classList.add('active');
        this.initializeMoodDetection();
    }
    
    async initializeMoodDetection() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            const video = document.getElementById('moodVideo');
            video.srcObject = stream;
            
            document.getElementById('startMoodDetectionBtn').disabled = false;
        } catch (error) {
            console.error('Camera access denied:', error);
            document.getElementById('moodResult').innerHTML = 
                '<p>Camera access required for mood detection</p>';
        }
    }
    
    startMoodDetection() {
        document.getElementById('startMoodDetectionBtn').disabled = true;
        document.getElementById('stopMoodDetectionBtn').disabled = false;
        
        // Simulate mood detection
        this.moodDetectionInterval = setInterval(() => {
            this.detectMood();
        }, 3000);
        
        this.showNotification('Mood detection started', 'info');
    }
    
    stopMoodDetection() {
        if (this.moodDetectionInterval) {
            clearInterval(this.moodDetectionInterval);
        }
        
        document.getElementById('startMoodDetectionBtn').disabled = false;
        document.getElementById('stopMoodDetectionBtn').disabled = true;
        
        this.showNotification('Mood detection stopped', 'info');
    }
    
    detectMood() {
        // Simulate AI mood detection
        const moods = [
            { emoji: '😊', text: 'Happy', confidence: 85 },
            { emoji: '😢', text: 'Sad', confidence: 72 },
            { emoji: '😴', text: 'Tired', confidence: 90 },
            { emoji: '😠', text: 'Angry', confidence: 68 },
            { emoji: '😌', text: 'Calm', confidence: 88 },
            { emoji: '🤔', text: 'Focused', confidence: 75 }
        ];
        
        const detectedMood = moods[Math.floor(Math.random() * moods.length)];
        
        document.querySelector('.mood-emoji').textContent = detectedMood.emoji;
        document.querySelector('.mood-text').textContent = detectedMood.text;
        document.querySelector('.mood-confidence').textContent = `${detectedMood.confidence}%`;
        
        this.currentDetectedMood = detectedMood.text.toLowerCase();
    }
    
    playMoodPlaylist() {
        if (!this.currentDetectedMood) return;
        
        const moodMappings = {
            happy: 'energetic',
            sad: 'chill',
            tired: 'chill',
            angry: 'rock',
            calm: 'ambient',
            focused: 'focus'
        };
        
        const mood = moodMappings[this.currentDetectedMood] || 'energetic';
        document.getElementById('aiMoodSelect').value = mood;
        this.createSmartPlaylist();
        
        this.closeModal('moodDetectorModal');
    }
    
    // Social Sharing
    openSocialShare() {
        document.getElementById('socialShareModal').classList.add('active');
        
        const currentSong = this.playlist[this.currentIndex];
        if (currentSong) {
            document.getElementById('shareCurrentSong').textContent = 
                `${currentSong.name} - ${currentSong.artist || 'Unknown Artist'}`;
        }
    }
    
    shareToSocial(platform) {
        const currentSong = this.playlist[this.currentIndex];
        if (!currentSong) {
            this.showNotification('No song to share', 'warning');
            return;
        }
        
        const text = `🎵 Currently listening to: ${currentSong.name} - ${currentSong.artist || 'Unknown Artist'} on Music Player Pro!`;
        const url = window.location.href;
        
        let shareUrl = '';
        
        switch (platform) {
            case 'twitter':
                shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
                break;
            case 'facebook':
                shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`;
                break;
            case 'whatsapp':
                shareUrl = `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`;
                break;
        }
        
        if (shareUrl) {
            window.open(shareUrl, '_blank', 'width=600,height=400');
            this.showNotification(`Shared to ${platform}`, 'success');
        }
    }
    
    generatePlaylistLink() {
        const playlistData = {
            name: 'My Playlist',
            songs: this.playlist.map(song => ({
                name: song.name,
                artist: song.artist,
                duration: song.duration
            })),
            created: new Date().toISOString()
        };
        
        // Simulate generating a shareable link
        const linkId = btoa(JSON.stringify(playlistData)).substring(0, 10);
        const shareLink = `${window.location.origin}${window.location.pathname}?playlist=${linkId}`;
        
        document.getElementById('playlistShareLink').value = shareLink;
        
        // Copy to clipboard
        navigator.clipboard.writeText(shareLink).then(() => {
            this.showNotification('Playlist link copied to clipboard!', 'success');
        });
    }
    
    // Statistics
    openStats() {
        document.getElementById('statsModal').classList.add('active');
        this.updateStatistics();
        this.drawListeningChart();
    }
    
    updateStatistics() {
        document.getElementById('totalPlaysCount').textContent = this.listeningStats.totalPlays;
        
        const hours = Math.floor(this.listeningStats.totalTime / 3600);
        const minutes = Math.floor((this.listeningStats.totalTime % 3600) / 60);
        document.getElementById('totalListeningTime').textContent = `${hours}h ${minutes}m`;
        
        // Find most played song
        let mostPlayed = 'None';
        let maxPlays = 0;
        for (const [song, plays] of Object.entries(this.listeningStats.songPlays)) {
            if (plays > maxPlays) {
                maxPlays = plays;
                mostPlayed = song;
            }
        }
        document.getElementById('mostPlayedSong').textContent = mostPlayed;
        
        // Find favorite genre (mock)
        document.getElementById('favoriteGenre').textContent = 'Electronic';
    }
    
    drawListeningChart() {
        const canvas = document.getElementById('listeningChart');
        const ctx = canvas.getContext('2d');
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw simple bar chart
        const data = [12, 19, 8, 15, 22, 18, 25]; // Mock weekly data
        const maxValue = Math.max(...data);
        const barWidth = canvas.width / data.length;
        
        ctx.fillStyle = '#667eea';
        
        data.forEach((value, index) => {
            const barHeight = (value / maxValue) * (canvas.height - 40);
            const x = index * barWidth;
            const y = canvas.height - barHeight - 20;
            
            ctx.fillRect(x + 10, y, barWidth - 20, barHeight);
            
            // Draw labels
            ctx.fillStyle = '#333';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index], 
                        x + barWidth / 2, canvas.height - 5);
            
            ctx.fillStyle = '#667eea';
        });
    }
    
    // Mini Player
    toggleMiniPlayer() {
        if (this.isMiniPlayer) {
            this.closeMiniPlayer();
        } else {
            this.openMiniPlayer();
        }
    }
    
    openMiniPlayer() {
        document.getElementById('miniPlayer').classList.add('active');
        document.querySelector('.music-player').style.display = 'none';
        this.isMiniPlayer = true;
        this.miniPlayerBtn.classList.add('active');
        
        this.updateMiniPlayer();
        this.showNotification('Mini player activated', 'info');
    }
    
    closeMiniPlayer() {
        document.getElementById('miniPlayer').classList.remove('active');
        document.querySelector('.music-player').style.display = 'block';
        this.isMiniPlayer = false;
        this.miniPlayerBtn.classList.remove('active');
    }
    
    updateMiniPlayer() {
        const currentSong = this.playlist[this.currentIndex];
        if (currentSong) {
            document.getElementById('miniSongTitle').textContent = currentSong.name;
            document.getElementById('miniSongArtist').textContent = currentSong.artist || 'Unknown Artist';
        }
        
        document.getElementById('miniPlayBtn').innerHTML = this.isPlaying ? 
            '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
    }
    
    // Cloud Sync (Mock)
    toggleCloudSync() {
        this.cloudSync.isEnabled = !this.cloudSync.isEnabled;
        
        if (this.cloudSync.isEnabled) {
            this.cloudSyncBtn.classList.add('active');
            this.showNotification('Cloud sync enabled', 'success');
            this.simulateCloudSync();
        } else {
            this.cloudSyncBtn.classList.remove('active');
            this.showNotification('Cloud sync disabled', 'info');
        }
    }
    
    async simulateCloudSync() {
        this.showNotification('Syncing to cloud...', 'info');
        
        // Simulate sync delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        this.cloudSync.lastSync = new Date();
        this.showNotification('Playlist synced to cloud', 'success');
    }
    
    // PWA Features
    handlePWAPrompt(e) {
        e.preventDefault();
        this.pwaPrompt = e;
        document.getElementById('pwaInstallPrompt').classList.add('show');
    }
    
    async installPWA() {
        if (this.pwaPrompt) {
            this.pwaPrompt.prompt();
            const result = await this.pwaPrompt.userChoice;
            
            if (result.outcome === 'accepted') {
                this.showNotification('App installed successfully!', 'success');
            }
            
            this.pwaPrompt = null;
            this.dismissPWA();
        }
    }
    
    dismissPWA() {
        document.getElementById('pwaInstallPrompt').classList.remove('show');
    }
    
    // Enhanced Notifications
    showNotification(message, type = 'info') {
        const container = document.getElementById('notificationContainer');
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        notification.innerHTML = `
            ${message}
            <button class="notification-close">&times;</button>
        `;
        
        container.appendChild(notification);
        
        // Auto remove after 4 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 4000);
        
        // Close button
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });
    }
    
    // Update existing methods to work with new features
    updateProgress() {
        if (!this.isDragging && this.audio.duration) {
            const percent = (this.audio.currentTime / this.audio.duration) * 100;
            this.progress.style.width = `${percent}%`;
            
            // Update fullscreen progress
            if (this.isFullscreen) {
                document.getElementById('fullscreenProgress').style.width = `${percent}%`;
                document.getElementById('fullscreenCurrentTime').textContent = this.formatTime(this.audio.currentTime);
                document.getElementById('fullscreenDuration').textContent = this.formatTime(this.audio.duration);
            }
            
            // Update mini player progress
            if (this.isMiniPlayer) {
                document.getElementById('miniProgress').style.width = `${percent}%`;
            }
        }
        this.currentTimeEl.textContent = this.formatTime(this.audio.currentTime);
        
        // Update sleep timer
        if (this.sleepTimer) {
            this.updateTimerStatus();
        }
        
        // Update listening stats
        this.listeningStats.totalTime += 1;
    }
}

// Initialize the music player when DOM is loaded
let musicPlayer;
document.addEventListener('DOMContentLoaded', () => {
    musicPlayer = new MusicPlayer();
});