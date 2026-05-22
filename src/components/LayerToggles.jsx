import React, { useState } from 'react';
import { useAppStore } from '../store';

const LAYERS = [
  { key: 'Foundation', label: 'Footings',  color: '#a855f7', icon: '⬛' },
  { key: 'Column',     label: 'Columns',   color: '#00d4ff', icon: '▮'  },
  { key: 'Beam',       label: 'Beams',     color: '#ffd600', icon: '━'  },
  { key: 'Roof',       label: 'Roof',      color: '#00ff88', icon: '🔺' },
  { key: 'Slab',       label: 'Slabs',     color: '#ff8c00', icon: '▬'  },
  { key: 'Wall',       label: 'Walls',     color: '#ff4060', icon: '▪'  },
];

/**
 * LayerToggles — top-right panel for independent show/hide of structural disciplines.
 */
export const LayerToggles = () => {
  const { layerVisibility, toggleLayer } = useAppStore();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="layer-toggles-panel pointer-events-auto">
      {/* Header */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="w-full flex items-center justify-between mb-1.5 group"
        aria-expanded={!collapsed}
      >
        <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 group-hover:text-zinc-200 transition-colors">
          Layers
        </span>
        <svg
          width="10" height="10" viewBox="0 0 24 24" fill="none"
          stroke="#71717a" strokeWidth="2.5"
          style={{ transform: collapsed ? 'rotate(-90deg)' : 'none', transition: 'transform 0.2s' }}
        >
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>

      {!collapsed && (
        <div className="flex flex-col gap-1">
          {LAYERS.map(({ key, label, color }) => {
            const active = layerVisibility[key] !== false;
            return (
              <button
                key={key}
                id={`layer-toggle-${key.toLowerCase()}`}
                onClick={() => toggleLayer(key)}
                className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-left transition-all duration-200 ${
                  active
                    ? 'bg-white/10 border border-white/15'
                    : 'bg-transparent border border-white/5 opacity-40'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: active ? color : '#52525b', boxShadow: active ? `0 0 5px ${color}` : 'none' }}
                />
                <span className="text-[10px] font-medium text-zinc-200 truncate">{label}</span>
                {!active && (
                  <svg className="ml-auto flex-shrink-0" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#71717a" strokeWidth="2.5">
                    <line x1="4" y1="4" x2="20" y2="20"/>
                    <line x1="20" y1="4" x2="4" y2="20"/>
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
