# Song Finder - Collaborative Music Streaming App

![Song Finder](https://img.shields.io/badge/version-2.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

A modern, feature-rich music streaming application with real-time room collaboration, offline support, and smart recommendations. Built with Node.js, Express, Socket.io, and vanilla JavaScript.

## 🎵 Features

### Core Features
- **Real-time Room Collaboration**: Create or join rooms to listen to music together with friends
- **Synchronized Playback**: All users in a room hear the same song at the same time
- **Offline Support**: Download songs and listen without internet connection
- **High-Quality Audio**: Best available audio quality from Saavn API
- **Smart Recommendations**: Personalized song recommendations based on listening history
- **Modern UI**: Beautiful, responsive interface with smooth animations
- **Multi-language Support**: Hindi, English, Telugu, Tamil, Punjabi and more

### Player Features
- Play, pause, next, previous controls
- Progress bar with seek functionality
- Volume control
- Queue management
- Download songs for offline playback
- Recently played library

### Room Features
- Create private rooms with unique codes
- Join existing rooms
- Real-time user list
- Host controls for playback
- Synchronized seek and play/pause
- Queue system for upcoming songs

### Offline Features
- Download songs for offline playback
- IndexedDB storage for audio files and metadata
- Offline mode indicator

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation & Running

1. Clone the repository:
```bash
git clone https://github.com/siddugarlapati/Aiza_music.git
cd Aiza_music
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

4. Open your browser and navigate to:
```
http://localhost:8080
```

For development with auto-reload:
```bash
npm run dev
```

## 📁 Project Structure

```
Song-Finder/
├── backend/
│   └── server.js          # Node.js + Express + Socket.io server
├── public/
│   ├── index.html         # Main HTML file
│   ├── app.js             # Main application logic
│   └── style.css          # Modern UI styles
├── package.json           # Dependencies and scripts
└── README.md
```

## 🏗️ Architecture

- **Backend**: Node.js + Express for API proxy and static file serving
- **Real-time**: Socket.io for room collaboration and synchronized playback
- **Frontend**: Vanilla JavaScript (no framework dependencies)
- **Storage**: IndexedDB for offline song storage
- **API**: Saavn.me API for music data

## 🎮 Usage

### Creating a Room
1. Click "Create Room" button in the sidebar
2. Enter your name and room name
3. Share the room code with friends
4. Start playing music - everyone in the room will hear it!

### Joining a Room
1. Click "Create Room" button
2. Enter your name and the room code
3. Click "Join Room"
4. Enjoy synchronized music with friends!

### Downloading Songs
1. Play any song
2. Click the download button in the player bar
3. Song will be saved for offline playback
4. Access downloaded songs from the "Downloads" page

### Getting Recommendations
- The app learns from your listening habits
- Recommendations appear on the home page
- Based on your favorite artists and genres

## 🔧 Configuration

### Backend Server
Edit `backend/server.js` to change:
- Port number (default: 3000)
- CORS settings
- Room management logic

### API Endpoints
The app uses Saavn API:
- Search: `https://saavn.me/search/songs?query={query}`
- Playlists: `https://saavn.me/playlists?id={id}`
- Modules: `https://saavn.me/modules?songs&language={lang}`

## 🎨 Customization

### Themes
Edit CSS variables in `frontend/css/style.css`:
```css
:root {
  --primary: #6366f1;
  --secondary: #ec4899;
  --background: #0f0f0f;
  --surface: #1a1a1a;
  /* ... more variables */
}
```

### Features
Enable/disable features in `frontend/js/app.js`

## 🌐 Browser Support

- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

**Note**: Some features like Service Workers and IndexedDB require HTTPS in production.

## 📱 Mobile Support

The app is fully responsive and works on:
- iOS devices
- Android devices
- Tablets

## 🔒 Privacy

- No user data is sent to external servers
- Listening history stored locally
- Room data is temporary and deleted when empty

## 🐛 Known Issues

- Room sync may have slight delays on slow connections
- Large downloads may take time depending on connection speed
- Safari may have limited Service Worker support

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Developer

**Siddu Garlapati**
- GitHub: [@siddugarlapati](https://github.com/siddugarlapati)

## 🙏 Acknowledgments

- Socket.io for real-time communication
- Font Awesome for icons
- Google Fonts for typography

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Contact: [siddugarlapati.09@gmail.com]

---


