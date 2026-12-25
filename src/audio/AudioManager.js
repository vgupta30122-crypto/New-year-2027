// Centralized Hollywood-grade Cinematic & Spatial Audio Manager for BEYOND 2026 — HELLO 2027.
// Hybrid architecture:
//   - Automatically preloads & lazy-loads licensed WAV/MP3/OGG files listed in AudioAssets.js
//     whenever `available: true` and `src` is provided.
//   - Gracefully runs a multi-layered, scoring-stage procedural Web Audio fallback through
//     convolution hall reverb, pink/brown noise sculpting, stereo detuning, and dynamics
//     compression so there are ZERO broken files, ZERO 404 errors, and rich film-score sound.

import { AUDIO_ASSETS, SCENE_AUDIO_PROFILES, getAvailableAssets, getMissingAssetsList } from './AudioAssets.js';
import { audioContextEngine } from './AudioContext.js';
import { createAudioSettingsStore } from './AudioSettings.js';
import { audioTransitions } from './AudioTransitions.js';
import { spatialAudio } from './SpatialAudio.js';

const MEMORY_PENTATONIC = [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99];

class AudioManager {
  constructor() {
    this.settingsStore = createAudioSettingsStore();
    this.initialized = false;
    this.hasEntered = false;
    this.currentSceneId = 'universe';
    this.currentProfile = SCENE_AUDIO_PROFILES.universe;
    this.stateListeners = new Set();

    // Decoded AudioBuffer cache for verified files marked available in AudioAssets.js
    this.bufferCache = new Map();
    this.loadingAssets = new Set();
    this.failedAssets = new Set();
    this.loadingPromises = new Map();

    // Active continuous scene bed handles (stopped & cleaned up cleanly on scene change / dispose)
    this.activePad = null;
    this.activeAmbience = null;
    this.activeMusicSource = null;
    this.activeAmbientSource = null;
    this.arpTimer = null;
    this.arpStep = 0;

    // Spatial portal hum node (only active in Scene 2: portal)
    this.portalHum = null;

    // Throttle firework bursts so audio stays cinematic and never clips
    this.activeFireworkCount = 0;
    this.maxConcurrentFireworks = 3;

    // Sync spatial toggle with SpatialAudio helper
    spatialAudio.setEnabled(this.settingsStore.get().spatialEnabled);
  }

  getState() {
    const s = this.settingsStore.get();
    return {
      ...s,
      initialized: this.initialized,
      hasEntered: this.hasEntered,
      currentSceneId: this.currentSceneId,
      isAudible: s.enabled && !s.muted && s.masterVolume > 0.001,
      missingAssetsCount: getMissingAssetsList().length,
      supported: audioContextEngine.isSupported(),
    };
  }

  subscribe(listener) {
    this.stateListeners.add(listener);
    const unsubStore = this.settingsStore.subscribe(() => listener(this.getState()));
    return () => {
      this.stateListeners.delete(listener);
      unsubStore();
    };
  }

  _emitState() {
    const snapshot = this.getState();
    this.stateListeners.forEach((fn) => {
      try {
        fn(snapshot);
      } catch {
        // Isolate subscriber errors
      }
    });
  }

  // --- INITIALIZATION & BROWSER AUTOPLAY GATING ---

  async enterWithSound(initialSceneId = 'universe') {
    this.hasEntered = true;
    this.currentSceneId = initialSceneId || this.currentSceneId;
    this.settingsStore.update({ enabled: true, silentMode: false, muted: false });
    const ok = await this.start();
    if (ok) {
      this.playWorldEnter(this.currentSceneId, { subtle: true });
    }
    this._emitState();
    return ok;
  }

  enterSilently(initialSceneId = 'universe') {
    this.hasEntered = true;
    this.currentSceneId = initialSceneId || this.currentSceneId;
    this.settingsStore.update({ enabled: false, silentMode: true, muted: true });
    this._applyBusVolumes(true);
    this._emitState();
  }

  async start() {
    const unlocked = await audioContextEngine.unlock();
    if (!unlocked) {
      this.settingsStore.update({ enabled: false });
      this._emitState();
      return false;
    }

    this.initialized = true;
    this.settingsStore.update({ enabled: true, silentMode: false });
    this._applyBusVolumes(false);

    // Preload only available essential audio assets (never triggers 404s)
    this.preloadEssentialAssets();

    // Start the active scene's soundscape if not already playing
    if (!this.activePad && !this.activeMusicSource) {
      this.setScene(this.currentSceneId, { force: true, playTransitionCue: false });
    }

    this._emitState();
    return true;
  }

  // Backwards-compatible alias for legacy AudioEngine.start()
  async toggleMute() {
    const s = this.settingsStore.get();
    if (!this.initialized || !s.enabled) {
      const ok = await this.start();
      if (ok) {
        this.settingsStore.update({ muted: false });
        this._applyBusVolumes(false);
        this._emitState();
      }
      return !ok;
    }
    const nextMuted = !s.muted;
    this.settingsStore.update({ muted: nextMuted });
    this._applyBusVolumes(false);
    this._emitState();
    return nextMuted;
  }

  setMuted(muted) {
    this.settingsStore.update({ muted: Boolean(muted) });
    this._applyBusVolumes(false);
    this._emitState();
  }

  async setEnabled(enabled) {
    if (enabled) {
      this.hasEntered = true;
      const ok = await this.start();
      if (ok) this.setMuted(false);
      return ok;
    }
    this.settingsStore.update({ enabled: false });
    this._applyBusVolumes(false);
    this.stopPortalHum();
    this._emitState();
    return false;
  }

  setVolume(channel, value) {
    const keyMap = {
      master: 'masterVolume',
      music: 'musicVolume',
      sfx: 'sfxVolume',
      ambient: 'ambientVolume',
    };
    const key = keyMap[channel];
    if (!key) return;
    this.settingsStore.update({ [key]: value });
    this._applyBusVolumes(false);
  }

  setSpatialEnabled(enabled) {
    spatialAudio.setEnabled(enabled);
    this.settingsStore.update({ spatialEnabled: Boolean(enabled) });
    this._emitState();
  }

  getWaveformBars(count = 5) {
    if (!this.getState().isAudible) {
      return new Array(count).fill(0.14);
    }
    return audioContextEngine.getWaveformBars(count);
  }

  _applyBusVolumes(immediate = false) {
    const ctx = audioContextEngine.ctx;
    if (!ctx) return;
    const s = this.settingsStore.get();
    const isAudible = s.enabled && !s.muted;
    // Master output scaled gently for warm cinematic headroom without clipping
    const masterTarget = isAudible ? Math.max(0.0001, s.masterVolume * 0.56) : 0.0001;
    const tc = immediate ? 0.02 : 0.14;

    audioTransitions.rampGain(ctx, audioContextEngine.masterGain.gain, masterTarget, tc);
    audioTransitions.rampGain(ctx, audioContextEngine.musicBus.gain, s.musicVolume * 0.85, tc);
    audioTransitions.rampGain(ctx, audioContextEngine.ambientBus.gain, s.ambientVolume * 0.72, tc);
    audioTransitions.rampGain(ctx, audioContextEngine.sfxBus.gain, s.sfxVolume * 0.92, tc);
  }

  _canPlay() {
    const ctx = audioContextEngine.ctx;
    const s = this.settingsStore.get();
    return Boolean(ctx && this.initialized && s.enabled && !s.muted && ctx.state === 'running');
  }

  // --- OPTIONAL ASSET PRELOADING & LAZY LOADING ---

  async preloadEssentialAssets() {
    const available = getAvailableAssets().filter((a) => a.preload);
    await Promise.allSettled(available.map((a) => this._loadBuffer(a.id)));
  }

  async _loadBuffer(assetId) {
    const meta = AUDIO_ASSETS[assetId];
    if (!meta || !meta.available || !meta.src) return null;
    if (this.bufferCache.has(assetId)) return this.bufferCache.get(assetId);
    if (this.failedAssets.has(assetId)) return null;
    if (this.loadingPromises.has(assetId)) return this.loadingPromises.get(assetId);

    const ctx = audioContextEngine.ensure();
    if (!ctx) return null;

    this.loadingAssets.add(assetId);
    const promise = (async () => {
      try {
        const res = await fetch(meta.src);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const arr = await res.arrayBuffer();
        const buffer = await ctx.decodeAudioData(arr);
        this.bufferCache.set(assetId, buffer);

        // Seamless live hot-swap: if the current scene is still waiting on this track,
        // smoothly crossfade from the procedural fallback into the real recording!
        if (this.initialized && this.currentProfile) {
          if (this.currentProfile.musicAsset === assetId && !this.activeMusicSource) {
            this._stopArpeggiator();
            this._fadeOutPad();
            this._startBufferedLoop('music', buffer, this.currentProfile.musicGain, audioContextEngine.musicBus);
          }
          if (this.currentProfile.ambientAsset === assetId && !this.activeAmbientSource) {
            this._fadeOutAmbience();
            this._startBufferedLoop('ambient', buffer, this.currentProfile.ambientGain, audioContextEngine.ambientBus);
          }
        }
        return buffer;
      } catch {
        this.failedAssets.add(assetId);
        return null;
      } finally {
        this.loadingAssets.delete(assetId);
        this.loadingPromises.delete(assetId);
      }
    })();

    this.loadingPromises.set(assetId, promise);
    return promise;
  }

  // --- SPATIAL LISTENER BRIDGE (called from R3F useFrame) ---

  syncListener(camera) {
    const ctx = audioContextEngine.ctx;
    if (!ctx || !this.initialized) return;
    spatialAudio.syncListenerFromCamera(ctx, camera);
  }

  // --- SCENE SOUNDSCAPE ORCHESTRATION ---

  setScene(sceneId, { force = false, playTransitionCue = true } = {}) {
    const profile = SCENE_AUDIO_PROFILES[sceneId] || SCENE_AUDIO_PROFILES.universe;
    const changed = sceneId !== this.currentSceneId;
    this.currentSceneId = profile.id;
    this.currentProfile = profile;

    if (!this.initialized) {
      this._emitState();
      return;
    }

    if (!changed && !force) return;

    // Reset per-scene once-guards when moving into a scene so intentional revisits work cleanly
    audioTransitions.resetOncePrefix(`${profile.id}:`);

    if (playTransitionCue && changed) {
      this.playTransition(profile.id);
    }

    // Lazy-load verified real audio assets for this scene (no-op if marked unavailable)
    if (profile.musicAsset) this._loadBuffer(profile.musicAsset);
    if (profile.ambientAsset) this._loadBuffer(profile.ambientAsset);
    if (profile.sfxPreload?.length) {
      profile.sfxPreload.forEach((id) => this._loadBuffer(id));
    }

    this._crossfadeToProfile(profile);

    // Spatial portal hum exists ONLY in Scene 2 (portal)
    if (profile.id === 'portal') {
      this.startPortalHum([0, 0.2, 0]);
    } else {
      this.stopPortalHum();
    }

    this._emitState();
  }

  _crossfadeToProfile(profile) {
    const ctx = audioContextEngine.ctx;
    if (!ctx) return;

    // Stop previous arpeggio motif cleanly
    this._stopArpeggiator();

    // Update reverb return balance smoothly for scene acoustics
    audioTransitions.rampGain(
      ctx,
      audioContextEngine.reverbReturn.gain,
      0.24 + (profile.reverbSend ?? 0.5) * 0.28,
      0.6
    );

    // Crossfade music bed (real buffer if loaded, otherwise scoring-stage pad)
    const realMusic = profile.musicAsset ? this.bufferCache.get(profile.musicAsset) : null;
    if (realMusic) {
      this._fadeOutPad();
      this._startBufferedLoop('music', realMusic, profile.musicGain, audioContextEngine.musicBus);
    } else {
      this._stopBufferedLoop('music');
      this._crossfadeProceduralPad(profile);
    }

    // Crossfade ambient bed (real buffer if loaded, otherwise sculpted pink/brown noise bed)
    const realAmb = profile.ambientAsset ? this.bufferCache.get(profile.ambientAsset) : null;
    if (realAmb) {
      this._fadeOutAmbience();
      this._startBufferedLoop('ambient', realAmb, profile.ambientGain, audioContextEngine.ambientBus);
    } else {
      this._stopBufferedLoop('ambient');
      this._crossfadeProceduralAmbience(profile);
    }

    // Start gentle felt-piano / crystalline motif appropriate for the scene
    if (!realMusic && profile.arpNotes?.length) {
      this._startArpeggiator(profile);
    }
  }

  _startBufferedLoop(slot, buffer, targetGain, bus) {
    const ctx = audioContextEngine.ctx;
    if (!ctx || !buffer || !bus) return;
    this._stopBufferedLoop(slot);

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    src.connect(gain);
    gain.connect(bus);
    src.start();
    audioTransitions.rampGain(ctx, gain.gain, targetGain, 0.9);

    const handle = { src, gain };
    if (slot === 'music') this.activeMusicSource = handle;
    else this.activeAmbientSource = handle;
  }

  _stopBufferedLoop(slot) {
    const ctx = audioContextEngine.ctx;
    const handle = slot === 'music' ? this.activeMusicSource : this.activeAmbientSource;
    if (!handle) return;
    if (slot === 'music') this.activeMusicSource = null;
    else this.activeAmbientSource = null;

    if (ctx) {
      audioTransitions.rampGain(ctx, handle.gain.gain, 0.0001, 0.45);
      const stopAt = ctx.currentTime + 1.8;
      try {
        handle.src.stop(stopAt);
      } catch {
        // Already stopped
      }
      window.setTimeout(() => {
        try {
          handle.src.disconnect();
          handle.gain.disconnect();
        } catch {
          // Ignore
        }
      }, 2000);
    }
  }

  _crossfadeProceduralPad(profile) {
    const ctx = audioContextEngine.ctx;
    if (!ctx) return;

    this._fadeOutPad();

    const padGain = ctx.createGain();
    padGain.gain.value = 0.0001;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = profile.padFilterHz || 480;
    filter.Q.value = 0.9;

    // Very slow breathing filter sweep like a living orchestral swell
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.055;
    lfoGain.gain.value = Math.min(260, (profile.padFilterHz || 480) * 0.34);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const sendGain = ctx.createGain();
    sendGain.gain.value = profile.reverbSend ?? 0.55;

    filter.connect(padGain);
    padGain.connect(audioContextEngine.musicBus);
    padGain.connect(sendGain);
    sendGain.connect(audioContextEngine.reverbNode);

    const nodes = [lfo, lfoGain, filter, sendGain];
    const oscList = [];

    // Layered warm orchestral ensemble (fundamental sine + detuned triangle + gentle bowed saw on higher scenes)
    profile.chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const isBass = idx < 2;
      osc.type = isBass ? 'sine' : profile.id === 'reveal' || profile.id === 'finale' ? 'sawtooth' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (idx % 2 === 0 ? -1 : 1) * (3.5 + idx * 1.4);

      const g = ctx.createGain();
      const rawWeight = isBass ? 0.16 : 0.058 / Math.max(1, idx * 0.42);
      g.gain.value = osc.type === 'sawtooth' ? rawWeight * 0.48 : rawWeight;

      // Subtle stereo spread via StereoPannerNode when supported
      if (ctx.createStereoPanner) {
        const panner = ctx.createStereoPanner();
        panner.pan.value = isBass ? 0 : ((idx % 2 === 0 ? -1 : 1) * (0.28 + (idx % 3) * 0.18));
        osc.connect(g);
        g.connect(panner);
        panner.connect(filter);
        nodes.push(panner);
      } else {
        osc.connect(g);
        g.connect(filter);
      }

      osc.start();
      oscList.push(osc);
      nodes.push(osc, g);
    });

    audioTransitions.rampGain(ctx, padGain.gain, profile.musicGain ?? 0.42, 1.05);

    this.activePad = {
      gain: padGain,
      filter,
      oscList,
      nodes,
    };
  }

  _fadeOutPad() {
    const ctx = audioContextEngine.ctx;
    const old = this.activePad;
    if (!old) return;
    this.activePad = null;

    if (!ctx) return;
    audioTransitions.rampGain(ctx, old.gain.gain, 0.0001, 0.55);
    const stopAt = ctx.currentTime + 2.4;
    old.oscList.forEach((osc) => {
      try {
        osc.stop(stopAt);
      } catch {
        // Ignore
      }
    });
    window.setTimeout(() => {
      old.nodes.forEach((n) => {
        try {
          if (n.stop && !old.oscList.includes(n)) n.stop();
          n.disconnect();
        } catch {
          // Ignore
        }
      });
      try {
        old.gain.disconnect();
      } catch {
        // Ignore
      }
    }, 2600);
  }

  _crossfadeProceduralAmbience(profile) {
    const ctx = audioContextEngine.ctx;
    if (!ctx || !audioContextEngine.pinkNoise || !audioContextEngine.brownNoise) return;

    this._fadeOutAmbience();

    const ambGain = ctx.createGain();
    ambGain.gain.value = 0.0001;

    // Choose sculpted air/wind texture based on the world
    const isWindScene = profile.id === 'newworld' || profile.id === 'finale';
    const isSpaceScene = profile.id === 'universe' || profile.id === 'portal' || profile.id === 'reveal';

    const src = ctx.createBufferSource();
    src.buffer = isSpaceScene ? audioContextEngine.brownNoise : audioContextEngine.pinkNoise;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = isWindScene ? 'bandpass' : 'lowpass';
    filter.frequency.value = isWindScene ? 420 : isSpaceScene ? 170 : 280;
    filter.Q.value = isWindScene ? 0.85 : 0.7;

    // Gentle wind/nebula drift modulation
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = isWindScene ? 0.09 : 0.04;
    lfoGain.gain.value = isWindScene ? 220 : 65;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    src.connect(filter);
    filter.connect(ambGain);
    ambGain.connect(audioContextEngine.ambientBus);
    src.start();

    audioTransitions.rampGain(ctx, ambGain.gain, profile.ambientGain ?? 0.30, 0.9);

    this.activeAmbience = { src, gain: ambGain, nodes: [src, filter, lfo, lfoGain] };
  }

  _fadeOutAmbience() {
    const ctx = audioContextEngine.ctx;
    const old = this.activeAmbience;
    if (!old) return;
    this.activeAmbience = null;
    if (!ctx) return;
    audioTransitions.rampGain(ctx, old.gain.gain, 0.0001, 0.5);
    const stopAt = ctx.currentTime + 2.0;
    try {
      old.src.stop(stopAt);
    } catch {
      // Ignore
    }
    window.setTimeout(() => {
      old.nodes.forEach((n) => {
        try {
          if (n.stop && n !== old.src) n.stop();
          n.disconnect();
        } catch {
          // Ignore
        }
      });
      try {
        old.gain.disconnect();
      } catch {
        // Ignore
      }
    }, 2200);
  }

  // Gentle felt-piano / crystalline motif gently breathing with the scene
  _startArpeggiator(profile) {
    this._stopArpeggiator();
    this.arpStep = 0;
    const intervalMs = Math.max(950, Math.round((profile.arpInterval || 2.2) * 1000));
    this.arpTimer = window.setInterval(() => {
      if (!this._canPlay()) return;
      const notes = profile.arpNotes;
      if (!notes || !notes.length) return;
      const note = notes[this.arpStep % notes.length];
      this.arpStep += 1;
      // Add subtle organic timing/velocity humanization so it never sounds robotic
      const jitterVel = 0.72 + Math.random() * 0.38;
      this._playFeltPianoTone(note, (profile.arpGain || 0.05) * jitterVel, profile.reverbSend ?? 0.6);
    }, intervalMs);
  }

  _stopArpeggiator() {
    if (this.arpTimer) {
      window.clearInterval(this.arpTimer);
      this.arpTimer = null;
    }
  }

  _playFeltPianoTone(freq, velocity = 0.06, reverbSend = 0.6) {
    const ctx = audioContextEngine.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.value = freq;
    osc2.frequency.value = freq * 2; // Soft octave harmonic

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(2800, freq * 3.8), now);
    lp.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.4), now + 2.2);

    const g1 = ctx.createGain();
    const g2 = ctx.createGain();
    g1.gain.value = 0.85;
    g2.gain.value = 0.16;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(velocity, now + 0.032);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

    const wet = ctx.createGain();
    wet.gain.value = reverbSend;

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(lp);
    g2.connect(lp);
    lp.connect(env);
    env.connect(audioContextEngine.musicBus);
    env.connect(wet);
    wet.connect(audioContextEngine.reverbNode);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 3.5);
    osc2.stop(now + 3.5);
  }

  // --- SPATIAL PORTAL ENERGY LOOP (Scene 2) ---

  startPortalHum(position = [0, 0.2, 0]) {
    const ctx = audioContextEngine.ctx;
    if (!ctx || this.portalHum) return;

    const humGain = ctx.createGain();
    humGain.gain.value = 0.0001;

    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    oscA.type = 'sine';
    oscB.type = 'triangle';
    oscA.frequency.value = 55;
    oscB.frequency.value = 110.4;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 240;
    filter.Q.value = 2.2;

    const gB = ctx.createGain();
    gB.gain.value = 0.28;

    oscA.connect(filter);
    oscB.connect(gB);
    gB.connect(filter);
    filter.connect(humGain);

    const panner = spatialAudio.connectWithOptionalSpatial(
      ctx,
      humGain,
      audioContextEngine.ambientBus,
      position,
      { refDistance: 5, maxDistance: 65, rolloffFactor: 0.7 }
    );

    oscA.start();
    oscB.start();
    audioTransitions.rampGain(ctx, humGain.gain, 0.24, 0.8);

    this.portalHum = { oscA, oscB, filter, gain: humGain, panner, gB };
  }

  setPortalIntensity(charge = 0) {
    const ctx = audioContextEngine.ctx;
    if (!ctx || !this.portalHum) return;
    const c = Math.max(0, Math.min(1, charge));
    const now = ctx.currentTime;
    this.portalHum.filter.frequency.setTargetAtTime(240 + c * 680, now, 0.12);
    this.portalHum.oscA.frequency.setTargetAtTime(55 + c * 28, now, 0.15);
    this.portalHum.oscB.frequency.setTargetAtTime(110.4 + c * 56, now, 0.15);
    this.portalHum.gain.gain.setTargetAtTime(0.20 + c * 0.18, now, 0.12);
  }

  stopPortalHum() {
    const ctx = audioContextEngine.ctx;
    const old = this.portalHum;
    if (!old) return;
    this.portalHum = null;
    if (!ctx) return;
    audioTransitions.rampGain(ctx, old.gain.gain, 0.0001, 0.35);
    const stopAt = ctx.currentTime + 1.4;
    try {
      old.oscA.stop(stopAt);
      old.oscB.stop(stopAt);
    } catch {
      // Ignore
    }
    window.setTimeout(() => {
      [old.oscA, old.oscB, old.gB, old.filter, old.gain, old.panner].forEach((n) => {
        try {
          n?.disconnect();
        } catch {
          // Ignore
        }
      });
    }, 1600);
  }

  // Dynamically brighten/swell the new world or universe score based on timeline progress
  setSceneProgressModulation(sceneId, progress = 0) {
    const ctx = audioContextEngine.ctx;
    if (!ctx || !this._canPlay()) return;
    if (sceneId !== this.currentSceneId) return;

    const p = Math.max(0, Math.min(1, progress));
    const baseHz = this.currentProfile.padFilterHz || 480;
    const now = ctx.currentTime;

    if (sceneId === 'universe') {
      if (this.activePad) {
        this.activePad.filter.frequency.setTargetAtTime(baseHz + p * 340, now, 0.3);
      }
      if (p > 0.62 && audioTransitions.canFireOnce('universe:clockSwell')) {
        this.playBassImpact(0.45);
      }
    } else if (sceneId === 'memories') {
      if (this.activePad) {
        this.activePad.filter.frequency.setTargetAtTime(baseHz + p * 260, now, 0.3);
      }
      if (p > 0.80 && audioTransitions.canFireOnce('memories:dissolveShimmer')) {
        this.playGoldenShimmer(0.42);
      }
    } else if (sceneId === 'reveal') {
      if (this.activePad) {
        this.activePad.filter.frequency.setTargetAtTime(420 + p * 1450, now, 0.25);
      }
      if (p > 0.22 && audioTransitions.canFireOnce('reveal:sparkle')) {
        this.playGoldenShimmer(0.62);
      }
    } else if (sceneId === 'newworld') {
      if (this.activePad) {
        this.activePad.filter.frequency.setTargetAtTime(baseHz + p * 520, now, 0.3);
      }
    }
  }

  // --- ONE-SHOT CINEMATIC CUES & SPATIAL INTERACTIONS ---

  playWorldEnter(sceneId = 'universe', { subtle = false } = {}) {
    if (!this._canPlay()) return;
    if (!audioTransitions.canTrigger(`enter:${sceneId}`, 500)) return;
    if (!subtle) this.playTransition(sceneId);
    else this.playGoldenShimmer(0.32);
  }

  playTransition(targetSceneId = '') {
    if (!this._canPlay()) return;
    if (!audioTransitions.canTrigger('transition', 450)) return;

    const real = this.bufferCache.get('sceneTransition');
    if (real) {
      this._playOneShotBuffer(real, 0.55);
      return;
    }

    const ctx = audioContextEngine.ctx;
    const now = ctx.currentTime;

    // Smooth atmospheric pink-noise whoosh (never harsh white noise)
    const src = ctx.createBufferSource();
    src.buffer = audioContextEngine.pinkNoise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(targetSceneId === 'reveal' ? 1800 : 1150, now + 0.95);
    filter.frequency.exponentialRampToValueAtTime(240, now + 1.85);
    filter.Q.value = 1.6;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.26, now + 0.48);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);

    const wet = ctx.createGain();
    wet.gain.value = 0.55;

    src.connect(filter);
    filter.connect(g);
    g.connect(audioContextEngine.sfxBus);
    g.connect(wet);
    wet.connect(audioContextEngine.reverbNode);
    src.start(now, Math.random() * 1.2, 2.0);

    // Subtle warm harmonic swell (no arcade beep!)
    this._playFeltPianoTone(targetSceneId === 'reveal' ? 587.33 : 440.0, 0.048, 0.72);
  }

  playHover() {
    if (!this._canPlay()) return;
    if (!audioTransitions.canTrigger('hover', 180)) return;

    const ctx = audioContextEngine.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(740, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.08);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.018, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(g);
    g.connect(audioContextEngine.sfxBus);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playClick() {
    if (!this._canPlay()) return;
    if (!audioTransitions.canTrigger('click', 90)) return;
    this._playFeltPianoTone(523.25, 0.035, 0.38);
  }

  playMemoryChime(index = 0, position = null) {
    if (!this._canPlay()) return;
    if (!audioTransitions.canTrigger(`mem:${index}`, 320)) return;

    const real = this.bufferCache.get('memoryChime');
    if (real) {
      // Unique subtle pitch shift per memory sculpture using real crystalline chime recording
      const rate = 0.84 + (index % 7) * 0.08;
      this._playBufferSlice(real, {
        offset: 0.05,
        duration: Math.min(2.6, real.duration - 0.1),
        gainValue: 0.56,
        playbackRate: rate,
        fadeIn: 0.02,
        fadeOut: 1.4,
        position,
        reverbSend: 0.55,
      });
      return;
    }

    const freq = MEMORY_PENTATONIC[index % MEMORY_PENTATONIC.length];
    const ctx = audioContextEngine.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    osc.type = 'sine';
    overtone.type = 'triangle';
    osc.frequency.value = freq;
    overtone.frequency.value = freq * 1.5;

    const og = ctx.createGain();
    og.gain.value = 0.14;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.095, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    const wet = ctx.createGain();
    wet.gain.value = 0.65;

    osc.connect(env);
    overtone.connect(og);
    og.connect(env);

    spatialAudio.connectWithOptionalSpatial(ctx, env, audioContextEngine.sfxBus, position, {
      refDistance: 6,
      maxDistance: 85,
      rolloffFactor: 0.55,
    });
    env.connect(wet);
    wet.connect(audioContextEngine.reverbNode);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 2.5);
    overtone.stop(now + 2.5);
  }

  playBassImpact(intensity = 0.7) {
    if (!this._canPlay()) return;
    if (!audioTransitions.canTrigger('bassImpact', 480)) return;

    const real = this.bufferCache.get('bassImpact');
    if (real) {
      this._playOneShotBuffer(real, 0.75 * intensity);
      return;
    }

    const ctx = audioContextEngine.ctx;
    const now = ctx.currentTime;

    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(102, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 1.1);
    subG.gain.setValueAtTime(0.0001, now);
    subG.gain.linearRampToValueAtTime(0.38 * intensity, now + 0.035);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    sub.connect(subG);
    subG.connect(audioContextEngine.sfxBus);
    sub.start(now);
    sub.stop(now + 1.7);

    // Subtle filtered air punch
    const src = ctx.createBufferSource();
    src.buffer = audioContextEngine.brownNoise;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(340, now);
    lp.frequency.exponentialRampToValueAtTime(75, now + 0.65);

    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, now);
    ng.gain.linearRampToValueAtTime(0.24 * intensity, now + 0.02);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

    src.connect(lp);
    lp.connect(ng);
    ng.connect(audioContextEngine.sfxBus);
    src.start(now, 0, 1.0);
  }

  playGoldenShimmer(intensity = 0.5) {
    if (!this._canPlay()) return;
    if (!audioTransitions.canTrigger('shimmer', 700)) return;

    const notes = [587.33, 739.99, 880.0, 1108.73, 1174.66];
    notes.forEach((f, i) => {
      window.setTimeout(() => {
        if (!this._canPlay()) return;
        this._playFeltPianoTone(f, 0.032 * intensity, 0.78);
      }, i * 110);
    });
  }

  playPortalActivate() {
    if (!this._canPlay()) return;
    if (!audioTransitions.canTrigger('portalActivate', 1200)) return;

    const ctx = audioContextEngine.ctx;
    audioTransitions.duck(ctx, audioContextEngine.duckGain, 0.45, 0.25, 1.4, 1.6);

    const real = this.bufferCache.get('portalActivate');
    if (real) {
      this._playOneShotBuffer(real, 0.85);
      return;
    }

    const now = ctx.currentTime;

    // 1. Deep rising sub-energy charge anchored at portal
    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(46, now);
    sub.frequency.exponentialRampToValueAtTime(140, now + 1.45);
    sub.frequency.exponentialRampToValueAtTime(38, now + 2.55);
    subG.gain.setValueAtTime(0.0001, now);
    subG.gain.linearRampToValueAtTime(0.46, now + 0.85);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 2.75);

    sub.connect(subG);
    spatialAudio.connectWithOptionalSpatial(ctx, subG, audioContextEngine.sfxBus, [0, 0.2, 0]);
    sub.start(now);
    sub.stop(now + 2.85);

    // 2. Swirling tunnel air whoosh
    const src = ctx.createBufferSource();
    src.buffer = audioContextEngine.pinkNoise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 1.45);
    filter.frequency.exponentialRampToValueAtTime(240, now + 2.65);
    filter.Q.value = 1.9;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.45, now + 1.15);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.75);

    const wet = ctx.createGain();
    wet.gain.value = 0.65;

    src.connect(filter);
    filter.connect(g);
    g.connect(audioContextEngine.sfxBus);
    g.connect(wet);
    wet.connect(audioContextEngine.reverbNode);
    src.start(now, 0, 2.85);

    // 3. Controlled brassy harmonic swell as portal opens
    this.playGoldenShimmer(0.52);
  }

  playCountdownTick(isFinalTen = false) {
    if (!this._canPlay()) return;
    if (!audioTransitions.canTrigger('tick', 250)) return;

    const real = this.bufferCache.get('clockTick');
    if (real) {
      // Extract a clean mechanical tick transient from the 18s clockwork recording
      const maxOffset = Math.max(0, real.duration - 1.0);
      const offset = (Math.floor(Math.random() * 8) * 1.0) % Math.max(0.5, maxOffset);
      this._playBufferSlice(real, {
        offset,
        duration: 0.34,
        gainValue: isFinalTen ? 0.62 : 0.38,
        playbackRate: isFinalTen ? 1.08 : 1.0,
        fadeIn: 0.008,
        fadeOut: 0.18,
      });
    } else {
      const ctx = audioContextEngine.ctx;
      const now = ctx.currentTime;

      // Refined mechanical/wooden escapement tick (not a sharp sine beep)
      const src = ctx.createBufferSource();
      src.buffer = audioContextEngine.pinkNoise;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = isFinalTen ? 1650 : 1220;
      bp.Q.value = 3.2;

      const tg = ctx.createGain();
      tg.gain.setValueAtTime(0.0001, now);
      tg.gain.linearRampToValueAtTime(isFinalTen ? 0.28 : 0.14, now + 0.004);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

      src.connect(bp);
      bp.connect(tg);
      tg.connect(audioContextEngine.sfxBus);
      src.start(now, Math.random() * 0.8, 0.06);
    }

    // Subtle heartbeat pulse during the final 10 seconds
    if (isFinalTen) {
      const ctx = audioContextEngine.ctx;
      const now = ctx.currentTime;
      const hb = ctx.createOscillator();
      const hg = ctx.createGain();
      hb.type = 'sine';
      hb.frequency.setValueAtTime(78, now);
      hb.frequency.exponentialRampToValueAtTime(36, now + 0.24);
      hg.gain.setValueAtTime(0.0001, now);
      hg.gain.linearRampToValueAtTime(0.28, now + 0.015);
      hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      hb.connect(hg);
      hg.connect(audioContextEngine.sfxBus);
      hb.start(now);
      hb.stop(now + 0.34);
    }
  }

  playRevealBoom() {
    if (!this._canPlay()) return;
    if (!audioTransitions.canTrigger('revealBoom', 1600)) return;

    const ctx = audioContextEngine.ctx;
    audioTransitions.duck(ctx, audioContextEngine.duckGain, 0.36, 0.08, 0.7, 2.6);

    const real = this.bufferCache.get('revealImpact');
    if (real) {
      this._playOneShotBuffer(real, 0.88);
      return;
    }

    const now = ctx.currentTime;

    // 1. Controlled epic sub-bass drop
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(118, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 1.9);
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.linearRampToValueAtTime(0.52, now + 0.04);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
    sub.connect(sg);
    sg.connect(audioContextEngine.sfxBus);
    sub.start(now);
    sub.stop(now + 2.7);

    // 2. Orchestral Dmaj9 brass & string climax swell through hall reverb
    const chord = [146.83, 220.0, 293.66, 369.99, 440.0, 554.37, 659.25];
    chord.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      const wet = ctx.createGain();

      osc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (i - 3) * 4.2;

      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(280, now);
      flt.frequency.exponentialRampToValueAtTime(2400, now + 1.15);
      flt.frequency.exponentialRampToValueAtTime(760, now + 4.8);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(osc.type === 'sawtooth' ? 0.036 : 0.052, now + 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 5.2);

      wet.gain.value = 0.72;

      osc.connect(flt);
      flt.connect(g);
      g.connect(audioContextEngine.sfxBus);
      g.connect(wet);
      wet.connect(audioContextEngine.reverbNode);
      osc.start(now);
      osc.stop(now + 5.4);
    });
  }

  playFireworkBurst(intensity = 0.7, position = null) {
    if (!this._canPlay()) return;
    if (this.activeFireworkCount >= this.maxConcurrentFireworks) return;
    if (!audioTransitions.canTrigger('firework', 220)) return;

    this.activeFireworkCount += 1;
    window.setTimeout(() => {
      this.activeFireworkCount = Math.max(0, this.activeFireworkCount - 1);
    }, 1150);

    const ctx = audioContextEngine.ctx;
    const distFactor = spatialAudio.computeDistanceFactor(position, 60);
    const scaled = Math.max(0.18, Math.min(1, intensity)) * distFactor;

    const real = this.bufferCache.get('fireworkBurst');
    if (real) {
      // Pick a randomized 2.6-3.8s slice from the real distant fireworks recording
      // so every burst feels organic and varied without stacking 2-minute loops.
      const sliceDur = 2.6 + Math.random() * 1.2;
      const maxStart = Math.max(0, real.duration - sliceDur - 0.5);
      const offset = Math.random() * maxStart;
      this._playBufferSlice(real, {
        offset,
        duration: sliceDur,
        gainValue: 0.68 * scaled,
        playbackRate: 0.92 + Math.random() * 0.16,
        fadeIn: 0.04,
        fadeOut: 1.15,
        position,
        reverbSend: 0.38,
      });
      return;
    }

    const now = ctx.currentTime;

    // 1. Distant muffled boom (low-passed brown noise + pitch-dropped sine)
    const boom = ctx.createOscillator();
    const bg = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(98 + Math.random() * 28, now);
    boom.frequency.exponentialRampToValueAtTime(36, now + 0.48);
    bg.gain.setValueAtTime(0.0001, now);
    bg.gain.linearRampToValueAtTime(0.22 * scaled, now + 0.02);
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);

    boom.connect(bg);
    spatialAudio.connectWithOptionalSpatial(ctx, bg, audioContextEngine.sfxBus, position, {
      refDistance: 12,
      maxDistance: 130,
      rolloffFactor: 0.45,
    });
    boom.start(now);
    boom.stop(now + 0.6);

    // 2. Soft air shell crackle tail (bandpass pink noise + reverb)
    const src = ctx.createBufferSource();
    src.buffer = audioContextEngine.pinkNoise;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime((1250 + Math.random() * 900) * (0.65 + distFactor * 0.35), now);
    flt.frequency.exponentialRampToValueAtTime(380, now + 1.0);
    flt.Q.value = 1.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.26 * scaled, now + 0.022);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.05 + Math.random() * 0.35);

    const wet = ctx.createGain();
    wet.gain.value = 0.58;

    src.connect(flt);
    flt.connect(g);
    spatialAudio.connectWithOptionalSpatial(ctx, g, audioContextEngine.sfxBus, position, {
      refDistance: 12,
      maxDistance: 130,
      rolloffFactor: 0.45,
    });
    g.connect(wet);
    wet.connect(audioContextEngine.reverbNode);
    src.start(now, Math.random() * 1.4, 1.45);
  }

  playKeyboardTyping(durationSec = 1.6, position = null) {
    if (!this._canPlay()) return;
    if (!audioTransitions.canTrigger('typing', 600)) return;
    const real = this.bufferCache.get('keyboardTyping');
    if (!real) {
      this._loadBuffer('keyboardTyping');
      return;
    }
    const maxStart = Math.max(0, real.duration - durationSec - 0.2);
    this._playBufferSlice(real, {
      offset: Math.random() * maxStart,
      duration: Math.min(durationSec, real.duration),
      gainValue: 0.38,
      fadeIn: 0.05,
      fadeOut: 0.25,
      position,
    });
  }

  _playBufferSlice(
    buffer,
    {
      offset = 0,
      duration = 1.5,
      gainValue = 0.6,
      playbackRate = 1.0,
      fadeIn = 0.02,
      fadeOut = 0.4,
      position = null,
      reverbSend = 0,
    } = {}
  ) {
    const ctx = audioContextEngine.ctx;
    if (!ctx || !buffer) return;
    const now = ctx.currentTime;
    const safeOffset = Math.max(0, Math.min(offset, Math.max(0, buffer.duration - 0.1)));
    const safeDur = Math.max(0.08, Math.min(duration, buffer.duration - safeOffset));

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = playbackRate;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(Math.max(0.001, gainValue), now + Math.min(fadeIn, safeDur * 0.3));
    const fadeStart = now + Math.max(fadeIn, safeDur / playbackRate - fadeOut);
    env.gain.setValueAtTime(Math.max(0.001, gainValue), Math.max(now + fadeIn, fadeStart));
    env.gain.exponentialRampToValueAtTime(0.0001, now + safeDur / playbackRate + 0.02);

    src.connect(env);
    spatialAudio.connectWithOptionalSpatial(ctx, env, audioContextEngine.sfxBus, position, {
      refDistance: 10,
      maxDistance: 120,
      rolloffFactor: 0.5,
    });

    if (reverbSend > 0) {
      const wet = ctx.createGain();
      wet.gain.value = reverbSend;
      env.connect(wet);
      wet.connect(audioContextEngine.reverbNode);
    }

    src.start(now, safeOffset, safeDur);
  }

  _playOneShotBuffer(buffer, gainValue = 0.7, position = null) {
    const ctx = audioContextEngine.ctx;
    if (!ctx || !buffer) return;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const g = ctx.createGain();
    g.gain.value = gainValue;
    src.connect(g);
    spatialAudio.connectWithOptionalSpatial(ctx, g, audioContextEngine.sfxBus, position);
    src.start();
  }

  dispose() {
    this._stopArpeggiator();
    this._fadeOutPad();
    this._fadeOutAmbience();
    this._stopBufferedLoop('music');
    this._stopBufferedLoop('ambient');
    this.stopPortalHum();
    audioTransitions.clearAll();
    audioContextEngine.dispose();
    this.initialized = false;
  }
}

export const audioManager = new AudioManager();
