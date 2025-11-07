// Aiza Music Player - Main Application
class AizaPlayer {
    constructor() {
        this.audio = document.getElementById('audioPlayer');
        this.currentSong = null;
        this.playlist = [];
        this.currentSongList = [];
        this.currentIndex = 0;
        this.isPlaying = false;
        this.socket = null;
        
        this.init();
    }

    init() {
        console.log('Initializing Aiza Player...');
        this.setupEventListeners();
        this.loadTrendingSongs('hindi');
        this.connectSocket();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchPage(item.dataset.page);
            });
        });

        // Search
        const searchInput = document.getElementById('searchInput');
        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                if (e.target.value.trim()) {
                    this.searchSongs(e.target.value);
                }
            }, 500);
        });

        // Language selector
        document.getElementById('languageSelect').addEventListener('change', (e) => {
            this.loadTrendingSongs(e.target.value);
        });

        // Player controls
        document.getElementById('playPauseBtn').addEventListener('click', () => this.togglePlayPause());
        document.getElementById('nextBtn').addEventListener('click', () => this.playNext());
        document.getElementById('prevBtn').addEventListener('click', () => this.playPrevious());
        document.getElementById('downloadBtn').addEventListener('click', () => this.downloadCurrentSong());
        
        // Progress bar
        document.getElementById('progressBar').addEventListener('click', (e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            this.audio.currentTime = this.audio.duration * percent;
        });

        // Volume
        document.getElementById('volumeSlider').addEventListener('input', (e) => {
            this.audio.volume = e.target.value / 100;
        });

        // Audio events
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('ended', () => this.playNext());
        this.audio.addEventListener('loadedmetadata', () => {
            document.getElementById('duration').textContent = this.formatTime(this.audio.duration);
            document.getElementById('nowPlayingDuration').textContent = this.formatTime(this.audio.duration);
        });

        // Now Playing Modal
        document.getElementById('playerImg').addEventListener('click', () => {
            if (this.currentSong) {
                this.openNowPlaying();
            }
        });

        document.getElementById('closeNowPlaying').addEventListener('click', () => {
            this.closeNowPlaying();
        });

        document.getElementById('nowPlayingPlayPauseBtn').addEventListener('click', () => {
            this.togglePlayPause();
        });

        document.getElementById('nowPlayingNextBtn').addEventListener('click', () => {
            this.playNext();
        });

        document.getElementById('nowPlayingPrevBtn').addEventListener('click', () => {
            this.playPrevious();
        });

        document.getElementById('nowPlayingProgressBar').addEventListener('click', (e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            this.audio.currentTime = this.audio.duration * percent;
        });

        document.getElementById('nowPlayingDownloadBtn').addEventListener('click', () => {
            this.downloadCurrentSong();
        });

        // Room modal
        document.getElementById('createRoomBtn').addEventListener('click', () => {
            document.getElementById('roomModal').classList.add('active');
        });

        document.getElementById('closeRoomModal').addEventListener('click', () => {
            document.getElementById('roomModal').classList.remove('active');
        });
    }

    async loadTrendingSongs(language) {
        const grid = document.getElementById('trendingGrid');
        grid.innerHTML = '<div class="loading">Loading songs...</div>';

        try {
            console.log('Fetching songs for language:', language);
            const response = await fetch(`/api/trending?language=${language}`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('API Response:', data);

            if (data.success && data.data && data.data.songs) {
                const songs = data.data.songs;
                console.log(`✓ Found ${songs.length} trending songs`);
                
                if (songs.length > 0) {
                    this.displaySongs(songs, grid);
                } else {
                    grid.innerHTML = '<div class="loading">No songs found. Try another language.</div>';
                }
            } else {
                console.error('Unexpected data structure:', data);
                grid.innerHTML = '<div class="loading">Failed to load songs. Please try again.</div>';
            }
        } catch (error) {
            console.error('Error loading songs:', error);
            console.error('Error details:', error.message);
            grid.innerHTML = `<div class="loading">Error: ${error.message}<br>Please check console for details.</div>`;
        }
    }

    displaySongs(songs, container) {
        // Store songs for playlist navigation
        this.currentSongList = songs;
        
        container.innerHTML = songs.map((song, index) => {
            // Get image URL - try different possible structures
            const imageUrl = song.image?.[2]?.url || song.image?.[2]?.link || 
                           song.image?.[1]?.url || song.image?.[1]?.link || 
                           song.image?.[0]?.url || song.image?.[0]?.link || 
                           'https://via.placeholder.com/200';
            
            // Get artist name
            const artistName = song.artists?.primary?.[0]?.name || 
                             song.primaryArtists || 
                             'Unknown Artist';
            
            return `
                <div class="card" onclick="player.playSongFromList(${index})">
                    <img class="card-img" src="${imageUrl}" alt="${song.name}" onerror="this.src='https://via.placeholder.com/200'">
                    <div class="card-title">${song.name}</div>
                    <div class="card-subtitle">${artistName}</div>
                </div>
            `;
        }).join('');
    }

    playSongFromList(index) {
        this.playlist = this.currentSongList || [];
        this.currentIndex = index;
        this.playSongFromData(this.playlist[index]);
    }

    displayAlbums(albums, container) {
        container.innerHTML = albums.map(album => `
            <div class="card" onclick="player.loadAlbum('${album.id}')">
                <img class="card-img" src="${album.image?.[2]?.link || album.image?.[1]?.link || 'https://via.placeholder.com/200'}" alt="${album.name || album.title}">
                <div class="card-title">${album.name || album.title}</div>
                <div class="card-subtitle">${album.artists?.primary?.[0]?.name || album.subtitle || 'Album'}</div>
            </div>
        `).join('');
    }

    displayPlaylists(playlists, container) {
        container.innerHTML = playlists.map(playlist => `
            <div class="card" onclick="player.loadPlaylist('${playlist.id}')">
                <img class="card-img" src="${playlist.image?.[2]?.link || playlist.image?.[1]?.link || 'https://via.placeholder.com/200'}" alt="${playlist.name || playlist.title}">
                <div class="card-title">${playlist.name || playlist.title}</div>
                <div class="card-subtitle">${playlist.subtitle || 'Playlist'}</div>
            </div>
        `).join('');
    }

    async loadAlbum(albumId) {
        try {
            console.log('Loading album:', albumId);
            const response = await fetch(`/api/album?id=${albumId}`);
            const data = await response.json();
            
            if (data.success && data.data && data.data.songs) {
                this.playlist = data.data.songs;
                this.currentIndex = 0;
                this.playSongFromData(data.data.songs[0]);
            }
        } catch (error) {
            console.error('Error loading album:', error);
            alert('Failed to load album');
        }
    }

    async loadPlaylist(playlistId) {
        try {
            console.log('Loading playlist:', playlistId);
            const response = await fetch(`/api/playlist?id=${playlistId}`);
            const data = await response.json();
            
            if (data.success && data.data && data.data.songs) {
                this.playlist = data.data.songs;
                this.currentIndex = 0;
                this.playSongFromData(data.data.songs[0]);
            }
        } catch (error) {
            console.error('Error loading playlist:', error);
            alert('Failed to load playlist');
        }
    }

    async searchSongs(query) {
        this.switchPage('search');
        const container = document.getElementById('searchResults');
        container.innerHTML = '<div class="loading">Searching...</div>';

        try {
            console.log('Searching for:', query);
            const response = await fetch(`/api/search?query=${encodeURIComponent(query)}`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('Search results:', data);
            
            if (data.success && data.data && data.data.results) {
                this.displaySongs(data.data.results, container);
            } else {
                container.innerHTML = '<div class="loading">No results found</div>';
            }
        } catch (error) {
            console.error('Search error:', error);
            console.error('Error details:', error.message);
            container.innerHTML = `<div class="loading">Search failed: ${error.message}</div>`;
        }
    }

    async playSongFromData(songData) {
        console.log('Playing song:', songData);
        
        try {
            // Fetch full song details with download URLs
            const response = await fetch(`/api/songs/${songData.id}`);
            const result = await response.json();
            
            if (!result.success || !result.data) {
                throw new Error('Failed to fetch song details');
            }
            
            const fullSongData = result.data;
            console.log('Full song data:', fullSongData);
            
            // Get the best quality audio URL
            let audioUrl = '';
            if (fullSongData.downloadUrl && Array.isArray(fullSongData.downloadUrl) && fullSongData.downloadUrl.length > 0) {
                // Get the highest quality (last item in array)
                const downloadOption = fullSongData.downloadUrl[fullSongData.downloadUrl.length - 1];
                audioUrl = downloadOption.url || downloadOption.link || '';
            }

            this.currentSong = {
                id: fullSongData.id,
                name: fullSongData.name,
                artist: fullSongData.artists?.primary?.[0]?.name || fullSongData.primaryArtists || 'Unknown Artist',
                image: fullSongData.image?.[2]?.url || fullSongData.image?.[2]?.link || fullSongData.image?.[1]?.url || 'https://via.placeholder.com/200',
                audio: audioUrl,
                duration: fullSongData.duration
            };

            if (!audioUrl) {
                alert('Audio not available for this song');
                console.error('No audio URL found in:', fullSongData);
                return;
            }

            console.log('Playing audio from:', audioUrl);
            this.audio.src = audioUrl;
            this.audio.play();
            this.isPlaying = true;
            this.updatePlayerUI();
            
            // Save to library
            this.saveToLibrary(this.currentSong);
        } catch (error) {
            console.error('Error playing song:', error);
            alert('Failed to play song: ' + error.message);
        }
    }

    togglePlayPause() {
        if (this.isPlaying) {
            this.audio.pause();
            this.isPlaying = false;
        } else {
            this.audio.play();
            this.isPlaying = true;
        }
        this.updatePlayButton();
    }

    playNext() {
        if (this.playlist.length > 0 && this.currentIndex < this.playlist.length - 1) {
            this.currentIndex++;
            this.playSongFromData(this.playlist[this.currentIndex]);
        } else if (this.playlist.length > 0) {
            // Loop back to first song
            this.currentIndex = 0;
            this.playSongFromData(this.playlist[this.currentIndex]);
        } else {
            console.log('No playlist available');
        }
    }

    playPrevious() {
        if (this.audio.currentTime > 3) {
            this.audio.currentTime = 0;
        } else if (this.playlist.length > 0 && this.currentIndex > 0) {
            this.currentIndex--;
            this.playSongFromData(this.playlist[this.currentIndex]);
        } else if (this.playlist.length > 0) {
            // Loop to last song
            this.currentIndex = this.playlist.length - 1;
            this.playSongFromData(this.playlist[this.currentIndex]);
        } else {
            console.log('No playlist available');
        }
    }

    updatePlayerUI() {
        document.getElementById('playerImg').src = this.currentSong.image;
        document.getElementById('playerSongName').textContent = this.currentSong.name;
        document.getElementById('playerArtist').textContent = this.currentSong.artist;
        document.title = `${this.currentSong.name} - Aiza`;
        
        // Update now playing modal
        this.updateNowPlayingUI();
    }

    updatePlayButton() {
        const icon = document.querySelector('#playPauseBtn i');
        icon.className = this.isPlaying ? 'fas fa-pause' : 'fas fa-play';
        
        // Update now playing play button
        const nowPlayingIcon = document.querySelector('#nowPlayingPlayPauseBtn i');
        if (nowPlayingIcon) {
            nowPlayingIcon.className = this.isPlaying ? 'fas fa-pause' : 'fas fa-play';
        }
    }

    updateProgress() {
        const percent = (this.audio.currentTime / this.audio.duration) * 100;
        document.getElementById('progressFilled').style.width = `${percent}%`;
        document.getElementById('currentTime').textContent = this.formatTime(this.audio.currentTime);
        
        // Update now playing modal progress
        document.getElementById('nowPlayingProgressFilled').style.width = `${percent}%`;
        document.getElementById('nowPlayingCurrentTime').textContent = this.formatTime(this.audio.currentTime);
    }

    openNowPlaying() {
        const modal = document.getElementById('nowPlayingModal');
        modal.classList.add('active');
        this.updateNowPlayingUI();
    }

    closeNowPlaying() {
        const modal = document.getElementById('nowPlayingModal');
        modal.classList.remove('active');
    }

    updateNowPlayingUI() {
        if (!this.currentSong) return;
        
        document.getElementById('nowPlayingImage').src = this.currentSong.image;
        document.getElementById('nowPlayingSongName').textContent = this.currentSong.name;
        document.getElementById('nowPlayingArtist').textContent = this.currentSong.artist;
        
        // Update queue info
        const queueInfo = document.getElementById('nowPlayingQueueInfo');
        if (this.playlist.length > 1) {
            queueInfo.textContent = `${this.currentIndex + 1} of ${this.playlist.length}`;
        } else {
            queueInfo.textContent = '';
        }
        
        const icon = document.querySelector('#nowPlayingPlayPauseBtn i');
        icon.className = this.isPlaying ? 'fas fa-pause' : 'fas fa-play';
    }

    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    switchPage(pageName) {
        document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
        document.getElementById(`${pageName}Page`).classList.add('active');
        
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        document.querySelector(`[data-page="${pageName}"]`).classList.add('active');

        if (pageName === 'library') {
            this.loadLibrary();
        } else if (pageName === 'downloads') {
            this.loadDownloads();
        }
    }

    saveToLibrary(song) {
        let library = JSON.parse(localStorage.getItem('library') || '[]');
        library = library.filter(s => s.id !== song.id);
        library.unshift(song);
        if (library.length > 50) library = library.slice(0, 50);
        localStorage.setItem('library', JSON.stringify(library));
    }

    loadLibrary() {
        const library = JSON.parse(localStorage.getItem('library') || '[]');
        const container = document.getElementById('libraryGrid');
        
        if (library.length === 0) {
            container.innerHTML = '<p style="color: #888; text-align: center; width: 100%;">Your recently played songs will appear here</p>';
        } else {
            this.displaySongs(library, container);
        }
    }

    async downloadCurrentSong() {
        if (!this.currentSong) {
            alert('No song is currently playing');
            return;
        }

        try {
            // Save to IndexedDB
            const request = indexedDB.open('AizaDB', 1);
            
            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains('downloads')) {
                    db.createObjectStore('downloads', { keyPath: 'id' });
                }
            };

            request.onsuccess = (e) => {
                const db = e.target.result;
                const transaction = db.transaction(['downloads'], 'readwrite');
                const store = transaction.objectStore('downloads');
                store.put(this.currentSong);
                
                alert('Song downloaded successfully!');
                this.loadDownloads();
            };
        } catch (error) {
            console.error('Download error:', error);
            alert('Failed to download song');
        }
    }

    loadDownloads() {
        const request = indexedDB.open('AizaDB', 1);
        
        request.onsuccess = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains('downloads')) {
                document.getElementById('downloadsGrid').innerHTML = '<p style="color: #888; text-align: center; width: 100%;">No downloaded songs yet</p>';
                return;
            }
            
            const transaction = db.transaction(['downloads'], 'readonly');
            const store = transaction.objectStore('downloads');
            const getAllRequest = store.getAll();
            
            getAllRequest.onsuccess = () => {
                const downloads = getAllRequest.result;
                const container = document.getElementById('downloadsGrid');
                
                if (downloads.length === 0) {
                    container.innerHTML = '<p style="color: #888; text-align: center; width: 100%;">No downloaded songs yet</p>';
                } else {
                    this.displaySongs(downloads, container);
                }
            };
        };
    }

    connectSocket() {
        // Socket.io disabled for now - focus on music playback first
        console.log('Socket.io disabled - music playback only');
    }
}

// Initialize player when DOM is loaded
let player;
document.addEventListener('DOMContentLoaded', () => {
    player = new AizaPlayer();
    console.log('Aiza Player initialized successfully!');
});
