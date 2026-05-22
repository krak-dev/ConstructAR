import React, { useState } from 'react';
import { Clock, RefreshCw, Link } from 'lucide-react';
import { useAppStore } from '../store';

const MAX_WEEK = 12;

/**
 * TimelinePanel — week scrubber, phase info, and Google Sheets sync.
 */
export const TimelinePanel = () => {
  const {
    currentWeek,
    setCurrentWeek,
    getActivePhaseInfo,
    sheetsUrl,
    setSheetsUrl,
    loadScheduleFromSheets,
    sheetsLoading,
    sheetsError,
    components,
  } = useAppStore();

  const phaseInfo = getActivePhaseInfo();
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState(sheetsUrl);

  // Count visible components for this week
  const visibleCount = components.filter((c) => c.phase <= currentWeek).length;

  const handleSync = () => {
    loadScheduleFromSheets(urlDraft || sheetsUrl);
    setShowUrlInput(false);
  };

  return (
    <div className="timeline-panel animate-fade-in-up pointer-events-auto">
      <div className="glass p-4">
        {/* Header row */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-neon-blue" />
            <div>
              <h3 className="text-sm font-bold text-white">Week {currentWeek}</h3>
              <p className="text-[9px] text-neon-blue font-mono uppercase tracking-widest">
                {phaseInfo?.label ?? 'No components this week'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[9px] font-mono text-zinc-400">{visibleCount}/{components.length} visible</span>

            {/* Sync button */}
            <button
              id="sheets-sync-btn"
              onClick={() => sheetsUrl ? loadScheduleFromSheets() : setShowUrlInput(true)}
              disabled={sheetsLoading}
              title={sheetsUrl ? 'Sync from Google Sheets' : 'Set Sheets URL'}
              className="p-1.5 rounded-lg glass-sm border border-neon-blue/20 hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 text-neon-blue ${sheetsLoading ? 'animate-spin' : ''}`} />
            </button>

            {/* URL config button */}
            <button
              onClick={() => { setShowUrlInput((v) => !v); setUrlDraft(sheetsUrl); }}
              title="Configure Sheets URL"
              className="p-1.5 rounded-lg glass-sm border border-white/10 hover:bg-white/10 transition-colors"
            >
              <Link className="w-3 h-3 text-zinc-400" />
            </button>
          </div>
        </div>

        {/* Error */}
        {sheetsError && (
          <div className="mb-2 px-2 py-1.5 rounded-lg bg-neon-red/10 border border-neon-red/30">
            <p className="text-[10px] text-neon-red">{sheetsError}</p>
          </div>
        )}

        {/* URL input */}
        {showUrlInput && (
          <div className="mb-3 flex gap-2 animate-fade-in-up">
            <input
              id="sheets-url-input"
              type="url"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              placeholder="Paste Google Sheets CSV URL..."
              className="flex-1 bg-black/40 border border-white/20 rounded-lg px-2 py-1.5 text-[10px] font-mono text-zinc-200 placeholder-zinc-600 outline-none focus:border-neon-blue/50"
            />
            <button
              onClick={handleSync}
              className="px-2 py-1 rounded-lg bg-neon-blue/20 border border-neon-blue/30 text-neon-blue text-[10px] font-bold hover:bg-neon-blue/30 transition-colors"
            >
              Load
            </button>
          </div>
        )}

        {/* Week slider */}
        <input
          id="timeline-slider"
          type="range"
          min="1"
          max={MAX_WEEK}
          value={currentWeek}
          onChange={(e) => setCurrentWeek(parseInt(e.target.value))}
          className="w-full mb-1"
          aria-label="Timeline week"
        />
        <div className="flex justify-between text-[9px] text-zinc-500 font-mono mb-3">
          {[1, 3, 6, 9, 12].map((w) => (
            <button
              key={w}
              onClick={() => setCurrentWeek(w)}
              className={`hover:text-zinc-200 transition-colors ${currentWeek === w ? 'text-neon-blue' : ''}`}
            >
              W{w}
            </button>
          ))}
        </div>

        {/* Active phase info */}
        {phaseInfo ? (
          <div className="bg-black/30 rounded-xl p-3 border border-white/5">
            <h4 className="text-[9px] uppercase text-zinc-500 font-bold tracking-widest mb-2">Active Phase</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              <div>
                <p className="text-[8px] text-zinc-500 uppercase tracking-widest">Start</p>
                <p className="text-xs font-mono text-neon-green">{phaseInfo.startDate}</p>
              </div>
              <div>
                <p className="text-[8px] text-zinc-500 uppercase tracking-widest">End</p>
                <p className="text-xs font-mono text-neon-yellow">{phaseInfo.endDate}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[8px] text-zinc-500 uppercase tracking-widest">Duration</p>
                <p className="text-xs font-mono text-white">{phaseInfo.durationDays} days</p>
              </div>
            </div>

            {/* Mini component list for this week */}
            <div className="mt-2 space-y-1">
              {phaseInfo.components.map((c) => (
                <div key={c.id} className="flex items-center gap-1.5 text-[9px]">
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    c.status === 'COMPLETED'   ? 'bg-neon-green'  :
                    c.status === 'IN-PROGRESS' ? 'bg-neon-yellow' : 'bg-neon-red'
                  }`} />
                  <span className="text-zinc-400 truncate">{c.name}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-black/20 rounded-xl p-3 border border-white/5 text-center">
            <p className="text-[10px] text-zinc-500">No components scheduled for Week {currentWeek}</p>
          </div>
        )}
      </div>
    </div>
  );
};
