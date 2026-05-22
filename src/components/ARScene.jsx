import React, { useRef, useEffect, useCallback, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { XR, createXRStore, useXR } from '@react-three/xr';
import { Environment, OrbitControls } from '@react-three/drei';
import { useAppStore } from '../store';
import { BuildingModel } from './BuildingModel';
import { CameraFeed } from './CameraFeed';
import { usePinchRotate } from '../utils/gestureHandler';

// Singleton XR store — configured for immersive-ar with hit-test
const xrStore = createXRStore({
  emulateSpace: false,
});

/* ─── Error Boundary ─────────────────────────────────────────────────────── */
class ThreeErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(err) { console.error('Three.js error:', err); }
  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/80">
          <div className="glass px-6 py-5 text-center mx-4 max-w-xs">
            <p className="text-neon-red font-bold mb-1">3D Scene Error</p>
            <p className="text-zinc-400 text-sm">The 3D renderer encountered an error. Try refreshing.</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ─── XR Session Sync ────────────────────────────────────────────────────── */
function XRSessionSync({ onPresentingChange }) {
  const isPresenting = useXR((s) => s.isPresenting);
  const setArMode = useAppStore((s) => s.setArMode);

  useEffect(() => {
    setArMode(isPresenting);
    onPresentingChange?.(isPresenting);
  }, [isPresenting, setArMode, onPresentingChange]);

  return null;
}

/* ─── Hit-Test Reticle ───────────────────────────────────────────────────── */
function HitTestReticle({ onPlace }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} onClick={onPlace}>
      <ringGeometry args={[0.04, 0.06, 32]} />
      <meshBasicMaterial color="#00d4ff" transparent opacity={0.85} />
    </mesh>
  );
}

/* ─── Inner Scene Contents ───────────────────────────────────────────────── */
function SceneContents({ xrSupported, onPresentingChange }) {
  const { placementConfirmed, setPlacementConfirmed, modelPosition, setModelPosition } = useAppStore();

  const handlePlace = useCallback((e) => {
    e.stopPropagation();
    if (!placementConfirmed) {
      setModelPosition([e.point.x, e.point.y, e.point.z]);
      setPlacementConfirmed(true);
    }
  }, [placementConfirmed, setPlacementConfirmed, setModelPosition]);

  return (
    <>
      {xrSupported && <XRSessionSync onPresentingChange={onPresentingChange} />}
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={1.2} castShadow />
      <Environment preset="city" />

      {/* Invisible ground plane for desktop hit-testing / click-to-place */}
      {!xrSupported && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} onClick={handlePlace} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial transparent opacity={0} />
        </mesh>
      )}

      {/* Placement reticle */}
      {!placementConfirmed && (
        <HitTestReticle onPlace={handlePlace} />
      )}

      {/* Building model */}
      {placementConfirmed && (
        <BuildingModel position={modelPosition} />
      )}

      {/* Orbit controls for desktop */}
      {!xrSupported && <OrbitControls makeDefault enablePan={false} />}
    </>
  );
}

/* ─── Main ARScene ───────────────────────────────────────────────────────── */
export const ARScene = () => {
  const containerRef = useRef(null);
  const xrSupported = !!window.navigator.xr;
  const { setArMode } = useAppStore();

  // Track whether WebXR session is actively presenting
  // When presenting, the XR compositor provides camera passthrough —
  // our CameraFeed <video> element must be hidden or it fights the compositor
  // causing a black screen.
  const [xrPresenting, setXrPresenting] = useState(false);

  // On desktop (no WebXR), mark arMode true immediately
  useEffect(() => {
    if (!xrSupported) setArMode(true);
  }, [xrSupported, setArMode]);

  // Subscribe to xrStore directly for instant sync (before React re-render)
  useEffect(() => {
    if (!xrSupported) return;
    const unsub = xrStore.subscribe((state) => {
      setXrPresenting(!!state.session);
    });
    return unsub;
  }, [xrSupported]);

  // Pinch-to-zoom + drag-to-rotate on the canvas container
  usePinchRotate(containerRef);

  const handleRecalibrate = async () => {
    try {
      await xrStore.exitAR?.();
      setTimeout(() => xrStore.enterAR?.(), 400);
    } catch (e) {
      console.warn('Recalibrate failed:', e);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full h-full" style={{ touchAction: 'none' }}>

      {/* Camera background — shown ONLY when not in a live XR session.
          During XR, the device compositor handles camera passthrough natively.
          Leaving this visible during XR causes the black screen. */}
      {!xrPresenting && <CameraFeed />}

      {/* Three.js canvas — always transparent so XR passthrough shows through */}
      <ThreeErrorBoundary>
        <Canvas
          gl={{ alpha: true, antialias: true }}
          style={{ position: 'absolute', inset: 0, background: 'transparent' }}
          camera={{ position: [0, 0.3, 0.8], fov: 60 }}
          shadows
        >
          {xrSupported ? (
            <XR store={xrStore}>
              <SceneContents
                xrSupported={true}
                onPresentingChange={setXrPresenting}
              />
            </XR>
          ) : (
            <SceneContents xrSupported={false} />
          )}
        </Canvas>
      </ThreeErrorBoundary>

      {/* Enter AR button — immediately hides CameraFeed on click */}
      {xrSupported && !xrPresenting && (
        <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 60 }}>
          <button
            id="enter-ar-btn"
            onClick={async () => {
              setXrPresenting(true); // Hide CameraFeed IMMEDIATELY before session starts
              try {
                await xrStore.enterAR();
              } catch (e) {
                console.warn('Enter AR failed:', e);
                setXrPresenting(false); // Restore camera feed if session fails
              }
            }}
            className="glass-sm px-3 py-2 text-xs font-semibold text-white uppercase tracking-wider neon-glow hover:bg-white/10 transition-colors"
          >
            Enter AR
          </button>
        </div>
      )}

      {/* Recalibrate — visible only during active AR session */}
      {xrSupported && xrPresenting && (
        <div style={{ position: 'absolute', bottom: 90, right: 16, zIndex: 60 }}>
          <button
            id="recalibrate-btn"
            onClick={handleRecalibrate}
            title="Reset AR tracking"
            className="glass-sm px-3 py-2 text-[10px] font-bold text-neon-blue uppercase tracking-widest border border-neon-blue/30 hover:bg-white/10 transition-colors flex items-center gap-1.5"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
              <path d="M3 3v5h5"/>
            </svg>
            Recalibrate
          </button>
        </div>
      )}
    </div>
  );
};
