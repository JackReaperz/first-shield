// Lightweight Web Audio API sound effects (zero external assets)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
  }

  ensureContext() {
    if (!this.enabled) return null;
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

  tone(freq, duration = 0.12, type = 'sine', gainVal = 0.12, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  tap() {
    this.tone(520, 0.07, 'triangle', 0.09);
  }

  logAction() {
    this.tone(440, 0.09, 'triangle', 0.1, 0);
    this.tone(660, 0.12, 'triangle', 0.11, 0.06);
  }

  gritCharge() {
    this.tone(240, 0.12, 'sawtooth', 0.07, 0);
    this.tone(360, 0.16, 'triangle', 0.11, 0.08);
  }

  cardPlay() {
    this.tone(390, 0.08, 'sine', 0.09, 0);
    this.tone(580, 0.1, 'triangle', 0.08, 0.04);
  }

  clueFound() {
    this.tone(587.33, 0.12, 'sine', 0.11, 0);
    this.tone(880, 0.18, 'sine', 0.12, 0.09);
  }

  breakthrough() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, 0.22, 'triangle', 0.12, i * 0.07));
  }

  objectionHit() {
    this.tone(180, 0.16, 'sawtooth', 0.08, 0);
    this.tone(140, 0.18, 'triangle', 0.09, 0.07);
  }

  shieldVictory() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => this.tone(n, 0.3, 'sine', 0.12, i * 0.09));
  }
}

export const sfx = new SoundEngine();
