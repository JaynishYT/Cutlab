import React from 'react';
import useEditorStore from '../store/useEditorStore';

interface Props {
  onExport: () => void;
  onImport: () => void;
}

export default function TopBar({ onExport, onImport }: Props) {
  const videoSrc = useEditorStore((s) => s.videoSrc);
  const isExporting = useEditorStore((s) => s.isExporting);
  const exportProgress = useEditorStore((s) => s.exportProgress);

  return (
    <header className="topbar" role="banner">
      <div className="logo" aria-label="CutLab editor">
        Cut<span>Lab</span>
      </div>
      <button type="button" className="tb-btn" onClick={onImport} aria-label="Import video">
        ⬆ Import Video
      </button>
      <div style={{ flex: 1 }} />
      {isExporting && (
        <span style={{ fontSize: 12, color: '#a0a0c0', marginRight: 12 }}>
          Exporting… {exportProgress}%
        </span>
      )}
      <button
        type="button"
        className="tb-btn primary"
        onClick={onExport}
        disabled={!videoSrc || isExporting}
        aria-label="Export video"
      >
        ⬇ Export
      </button>
    </header>
  );
}
