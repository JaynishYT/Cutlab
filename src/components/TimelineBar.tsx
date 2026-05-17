import React, { useRef } from 'react';
import useEditorStore from '../store/useEditorStore';

export default function TimelineBar() {
  const trackRef = useRef<HTMLDivElement>(null);
  const {
    videoSrc, videoName, duration, currentTime, segments,
    timelineAudio, layers, setCurrentTime,
  } = useEditorStore();

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!duration || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setCurrentTime(ratio * duration);
    const video = document.querySelector('.preview-wrap video') as HTMLVideoElement | null;
    if (video) video.currentTime = ratio * duration;
  };

  const playheadPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="timeline" aria-label="Timeline">
      <div className="tl-header">
        <span className="tl-label">Timeline</span>
        <span className="tl-time">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>

      <div
        ref={trackRef}
        className="tl-scrubber"
        onClick={seek}
        role="slider"
        aria-valuemin={0}
        aria-valuemax={duration}
        aria-valuenow={currentTime}
        aria-label="Seek timeline"
      >
        <div className="tl-playhead" style={{ left: `${playheadPct}%` }} />
      </div>

      <div className="tl-track-row">
        <span className="tl-track-name">🎬 Video</span>
        {videoSrc && segments.map((seg) => (
          <div
            key={seg.id}
            className="tl-clip tl-clip-v"
            style={{
              flex: Math.max(0.15, (seg.endTime - seg.startTime) / (duration || 1)),
            }}
            title={`${seg.label} (${formatTime(seg.startTime)}–${formatTime(seg.endTime)})`}
          >
            {seg.label || videoName || 'Clip'}
          </div>
        ))}
      </div>

      <div className="tl-track-row">
        <span className="tl-track-name">🎵 Audio</span>
        {timelineAudio.map((track) => (
          <div key={track.id} className="tl-clip tl-clip-a">
            {track.name} · vol {Math.round(track.volume * 100)}%
          </div>
        ))}
      </div>

      <div className="tl-track-row">
        <span className="tl-track-name">Aa Text</span>
        {layers.filter((l) => l.type === 'text').map((l) => (
          <div key={l.id} className="tl-clip tl-clip-t">{l.text}</div>
        ))}
      </div>

      <div className="tl-track-row">
        <span className="tl-track-name">⭐ Stickers</span>
        {layers.filter((l) => l.type !== 'text').map((l) => (
          <div key={l.id} className="tl-clip tl-clip-t">
            {l.type === 'emoji' ? l.emoji : '🖼️'}
          </div>
        ))}
      </div>
    </div>
  );
}

function formatTime(s: number): string {
  if (!s || !Number.isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}
