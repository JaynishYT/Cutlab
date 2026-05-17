import React, { useRef, useState } from 'react';
import './App.css';
import TopBar from './components/TopBar';
import SidePanel from './components/SidePanel';
import VideoPreview from './components/VideoPreview';
import LayerPanel from './components/LayerPanel';
import TimelineBar from './components/TimelineBar';
import ExportModal from './components/ExportModal';
import useEditorStore from './store/useEditorStore';
import { exportVideo } from './utils/ffmpegBridge';

export default function App() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const {
    videoFile, trimStart, trimEnd, playbackSpeed, videoFilter,
    exportSettings, setVideo, setExporting,
  } = useEditorStore();

  function handleImport() {
    fileRef.current?.click();
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      alert('Please select a valid video file (MP4, MOV, WebM).');
      return;
    }
    setVideo(file, URL.createObjectURL(file));
    e.target.value = '';
  }

  async function handleExport() {
    if (!videoFile) return;
    setExporting(true, 0);
    try {
      const blob = await exportVideo(
        videoFile,
        {
          resolution: exportSettings.resolution,
          format: exportSettings.format,
          trimStart,
          trimEnd: trimEnd > trimStart ? trimEnd : undefined,
          filter: videoFilter,
          speed: playbackSpeed,
        },
        (p) => setExporting(true, p)
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cutlab-export.${exportSettings.format}`;
      a.click();
      URL.revokeObjectURL(url);
      setExportOpen(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Export failed. Try a shorter clip.');
    } finally {
      setExporting(false, 0);
    }
  }

  return (
    <div className="editor-root">
      <input
        ref={fileRef}
        id="vid-input"
        type="file"
        accept="video/*"
        style={{ display: 'none' }}
        onChange={handleFile}
        aria-hidden
      />
      <TopBar onExport={() => setExportOpen(true)} onImport={handleImport} />
      <div className="editor-body">
        <SidePanel />
        <VideoPreview />
        <LayerPanel />
      </div>
      <TimelineBar />
      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        onExport={handleExport}
      />
    </div>
  );
}
