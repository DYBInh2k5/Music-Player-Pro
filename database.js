// Database management for Music Player
class MusicDatabase {
    constructor() {
        this.dbName = 'MusicPlayerDB';
        this.version = 1;
        this.db = null;
        this.sampleSongs = [
            {
                id: 1,
                name: 'Chill Lofi Beat',
                artist: 'Sample Artist',
                url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
                duration: 180,
                genre: 'Lofi',
                isDefault: true
            },
            {
                id: 2,
                name: 'Acoustic Guitar',
                artist: 'Demo Music',
                url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
                duration: 240,
                genre: 'Acoustic',
                isDefault: true
            },
            {
                id: 3,
                name: 'Electronic Vibes',
                artist: 'Synth Wave',
                url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
                duration: 200,
                genre: 'Electronic',
                isDefault: true
            }
        ];
    }

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve(this.db);
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Create songs store
                if (!db.objectStoreNames.contains('songs')) {
                    const songsStore = db.createObjectStore('songs', { keyPath: 'id', autoIncrement: true });
                    songsStore.createIndex('name', 'name', { unique: false });
                    songsStore.createIndex('artist', 'artist', { unique: false });
                    songsStore.createIndex('genre', 'genre', { unique: false });
                }
                
                // Create playlists store
                if (!db.objectStoreNames.contains('playlists')) {
                    const playlistsStore = db.createObjectStore('playlists', { keyPath: 'id', autoIncrement: true });
                    playlistsStore.createIndex('name', 'name', { unique: false });
                }
                
                // Create user preferences store
                if (!db.objectStoreNames.contains('preferences')) {
                    db.createObjectStore('preferences', { keyPath: 'key' });
                }
            };
        });
    }

    async addSong(songData) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['songs'], 'readwrite');
            const store = transaction.objectStore('songs');
            const request = store.add(songData);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async getAllSongs() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['songs'], 'readonly');
            const store = transaction.objectStore('songs');
            const request = store.getAll();
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async deleteSong(id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['songs'], 'readwrite');
            const store = transaction.objectStore('songs');
            const request = store.delete(id);
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    async savePlaylist(playlistData) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['playlists'], 'readwrite');
            const store = transaction.objectStore('playlists');
            const request = store.add(playlistData);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async getAllPlaylists() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['playlists'], 'readonly');
            const store = transaction.objectStore('playlists');
            const request = store.getAll();
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async savePreference(key, value) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['preferences'], 'readwrite');
            const store = transaction.objectStore('preferences');
            const request = store.put({ key, value });
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    async getPreference(key) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['preferences'], 'readonly');
            const store = transaction.objectStore('preferences');
            const request = store.get(key);
            
            request.onsuccess = () => resolve(request.result?.value);
            request.onerror = () => reject(request.error);
        });
    }

    async loadSampleSongs() {
        try {
            const existingSongs = await this.getAllSongs();
            const hasDefaultSongs = existingSongs.some(song => song.isDefault);
            
            if (!hasDefaultSongs) {
                console.log('Loading sample songs...');
                for (const song of this.sampleSongs) {
                    await this.addSong(song);
                }
                console.log('Sample songs loaded successfully');
                return this.sampleSongs;
            }
            
            return existingSongs.filter(song => song.isDefault);
        } catch (error) {
            console.error('Error loading sample songs:', error);
            return [];
        }
    }

    // Generate audio URLs for demo (since we can't include actual audio files)
    generateDemoAudio(duration = 30) {
        // Create a simple tone using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const buffer = audioContext.createBuffer(2, audioContext.sampleRate * duration, audioContext.sampleRate);
        
        for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
            const channelData = buffer.getChannelData(channel);
            for (let i = 0; i < channelData.length; i++) {
                // Generate a simple sine wave with some variation
                const frequency = 440 + Math.sin(i / 1000) * 100;
                channelData[i] = Math.sin(2 * Math.PI * frequency * i / audioContext.sampleRate) * 0.1;
            }
        }
        
        // Convert buffer to blob URL
        const offlineContext = new OfflineAudioContext(2, buffer.length, audioContext.sampleRate);
        const source = offlineContext.createBufferSource();
        source.buffer = buffer;
        source.connect(offlineContext.destination);
        source.start();
        
        return offlineContext.startRendering().then(renderedBuffer => {
            // Convert to WAV blob
            const wav = this.bufferToWav(renderedBuffer);
            return URL.createObjectURL(wav);
        });
    }

    bufferToWav(buffer) {
        const length = buffer.length;
        const arrayBuffer = new ArrayBuffer(44 + length * 2);
        const view = new DataView(arrayBuffer);
        
        // WAV header
        const writeString = (offset, string) => {
            for (let i = 0; i < string.length; i++) {
                view.setUint8(offset + i, string.charCodeAt(i));
            }
        };
        
        writeString(0, 'RIFF');
        view.setUint32(4, 36 + length * 2, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, buffer.sampleRate, true);
        view.setUint32(28, buffer.sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeString(36, 'data');
        view.setUint32(40, length * 2, true);
        
        // Convert float samples to 16-bit PCM
        const channelData = buffer.getChannelData(0);
        let offset = 44;
        for (let i = 0; i < length; i++) {
            const sample = Math.max(-1, Math.min(1, channelData[i]));
            view.setInt16(offset, sample * 0x7FFF, true);
            offset += 2;
        }
        
        return new Blob([arrayBuffer], { type: 'audio/wav' });
    }

    async clearAllData() {
        const stores = ['songs', 'playlists', 'preferences'];
        for (const storeName of stores) {
            await new Promise((resolve, reject) => {
                const transaction = this.db.transaction([storeName], 'readwrite');
                const store = transaction.objectStore(storeName);
                const request = store.clear();
                
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            });
        }
    }
}

// Export for use in main script
window.MusicDatabase = MusicDatabase;