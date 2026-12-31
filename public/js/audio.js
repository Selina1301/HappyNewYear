/**
 * Procedural Vietnamese Tet Soundscape (Web Audio API) + Optional Custom public/assets/music.mp3
 * Zero external audio dependencies — synthesizes pentatonic chimes, bamboo fortune rattle,
 * paper rustle, festive gong/drum, and realistic firework booms/crackles.
 */

export class TetAudioEngine {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.enabled = false;
    this.destroyed = false;
    this.musicEl = null;
    this.hasCustomMusic = false;
    this.customMusicFailed = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.sfxTimers = new Set();

    this.handleMusicError = () => {
      this.customMusicFailed = true;
      if (this.enabled && !this.destroyed && !this.isTabHidden()) {
        this.startGentlePentatonicLoop();
      }
    };

    this.handleVisibilityChange = () => {
      if (this.destroyed) return;
      if (this.isTabHidden()) {
        this.stopPentatonicLoop();
        this.clearSfxTimers();
        if (this.musicEl && !this.musicEl.paused) {
          this.musicEl.pause();
        }
        if (this.ctx && this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      } else if (this.enabled) {
        this.ensureContext();
        if (this.shouldUseCustomMusic()) {
          this.stopPentatonicLoop();
          this.startCustomMusic();
        } else {
          this.startGentlePentatonicLoop();
        }
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  isTabHidden() {
    return typeof document !== 'undefined' && Boolean(document.hidden);
  }

  shouldUseCustomMusic() {
    return Boolean(this.hasCustomMusic && !this.customMusicFailed && this.musicEl);
  }

  scheduleSfx(fn, delayMs) {
    if (this.destroyed) return null;
    const id = setTimeout(() => {
      this.sfxTimers.delete(id);
      if (!this.enabled || this.destroyed || this.isTabHidden()) return;
      fn();
    }, delayMs);
    this.sfxTimers.add(id);
    return id;
  }

  clearSfxTimers() {
    for (const id of this.sfxTimers) {
      clearTimeout(id);
    }
    this.sfxTimers.clear();
  }

  configure({ hasCustomMusic = false } = {}) {
    if (this.destroyed) return;
    this.hasCustomMusic = Boolean(hasCustomMusic);

    if (this.hasCustomMusic) {
      this.customMusicFailed = false;
      if (!this.musicEl && typeof Audio !== 'undefined') {
        this.musicEl = new Audio('/assets/music.mp3');
        this.musicEl.loop = true;
        this.musicEl.volume = 0.36;
        this.musicEl.addEventListener('error', this.handleMusicError);
      }
      // Resolve early-toggle race: if user already enabled sound before config arrived,
      // stop the pentatonic synth loop and switch smoothly to the custom music track.
      if (this.enabled && !this.isTabHidden() && this.shouldUseCustomMusic()) {
        this.stopPentatonicLoop();
        this.startCustomMusic();
      }
    } else {
      if (this.musicEl && !this.musicEl.paused) {
        this.musicEl.pause();
      }
      if (this.enabled && !this.isTabHidden()) {
        this.startGentlePentatonicLoop();
      }
    }
  }

  startCustomMusic() {
    if (!this.shouldUseCustomMusic() || !this.enabled || this.destroyed || this.isTabHidden()) return;
    const el = this.musicEl;
    let playPromise;
    try {
      playPromise = el.play();
    } catch (err) {
      this.handleMusicPlayFailure(err);
      return;
    }

    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (!this.enabled || this.destroyed || this.isTabHidden()) {
            el.pause();
          }
        })
        .catch((err) => {
          this.handleMusicPlayFailure(err);
        });
    }
  }

  handleMusicPlayFailure(err) {
    if (!this.enabled || this.destroyed) return;
    if (err && err.name === 'AbortError') return;

    if (err && err.name === 'NotAllowedError') {
      // Autoplay blocked: if Web Audio context is unlocked & running, fall back to synth;
      // otherwise revert enabled cleanly so audio state stays honest.
      if (this.ctx && this.ctx.state === 'running') {
        if (!this.isTabHidden()) this.startGentlePentatonicLoop();
      } else {
        this.setEnabled(false);
      }
      return;
    }

    // 404 / network / unsupported codec -> fall back to procedural pentatonic loop
    this.customMusicFailed = true;
    if (!this.isTabHidden()) {
      this.startGentlePentatonicLoop();
    }
  }

  ensureContext() {
    if (this.destroyed) return null;
    if (!this.ctx) {
      const AudioCtx = typeof window !== 'undefined'
        ? (window.AudioContext || window.webkitAudioContext)
        : null;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (!this.noiseBuffer && this.ctx) {
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * 0.5));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        ch[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(isEnabled) {
    if (this.destroyed) return false;
    this.enabled = Boolean(isEnabled);
    if (this.enabled) {
      this.ensureContext();
      if (!this.isTabHidden()) {
        if (this.shouldUseCustomMusic()) {
          this.stopPentatonicLoop();
          this.startCustomMusic();
        } else {
          this.startGentlePentatonicLoop();
        }
      }
    } else {
      this.clearSfxTimers();
      if (this.musicEl) this.musicEl.pause();
      this.stopPentatonicLoop();
      if (this.ctx && this.ctx.state !== 'closed') {
        this.ctx.suspend().catch(() => {});
      }
    }
    return this.enabled;
  }

  toggle() {
    return this.setEnabled(!this.enabled);
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.enabled = false;
    this.stopPentatonicLoop();
    this.clearSfxTimers();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
    if (this.musicEl) {
      this.musicEl.removeEventListener('error', this.handleMusicError);
      this.musicEl.pause();
      this.musicEl.src = '';
      this.musicEl = null;
    }
    this.noiseBuffer = null;
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close().catch(() => {});
    }
    this.ctx = null;
  }

  startGentlePentatonicLoop() {
    if (this.bgmTimer || this.destroyed || this.isTabHidden()) return;
    // Vietnamese pentatonic scale (C5, D5, E5, G5, A5, C6) — gentle Đàn Tranh pluck motif
    const melody = [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 587.33, 523.25, 659.25, 587.33, 440.0, 523.25];
    this.bgmTimer = setInterval(() => {
      if (!this.enabled || this.destroyed || this.isTabHidden()) return;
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
    if (!this.enabled || this.destroyed || this.isTabHidden()) return;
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
    if (!this.enabled || this.destroyed || this.isTabHidden()) return;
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
      this.scheduleSfx(() => this.playPluck(f, 0.075, 1.2), 260 + i * 160);
    });
  }

  playPaperRustle() {
    if (!this.enabled || this.destroyed || this.isTabHidden()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const duration = 0.16;
    const maxOffset = Math.max(0, this.noiseBuffer.duration - duration - 0.01);
    const offset = Math.random() * maxOffset;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2100, now);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now, offset, duration);
  }

  playBambooRattle() {
    if (!this.enabled || this.destroyed || this.isTabHidden()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // 7 crisp woody clacks simulating shaking a traditional bamboo fortune shaker (ống xăm)
    for (let i = 0; i < 7; i += 1) {
      const delayMs = i * 95 + Math.random() * 35;
      this.scheduleSfx(() => {
        if (!this.ctx || this.ctx.state === 'closed') return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        const baseFreq = 580 + Math.random() * 420;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, now + 0.055);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.07);
      }, delayMs);
    }
  }

  playLuckyReveal() {
    if (!this.enabled || this.destroyed || this.isTabHidden()) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      this.scheduleSfx(() => this.playPluck(f, 0.085, 1.1), idx * 95);
    });
  }

  playLanternChime() {
    if (!this.enabled || this.destroyed || this.isTabHidden()) return;
    const pent = [587.33, 659.25, 783.99, 880, 1046.5];
    const freq = pent[Math.floor(Math.random() * pent.length)];
    this.playPluck(freq, 0.06, 0.9);
  }

  playFireworkBurst() {
    if (!this.enabled || this.destroyed || this.isTabHidden()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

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

    // Sparkling crackle tail reusing pre-generated noiseBuffer (zero main-thread allocation)
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1400;

    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.065, now + 0.03);
    crackGain.gain.exponentialRampToValueAtTime(0.022, now + 0.16);
    crackGain.gain.exponentialRampToValueAtTime(0.042, now + 0.21);
    crackGain.gain.exponentialRampToValueAtTime(0.012, now + 0.34);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

    noise.connect(hp);
    hp.connect(crackGain);
    crackGain.connect(ctx.destination);
    noise.start(now + 0.03, 0, Math.min(0.48, this.noiseBuffer.duration));
  }
}
