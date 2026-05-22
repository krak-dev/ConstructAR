import React, { useEffect, useRef } from 'react';

/**
 * CameraFeed — renders back-camera video as a full-bleed background.
 * Handles permission errors gracefully with a user-facing message.
 */
export const CameraFeed = ({ className = '' }) => {
  const videoRef = useRef(null);
  const [error, setError] = React.useState(null);

  useEffect(() => {
    let stream = null;

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error('CameraFeed: unable to access camera', err);
        setError(err.name === 'NotAllowedError'
          ? 'Camera permission denied. Please allow camera access and refresh.'
          : 'Camera unavailable on this device.');
      }
    };

    start();

    return () => {
      // Proper cleanup for React 19 Strict Mode double-invocation
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, []);

  if (error) {
    return (
      <div className={`absolute inset-0 flex items-center justify-center bg-zinc-950 ${className}`}>
        <div className="glass px-6 py-5 text-center mx-4 max-w-xs">
          <div className="text-neon-red text-3xl mb-3">📷</div>
          <p className="text-zinc-300 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      autoPlay
      muted
      playsInline
      className={`absolute inset-0 w-full h-full object-cover ${className}`}
    />
  );
};
