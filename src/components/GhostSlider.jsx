import React from 'react';
import { useAppStore } from '../store';

/**
 * GhostSlider — controls global mesh transparency.
 * Vertical on tablet/desktop (left edge), horizontal mini-bar on mobile portrait.
 */
export const GhostSlider = () => {
  const { ghostOpacity, setGhostOpacity } = useAppStore();
  const pct = Math.round(ghostOpacity * 100);

  return (
    <>
      {/* ── DESKTOP / LANDSCAPE: vertical left-side slider ── */}
      <div className="ghost-slider-vertical pointer-events-auto">
        <div className="flex flex-col items-center gap-2">
          {/* Eye icon top */}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#00d4ff" strokeWidth="2" opacity="0.8">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>

          <div className="ghost-track">
            <input
              id="ghost-slider"
              type="range"
              min="0"
              max="100"
              value={pct}
              onChange={(e) => setGhostOpacity(parseInt(e.target.value) / 100)}
              className="ghost-range-vertical"
              aria-label="Model opacity"
            />
          </div>

          {/* X-ray icon bottom */}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2" opacity="0.8">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <line x1="12" y1="8" x2="12" y2="16"/>
            <line x1="8" y1="12" x2="16" y2="12"/>
          </svg>

          <span className="text-[9px] font-mono text-zinc-400">{pct}%</span>
        </div>
      </div>

      {/* ── MOBILE PORTRAIT: horizontal compact bar ── */}
      <div className="ghost-slider-horizontal pointer-events-auto">
        <div className="glass-sm px-3 py-1.5 flex items-center gap-2 w-full">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#00d4ff" strokeWidth="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
          <input
            type="range" min="0" max="100" value={pct}
            onChange={(e) => setGhostOpacity(parseInt(e.target.value) / 100)}
            className="flex-1 h-1"
            aria-label="Model opacity"
          />
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <line x1="12" y1="8" x2="12" y2="16"/>
            <line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
          <span className="text-[9px] font-mono text-neon-blue w-7 text-right">{pct}%</span>
        </div>
      </div>
    </>
  );
};
