import { useEffect, useState } from 'react';

function detectWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function useDeviceCapabilities() {
  const [caps, setCaps] = useState(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 820;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return {
      webglSupported: typeof document !== 'undefined' ? detectWebGL() : true,
      isMobile,
      prefersReducedMotion: Boolean(prefersReducedMotion),
      lowQuality: isMobile,
    };
  });

  useEffect(() => {
    const handleResize = () => {
      setCaps((prev) => ({
        ...prev,
        isMobile: window.innerWidth < 820,
      }));
    };
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const handleMotion = (e) => {
      setCaps((prev) => ({ ...prev, prefersReducedMotion: e.matches }));
    };

    window.addEventListener('resize', handleResize);
    mq?.addEventListener?.('change', handleMotion);
    return () => {
      window.removeEventListener('resize', handleResize);
      mq?.removeEventListener?.('change', handleMotion);
    };
  }, []);

  const toggleQuality = () => {
    setCaps((prev) => ({ ...prev, lowQuality: !prev.lowQuality }));
  };

  return { ...caps, toggleQuality };
}
