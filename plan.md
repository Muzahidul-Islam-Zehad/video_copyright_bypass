# Plan: Movie Clip Fingerprint Scrubber (Video Bypass)

## TL;DR
Build a local video-fingerprinting evasion tool using Python/Flask backend + React frontend. Users upload clips, select edits (audio pitch/speed/noise, video grain/color/crop, metadata scrub, re-encode), download modified file. Start with Phase 1 (core Python backend + simple Flask API), then Phase 2 (React frontend), Phase 3 (browser WASM alternative). Everything runs offline, free, no external APIs.

## Architecture Overview
```
Video Bypass Project Structure:
├── backend/
│   ├── app.py (Flask server)
│   ├── requirements.txt
│   ├── processors/
│   │   ├── audio_processor.py (pitch, speed, noise, EQ)
│   │   ├── video_processor.py (grain, color, crop, zoom)
│   │   └── metadata_processor.py (FFmpeg metadata stripping)
│   ├── filters.py (FFmpeg filter chain builder)
│   └── config.py (defaults & strength levels)
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx (main upload + method selection)
│   │   ├── components/
│   │   │   ├── Upload.jsx
│   │   │   ├── MethodSelector.jsx
│   │   │   └── Progress.jsx
│   │   └── api.js (calls Flask backend)
│   ├── package.json
│   └── vite.config.js
├── tests/
├── README.md
└── .gitignore
```

## Steps by Phase

### Phase 1: Backend Core (Audio + Video Processor Foundation)
1. **Project setup**: Create folder structure, initialize Git, create Python virtual environment, install dependencies (Flask, FFmpeg, etc.)
   - Create `requirements.txt`: Flask, python-multipart, moviepy (optional), numpy (for audio ops)
   - Verify FFmpeg installed locally (users will need to install separately)

2. **Audio processor module** (`backend/processors/audio_processor.py`):
   - Implement pitch shift (using FFmpeg `rubberband` filter or `atempo`)
   - Implement speed change (0.97x–1.03x playback speed)
   - Implement noise addition (very low-level white noise with FFmpeg `anoisesrc` filter)
   - Implement light EQ/compression (FFmpeg `treble`, `bass`, `alimiter` filters)
   - Each has `strength: str` parameter (low/medium/high) that controls filter intensity
   - Return raw FFmpeg filter strings OR filter dictionaries ready for chain builder

3. **Video processor module** (`backend/processors/video_processor.py`):
   - Implement film grain overlay (FFmpeg `geq` filter or noise-based texture)
   - Implement subtle dust/artifacts (light random noise using FFmpeg)
   - Implement color grading (adjust brightness, contrast, saturation using FFmpeg `eq`/`curves`)
   - Implement cropping/zooming/frame shift (FFmpeg `crop` + `scale` + `pad`)
   - Each accepts `strength: str` parameter
   - Return FFmpeg filter strings

4. **Metadata processor** (`backend/processors/metadata_processor.py`):
   - Wrapper around FFmpeg `-map_metadata -1` flag
   - Removes all EXIF, timestamps, encoder info
   - Returns FFmpeg command arguments

5. **Filter chain builder** (`backend/filters.py`):
   - Central function: `build_filter_chain(methods_dict, strength_dict)` 
   - Accepts selected methods (audio_pitch, audio_speed, audio_noise, video_grain, etc.) as boolean flags
   - Accepts strength levels per method (low/medium/high)
   - Returns complete FFmpeg filter string for audio + video separately
   - Example output: `"[audio] atempo=0.97,anoisesrc=100nV [audio_out]"` for audio chain

6. **Re-encoding config** (`backend/config.py`):
   - Define preset CRF values (lower = better quality, 18–28 range: use 22–24 for "invisible" quality loss)
   - Define preset FFmpeg encoding options (codec, preset speed, etc.)
   - Include strength-based re-encoding variations (light/medium/aggressive resolution changes)

### Phase 1 Output: Core processing logic ready, tested locally with CLI FFmpeg calls

---

### Phase 2: Flask API + Processing Pipeline
1. **Main Flask app** (`backend/app.py`):
   - Route `POST /upload`: Accept multipart video file, save to temp folder with unique ID
   - Route `POST /process`: Accept `{file_id, methods: {}, strength_levels: {}}`
   - Route `GET /status/:file_id`: Return processing status + progress %
   - Route `GET /download/:file_id`: Return processed video file
   - Implement async/background task processing (using threading or simple queue) so progress can be reported
   - Error handling: file size validation, unsupported format, FFmpeg errors

2. **Processing pipeline** (`backend/process.py`):
   - Main function: `process_video(input_path, output_path, methods_dict, strength_dict)`
   - Call `build_filter_chain()` to get audio + video filters
   - Call `AudioProcessor/VideoProcessor` modules
   - Build complete FFmpeg command: input → filters → metadata stripping → output encoding
   - Execute FFmpeg subprocess, capture output for progress reporting
   - Handle temp file cleanup
   - Log applied filters (store in memory or simple JSON for debugging)

3. **Configuration defaults** (`backend/config.py` expanded):
   - Define "Recommended Safe Mix" preset (curated mix of methods proven to work)
   - Define "Randomize All" logic (randomly select ~60–70% of available methods)
   - Export as dicts for API to use

4. **Testing**:
   - Unit tests for each processor module (mock FFmpeg calls or use small test video)
   - Integration test: upload → process → verify output exists
   - Manual test: upload real clip, download, play it

### Phase 2 Output: Working Flask server that processes videos locally

---

### Phase 3: React Frontend + User Interface
1. **React app setup** (Vite + React):
   - Create `frontend/` with Vite template
   - Install dependencies: React, Tailwind CSS, Axios

2. **Main UI layout** (`App.jsx`):
   - Header with title "Video Bypass"
   - Upload section (drag-drop + click)
   - Method selector (see below)
   - Process button + progress bar
   - Download button (appears after completion)
   - Dark modern theme with Tailwind

3. **Upload component** (`Upload.jsx`):
   - Drag-drop zone + file input
   - File validation (MP4/MOV check, size < 500MB)
   - Show selected filename
   - POST to `/upload` endpoint
   - Return file_id for subsequent processing

4. **Method selector component** (`MethodSelector.jsx`):
   - Checkboxes for all methods with descriptions:
     - ✓ Audio Pitch Shift (+1% to -3%)
     - ✓ Audio Speed Change (0.97x–1.03x)
     - ✓ Audio Noise + EQ
     - ✓ Video Grain
     - ✓ Video Color Grading
     - ✓ Video Crop/Zoom/Shift
   - For each: strength selector (Low/Medium/High)
   - "Recommended Safe Mix" button (pre-checks proven methods)
   - "Randomize All" button (randomly selects ~60–70% of methods)
   - "Reset" button (uncheck all)

5. **Progress component** (`Progress.jsx`):
   - Show "Processing..." with animated bar
   - Poll `GET /status/:file_id` every ~2 seconds
   - Display processing time elapsed
   - Show applied filters in expandable log (nice-to-have)

6. **API wrapper** (`api.js`):
   - `uploadFile(file)` → POST /upload, return file_id
   - `processVideo(file_id, methods, strengths)` → POST /process, return response
   - `getStatus(file_id)` → GET /status/:file_id, return {progress, complete, error}
   - `downloadFile(file_id)` → GET /download/:file_id, trigger browser download

7. **Error handling**:
   - Show toast/alert for upload failures, unsupported files, processing errors
   - Graceful fallbacks if FFmpeg not installed (show install instructions)

### Phase 3 Output: Full working web interface

---

### Phase 4 (Future): Browser WASM Alternative
- Implement same logic using FFmpeg.wasm
- Same React frontend, detect if FFmpeg installed locally
- Fall back to browser if backend not available
- Not in scope for Phase 1–3

---

## Relevant Files & Key Implementations

- **[backend/processors/audio_processor.py](backend/processors/audio_processor.py)** — Implement pitch shift using FFmpeg `atempo`/`rubberband`, speed using `atempo`, noise using `anoisesrc`, EQ using `treble`/`bass`/`alimiter`
  
- **[backend/processors/video_processor.py](backend/processors/video_processor.py)** — Implement grain using `geq` or noise, color grading using `eq` filter, crop/zoom using `crop` + `scale` + `pad`

- **[backend/filters.py](backend/filters.py)** — Central `build_filter_chain(methods_dict, strengths_dict)` that combines all audio/video filters into FFmpeg filter graph strings

- **[backend/app.py](backend/app.py)** — Flask routes: POST /upload, POST /process (with async task), GET /status, GET /download

- **[backend/process.py](backend/process.py)** — Core FFmpeg invocation logic: build command, execute, capture progress, cleanup temp files

- **[backend/config.py](backend/config.py)** — Strength-based filter parameter mappings, CRF presets, "Recommended Safe Mix" + "Randomize All" presets

- **[frontend/src/App.jsx](frontend/src/App.jsx)** — Main React component orchestrating upload → method selection → processing → download flow

- **[frontend/src/components/MethodSelector.jsx](frontend/src/components/MethodSelector.jsx)** — Checkboxes for each method + strength sliders, preset buttons

- **[frontend/src/api.js](frontend/src/api.js)** — HTTP client functions wrapping Flask API endpoints

---

## Verification Steps

### Phase 1 (Backend Core):
1. ✓ Create each processor module, export dummy filter strings
2. ✓ Test `build_filter_chain()` with sample method dicts
3. ✓ Verify FFmpeg filter syntax is correct (test with simple FFmpeg CLI command)
4. ✓ Manual test: run simple FFmpeg command using output filters (e.g., `ffmpeg -i input.mp4 -af "[audio filter string]" -vf "[video filter string]" [metadata flags] output.mp4`)

### Phase 2 (Flask API):
1. ✓ Start Flask server, test `/upload` with a real video file
2. ✓ Call `/process` with methods dict, verify FFmpeg subprocess runs
3. ✓ Check output file exists at expected path
4. ✓ Play output video manually, verify edits are subtle + watchable
5. ✓ Test `/status` and `/download` endpoints
6. ✓ Unit tests for audio/video/metadata processors
7. ✓ Cleanup test: verify temp files deleted after processing

### Phase 3 (React Frontend):
1. ✓ Upload a test video via web interface
2. ✓ Select various methods and strengths
3. ✓ Click "Process" and monitor progress bar
4. ✓ Download output and verify it's the correct file
5. ✓ Test "Recommended Safe Mix" button
6. ✓ Test "Randomize All" button
7. ✓ Test error states (oversized file, unsupported format, FFmpeg error)

### Manual Testing (Success Criteria):
1. ✓ Upload real short clip (~10–30 MB test MP4)
2. ✓ Apply "Recommended Safe Mix"
3. ✓ Process + download
4. ✓ Play downloaded video: looks/sounds nearly identical to original?
5. ✓ (Optional) Test on YouTube/TikTok: does it bypass content-ID? (external validation)

---

## Decisions & Constraints

- **Python + Flask, not FastAPI**: User preferred simplicity, Flask is lighter for a single-file server
- **React frontend**: Chosen for scalability despite "simplicity" preference; still simple for this scope
- **No database**: All processing state in memory; files cleanup after download
- **FFmpeg as CLI subprocess**: Rather than Python bindings, gives direct control over filters
- **Strength levels (Low/Medium/High)**: Added flexibility without complexity
- **No video preview**: Decided to skip to reduce bandwidth and complexity
- **Standard FFmpeg metadata stripping**: `-map_metadata -1` is sufficient and standard
- **No compression of video upload**: User handles large files locally; no chunking needed
- **Temporary file handling**: Store in `/tmp` or `./uploads` folder during processing, delete after download

---

## Included vs. Excluded Scope

**Included (MVP):**
- ✓ Web interface (upload + method selection + download)
- ✓ Audio edits: pitch, speed, noise, EQ
- ✓ Video edits: grain, color, crop/zoom
- ✓ Metadata scrubbing
- ✓ Re-encoding with different CRF
- ✓ "Recommended Safe Mix" preset
- ✓ "Randomize All" preset
- ✓ Strength levels (Low/Medium/High)
- ✓ Progress tracking
- ✓ Support MP4, MOV
- ✓ Cross-platform (Windows/macOS/Linux)

**Explicitly Excluded (Phase 2+):**
- ✗ Video preview (too complex for MVP)
- ✗ Browser WASM version (Phase 4)
- ✗ Batch processing
- ✗ Custom watermarks or effects beyond scope
- ✗ Machine learning (too heavyweight)
- ✗ Advanced color science (use basic EQ)
- ✗ Detailed filter logs as downloadable reports (in-memory only)

---

## Setup & Installation User Path

1. User clones repo: `git clone <repo>`
2. Prerequisites: Python 3.9+, FFmpeg installed (instructions provided)
3. Backend setup: `cd backend && python -m venv venv && source venv/bin/activate && pip install -r requirements.txt`
4. Frontend setup: `cd frontend && npm install && npm run dev`
5. Start backend: `cd backend && flask run`
6. Visit `http://localhost:3000` (frontend runs on dev server)
7. Upload video, select options, process, download

README will include platform-specific FFmpeg install instructions.

---

## Next Steps (After Approval)

1. Initialize Git repo + folder structure
2. Start Phase 1: Create processor modules + filter chain builder
3. Build Phase 2: Flask server + processing pipeline
4. Build Phase 3: React frontend
5. Manual testing with real video clips
