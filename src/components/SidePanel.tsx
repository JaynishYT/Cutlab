import React, { useState } from 'react';
import useEditorStore from '../store/useEditorStore';
import { SAMPLE_TRACKS, TRANSITIONS, SPEED_OPTIONS, EMOJI_STICKERS } from '../constants';
import { VIDEO_FILTERS } from '../utils/filters';
import type { GiphySticker } from '../utils/giphy';

const TABS = ['media', 'edit', 'filters', 'audio', 'text', 'stickers'] as const;
type Tab = (typeof TABS)[number];

export default function SidePanel() {
  const [activeTab, setActiveTab] = useState<Tab>('media');
  const [stickers, setStickers] = useState<GiphySticker[]>([]);
  const [stickerQuery, setStickerQuery] = useState('');
  const [loadingStickers, setLoading] = useState(false);
  const [textVal, setTextVal] = useState('Hello World');
  const [textSize, setTextSize] = useState(32);
  const [textColor, setTextColor] = useState('#ffffff');
  const [textRotation, setTextRotation] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const audioRef = React.useRef<HTMLAudioElement>(null);

  const {
    trimStart, trimEnd, duration, currentTime, playbackSpeed,
    videoFilter, transition, timelineAudio,
    setTrimStart, setTrimEnd, setPlaybackSpeed, setVideoFilter, setTransition,
    splitAtPlayhead, addLayer, addAudioTrack, updateAudioTrack, removeAudioTrack,
  } = useEditorStore();

  async function handleStickerSearch(q: string) {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const { searchStickers } = await import('../utils/giphy');
      setStickers(await searchStickers(q));
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Giphy error — check API key in .env');
    }
    setLoading(false);
  }

  async function loadTrending() {
    setLoading(true);
    try {
      const { trendingStickers } = await import('../utils/giphy');
      setStickers(await trendingStickers());
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Giphy error — check API key in .env');
    }
    setLoading(false);
  }

  function previewTrack(url: string) {
    if (!audioRef.current) return;
    if (previewUrl === url) {
      audioRef.current.pause();
      setPreviewUrl(null);
      return;
    }
    audioRef.current.src = url;
    audioRef.current.volume = 0.8;
    audioRef.current.play();
    setPreviewUrl(url);
  }

  function addTextLayer() {
    addLayer({
      type: 'text',
      text: textVal,
      x: 100,
      y: 100,
      width: 200,
      height: 50,
      size: textSize,
      color: textColor,
      rotation: textRotation,
      opacity: 1,
      scale: 1,
      visible: true,
    });
  }

  return (
    <aside className="left-panel" aria-label="Editor tools">
      <audio ref={audioRef} onEnded={() => setPreviewUrl(null)} />
      <div className="panel-tabs" role="tablist">
        {TABS.map((t) => (
          <div
            key={t}
            role="tab"
            aria-selected={activeTab === t}
            tabIndex={0}
            className={`ptab ${activeTab === t ? 'active' : ''}`}
            onClick={() => setActiveTab(t)}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </div>
        ))}
      </div>

      {activeTab === 'media' && (
        <div className="panel-body">
          <div
            className="upload-zone"
            onClick={() => document.getElementById('vid-input')?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0];
              if (file?.type.startsWith('video/')) {
                useEditorStore.getState().setVideo(file, URL.createObjectURL(file));
              }
            }}
          >
            <div style={{ fontSize: 32 }}>🎬</div>
            <p>Drag & drop or click to import</p>
            <small>MP4 · MOV · WebM</small>
          </div>
        </div>
      )}

      {activeTab === 'edit' && (
        <div className="panel-body">
          <div className="form-row">
            <label className="small-label">Trim start: {trimStart.toFixed(1)}s</label>
            <input type="range" min={0} max={duration || 1} step={0.1}
              value={trimStart} disabled={!duration}
              onChange={(e) => setTrimStart(parseFloat(e.target.value))}
              aria-label="Trim start" />
          </div>
          <div className="form-row">
            <label className="small-label">Trim end: {trimEnd.toFixed(1)}s</label>
            <input type="range" min={0} max={duration || 1} step={0.1}
              value={trimEnd || duration} disabled={!duration}
              onChange={(e) => setTrimEnd(parseFloat(e.target.value))}
              aria-label="Trim end" />
          </div>
          <button type="button" className="add-btn" style={{ marginBottom: 10 }}
            disabled={!duration} onClick={splitAtPlayhead}>
            ✂️ Split at playhead ({currentTime.toFixed(1)}s)
          </button>
          <div className="form-row">
            <label className="small-label">Playback speed: {playbackSpeed}x</label>
            <select className="text-input" value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
              aria-label="Playback speed">
              {SPEED_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}x</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <label className="small-label">Transition</label>
            <select className="text-input" value={transition}
              onChange={(e) => setTransition(e.target.value)}
              aria-label="Clip transition">
              {TRANSITIONS.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {activeTab === 'filters' && (
        <div className="panel-body">
          <p className="small-label" style={{ marginBottom: 8 }}>Real-time filter preview</p>
          <div className="filter-grid">
            {VIDEO_FILTERS.map((f) => (
              <button
                key={f.id || 'none'}
                type="button"
                className={`filter-btn ${videoFilter === f.id ? 'active' : ''}`}
                onClick={() => setVideoFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'audio' && (
        <div className="panel-body">
          {SAMPLE_TRACKS.map((track) => (
            <div key={track.url}
              className={`audio-track ${previewUrl === track.url ? 'playing' : ''}`}>
              <div className="at-name">{track.name}</div>
              <div className="at-dur">{track.duration}</div>
              <div className="at-btns">
                <button type="button" onClick={() => previewTrack(track.url)}>
                  {previewUrl === track.url ? '■ Stop' : '▶ Preview'}
                </button>
                <button type="button" onClick={() => addAudioTrack(track)}>+ Timeline</button>
              </div>
            </div>
          ))}
          {timelineAudio.map((a) => (
            <div key={a.id} className="audio-track" style={{ marginTop: 8 }}>
              <div className="at-name">{a.name} (timeline)</div>
              <label className="small-label">Volume {Math.round(a.volume * 100)}%</label>
              <input type="range" min={0} max={1} step={0.01} value={a.volume}
                onChange={(e) => updateAudioTrack(a.id, { volume: parseFloat(e.target.value) })} />
              <label className="small-label">Fade in (s)</label>
              <input type="number" className="text-input" min={0} max={10} value={a.fadeIn}
                onChange={(e) => updateAudioTrack(a.id, { fadeIn: parseFloat(e.target.value) || 0 })} />
              <label className="small-label">Fade out (s)</label>
              <input type="number" className="text-input" min={0} max={10} value={a.fadeOut}
                onChange={(e) => updateAudioTrack(a.id, { fadeOut: parseFloat(e.target.value) || 0 })} />
              <button type="button" className="tb-btn" style={{ marginTop: 6, width: '100%' }}
                onClick={() => removeAudioTrack(a.id)}>Remove</button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'text' && (
        <div className="panel-body">
          <div className="form-row">
            <label className="small-label">Text</label>
            <input className="text-input" value={textVal} onChange={(e) => setTextVal(e.target.value)} />
          </div>
          <div className="form-row">
            <label className="small-label">Size</label>
            <input type="number" className="text-input" value={textSize}
              onChange={(e) => setTextSize(parseInt(e.target.value, 10) || 32)} />
          </div>
          <div className="form-row">
            <label className="small-label">Color</label>
            <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)}
              style={{ width: '100%', height: 36, border: 'none', borderRadius: 6 }} />
          </div>
          <div className="form-row">
            <label className="small-label">Rotation: {textRotation}°</label>
            <input type="range" min={-180} max={180} value={textRotation}
              onChange={(e) => setTextRotation(parseInt(e.target.value, 10))} />
          </div>
          <button type="button" className="add-btn" onClick={addTextLayer}>+ Add Text</button>
        </div>
      )}

      {activeTab === 'stickers' && (
        <div className="panel-body">
          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            <input type="text" placeholder="Search stickers…" value={stickerQuery}
              className="text-input" style={{ flex: 1 }}
              onChange={(e) => setStickerQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleStickerSearch(stickerQuery)} />
            <button type="button" className="add-btn" style={{ width: 40, padding: 0 }}
              onClick={() => handleStickerSearch(stickerQuery)}>🔍</button>
          </div>
          <button type="button" className="add-btn"
            style={{ marginBottom: 10, background: '#22222f', border: '1px solid #3a3a50' }}
            onClick={loadTrending}>🔥 Load Trending</button>
          {loadingStickers && (
            <p style={{ textAlign: 'center', color: '#6060a0', fontSize: 12 }}>Loading…</p>
          )}
          {!loadingStickers && stickers.length === 0 && (
            <div className="sticker-grid">
              {EMOJI_STICKERS.map((s) => (
                <div key={s} className="sticker" role="button" tabIndex={0}
                  onClick={() => addLayer({
                    type: 'emoji', emoji: s, x: 150, y: 150,
                    width: 48, height: 48,
                    opacity: 1, rotation: 0, scale: 1, visible: true,
                  })}>{s}</div>
              ))}
            </div>
          )}
          {!loadingStickers && stickers.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6 }}>
              {stickers.map((s) => (
                <img key={s.id} src={s.preview || s.url} alt={s.title} title={s.title}
                  style={{ width: '100%', borderRadius: 6, cursor: 'pointer' }}
                  onClick={() => addLayer({
                    type: 'image', url: s.url, x: 100, y: 100,
                    width: 100, height: 100, opacity: 1, rotation: 0, scale: 1, visible: true,
                  })} />
              ))}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
