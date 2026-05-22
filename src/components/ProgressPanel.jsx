import React from 'react';
import { BarChart3 } from 'lucide-react';
import { useAppStore } from '../store';

// SVG donut ring chart
function DonutChart({ percentage }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <svg width="110" height="110" viewBox="0 0 110 110" className="mx-auto">
      {/* Track */}
      <circle cx="55" cy="55" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
      {/* Progress */}
      <circle
        cx="55" cy="55" r={radius}
        fill="none"
        stroke="#00d4ff"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 55 55)"
        style={{ transition: 'stroke-dashoffset 0.6s ease', filter: 'drop-shadow(0 0 6px #00d4ff88)' }}
      />
      {/* Center text */}
      <text x="55" y="50" textAnchor="middle" fill="white" fontSize="20" fontWeight="bold" fontFamily="Inter, sans-serif">
        {percentage}%
      </text>
      <text x="55" y="64" textAnchor="middle" fill="#71717a" fontSize="8" fontFamily="Inter, sans-serif" letterSpacing="2">
        COMPLETE
      </text>
    </svg>
  );
}

/**
 * ProgressPanel — project status sidebar with SVG donut and component list.
 */
export const ProgressPanel = () => {
  const {
    components,
    getCompletionStats,
    selectedComponentId,
    setSelectedComponentId,
    updateComponentStatus,
    setActiveMode,
  } = useAppStore();

  const stats = getCompletionStats();

  return (
    <div className="progress-panel glass p-4 flex flex-col animate-slide-in-right pointer-events-auto">
      {/* Header */}
      <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
        <BarChart3 className="w-4 h-4 text-neon-blue" />
        Project Status
      </h3>

      {/* Donut chart */}
      <DonutChart percentage={stats.percentage} />

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-1.5 my-3">
        <div className="bg-black/40 rounded-lg p-2 text-center border-b-2 border-neon-green">
          <span className="block text-lg font-bold text-white">{stats.completed}</span>
          <span className="text-[8px] text-zinc-400 uppercase tracking-wider">Done</span>
        </div>
        <div className="bg-black/40 rounded-lg p-2 text-center border-b-2 border-neon-yellow">
          <span className="block text-lg font-bold text-white">{stats.inProgress}</span>
          <span className="text-[8px] text-zinc-400 uppercase tracking-wider">Active</span>
        </div>
        <div className="bg-black/40 rounded-lg p-2 text-center border-b-2 border-neon-red">
          <span className="block text-lg font-bold text-white">{stats.pending}</span>
          <span className="text-[8px] text-zinc-400 uppercase tracking-wider">Pending</span>
        </div>
      </div>

      {/* Component list */}
      <h4 className="text-[9px] uppercase text-zinc-500 font-bold tracking-widest mb-1.5">
        All Components
      </h4>
      <div className="flex-1 overflow-y-auto space-y-1 min-h-0">
        {components.map((c) => {
          const isSelected = selectedComponentId === c.id;
          const dotColor =
            c.status === 'COMPLETED'   ? 'bg-neon-green  shadow-[0_0_5px_#00ff88]' :
            c.status === 'IN-PROGRESS' ? 'bg-neon-yellow shadow-[0_0_5px_#ffd600]' :
                                         'bg-neon-red    shadow-[0_0_5px_#ff4060]';
          return (
            <div
              key={c.id}
              id={`progress-item-${c.id.toLowerCase()}`}
              onClick={() => {
                setSelectedComponentId(c.id);
                setActiveMode('INSPECT');
              }}
              className={`flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-all duration-150 ${
                isSelected
                  ? 'bg-white/15 border border-neon-blue/30'
                  : 'bg-white/5 border border-white/5 hover:bg-white/10'
              }`}
            >
              <div className={`w-2 h-2 flex-shrink-0 rounded-full ${dotColor}`} />
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-zinc-200 truncate font-medium">{c.name}</p>
                <p className="text-[8px] text-zinc-500 font-mono">{c.id}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
