import React from 'react';
import useEditorStore from '../store/useEditorStore';

export default function LayerPanel() {
  const { layers, selectedLayerId, selectLayer, removeLayer, updateLayer } =
    useEditorStore();
  const selected = layers.find((l) => l.id === selectedLayerId);

  return (
    <aside className="right-panel" aria-label="Layers and properties">
      <div className="props-header">Layers ({layers.length})</div>
      <div className="props-body">
        {layers.length === 0 && <div className="empty-msg">No layers yet.</div>}
        {[...layers].reverse().map((l) => (
          <div
            key={l.id}
            className={`layer-item ${selectedLayerId === l.id ? 'active' : ''}`}
            onClick={() => selectLayer(l.id)}
          >
            <span>
              {l.type === 'text' ? `📝 ${l.text}` :
               l.type === 'image' ? '🖼️ Sticker' : `⭐ ${l.emoji}`}
            </span>
            <button
              type="button"
              aria-label="Remove layer"
              onClick={(e) => {
                e.stopPropagation();
                removeLayer(l.id);
              }}
            >
              ✕
            </button>
          </div>
        ))}

        {selected && (
          <div className="props-editor" style={{ marginTop: 12 }}>
            <p className="small-label">Selected layer</p>
            {selected.type === 'text' && (
              <>
                <label className="small-label">Rotation</label>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={selected.rotation}
                  onChange={(e) =>
                    updateLayer(selected.id, { rotation: parseInt(e.target.value, 10) })
                  }
                />
              </>
            )}
            <label className="small-label">Opacity</label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={selected.opacity}
              onChange={(e) =>
                updateLayer(selected.id, { opacity: parseFloat(e.target.value) })
              }
            />
          </div>
        )}
      </div>
    </aside>
  );
}
