import React, { useRef, useEffect } from 'react';
import useEditorStore from '../store/useEditorStore';
import { cssFilter } from '../utils/filters';

export default function VideoPreview() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const {
    videoSrc, layers, videoFilter, transition, playbackSpeed,
    trimStart, trimEnd, isPlaying, setCurrentTime, setDuration, setPlaying,
    updateLayer, selectLayer, selectedLayerId,
  } = useEditorStore();

  useEffect(() => {
    const v = videoRef.current;
    if (v) v.playbackRate = playbackSpeed;
  }, [playbackSpeed, videoSrc]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !isPlaying) return;
    const onTime = () => {
      if (trimEnd > 0 && v.currentTime >= trimEnd) {
        v.pause();
        setPlaying(false);
        v.currentTime = trimStart;
      }
      setCurrentTime(v.currentTime);
    };
    v.addEventListener('timeupdate', onTime);
    return () => v.removeEventListener('timeupdate', onTime);
  }, [isPlaying, trimStart, trimEnd, setCurrentTime, setPlaying]);

  const transitionClass =
    transition === 'fade' ? 'preview-fade' :
    transition === 'slide' ? 'preview-slide' :
    transition === 'wipe' ? 'preview-wipe' : '';

  return (
    <main className="preview-area" aria-label="Video preview">
      {videoSrc ? (
        <div className={`preview-wrap ${transitionClass}`}>
          <video
            ref={videoRef}
            src={videoSrc}
            style={{
              filter: cssFilter(videoFilter),
              maxWidth: '100%',
              maxHeight: '100%',
              borderRadius: 6,
            }}
            onLoadedMetadata={() => {
              const v = videoRef.current;
              if (!v) return;
              setDuration(v.duration);
              if (useEditorStore.getState().trimEnd <= 0) {
                useEditorStore.getState().setTrimEnd(v.duration);
              }
            }}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            controls
          />
          {layers.filter((l) => l.visible).map((l) => (
            <div
              key={l.id}
              className={`overlay-layer ${selectedLayerId === l.id ? 'selected' : ''}`}
              style={{
                position: 'absolute',
                left: l.x,
                top: l.y,
                fontSize: l.type === 'text' ? (l.size ?? 32) : undefined,
                color: l.color ?? '#fff',
                opacity: l.opacity,
                transform: `rotate(${l.rotation}deg) scale(${l.scale})`,
                cursor: 'move',
                userSelect: 'none',
                textShadow: l.type === 'text' ? '2px 2px 4px rgba(0,0,0,0.8)' : undefined,
                fontWeight: l.type === 'text' ? 'bold' : undefined,
              }}
              onMouseDown={(e) => {
                selectLayer(l.id);
                const startX = e.clientX - l.x;
                const startY = e.clientY - l.y;
                const onMove = (ev: MouseEvent) => {
                  updateLayer(l.id, { x: ev.clientX - startX, y: ev.clientY - startY });
                };
                const onUp = () => {
                  window.removeEventListener('mousemove', onMove);
                  window.removeEventListener('mouseup', onUp);
                };
                window.addEventListener('mousemove', onMove);
                window.addEventListener('mouseup', onUp);
              }}
            >
              {l.type === 'text' && l.text}
              {l.type === 'emoji' && l.emoji}
              {l.type === 'image' && l.url && (
                <img
                  src={l.url}
                  alt=""
                  draggable={false}
                  style={{ width: l.width, height: 'auto', pointerEvents: 'none' }}
                />
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="drop-hint">
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎬</div>
          <p>Import a video to start editing</p>
        </div>
      )}
    </main>
  );
}
