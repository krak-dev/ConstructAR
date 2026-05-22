import React from 'react';
import { X } from 'lucide-react';
import { useAppStore } from '../store';

const STATUS_OPTIONS = ['COMPLETED', 'IN-PROGRESS', 'PENDING'];

const statusColors = {
  COMPLETED:   { text: 'text-neon-green',  bg: 'bg-neon-green/10',  border: 'border-neon-green/30'  },
  'IN-PROGRESS': { text: 'text-neon-yellow', bg: 'bg-neon-yellow/10', border: 'border-neon-yellow/30' },
  PENDING:     { text: 'text-neon-red',    bg: 'bg-neon-red/10',    border: 'border-neon-red/30'    },
};

function MetaRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex justify-between items-start border-b border-white/5 pb-1.5 gap-2">
      <span className="text-zinc-400 text-xs capitalize flex-shrink-0">{label}</span>
      <span className="text-zinc-200 font-mono text-[10px] text-right leading-relaxed">{value}</span>
    </div>
  );
}

/**
 * InspectPanel — detailed metadata card for the selected component.
 * Includes status editing via a segmented control.
 */
export const InspectPanel = () => {
  const { getSelectedComponent, updateComponentStatus, setSelectedComponentId } = useAppStore();
  const selected = getSelectedComponent();

  if (!selected) {
    return (
      <div className="inspect-panel glass p-4 animate-fade-in-up">
        <p className="text-zinc-500 text-xs text-center py-4">
          Tap a structural component in the 3D model to inspect it.
        </p>
      </div>
    );
  }

  const sc = statusColors[selected.status] || statusColors['PENDING'];

  return (
    <div className="inspect-panel glass p-4 animate-slide-in-right pointer-events-auto">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1 min-w-0 mr-2">
          <h3 className="text-sm font-bold text-white neon-text truncate">{selected.name}</h3>
          <span className="inline-block px-2 py-0.5 mt-1 rounded bg-white/10 text-[10px] font-mono text-neon-blue border border-neon-blue/20">
            {selected.id}
          </span>
        </div>
        <button
          onClick={() => setSelectedComponentId(null)}
          className="p-1 rounded-lg hover:bg-white/10 transition-colors flex-shrink-0"
          aria-label="Close inspect panel"
        >
          <X className="w-4 h-4 text-zinc-400" />
        </button>
      </div>

      {/* Core info */}
      <div className="space-y-1.5 mb-3">
        <MetaRow label="Type"  value={selected.type} />
        <MetaRow label="Phase" value={`Week ${selected.phase}`} />
        {selected.startDate && (
          <MetaRow label="Start" value={selected.startDate} />
        )}
        {selected.endDate && (
          <MetaRow label="End" value={selected.endDate} />
        )}
      </div>

      {/* Metadata */}
      {selected.metadata && Object.keys(selected.metadata).length > 0 && (
        <div className="bg-black/30 rounded-lg p-2 mb-3 space-y-1.5">
          <h4 className="text-[9px] uppercase text-zinc-500 font-bold tracking-widest mb-1">Specs</h4>
          {Object.entries(selected.metadata).map(([key, val]) =>
            val ? <MetaRow key={key} label={key} value={val} /> : null
          )}
        </div>
      )}

      {/* Status editor */}
      <div>
        <h4 className="text-[9px] uppercase text-zinc-500 font-bold tracking-widest mb-2">Construction Status</h4>
        <div className="flex flex-col gap-1.5">
          {STATUS_OPTIONS.map((s) => {
            const active = selected.status === s;
            const sc2 = statusColors[s];
            return (
              <button
                key={s}
                id={`status-btn-${s.toLowerCase().replace('-', '')}`}
                onClick={() => updateComponentStatus(selected.id, s)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold transition-all duration-200 ${
                  active
                    ? `${sc2.bg} ${sc2.border} ${sc2.text}`
                    : 'bg-transparent border-white/10 text-zinc-500 hover:border-white/20 hover:text-zinc-300'
                }`}
              >
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${active ? '' : 'bg-zinc-600'}`}
                  style={active ? { background: sc2.text.replace('text-', '').replace('neon-', '') === 'green' ? '#00ff88' : sc2.text.includes('yellow') ? '#ffd600' : '#ff4060', boxShadow: `0 0 5px currentColor` } : {}}
                />
                {s}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
