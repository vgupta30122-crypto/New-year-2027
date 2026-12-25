// Smooth gain transitions, music ducking, and deduplication guards
// so scrolling back & forth or rapid state updates never stack duplicate cues.

export class AudioTransitions {
  constructor() {
    this.cooldowns = new Map();
    this.firedOnceKeys = new Set();
  }

  canTrigger(key, cooldownMs = 350) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (this.cooldowns.has(key)) {
      const last = this.cooldowns.get(key);
      if (now - last < cooldownMs) return false;
    }
    this.cooldowns.set(key, now);
    return true;
  }

  canFireOnce(key) {
    if (this.firedOnceKeys.has(key)) return false;
    this.firedOnceKeys.add(key);
    return true;
  }

  resetOncePrefix(prefix) {
    for (const key of this.firedOnceKeys) {
      if (key.startsWith(prefix)) this.firedOnceKeys.delete(key);
    }
  }

  clearAll() {
    this.cooldowns.clear();
    this.firedOnceKeys.clear();
  }

  rampGain(ctx, gainParam, target, timeConstant = 0.25) {
    if (!ctx || !gainParam) return;
    const now = ctx.currentTime;
    const safeTarget = Math.max(0.0001, target);
    gainParam.cancelScheduledValues(now);
    gainParam.setTargetAtTime(safeTarget, now, timeConstant);
  }

  duck(ctx, duckGainNode, depth = 0.42, attackSec = 0.14, holdSec = 0.8, releaseSec = 1.6) {
    if (!ctx || !duckGainNode) return;
    const now = ctx.currentTime;
    const param = duckGainNode.gain;
    param.cancelScheduledValues(now);
    param.setValueAtTime(Math.max(0.05, param.value), now);
    param.linearRampToValueAtTime(Math.max(0.05, depth), now + attackSec);
    param.setValueAtTime(Math.max(0.05, depth), now + attackSec + holdSec);
    param.linearRampToValueAtTime(1.0, now + attackSec + holdSec + releaseSec);
  }
}

export const audioTransitions = new AudioTransitions();
