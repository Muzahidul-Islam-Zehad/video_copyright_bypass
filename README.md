# Video Bypass - Movie Clip Fingerprint Scrubber

A local video-fingerprinting evasion tool.
Uses Python (Flask) backend to orchestrate `ffmpeg` for video manipulation and a React frontend.

## Quick Start (Backend)
1. Install Python 3.9+ and [FFmpeg](https://ffmpeg.org/download.html). Ensure `ffmpeg` is available in your PATH.
2. `cd backend`
3. `python -m venv venv`
4. `source venv/bin/activate` (or `venv\Scripts\activate` on Windows)
5. `pip install -r requirements.txt`
6. `python app.py`

## Quick Start (Frontend)
1. Install Node.js
2. `cd frontend`
3. `npm install`
4. `npm run dev`

Navigate to `http://localhost:3000` to use the UI.