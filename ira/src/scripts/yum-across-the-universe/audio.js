/**
 * Procedural Web Audio engine for Yum Across the Universe!
 * Zero external audio files — cheerful kitchen sounds, alien giggles, spit-outs & looping tunes!
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicStyle = 'bubbly';
    this.musicTimer = null;
    this.stepIdx = 0;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  unlock() {
    this.ensure();
    this.startMusic();
  }

  setMuted(m) {
    this.muted = Boolean(m);
    if (this.muted) this.stopMusic();
    else this.startMusic();
  }

  setMusicStyle(style) {
    this.musicStyle = style;
    this.stopMusic();
    if (!this.muted && style !== 'off') this.startMusic();
  }

  tone(freq, dur = 0.14, type = 'triangle', gainPeak = 0.08, delay = 0, slideTo = null) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  startMusic() {
    this.stopMusic();
    if (this.muted || this.musicStyle === 'off') return;
    const patterns = {
      bubbly: { bpmMs: 215, type: 'triangle', notes: [523, 659, 784, 1046, 880, 784, 659, 784, 698, 880, 1046, 0, 784, 659, 587, 523] },
      cozy: { bpmMs: 400, type: 'sine', notes: [392, 440, 523, 659, 587, 523, 440, 0, 349, 440, 523, 587, 523, 440, 392, 0] },
      sleepy: { bpmMs: 620, type: 'sine', notes: [262, 330, 392, 0, 330, 294, 262, 0, 220, 262, 330, 0, 294, 262, 247, 0] },
      space: { bpmMs: 265, type: 'triangle', notes: [523, 622, 784, 659, 988, 784, 622, 523, 466, 523, 622, 784, 1046, 0, 784, 0] },
    };
    const p = patterns[this.musicStyle] || patterns.bubbly;
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const n = p.notes[this.stepIdx % p.notes.length];
      if (n > 0) this.tone(n, p.bpmMs / 1000 * 0.85, p.type, this.musicStyle === 'sleepy' ? 0.022 : 0.028);
      if (this.stepIdx % 4 === 0 && n > 0) this.tone(n / 2, p.bpmMs / 1000 * 1.4, 'sine', 0.02);
      if (this.musicStyle === 'bubbly' && this.stepIdx % 2 === 1 && n > 0) this.tone(n * 1.5, 0.055, 'sine', 0.012);
      this.stepIdx += 1;
    }, p.bpmMs);
  }

  click() { this.tone(620, 0.06, 'sine', 0.06, 0, 760); }
  swap() { this.tone(440, 0.08, 'triangle', 0.07, 0, 660); this.tone(660, 0.1, 'sine', 0.06, 0.06, 880); }
  chop() { this.tone(190, 0.055, 'square', 0.065, 0, 85); this.tone(520, 0.04, 'triangle', 0.04, 0.01, 240); }
  mix() { this.tone(280 + Math.random() * 140, 0.09, 'sine', 0.05, 0, 440 + Math.random() * 120); }
  sizzle() { this.tone(920, 0.06, 'sawtooth', 0.018, 0, 480); }
  plate() { this.tone(660, 0.09, 'triangle', 0.07, 0); this.tone(990, 0.12, 'sine', 0.06, 0.05); }
  coin() {
    this.tone(880, 0.09, 'triangle', 0.08, 0);
    this.tone(1174, 0.16, 'sine', 0.09, 0.07);
    this.tone(1568, 0.22, 'sine', 0.06, 0.14);
  }
  launch() {
    this.tone(140, 0.45, 'sawtooth', 0.055, 0, 520);
    this.tone(360, 0.35, 'triangle', 0.05, 0.12, 880);
  }
  characterTap(charId) {
    const pitch = { ira: 640, myrah: 700, martina: 580, kritu: 610, mia: 680, ziggy: 490, stella: 520, robo: 360 }[charId] || 600;
    if (charId === 'stella') {
      this.tone(420, 0.08, 'triangle', 0.08, 0, 620);
      this.tone(480, 0.09, 'triangle', 0.07, 0.11, 560);
    } else if (charId === 'robo') {
      this.tone(320, 0.07, 'square', 0.05, 0, 480);
      this.tone(640, 0.09, 'square', 0.04, 0.08, 320);
    } else {
      this.tone(pitch, 0.09, 'sine', 0.07, 0, pitch * 1.25);
      this.tone(pitch * 1.25, 0.12, 'triangle', 0.06, 0.08, pitch * 1.5);
    }
  }
  sneeze() {
    this.tone(300, 0.14, 'triangle', 0.08, 0, 660);
    this.tone(880, 0.24, 'sawtooth', 0.06, 0.16, 180);
    this.tone(1200, 0.16, 'sine', 0.05, 0.24, 1760);
  }
  alienCheer() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.07, i * 0.07));
  }
  alienSpit() {
    this.tone(280, 0.1, 'sawtooth', 0.07, 0, 110);
    this.tone(420, 0.09, 'square', 0.055, 0.09, 130);
    this.tone(190, 0.18, 'triangle', 0.07, 0.17, 90);
  }
  buy() {
    this.tone(587, 0.08, 'triangle', 0.08, 0);
    this.tone(880, 0.12, 'triangle', 0.08, 0.07);
    this.tone(1174, 0.18, 'sine', 0.08, 0.14);
  }
  birthday() {
    // Cheerful "Happy Birthday!"-inspired melody burst
    const seq = [
      [392, 0.16], [392, 0.12], [440, 0.24], [392, 0.24], [523, 0.24], [494, 0.42],
    ];
    let offset = 0;
    seq.forEach(([freq, dur]) => {
      this.tone(freq, dur * 0.9, 'triangle', 0.085, offset);
      offset += dur;
    });
  }

  /** Speaks a food name out loud using browser Web Speech (kid-friendly normal or slow speed!). */
  speak(text, slow = false) {
    try {
      if (!('speechSynthesis' in window)) return false;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text || ''));
      utter.rate = slow ? 0.68 : 0.95;
      utter.pitch = 1.05;
      utter.lang = 'en-US';
      window.speechSynthesis.speak(utter);
      return true;
    } catch {
      return false;
    }
  }
}

export const sound = new SoundEngine();
