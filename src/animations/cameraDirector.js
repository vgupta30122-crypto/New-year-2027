import * as THREE from 'three';

/**
 * Computes the target camera position and lookAt target for each scene,
 * delivering Hollywood-grade dolly, orbit, and tunnel tracking moves.
 */
export function getCameraShot(sceneId, progress, elapsed, pointer, portalActivating) {
  const pos = new THREE.Vector3();
  const target = new THREE.Vector3();
  const px = pointer.x * 1.15;
  const py = pointer.y * 0.65;
  let shake = 0;

  switch (sceneId) {
    case 'universe': {
      // Slow sweeping dolly forward toward the distant spiral galaxy
      const z = THREE.MathUtils.lerp(22, 6, progress);
      const x = Math.sin(elapsed * 0.14) * 2.2 + px;
      const y = Math.cos(elapsed * 0.12) * 0.9 + 0.5 + py;
      pos.set(x, y, z);
      target.set(px * 0.3, py * 0.25 + 0.4, -30);
      break;
    }

    case 'portal': {
      if (portalActivating) {
        // Dramatic dive directly into the swirling portal vortex with camera shake!
        pos.set(Math.sin(elapsed * 22) * 0.22, Math.cos(elapsed * 25) * 0.18, 0.2);
        target.set(0, 0.1, -20);
        shake = 0.26;
      } else {
        pos.set(Math.sin(elapsed * 0.22) * 1.1 + px * 0.9, Math.cos(elapsed * 0.18) * 0.5 + py * 0.5, 17.8);
        target.set(0, 0.15, 0);
      }
      break;
    }

    case 'memories': {
      // Graceful forward glide through the 2026 memory corridor down to dissolving 2026
      const z = THREE.MathUtils.lerp(2.5, -72.5, progress);
      const x = Math.sin(progress * Math.PI * 3.5) * 1.1 + px * 0.6;
      const y = Math.cos(progress * Math.PI * 2.5) * 0.55 + 0.2 + py * 0.4;
      pos.set(x, y, z);
      target.set(x * 0.25, y * 0.25, z - 16);
      break;
    }

    case 'countdown': {
      const z = 20.4 + Math.sin(elapsed * 0.25) * 0.6;
      pos.set(Math.sin(elapsed * 0.2) * 1.6 + px * 0.85, Math.cos(elapsed * 0.18) * 0.55 + py * 0.5, z);
      target.set(0, 0.05, 0);
      break;
    }

    case 'reveal': {
      // Start far back in darkness, push forward heroically as giant gold 2027 emerges
      const z = THREE.MathUtils.lerp(21, 10.6, Math.min(1, progress * 1.45));
      pos.set(Math.sin(elapsed * 0.22) * 1.4 + px * 1.1, Math.cos(elapsed * 0.19) * 0.45 + 0.2 + py * 0.6, z);
      target.set(0, 0.15, 0);
      break;
    }

    case 'newworld': {
      // Sweeping cinematic flight across the glowing valley toward the sunrise
      const z = THREE.MathUtils.lerp(10, -24, progress);
      const y = THREE.MathUtils.lerp(5.2, 8.8, progress) + Math.sin(elapsed * 0.3) * 0.35 + py * 0.5;
      const x = Math.sin(progress * Math.PI * 1.8) * 3.2 + px * 1.2;
      pos.set(x, y, z);
      target.set(Math.sin(z * 0.045) * 2.5, 4.5, z - 36);
      break;
    }

    case 'finale': {
      pos.set(Math.sin(elapsed * 0.16) * 2.4 + px * 1.3, 8.6 + Math.cos(elapsed * 0.18) * 0.45 + py * 0.55, 8.5);
      target.set(0, 10.4, -26);
      break;
    }

    default:
      pos.set(0, 0, 15);
      target.set(0, 0, 0);
  }

  return { pos, target, shake };
}
