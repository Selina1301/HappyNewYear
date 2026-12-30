/**
 * Procedural Vietnamese Tet Soundscape (Web Audio API) + Optional Custom public/assets/music.mp3
 * Zero external audio dependencies — synthesizes pentatonic chimes, bamboo fortune rattle,
 * paper rustle, festive gong/drum, and realistic firework booms/crackles.
 */

export class TetAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.musicEl = null;
    this.hasCustomMusic = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
  }

  configure({ hasCustomMusic = false } = {}) {
    this.hasCustomMusic = hasCustomMusic;
    if (hasCustomMusic && !this.musicEl) {
      this.musicEl = new Audio('/assets/music.mp3');
      this.musicEl.loop = true;
      this.musicEl.volume = 0.36;
    }
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(isEnabled) {
    this.enabled = Boolean(isEnabled);
    if (this.enabled) {
      this.ensureContext();
      if (this.hasCustomMusic && this.musicEl) {
        this.musicEl.play().catch(() => {});
      } else {
        this.startGentlePentatonicLoop();
      }
    } else {
      if (this.musicEl) this.musicEl.pause();
      this.stopPentatonicLoop();
    }
    return this.enabled;
  }

  toggle() {
    return this.setEnabled(!this.enabled);
  }

  startGentlePentatonicLoop() {
    if (this.bgmTimer) return;
    // Vietnamese pentatonic scale (C5, D5, E5, G5, A5, C6) — gentle Đàn Tranh pluck motif
    const melody = [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 587.33, 523.25, 659.25, 587.33, 440.0, 523.25];
    this.bgmTimer = setInterval(() => {
      if (!this.enabled) return;
      const freq = melody[this.bgmStep % melody.length];
      this.bgmStep += 1;
      this.playPluck(freq, 0.045, 1.35);
    }, 950);
  }

  stopPentatonicLoop() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  playPluck(freq, gainVal = 0.08, duration = 0.9) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    harm.type = 'sine';
    harm.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.28;

    osc.connect(gain);
    harm.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harm.start(now);
    osc.stop(now + duration + 0.05);
    harm.stop(now + duration + 0.05);
  }

  playMidnightGong() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Warm resonant temple bell + festive chime arpeggio
    const freqs = [196, 293.66, 392, 587.33];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.11 / (idx + 1), now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.9);
    });

    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.playPluck(f, 0.075, 1.2), 260 + i * 160);
    });
  }

  playPaperRustle() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2100, now);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  playBambooRattle() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // 7 crisp woody clacks simulating shaking a traditional bamboo fortune shaker (ống xăm)
    for (let i = 0; i < 7; i += 1) {
      const delayMs = i * 95 + Math.random() * 35;
      setTimeout(() => {
        if (!this.enabled) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const baseFreq = 580 + Math.random() * 420;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, now + 0.055);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.07);
      }, delayMs);
    }
  }

  playLuckyReveal() {
    if (!this.enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      setTimeout(() => this.playPluck(f, 0.085, 1.1), idx * 95);
    });
  }

  playLanternChime() {
    if (!this.enabled) return;
    const pent = [587.33, 659.25, 783.99, 880, 1046.5];
    const freq = pent[Math.floor(Math.random() * pent.length)];
    this.playPluck(freq, 0.06, 0.9);
  }

  playFireworkBurst() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Soft deep boom
    const osc = ctx.createOscillator();
    const boomGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110 + Math.random() * 35, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.36);
    boomGain.gain.setValueAtTime(0.14, now);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(boomGain);
    boomGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);

    // Sparkling crackle tail
    const len = Math.floor(ctx.sampleRate * 0.48);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      const env = Math.pow(1 - i / len, 1.6);
      ch[i] = (Math.random() * 2 - 1) * env * (Math.random() > 0.65 ? 1 : 0.25);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1400;

    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.065, now + 0.04);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

    noise.connect(hp);
    hp.connect(crackGain);
    crackGain.connect(ctx.destination);
    noise.start(now + 0.03);
  }
}
