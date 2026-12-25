// Backwards-compatible facade forwarding all legacy AudioEngine calls to the
// centralized AudioManager so existing imports keep working cleanly.

import { audioManager } from './AudioManager.js';

export const audioEngine = {
  init: () => audioManager.start(),
  start: () => audioManager.start(),
  setMuted: (muted) => audioManager.setMuted(muted),
  toggleMute: () => audioManager.toggleMute(),
  playTransition: (sceneId) => audioManager.playTransition(sceneId),
  playPortalActivate: () => audioManager.playPortalActivate(),
  playCountdownTick: (isFinalTen) => audioManager.playCountdownTick(isFinalTen),
  playRevealBoom: () => audioManager.playRevealBoom(),
  playFireworkBurst: (intensity, position) => audioManager.playFireworkBurst(intensity, position),
};

export { audioManager };
