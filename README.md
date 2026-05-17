# CutLab — Web-Based Video Editor

CutLab is a frontend-only, browser-based video editor built with **React 19**, **TypeScript**, **Zustand**, **Tailwind CSS**, and **FFmpeg.wasm**. It supports trim/split, filters, text overlays, stickers (emoji + GIPHY), background audio, speed control, transitions preview, timeline scrubbing, and MP4/WebM export.

## Requirements coverage

| Feature | Status |
|---------|--------|
| Trim & split | Edit tab — trim sliders + split at playhead |
| Filters | Filters tab — live CSS preview + FFmpeg on export |
| Text overlay | Text tab — content, size, color, rotation |
| Stickers | Emoji grid + GIPHY search/trending |
| Transitions | Fade / slide / wipe preview |
| Background audio | Sample tracks + timeline + volume/fade |
| Speed control | 0.5x–2x playback & export |
| Export | 720p/1080p MP4 or WebM via FFmpeg.wasm |
| Timeline | Playhead scrubber, video/audio/text/sticker tracks |
| State management | Zustand + zundo (undo history) |
| TypeScript | All source in TypeScript |
| Tests | Jest + React Testing Library |

## Setup

```bash
cd cutlab
npm install
cp .env.example .env
# Add your GIPHY API key to .env
npm start
```

### Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `REACT_APP_GIPHY_API_KEY` | For GIPHY stickers | Free key from [GIPHY Developers](https://developers.giphy.com/) |

Restart `npm start` after changing `.env`.

## Architecture

```
src/
├── App.tsx              # Shell: import, export, layout
├── components/          # TopBar, SidePanel, VideoPreview, LayerPanel, TimelineBar, ExportModal
├── store/useEditorStore.ts   # Zustand + zundo global state
├── utils/
│   ├── giphy.ts         # Sticker API
│   ├── filters.ts       # CSS + FFmpeg filter maps
│   └── ffmpegBridge.ts  # FFmpeg.wasm export pipeline
└── constants/           # Sample audio, transitions, emoji list
```

**Export flow:** User video `File` → FFmpeg.wasm (`trim`, `filter`, `speed`, `scale`) → download blob.

**Preview:** HTML5 `<video>` + absolutely positioned overlay layers. Filters applied via CSS `filter`.

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Development server |
| `npm run build` | Production build |
| `npm test` | Run unit tests |

## Assumptions & limitations

- **Frontend-only:** No server storage or cloud rendering (per assignment scope).
- **Export:** Applies trim, filter, and speed; text/sticker burn-in is preview-only (overlay compositing on export is a future enhancement).
- **GIPHY:** Requires valid API key and network access.
- **FFmpeg.wasm:** First export downloads ~25MB WASM from CDN; may be slow on low-end devices.
- **Remotion** is listed as an optional dependency for future programmatic compositions.

## Future extensions

- Canvas/WebCodecs compositing for overlay burn-in on export
- Remotion compositions for advanced animations
- Custom audio upload and waveform UI
- Keyboard shortcuts and full WCAG audit
- Social share API integration

## License

MIT — academic / portfolio use.
