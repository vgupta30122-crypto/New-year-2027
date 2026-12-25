// 3D Spatial Audio helpers built on Web Audio API PannerNode + AudioListener,
// synced directly to the active Three.js camera without extra duplicate AudioContexts.

import * as THREE from 'three';

const _forward = new THREE.Vector3();
const _up = new THREE.Vector3();
const _pos = new THREE.Vector3();

class SpatialAudioController {
  constructor() {
    this.enabled = true;
    this.hasUpdatedListener = false;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  syncListenerFromCamera(ctx, camera) {
    if (!ctx || !camera || ctx.state !== 'running') return;
    const listener = ctx.listener;
    if (!listener) return;

    camera.getWorldPosition(_pos);
    camera.getWorldDirection(_forward);
    _up.copy(camera.up).applyQuaternion(camera.quaternion).normalize();

    const now = ctx.currentTime;
    if (listener.positionX) {
      // Modern AudioParam API (Chrome, Edge, Firefox, Safari 14.1+)
      if (this.hasUpdatedListener) {
        listener.positionX.setTargetAtTime(_pos.x, now, 0.04);
        listener.positionY.setTargetAtTime(_pos.y, now, 0.04);
        listener.positionZ.setTargetAtTime(_pos.z, now, 0.04);
        listener.forwardX.setTargetAtTime(_forward.x, now, 0.04);
        listener.forwardY.setTargetAtTime(_forward.y, now, 0.04);
        listener.forwardZ.setTargetAtTime(_forward.z, now, 0.04);
        listener.upX.setTargetAtTime(_up.x, now, 0.04);
        listener.upY.setTargetAtTime(_up.y, now, 0.04);
        listener.upZ.setTargetAtTime(_up.z, now, 0.04);
      } else {
        listener.positionX.value = _pos.x;
        listener.positionY.value = _pos.y;
        listener.positionZ.value = _pos.z;
        listener.forwardX.value = _forward.x;
        listener.forwardY.value = _forward.y;
        listener.forwardZ.value = _forward.z;
        listener.upX.value = _up.x;
        listener.upY.value = _up.y;
        listener.upZ.value = _up.z;
        this.hasUpdatedListener = true;
      }
    } else if (listener.setPosition && listener.setOrientation) {
      // Legacy fallback for older mobile browsers
      try {
        listener.setPosition(_pos.x, _pos.y, _pos.z);
        listener.setOrientation(_forward.x, _forward.y, _forward.z, _up.x, _up.y, _up.z);
        this.hasUpdatedListener = true;
      } catch {
        // Ignore unsupported listener methods
      }
    }
  }

  createPanner(ctx, position = [0, 0, 0], options = {}) {
    if (!ctx || !this.enabled || !ctx.createPanner) return null;
    try {
      const panner = ctx.createPanner();
      // equalpower is lighter & cleaner than HRTF for ambient/cinematic sources on mobile
      panner.panningModel = options.panningModel || 'equalpower';
      panner.distanceModel = options.distanceModel || 'inverse';
      panner.refDistance = options.refDistance ?? 6;
      panner.maxDistance = options.maxDistance ?? 120;
      panner.rolloffFactor = options.rolloffFactor ?? 0.65;

      const [x = 0, y = 0, z = 0] = Array.isArray(position)
        ? position
        : [position?.x ?? 0, position?.y ?? 0, position?.z ?? 0];

      if (panner.positionX) {
        panner.positionX.value = x;
        panner.positionY.value = y;
        panner.positionZ.value = z;
      } else if (panner.setPosition) {
        panner.setPosition(x, y, z);
      }

      return panner;
    } catch {
      return null;
    }
  }

  updatePannerPosition(ctx, panner, position) {
    if (!ctx || !panner || !position) return;
    const [x = 0, y = 0, z = 0] = Array.isArray(position)
      ? position
      : [position.x ?? 0, position.y ?? 0, position.z ?? 0];
    const now = ctx.currentTime;
    if (panner.positionX) {
      panner.positionX.setTargetAtTime(x, now, 0.05);
      panner.positionY.setTargetAtTime(y, now, 0.05);
      panner.positionZ.setTargetAtTime(z, now, 0.05);
    } else if (panner.setPosition) {
      panner.setPosition(x, y, z);
    }
  }

  computeDistanceFactor(position, refMax = 65) {
    if (!position) return 1;
    const [x = 0, y = 0, z = 0] = Array.isArray(position)
      ? position
      : [position.x ?? 0, position.y ?? 0, position.z ?? 0];
    const dist = Math.hypot(x - _pos.x, y - _pos.y, z - _pos.z);
    return Math.max(0.22, Math.min(1, 1 - dist / (refMax * 1.65)));
  }

  connectWithOptionalSpatial(ctx, sourceNode, destination, position = null, options = {}) {
    if (!sourceNode || !destination) return null;
    if (this.enabled && position) {
      const panner = this.createPanner(ctx, position, options);
      if (panner) {
        sourceNode.connect(panner);
        panner.connect(destination);
        return panner;
      }
    }
    sourceNode.connect(destination);
    return null;
  }
}

export const spatialAudio = new SpatialAudioController();
