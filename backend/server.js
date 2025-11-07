const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

// Root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ 
    success: true, 
    message: 'API is working!',
    timestamp: new Date().toISOString()
  });
});

// Get song details with download URLs
app.get('/api/songs/:songId', async (req, res) => {
  try {
    const { songId } = req.params;
    const fetch = (await import('node-fetch')).default;
    console.log(`🎵 Fetching song details: ${songId}`);
    
    const response = await fetch(`${SAAVN_API}/songs/${songId}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }
    
    const result = await response.json();
    
    // API returns { success: true, data: [songObject] }
    const songData = result.data?.[0] || result.data || result;
    console.log(`✓ Song details: ${songData.name || 'Unknown'} - ${songData.downloadUrl?.length || 0} quality options`);
    
    res.json({
      success: true,
      data: songData
    });
  } catch (error) {
    console.error('✗ Song details error:', error.message);
    res.json({ success: false, error: error.message });
  }
});

// API Proxy to avoid CORS issues - using JioSaavn API
// Try multiple API endpoints for better reliability and full songs
const SAAVN_APIS = [
  'https://saavn.dev/api',
  'https://jiosaavn-api-sigma-rouge.vercel.app/api',
  'https://jiosaavn-api.vercel.app/api'
];

const SAAVN_API = SAAVN_APIS[0]; // Primary API

app.get('/api/trending', async (req, res) => {
  try {
    const language = req.query.language || 'hindi';
    const limit = req.query.limit || 20;
    const fetch = (await import('node-fetch')).default;
    
    console.log(`Fetching trending songs for language: ${language}`);
    const query = `${language} trending songs`;
    
    const response = await fetch(`${SAAVN_API}/search/songs?query=${encodeURIComponent(query)}&limit=${limit}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }
    
    const data = await response.json();
    
    // The API returns { success: true, data: { results: [...] } }
    const songs = data.data?.results || data.results || [];
    console.log(`✓ Trending API: Found ${songs.length} songs`);
    
    res.json({
      success: true,
      data: {
        songs: songs
      }
    });
  } catch (error) {
    console.error('✗ Trending API Error:', error.message);
    res.json({
      success: true,
      data: {
        songs: []
      }
    });
  }
});

app.get('/api/search', async (req, res) => {
  try {
    const query = req.query.query || '';
    if (!query.trim()) {
      return res.json({ success: true, data: { results: [] } });
    }
    
    const fetch = (await import('node-fetch')).default;
    console.log(`🔍 Searching for: ${query}`);
    
    const response = await fetch(`${SAAVN_API}/search/songs?query=${encodeURIComponent(query)}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }
    
    const data = await response.json();
    
    // The API returns { success: true, data: { results: [...] } }
    const results = data.data?.results || data.results || [];
    console.log(`✓ Search: Found ${results.length} results`);
    
    res.json({
      success: true,
      data: {
        results: results
      }
    });
  } catch (error) {
    console.error('✗ Search API Error:', error.message);
    res.json({ success: true, data: { results: [] } });
  }
});

app.get('/api/playlist', async (req, res) => {
  try {
    const id = req.query.id || '';
    const fetch = (await import('node-fetch')).default;
    console.log(`🎶 Fetching playlist: ${id}`);
    
    const response = await fetch(`${SAAVN_API}/playlists?id=${id}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }
    
    const data = await response.json();
    console.log(`✓ Playlist: ${data.name || 'Unknown'} with ${data.songs?.length || 0} songs`);
    
    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('✗ Playlist API Error:', error.message);
    res.json({ success: false, data: { songs: [] } });
  }
});

app.get('/api/album', async (req, res) => {
  try {
    const id = req.query.id || '';
    const fetch = (await import('node-fetch')).default;
    console.log(`🎵 Fetching album: ${id}`);
    
    const response = await fetch(`${SAAVN_API}/albums?id=${id}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }
    
    const data = await response.json();
    console.log(`✓ Album: ${data.name || 'Unknown'} with ${data.songs?.length || 0} songs`);
    
    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('✗ Album API Error:', error.message);
    res.json({ success: false, data: { songs: [] } });
  }
});

// Store active rooms
const rooms = new Map();

// Room management
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Create room
  socket.on('create-room', ({ roomName, username }) => {
    const roomId = generateRoomId();
    rooms.set(roomId, {
      id: roomId,
      name: roomName,
      host: socket.id,
      users: [{ id: socket.id, username }],
      currentSong: null,
      queue: [],
      isPlaying: false,
      currentTime: 0
    });
    socket.join(roomId);
    socket.emit('room-created', { roomId, room: rooms.get(roomId) });
    console.log(`Room created: ${roomId}`);
  });

  // Join room
  socket.on('join-room', ({ roomId, username }) => {
    const room = rooms.get(roomId);
    if (room) {
      room.users.push({ id: socket.id, username });
      socket.join(roomId);
      socket.emit('room-joined', { room });
      io.to(roomId).emit('user-joined', { username, users: room.users });
      
      // Sync current playback state
      if (room.currentSong) {
        socket.emit('sync-playback', {
          song: room.currentSong,
          isPlaying: room.isPlaying,
          currentTime: room.currentTime
        });
      }
    } else {
      socket.emit('room-error', { message: 'Room not found' });
    }
  });

  // Play song in room
  socket.on('play-song', ({ roomId, song }) => {
    const room = rooms.get(roomId);
    if (room) {
      room.currentSong = song;
      room.isPlaying = true;
      room.currentTime = 0;
      io.to(roomId).emit('song-changed', { song, isPlaying: true });
    }
  });

  // Sync playback
  socket.on('play-pause', ({ roomId, isPlaying }) => {
    const room = rooms.get(roomId);
    if (room && socket.id === room.host) {
      room.isPlaying = isPlaying;
      io.to(roomId).emit('playback-state', { isPlaying });
    }
  });

  socket.on('seek', ({ roomId, time }) => {
    const room = rooms.get(roomId);
    if (room && socket.id === room.host) {
      room.currentTime = time;
      io.to(roomId).emit('sync-time', { time });
    }
  });

  // Queue management
  socket.on('add-to-queue', ({ roomId, song }) => {
    const room = rooms.get(roomId);
    if (room) {
      room.queue.push(song);
      io.to(roomId).emit('queue-updated', { queue: room.queue });
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    rooms.forEach((room, roomId) => {
      const userIndex = room.users.findIndex(u => u.id === socket.id);
      if (userIndex !== -1) {
        const username = room.users[userIndex].username;
        room.users.splice(userIndex, 1);
        
        if (room.users.length === 0) {
          rooms.delete(roomId);
        } else if (socket.id === room.host) {
          room.host = room.users[0].id;
          io.to(roomId).emit('host-changed', { newHost: room.host });
        }
        
        io.to(roomId).emit('user-left', { username, users: room.users });
      }
    });
    console.log('User disconnected:', socket.id);
  });
});

function generateRoomId() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log('🎵 Song Finder Server Starting...');
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🎧 Open http://localhost:${PORT} in your browser`);
  console.log('✨ Ready to stream music!');
});
