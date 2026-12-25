// Singleton Web Audio API context, studio mastering chain, reverb IR,
// noise buffers (pink/brown/white), and tab visibility lifecycle management.

function createPinkNoiseBuffer(ctx, durationSeconds = 4.0) {
  const length = Math.floor(ctx.sampleRate * durationSeconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const out = buffer.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }
  }
  return buffer;
}

function createBrownNoiseBuffer(ctx, durationSeconds = 4.0) {
  const length = Math.floor(ctx.sampleRate * durationSeconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const out = buffer.getChannelData(ch);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      out[i] = lastOut * 2.4;
    }
  }
  return buffer;
}

function createLushHallImpulse(ctx, seconds = 3.6, decay = 2.6) {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      // Smooth attack to avoid harsh initial slapback, followed by exponential tail
      const attack = Math.min(1, i / (rate * 0.028));
      const env = attack * Math.pow(1 - t, decay);
      const raw = (Math.random() * 2 - 1) * env;
      // Gentle one-pole low-pass darkens the tail like a real scoring stage
      lp = lp * 0.58 + raw * 0.42;
      data[i] = lp * (0.9 + (ch === 0 ? 0.05 : -0.05));
    }
  }
  return impulse;
}

class AudioContextEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicBus = null;
    this.ambientBus = null;
    this.sfxBus = null;
    this.duckGain = null;
    this.reverbNode = null;
    this.reverbReturn = null;
    this.compressor = null;
    this.analyser = null;
    this.waveformData = null;

    this.pinkNoise = null;
    this.brownNoise = null;
    this.visibilityBound = false;
    this.wasRunningBeforeHide = false;
  }

  isSupported() {
    if (typeof window === 'undefined') return false;
    return Boolean(window.AudioContext || window.webkitAudioContext);
  }

  ensure() {
    if (this.ctx) return this.ctx;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx({ latencyHint: 'interactive' });
    this.ctx = ctx;

    // Master chain: busses -> duckGain -> highpass safety -> compressor -> masterGain -> analyser -> destination
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.0001;

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.analyser.smoothingTimeConstant = 0.82;
    this.waveformData = new Uint8Array(this.analyser.frequencyBinCount);

    // Gentle broadcast-style glue compressor prevents clipping & sudden loud spikes
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -16;
    this.compressor.knee.value = 24;
    this.compressor.ratio.value = 4.5;
    this.compressor.attack.value = 0.015;
    this.compressor.release.value = 0.25;

    // High-pass safety filter eliminates fatiguing sub-28Hz rumble
    this.safetyFilter = ctx.createBiquadFilter();
    this.safetyFilter.type = 'highpass';
    this.safetyFilter.frequency.value = 28;
    this.safetyFilter.Q.value = 0.7;

    this.duckGain = ctx.createGain();
    this.duckGain.gain.value = 1.0;

    // Shared lush scoring-stage convolution reverb
    this.reverbNode = ctx.createConvolver();
    this.reverbNode.buffer = createLushHallImpulse(ctx, 3.6, 2.7);

    this.reverbReturn = ctx.createGain();
    this.reverbReturn.gain.value = 0.36;

    // Category buses
    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0.72;

    this.ambientBus = ctx.createGain();
    this.ambientBus.gain.value = 0.65;

    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = 0.80;

    // Wire graph
    this.musicBus.connect(this.duckGain);
    this.ambientBus.connect(this.duckGain);
    this.duckGain.connect(this.safetyFilter);
    this.sfxBus.connect(this.safetyFilter);

    this.reverbNode.connect(this.reverbReturn);
    this.reverbReturn.connect(this.safetyFilter);

    this.safetyFilter.connect(this.compressor);
    this.compressor.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(ctx.destination);

    // Pre-build natural pink & brown noise buffers
    this.pinkNoise = createPinkNoiseBuffer(ctx, 4.0);
    this.brownNoise = createBrownNoiseBuffer(ctx, 4.0);

    this.bindVisibilityHandler();
    return ctx;
  }

  async unlock() {
    const ctx = this.ensure();
    if (!ctx) return false;
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    return ctx.state === 'running';
  }

  async suspend() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    try {
      await this.ctx.suspend();
    } catch {
      // Ignore
    }
  }

  getWaveformBars(count = 5) {
    if (!this.analyser || !this.waveformData || !this.ctx || this.ctx.state !== 'running') {
      return new Array(count).fill(0.12);
    }
    this.analyser.getByteFrequencyData(this.waveformData);
    const bars = [];
    const usable = Math.min(20, this.waveformData.length);
    const step = Math.max(1, Math.floor(usable / count));
    for (let i = 0; i < count; i++) {
      let sum = 0;
      const start = i * step;
      for (let j = 0; j < step; j++) {
        sum += this.waveformData[Math.min(start + j, this.waveformData.length - 1)] || 0;
      }
      const norm = sum / (step * 255);
      bars.push(Math.max(0.14, Math.min(1, norm * 1.45)));
    }
    return bars;
  }

  bindVisibilityHandler() {
    if (this.visibilityBound || typeof document === 'undefined') return;
    this.visibilityBound = true;
    this._onVisibilityChange = () => {
      if (!this.ctx) return;
      if (document.hidden) {
        this.wasRunningBeforeHide = this.ctx.state === 'running';
        if (this.wasRunningBeforeHide) {
          this.ctx.suspend().catch(() => {});
        }
      } else if (this.wasRunningBeforeHide && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', this._onVisibilityChange);
  }

  dispose() {
    if (this._onVisibilityChange && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
      this._onVisibilityChange = null;
      this.visibilityBound = false;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const audioContextEngine = new AudioContextEngine();
