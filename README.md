# Video Downloader Web Application

A production-ready web application that allows users to download videos from YouTube, Instagram Reels, and Facebook.

## Features

- 🎬 **Multi-Platform Support**: Download videos from YouTube, Instagram, and Facebook
- 📱 **Mobile Responsive**: Beautiful UI that works on all devices
- ⚡ **Fast Processing**: Quick video extraction with loading indicators
- 🎨 **Modern Design**: Clean, gradient-based UI with Tailwind CSS
- 🔍 **Video Preview**: Display thumbnails and video information
- 📥 **Multiple Qualities**: Choose from available download qualities (720p, 1080p, etc.)
- ❌ **Error Handling**: Clear error messages for invalid URLs or unsupported content

## Tech Stack

### Frontend
- React 18
- Vite
- Tailwind CSS
- Axios

### Backend
- Node.js
- Express
- ytdl-core (YouTube)
- Custom scrapers (Instagram, Facebook)

## Project Structure

```
/workspace
├── frontend/          # React Vite application
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── backend/           # Express API server
│   ├── routes/
│   │   └── download.js
│   ├── services/
│   │   └── videoDownloader.js
│   ├── middleware/
│   ├── server.js
│   ├── package.json
│   └── .env
└── README.md
```

## Installation

### Prerequisites
- Node.js 16+ installed
- npm or yarn package manager

### Backend Setup

```bash
cd /workspace/backend

# Install dependencies
npm install

# Create .env file (already created)
# Edit .env to configure port and CORS settings if needed
```

### Frontend Setup

```bash
cd /workspace/frontend

# Install dependencies
npm install
```

## Running the Application

### Option 1: Run Both Servers Separately

**Terminal 1 - Backend:**
```bash
cd /workspace/backend
npm start
# Server runs on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd /workspace/frontend
npm run dev
# Frontend runs on http://localhost:5173
```

### Option 2: Development Mode with Hot Reload

**Backend (with watch mode):**
```bash
cd /workspace/backend
npm run dev
```

**Frontend:**
```bash
cd /workspace/frontend
npm run dev
```

## Usage

1. Open your browser and navigate to `http://localhost:5173`
2. Copy a video URL from:
   - YouTube (e.g., `https://www.youtube.com/watch?v=...`)
   - Instagram Reel (e.g., `https://www.instagram.com/reel/...`)
   - Facebook Video (e.g., `https://www.facebook.com/.../videos/...`)
3. Paste the URL into the input field
4. Click the "Download" button
5. Wait for processing (loading spinner appears)
6. View video preview with thumbnail
7. Click on any quality option to download

## API Endpoints

### POST /api/download
Extract video information and download links.

**Request Body:**
```json
{
  "url": "https://www.youtube.com/watch?v=..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "title": "Video Title",
    "thumbnail": "https://...",
    "platform": "youtube",
    "author": "Channel Name",
    "downloadLinks": [
      {
        "quality": "1080p",
        "url": "https://..."
      },
      {
        "quality": "720p",
        "url": "https://..."
      }
    ]
  }
}
```

### GET /api/health
Health check endpoint.

**Response:**
```json
{
  "success": true,
  "message": "API is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Environment Variables

### Backend (.env)
```env
PORT=5000
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
NODE_ENV=development
```

## Important Notes

### Platform Limitations

1. **YouTube**: Works best with public videos. Age-restricted or private videos may not work.

2. **Instagram**: 
   - Only works with public accounts
   - Reels and video posts are supported
   - Stories may require authentication

3. **Facebook**:
   - Only public videos are supported
   - Some videos may require login
   - Live videos are not supported

### Legal Considerations

- This tool is for personal use only
- Respect copyright laws and terms of service
- Do not download copyrighted content without permission
- Some platforms may prohibit automated downloading

## Troubleshooting

### Common Issues

1. **"Unsupported platform" error**
   - Ensure the URL is from YouTube, Instagram, or Facebook
   - Check for typos in the URL

2. **"Video unavailable" error**
   - The video may have been deleted or set to private
   - Try a different video

3. **CORS errors**
   - Ensure the backend server is running
   - Check the ALLOWED_ORIGINS in .env matches your frontend URL

4. **No download links found**
   - Some videos may not have downloadable formats
   - Try a different video or quality

## Production Deployment

### Backend
```bash
cd /workspace/backend
npm install --production
NODE_ENV=production npm start
```

### Frontend
```bash
cd /workspace/frontend
npm run build
# Serve the dist folder with a static file server
```

### Docker (Optional)
You can containerize both services using Docker for easier deployment.

## License

ISC

## Disclaimer

This application is provided for educational purposes. Please respect the terms of service of each platform and copyright laws in your jurisdiction.
