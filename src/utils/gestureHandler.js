/**
 * gestureHandler.js
 * Pinch-to-scale and drag-to-rotate using delta-based updates.
 *
 * Using delta (change per event frame) instead of offset (cumulative from
 * gesture start) means gesture cancels / restarts don't cause snapping —
 * each event just adds a tiny increment to the current value.
 */
import { useGesture } from '@use-gesture/react';
import { useAppStore } from '../store';

const MIN_SCALE = 0.005;
const MAX_SCALE = 0.5;
const BASE_SCALE = 0.05; // The initial scale from store.js

// Smoothing factor for pinch — lower = smoother but slower response
const ROTATE_SENSITIVITY = 0.007;

export function usePinchRotate(ref) {
  const setModelScale    = useAppStore((s) => s.setModelScale);
  const setModelRotation = useAppStore((s) => s.setModelRotation);

  useGesture(
    {
      // ── Pinch to scale ──────────────────────────────────────────
      onPinch: ({ offset: [s], canceled }) => {
        if (canceled) return;
        // @use-gesture natively tracks the cumulative scale ratio in offset[0] (starts at 1)
        setModelScale(BASE_SCALE * s);
      },

      // ── Single-finger drag to rotate ─────────────────────────────
      onDrag: ({ delta: [dx], touches, canceled }) => {
        if (canceled) return;
        // Ignore multi-touch drags (those are handled by pinch)
        if (touches > 1) return;
        const current = useAppStore.getState().modelRotation;
        setModelRotation(current + dx * ROTATE_SENSITIVITY);
      },
    },
    {
      target: ref,
      drag: {
        filterTaps: true,
        pointer: { touch: true },
        threshold: 4, // px of movement before drag fires, avoids tap conflicts
      },
      pinch: {
        rubberband: false, // disable rubberband so there's no snap-back
        threshold: 5,
        // scaleBounds clamps the internal state so it doesn't get stuck if user over-pinches
        scaleBounds: { min: MIN_SCALE / BASE_SCALE, max: MAX_SCALE / BASE_SCALE },
      },
      eventOptions: { passive: false },
    }
  );
}
