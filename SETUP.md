# Song Finder - Complete Setup Guide

This guide will help you set up and run the Song Finder application from scratch.

## Prerequisites

Before you begin, make sure you have the following installed:

1. **Node.js** (v14 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **npm** (comes with Node.js)
   - Verify installation: `npm --version`

## Installation Steps

### Step 1: Clone or Download the Repository

```bash
git clone https://github.com/anjan-budige/Song-Finder
cd Song-Finder
```

Or download and extract the ZIP file, then navigate to the folder.

### Step 2: Install Dependencies

Run the following command in the Song-Finder directory:

```bash
npm install
```

This will install:
- express (web server)
- socket.io (real-time communication)
- cors (cross-origin resource sharing)
- node-fetch (API requests)

### Step 3: Start the Server

```bash
npm start
```

You should see:
```
🎵 Song Finder Server Starting...
📡 Server running on port 8080
🎧 Open http://localhost:8080 in your browser
✨ Ready to stream music!
```

### Step 4: Open in Browser

Open your web browser and go to:
```
http://localhost:8080
```

## Features Overview

### 1. Search and Play Music
- Use the search bar at the top to find songs
- Click on any song to play it
- Control playback with the player bar at the bottom

### 2. Browse Trending Music
- Select language from the dropdown (Hindi, English, Telugu, Tamil, Punjabi)
- Browse trending songs and playlists
- Click to play instantly

### 3. Create/Join Rooms (Collaborative Listening)
- Click "Create Room" button in the sidebar
- Enter your name and room name
- Share the room code with friends
- Everyone in the room hears the same music synchronized!

### 4. Download for Offline
- Play any song
- Click the download button (⬇️) in the player bar
- Access downloaded songs from the "Downloads" page

### 5. Your Library
- Recently played songs are automatically saved
- Access from the "Your Library" page

## Troubleshooting

### Port Already in Use

If port 8080 is already in use, you can change it:

1. Open `backend/server.js`
2. Find the line: `const PORT = process.env.PORT || 8080;`
3. Change 8080 to another port (e.g., 3000)
4. Restart the server

### Cannot Connect to API

If songs don't load:
- Check your internet connection
- The app uses saavn.me API which must be accessible
- Try a different language in the dropdown

### Downloads Not Working

- Downloads use IndexedDB which requires:
  - Modern browser (Chrome, Firefox, Edge, Safari)
  - Sufficient storage space
  - Permissions enabled

### Room Sync Issues

- Make sure all users are on the same network or have internet access
- Check that Socket.io is working (look for connection messages in browser console)
- Refresh the page and try rejoining the room

## Development Mode

For development with auto-reload on file changes:

```bash
npm run dev
```

This requires nodemon to be installed (included in devDependencies).

## Browser Compatibility

Recommended browsers:
- ✅ Chrome/Edge (best support)
- ✅ Firefox
- ✅ Safari
- ✅ Opera

## API Information

The app uses the Saavn.me API:
- Base URL: `https://saavn.me`
- Endpoints:
  - `/modules?language={lang}` - Get trending music
  - `/search/songs?query={query}` - Search songs
  - `/playlists?id={id}` - Get playlist details
  - `/albums?id={id}` - Get album details

## File Structure

```
Song-Finder/
├── backend/
│   └── server.js          # Main server file
├── public/
│   ├── index.html         # Frontend HTML
│   ├── app.js             # Frontend JavaScript
│   └── style.css          # Styles
├── package.json           # Dependencies
├── README.md              # Project overview
└── SETUP.md              # This file
```

## Next Steps

1. **Customize the UI**: Edit `public/style.css`
2. **Add Features**: Modify `public/app.js` or `backend/server.js`
3. **Deploy**: Use services like Heroku, Vercel, or Railway

## Support

If you encounter issues:
1. Check the browser console for errors (F12)
2. Check the server terminal for error messages
3. Ensure all dependencies are installed
4. Try clearing browser cache and localStorage

## Tips

- Use headphones for better audio quality
- Download songs before going offline
- Create rooms to listen with friends
- Explore different languages for diverse music

---

Enjoy your music! 🎵
