// Synthesized Web Audio API cinematic soundscape for HELLO 2027.
// 100% original, zero external asset failures, unlocked strictly on user interaction.

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambientGain = null;
    this.ambientNodes = [];
    this.isMuted = false;
    this.isStarted = false;
    this.noiseBuffer = null;
  }

  init() {
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(this.ctx.destination);

    // Pre-build reusable noise buffer for whooshes, shimmer, fireworks
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 2.5;
    this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    return this.ctx;
  }

  async start() {
    const ctx = this.init();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    if (!this.isStarted) {
      this.isStarted = true;
      this.startAmbientPad();
    }
    this.setMuted(false);
    return true;
  }

  setMuted(muted) {
    this.isMuted = muted;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.42, now, 0.25);
  }

  toggleMute() {
    if (!this.isStarted) {
      this.start();
      return false; // unmuted
    }
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  startAmbientPad() {
    if (!this.ctx || this.ambientNodes.length > 0) return;
    const ctx = this.ctx;

    this.ambientGain = ctx.createGain();
    this.ambientGain.gain.value = 0.22;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.Q.value = 1.6;

    // Slow breathing filter LFO
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.06;
    lfoGain.gain.value = 190;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    filter.connect(this.ambientGain);
    this.ambientGain.connect(this.masterGain);

    // Warm cinematic D-minor / F-major celestial chord (D2, A2, F3, C4, E4)
    const freqs = [73.42, 110.0, 146.83, 174.61, 220.0, 261.63];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx < 2 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx % 2 === 0 ? -1 : 1) * (4 + idx * 1.3);

      const g = ctx.createGain();
      g.gain.value = idx < 2 ? 0.22 : 0.08 / (idx * 0.45);
      osc.connect(g);
      g.connect(filter);
      osc.start();
      this.ambientNodes.push(osc, g);
    });

    this.ambientNodes.push(lfo, lfoGain, filter);
  }

  playTransition() {
    if (!this.ctx || this.isMuted || !this.isStarted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Rising airy shimmer sweep
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(2600, now + 1.1);
    filter.Q.value = 2.4;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.45);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.45);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 1.5);

    // Subtle bell arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = n;
      const t = now + i * 0.085;
      og.gain.setValueAtTime(0.0001, t);
      og.gain.linearRampToValueAtTime(0.07, t + 0.025);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      osc.connect(og);
      og.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 1.2);
    });
  }

  playPortalActivate() {
    if (!this.ctx || this.isMuted || !this.isStarted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Deep sub-bass charge-up
    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(48, now);
    sub.frequency.exponentialRampToValueAtTime(165, now + 1.6);
    sub.frequency.exponentialRampToValueAtTime(42, now + 2.6);
    subG.gain.setValueAtTime(0.001, now);
    subG.gain.linearRampToValueAtTime(0.55, now + 0.9);
    subG.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
    sub.connect(subG);
    subG.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 2.9);

    // Warp tunnel noise swell
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(180, now);
    filter.frequency.exponentialRampToValueAtTime(4800, now + 1.4);
    filter.frequency.exponentialRampToValueAtTime(300, now + 2.6);
    filter.Q.value = 3.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.32, now + 1.2);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.7);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 2.8);
  }

  playCountdownTick(isFinalTen = false) {
    if (!this.ctx || this.isMuted || !this.isStarted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Cinematic clock tick
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isFinalTen ? 1180 : 880, now);
    osc.frequency.exponentialRampToValueAtTime(isFinalTen ? 420 : 280, now + 0.06);
    g.gain.setValueAtTime(isFinalTen ? 0.14 : 0.055, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.09);

    // Low heartbeat pulse on final seconds
    if (isFinalTen) {
      const thump = ctx.createOscillator();
      const tg = ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(92, now);
      thump.frequency.exponentialRampToValueAtTime(36, now + 0.22);
      tg.gain.setValueAtTime(0.32, now);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      thump.connect(tg);
      tg.connect(this.masterGain);
      thump.start(now);
      thump.stop(now + 0.3);
    }
  }

  playRevealBoom() {
    if (!this.ctx || this.isMuted || !this.isStarted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Epic cinematic sub drop
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(125, now);
    sub.frequency.exponentialRampToValueAtTime(32, now + 1.8);
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.65, now + 0.04);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    sub.connect(sg);
    sg.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 2.5);

    // Radiant celebration major-9th brassy swell
    const chord = [146.83, 220.0, 293.66, 369.99, 440.0, 587.33, 659.25];
    chord.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const flt = ctx.createBiquadFilter();
      osc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (i - 3) * 4;

      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(260, now);
      flt.frequency.exponentialRampToValueAtTime(2600, now + 1.1);
      flt.frequency.exponentialRampToValueAtTime(800, now + 4.5);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.055, now + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 4.8);

      osc.connect(flt);
      flt.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 5.0);
    });
  }

  playFireworkBurst(intensity = 0.7) {
    if (!this.ctx || this.isMuted || !this.isStarted || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Distant soft boom
    const boom = ctx.createOscillator();
    const bg = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(110 + Math.random() * 35, now);
    boom.frequency.exponentialRampToValueAtTime(34, now + 0.4);
    bg.gain.setValueAtTime(0.22 * intensity, now);
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    boom.connect(bg);
    bg.connect(this.masterGain);
    boom.start(now);
    boom.stop(now + 0.48);

    // Filtered crackle burst
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(1400 + Math.random() * 1600, now);
    flt.frequency.exponentialRampToValueAtTime(480, now + 0.9);
    flt.Q.value = 1.4;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18 * intensity, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85 + Math.random() * 0.4);

    src.connect(flt);
    flt.connect(g);
    g.connect(this.masterGain);
    src.start(now, Math.random() * 0.5, 1.3);
  }
}

export const audioEngine = new AudioEngine();
