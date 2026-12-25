import * as THREE from 'three';

const cache = new Map();

/**
 * Generates a soft, silky radial-glow CanvasTexture so WebGL particles
 * and volumetric lens flares never render as hard-edged squares or rectangles.
 */
export function getSoftGlowTexture(key = 'default', stops = null) {
  if (cache.has(key)) return cache.get(key);

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);

  if (stops && stops.length) {
    stops.forEach(([offset, color]) => grad.addColorStop(offset, color));
  } else {
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.22, 'rgba(255, 246, 214, 0.85)');
    grad.addColorStop(0.55, 'rgba(255, 224, 148, 0.25)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

export function getGoldFlareTexture() {
  return getSoftGlowTexture('gold-flare', [
    [0.0, 'rgba(255, 248, 220, 0.95)'],
    [0.18, 'rgba(255, 214, 102, 0.65)'],
    [0.45, 'rgba(214, 130, 32, 0.22)'],
    [0.75, 'rgba(130, 56, 160, 0.06)'],
    [1.0, 'rgba(0, 0, 0, 0.0)'],
  ]);
}

export function getGalaxyCoreTexture() {
  return getSoftGlowTexture('galaxy-core', [
    [0.0, 'rgba(255, 252, 238, 1.0)'],
    [0.15, 'rgba(255, 228, 158, 0.82)'],
    [0.36, 'rgba(176, 110, 255, 0.36)'],
    [0.68, 'rgba(65, 92, 220, 0.09)'],
    [1.0, 'rgba(0, 0, 0, 0.0)'],
  ]);
}
