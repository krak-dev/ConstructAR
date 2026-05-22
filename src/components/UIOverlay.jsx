import React from 'react';
import { useAppStore } from '../store';
import { Crosshair, Search, BarChart3, Clock } from 'lucide-react';

import { GhostSlider }   from './GhostSlider';
import { LayerToggles }  from './LayerToggles';
import { InspectPanel }  from './InspectPanel';
import { ProgressPanel } from './ProgressPanel';
import { TimelinePanel } from './TimelinePanel';

/* ─── Nav Bar Item ──────────────────────────────────────────────────────── */
const NavBarItem = ({ active, icon: Icon, label, onClick, id }) => (
  <button
    id={id}
    onClick={onClick}
    style={{ minWidth: 0 }}
    className={`flex flex-col items-center justify-center py-2 px-2 flex-1 rounded-xl transition-all duration-300 ${
      active
        ? 'bg-white/10 shadow-[0_0_15px_rgba(0,212,255,0.3)] border border-neon-blue/30'
        : 'hover:bg-white/5 opacity-50 hover:opacity-100 border border-transparent'
    }`}
  >
    <Icon
      className={`w-5 h-5 mb-0.5 ${active ? 'text-neon-blue drop-shadow-[0_0_8px_rgba(0,212,255,0.8)]' : 'text-white'}`}
    />
    <span className={`text-[9px] font-bold tracking-wider uppercase leading-none ${active ? 'text-neon-blue' : 'text-white'}`}>
      {label}
    </span>
  </button>
);

/* ─── Placement Instructions ─────────────────────────────────────────────── */
const PlacementInstructions = () => (
  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
    <div className="glass px-6 py-5 flex flex-col items-center animate-fade-in-up shadow-[0_0_30px_rgba(0,212,255,0.1)] mx-4">
      <Crosshair className="w-10 h-10 text-neon-blue mb-3 animate-[pulse_2s_ease-in-out_infinite]" />
      <h2 className="text-xl font-bold mb-1">Scan Floor</h2>
      <p className="text-zinc-400 text-sm text-center max-w-[220px]">
        Point camera at a flat surface and tap to anchor the 3D model.
      </p>
    </div>
  </div>
);

/* ─── Main UIOverlay ─────────────────────────────────────────────────────── */
export const UIOverlay = () => {
  const {
    activeMode,
    setActiveMode,
    placementConfirmed,
  } = useAppStore();

  return (
    <div className="absolute inset-0 pointer-events-none z-50 flex flex-col justify-between">

      {/* ── TOP HEADER ─────────────────────────────────────────────── */}
      <header className="w-full px-4 pt-4 pb-2 flex justify-between items-start">
        <div className="glass-sm px-3 py-2 pointer-events-auto">
          <h1 className="text-lg font-bold tracking-widest text-white">
            CONSTRUCT<span className="text-neon-blue">AR</span>
          </h1>
          <p className="text-[9px] text-neon-blue font-mono uppercase tracking-widest opacity-80">
            {activeMode} MODE
          </p>
        </div>
      </header>

      {/* ── MIDDLE CONTENT ─────────────────────────────────────────── */}
      <div className="flex-1 w-full relative min-h-0">

        {/* Always-visible: Ghost Slider (left) */}
        <GhostSlider />

        {/* Always-visible: Layer Toggles (top-right) */}
        <div className="absolute top-0 right-4 left-4 sm:left-auto pointer-events-auto">
          <LayerToggles />
        </div>

        {/* PLACEMENT mode */}
        {activeMode === 'PLACEMENT' && !placementConfirmed && (
          <PlacementInstructions />
        )}
        {activeMode === 'PLACEMENT' && placementConfirmed && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none">
            <div className="glass-sm px-4 py-2 animate-fade-in-up">
              <p className="text-xs text-neon-green font-mono text-center">✓ Model Placed — Pinch to scale · Drag to rotate</p>
            </div>
          </div>
        )}

        {/* INSPECT mode */}
        {activeMode === 'INSPECT' && (
          <div className="inspect-panel-wrapper">
            <InspectPanel />
          </div>
        )}

        {/* PROGRESS mode */}
        {activeMode === 'PROGRESS' && (
          <div className="progress-panel-wrapper">
            <ProgressPanel />
          </div>
        )}
      </div>

      {/* ── TIMELINE (sits just above nav bar) ────────────────────── */}
      {activeMode === 'TIMELINE' && (
        <div className="w-full px-3 pb-2 pointer-events-auto">
          <TimelinePanel />
        </div>
      )}

      {/* ── BOTTOM NAVIGATION ──────────────────────────────────────── */}
      <div
        className="pointer-events-auto w-full"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 8px)' }}
      >
        <div className="mx-3 mb-2 glass-sm px-2 py-2 flex items-center gap-1 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          <NavBarItem id="nav-place"    active={activeMode === 'PLACEMENT'} icon={Crosshair} label="Place"    onClick={() => setActiveMode('PLACEMENT')} />
          <NavBarItem id="nav-inspect"  active={activeMode === 'INSPECT'}   icon={Search}    label="Inspect"  onClick={() => setActiveMode('INSPECT')} />
          <NavBarItem id="nav-progress" active={activeMode === 'PROGRESS'}  icon={BarChart3} label="Progress" onClick={() => setActiveMode('PROGRESS')} />
          <NavBarItem id="nav-timeline" active={activeMode === 'TIMELINE'}  icon={Clock}     label="Timeline" onClick={() => setActiveMode('TIMELINE')} />
        </div>
      </div>

    </div>
  );
};
