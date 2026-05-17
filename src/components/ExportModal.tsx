import React from 'react';
import useEditorStore from '../store/useEditorStore';

interface Props {
  open: boolean;
  onClose: () => void;
  onExport: () => void;
}

export default function ExportModal({ open, onClose, onExport }: Props) {
  const { exportSettings, setExportSettings, isExporting, exportProgress } =
    useEditorStore();

  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Export settings">
      <div className="modal-card">
        <h3>Export Video</h3>
        <div className="form-row">
          <label className="small-label">Resolution</label>
          <select
            className="text-input"
            value={exportSettings.resolution}
            disabled={isExporting}
            onChange={(e) =>
              setExportSettings({ resolution: e.target.value as '720p' | '1080p' })
            }
          >
            <option value="720p">720p HD</option>
            <option value="1080p">1080p Full HD</option>
          </select>
        </div>
        <div className="form-row">
          <label className="small-label">Format</label>
          <select
            className="text-input"
            value={exportSettings.format}
            disabled={isExporting}
            onChange={(e) =>
              setExportSettings({ format: e.target.value as 'mp4' | 'webm' })
            }
          >
            <option value="mp4">MP4</option>
            <option value="webm">WebM</option>
          </select>
        </div>
        {isExporting && (
          <p className="small-label">Processing… {exportProgress}%</p>
        )}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button type="button" className="tb-btn" onClick={onClose} disabled={isExporting}>
            Cancel
          </button>
          <button type="button" className="add-btn" style={{ flex: 1 }} onClick={onExport} disabled={isExporting}>
            {isExporting ? 'Exporting…' : 'Download'}
          </button>
        </div>
        <p className="small-label" style={{ marginTop: 10, fontSize: 10 }}>
          Uses FFmpeg.wasm in-browser. Trim, filters, and speed are applied on export.
        </p>
      </div>
    </div>
  );
}
