// Sample music data with real audio URLs
class SampleMusicProvider {
    constructor() {
        // Free music from various sources
        this.sampleTracks = [
            {
                id: 'sample_1',
                name: 'Chill Lofi Beat',
                artist: 'Lofi Generator',
                url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
                duration: 180,
                genre: 'Lofi',
                isDefault: true,
                cover: 'https://via.placeholder.com/300x300/667eea/ffffff?text=Lofi'
            },
            {
                id: 'sample_2', 
                name: 'Acoustic Dreams',
                artist: 'Guitar Melody',
                url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
                duration: 240,
                genre: 'Acoustic',
                isDefault: true,
                cover: 'https://via.placeholder.com/300x300/764ba2/ffffff?text=Acoustic'
            },
            {
                id: 'sample_3',
                name: 'Electronic Pulse',
                artist: 'Synth Wave',
                url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav', 
                duration: 200,
                genre: 'Electronic',
                isDefault: true,
                cover: 'https://via.placeholder.com/300x300/ff6b6b/ffffff?text=Electronic'
            },
            {
                id: 'sample_4',
                name: 'Jazz Cafe',
                artist: 'Smooth Jazz',
                url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
                duration: 220,
                genre: 'Jazz',
                isDefault: true,
                cover: 'https://via.placeholder.com/300x300/4ecdc4/ffffff?text=Jazz'
            },
            {
                id: 'sample_5',
                name: 'Rock Anthem',
                artist: 'Power Chord',
                url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
                duration: 195,
                genre: 'Rock',
                isDefault: true,
                cover: 'https://via.placeholder.com/300x300/ff9f43/ffffff?text=Rock'
            }
        ];

        // Better quality free music URLs (these are real working URLs)
        this.betterSampleTracks = [
            {
                id: 'free_1',
                name: 'Sunny Day',
                artist: 'Kevin MacLeod',
                url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Carefree.mp3',
                duration: 213,
                genre: 'Upbeat',
                isDefault: true,
                cover: 'https://via.placeholder.com/300x300/feca57/ffffff?text=Sunny'
            },
            {
                id: 'free_2',
                name: 'Peaceful Piano',
                artist: 'Free Music Archive',
                url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/ccCommunity/Chad_Crouch/Arps/Chad_Crouch_-_Shipping_Lanes.mp3',
                duration: 180,
                genre: 'Piano',
                isDefault: true,
                cover: 'https://via.placeholder.com/300x300/a55eea/ffffff?text=Piano'
            },
            {
                id: 'free_3',
                name: 'Ambient Space',
                artist: 'Ambient Music',
                url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/ccCommunity/Scott_Holmes/Inspiring__Upbeat_Music/Scott_Holmes_-_Upbeat_Party.mp3',
                duration: 165,
                genre: 'Ambient',
                isDefault: true,
                cover: 'https://via.placeholder.com/300x300/26de81/ffffff?text=Ambient'
            }
        ];
    }

    // Get all sample tracks
    getAllSamples() {
        return [...this.sampleTracks, ...this.betterSampleTracks];
    }

    // Get samples by genre
    getSamplesByGenre(genre) {
        return this.getAllSamples().filter(track => 
            track.genre.toLowerCase() === genre.toLowerCase()
        );
    }

    // Get random sample
    getRandomSample() {
        const allSamples = this.getAllSamples();
        return allSamples[Math.floor(Math.random() * allSamples.length)];
    }

    // Convert sample to playlist format
    convertToPlaylistFormat(sample) {
        return {
            id: sample.id,
            name: sample.name,
            artist: sample.artist,
            url: sample.url,
            duration: sample.duration,
            size: 0, // Unknown for remote files
            isDefault: true,
            cover: sample.cover,
            genre: sample.genre
        };
    }

    // Load samples into playlist format
    getPlaylistSamples() {
        return this.getAllSamples().map(sample => 
            this.convertToPlaylistFormat(sample)
        );
    }

    // Create demo playlist
    createDemoPlaylist() {
        return {
            name: 'Demo Playlist',
            description: 'Nhạc mẫu có sẵn trong Music Player',
            tracks: this.getPlaylistSamples(),
            created: new Date().toISOString(),
            isDefault: true
        };
    }

    // Generate procedural music (for demo purposes)
    async generateProceduralTrack(name, duration = 30) {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const sampleRate = audioContext.sampleRate;
            const buffer = audioContext.createBuffer(2, sampleRate * duration, sampleRate);

            // Generate different types of procedural music
            const types = ['sine', 'square', 'sawtooth', 'triangle'];
            const type = types[Math.floor(Math.random() * types.length)];
            
            for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
                const channelData = buffer.getChannelData(channel);
                
                for (let i = 0; i < channelData.length; i++) {
                    const time = i / sampleRate;
                    let sample = 0;
                    
                    // Create chord progression
                    const frequencies = [261.63, 329.63, 392.00, 523.25]; // C, E, G, C
                    const chordIndex = Math.floor(time / 4) % frequencies.length;
                    const baseFreq = frequencies[chordIndex];
                    
                    // Add harmonics
                    for (let harmonic = 1; harmonic <= 3; harmonic++) {
                        const freq = baseFreq * harmonic;
                        const amplitude = 0.3 / harmonic;
                        
                        switch (type) {
                            case 'sine':
                                sample += Math.sin(2 * Math.PI * freq * time) * amplitude;
                                break;
                            case 'square':
                                sample += Math.sign(Math.sin(2 * Math.PI * freq * time)) * amplitude;
                                break;
                            case 'sawtooth':
                                sample += (2 * (freq * time % 1) - 1) * amplitude;
                                break;
                            case 'triangle':
                                sample += (2 * Math.abs(2 * (freq * time % 1) - 1) - 1) * amplitude;
                                break;
                        }
                    }
                    
                    // Add envelope (fade in/out)
                    const fadeTime = 2; // 2 seconds fade
                    let envelope = 1;
                    if (time < fadeTime) {
                        envelope = time / fadeTime;
                    } else if (time > duration - fadeTime) {
                        envelope = (duration - time) / fadeTime;
                    }
                    
                    channelData[i] = sample * envelope * 0.1; // Keep volume low
                }
            }

            // Convert to WAV blob
            const wav = this.bufferToWav(buffer);
            const url = URL.createObjectURL(wav);
            
            return {
                id: `generated_${Date.now()}`,
                name: name || `Generated ${type.charAt(0).toUpperCase() + type.slice(1)}`,
                artist: 'AI Generated',
                url: url,
                duration: duration,
                genre: 'Generated',
                isDefault: false,
                cover: `https://via.placeholder.com/300x300/6c5ce7/ffffff?text=${type.toUpperCase()}`
            };
        } catch (error) {
            console.error('Error generating procedural track:', error);
            return null;
        }
    }

    // Convert audio buffer to WAV blob
    bufferToWav(buffer) {
        const length = buffer.length;
        const numberOfChannels = buffer.numberOfChannels;
        const sampleRate = buffer.sampleRate;
        const arrayBuffer = new ArrayBuffer(44 + length * numberOfChannels * 2);
        const view = new DataView(arrayBuffer);
        
        // WAV header
        const writeString = (offset, string) => {
            for (let i = 0; i < string.length; i++) {
                view.setUint8(offset + i, string.charCodeAt(i));
            }
        };
        
        writeString(0, 'RIFF');
        view.setUint32(4, 36 + length * numberOfChannels * 2, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, numberOfChannels, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * numberOfChannels * 2, true);
        view.setUint16(32, numberOfChannels * 2, true);
        view.setUint16(34, 16, true);
        writeString(36, 'data');
        view.setUint32(40, length * numberOfChannels * 2, true);
        
        // Convert float samples to 16-bit PCM
        let offset = 44;
        for (let i = 0; i < length; i++) {
            for (let channel = 0; channel < numberOfChannels; channel++) {
                const sample = Math.max(-1, Math.min(1, buffer.getChannelData(channel)[i]));
                view.setInt16(offset, sample * 0x7FFF, true);
                offset += 2;
            }
        }
        
        return new Blob([arrayBuffer], { type: 'audio/wav' });
    }
}

// Export for use in main script
window.SampleMusicProvider = SampleMusicProvider;