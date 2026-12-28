/**
 * Zero-download Web Audio API Cosmic Music & Silly Character Sounds!
 * - Two switchable tracks:
 *   1. 'silly' (default!) — bouncy, giggly space melody with bass boings, laser-harp
 *      bloops, slide-whistle "wheee!" fills, and goofy alien giggle-bops!
 *   2. 'cozy' — dreamy twinkling music-box melody & warm space pads.
 * - Unique sounds when you TAP/TOUCH or MOVE every character:
 *   Ira, Mia, Ziggy, Stella (dog-human!), Robo, and the white-suit Green Aliens!
 * - Action SFX: warp, build, collect, lettuce, sticker, Robo sparkle sneeze,
 *   Supernova BOOM, LIGO gravitational wave "whoop!", and safe beam-back!
 */
const NOTE_HZ = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880.0, B5: 987.77, C6: 1046.5,
};

const COZY_MELODY = [
  'E5', null, 'G5', null,  'Fs5', null, 'D5', null,
  'B4', null, 'D5', null,  'E5', null, null, null,
  'G5', null, 'A5', null,  'G5', null, 'E5', null,
  'D5', null, 'B4', null,  'C5', null, null, null,
];

const COZY_CHORDS = [
  ['C3', 'G3', 'B3', 'E4'],
  ['G3', 'B3', 'D4', 'Fs4'],
  ['E3', 'G3', 'B3', 'D4'],
  ['C3', 'E3', 'G3', 'A4'],
];

// Bouncy, goofy, giggle-inducing space melody!
const SILLY_MELODY = [
  'C5', 'E5', 'G5', null,  'A5', 'G5', 'E5', 'GIGGLE',
  'F4', 'A4', 'C5', null,  'D5', 'C5', 'A4', 'BOING',
  'G4', 'B4', 'D5', 'F5',  'E5', null, 'C5', 'WHEEE',
  'D5', 'E5', 'G5', 'E5',  'C5', null, 'BLIP', null,
];

const SILLY_BASS = [
  'C3', null, 'G3', null,  'C3', null, 'E3', null,
  'F3', null, 'C3', null,  'F3', null, 'A3', null,
  'G3', null, 'D3', null,  'G3', null, 'B3', null,
  'C3', null, 'G3', null,  'C3', 'D3', 'E3', 'G3',
];

class SpaceAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.music = null;
    this.sfx = null;
    this.muted = false;
    this.musicStyle = 'silly'; // 'silly' | 'cozy'
    this.running = false;
    this.timer = null;
    this.step = 0;
    this.lastStepAt = {};
  }

  unlock() {
    if (typeof window === 'undefined') return false;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.88;
      this.master.connect(this.ctx.destination);

      this.music = this.ctx.createGain();
      this.music.gain.value = 0.25;
      this.music.connect(this.master);

      this.sfx = this.ctx.createGain();
      this.sfx.gain.value = 0.88;
      this.sfx.connect(this.master);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    if (!this.running && !this.muted) this.startMusic();
    return true;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.88, this.ctx.currentTime, 0.05);
    }
    if (!this.muted && this.ctx && !this.running) this.startMusic();
  }

  setMusicStyle(style) {
    this.musicStyle = style === 'cozy' ? 'cozy' : 'silly';
    this.step = 0;
  }

  startMusic() {
    if (this.running || !this.ctx) return;
    this.running = true;
    const tick = () => {
      if (!this.ctx) return;
      let delayMs = 340;
      if (!this.muted) {
        const now = this.ctx.currentTime;
        if (this.musicStyle === 'silly') {
          delayMs = 215;
          const idx = this.step % SILLY_MELODY.length;
          const note = SILLY_MELODY[idx];
          const bass = SILLY_BASS[idx];

          // Bouncy rubber-duck bass boing!
          if (bass && NOTE_HZ[bass]) {
            this._sweepDest(NOTE_HZ[bass] * 0.92, NOTE_HZ[bass] * 1.06, 'triangle', 0.14, 0.18, this.music, now);
          }

          // Goofy lead or silly cosmic giggle fill!
          if (note === 'GIGGLE') {
            this._sweepDest(660, 880, 'sine', 0.06, 0.13, this.music, now);
            this._sweepDest(720, 960, 'sine', 0.06, 0.13, this.music, now + 0.065);
            this._sweepDest(790, 1080, 'sine', 0.07, 0.12, this.music, now + 0.13);
          } else if (note === 'BOING') {
            this._wobbleTone(260, 520, 26, 0.24, 0.12, 'triangle', this.music, now);
          } else if (note === 'WHEEE') {
            this._sweepDest(440, 1180, 'sine', 0.22, 0.11, this.music, now);
          } else if (note === 'BLIP') {
            this._sweepDest(980, 520, 'square', 0.06, 0.06, this.music, now);
            this._sweepDest(620, 1160, 'sine', 0.08, 0.1, this.music, now + 0.07);
          } else if (note && NOTE_HZ[note]) {
            const hz = NOTE_HZ[note];
            this._sweepDest(hz * 0.96, hz, 'triangle', 0.16, 0.16, this.music, now);
            this._tone(hz * 1.5, 'sine', 0.09, 0.035, this.music, now);
          }

          // Tiny cheerful space-pop on off-beats
          if (idx % 4 === 2) {
            this._sweepDest(1200, 620, 'sine', 0.035, 0.04, this.music, now);
          }
        } else {
          // Cozy twinkling music-box soundtrack
          delayMs = 340;
          const note = COZY_MELODY[this.step % COZY_MELODY.length];
          if (note && NOTE_HZ[note]) {
            this._tone(NOTE_HZ[note], 'sine', 0.55, 0.14, this.music, now);
            this._tone(NOTE_HZ[note] * 2, 'triangle', 0.22, 0.03, this.music, now);
          }
          if (this.step % 8 === 0) {
            const chord = COZY_CHORDS[(this.step / 8) % COZY_CHORDS.length];
            for (const cn of chord) {
              this._tone(NOTE_HZ[cn], 'sine', 2.4, 0.045, this.music, now);
            }
          }
        }
        this.step += 1;
      }
      this.timer = setTimeout(tick, delayMs);
    };
    tick();
  }

  _tone(hz, type, dur, vol, dest, when) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, when);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(vol, when + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.04);
  }

  _sweepDest(fromHz, toHz, type, dur, vol, dest, when) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fromHz, when);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, toHz), when + dur);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(vol, when + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.04);
  }

  _sweep(fromHz, toHz, type, dur, vol, when) {
    this._sweepDest(fromHz, toHz, type, dur, vol, this.sfx, when);
  }

  _wobbleTone(startHz, endHz, wobRate, dur, vol, type, dest, when) {
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startHz, when);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endHz), when + dur);
    lfo.frequency.setValueAtTime(wobRate, when);
    lfoGain.gain.setValueAtTime(28, when);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(vol, when + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(when);
    lfo.start(when);
    osc.stop(when + dur + 0.04);
    lfo.stop(when + dur + 0.04);
  }

  /** Unique goofy sound when tapping/touching any hero or green alien! */
  playCharacterTap(charId) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    if (charId === 'ira') {
      // Sparkly joyful "hee-hee ta-da!" chime
      this._sweep(587, 880, 'sine', 0.09, 0.2, t);
      this._sweep(659, 988, 'sine', 0.09, 0.2, t + 0.09);
      this._tone(1046, 'triangle', 0.24, 0.2, this.sfx, t + 0.18);
      this._tone(1318, 'sine', 0.28, 0.12, this.sfx, t + 0.22);
    } else if (charId === 'mia') {
      // Speedy sneaker "zip-ZOOM!" whistle
      this._sweep(420, 1240, 'triangle', 0.11, 0.19, t);
      this._sweep(1240, 620, 'sine', 0.11, 0.16, t + 0.1);
      this._sweep(520, 1380, 'sine', 0.12, 0.15, t + 0.2);
    } else if (charId === 'ziggy') {
      // Big cartoon spring "BOING-boing!"
      this._wobbleTone(210, 620, 22, 0.26, 0.22, 'triangle', this.sfx, t);
      this._wobbleTone(320, 740, 26, 0.2, 0.15, 'sine', this.sfx, t + 0.2);
    } else if (charId === 'stella') {
      // Cute double puppy "ARF! ARF!" + happy yip!
      this._sweep(460, 250, 'sawtooth', 0.09, 0.16, t);
      this._sweep(520, 280, 'sawtooth', 0.11, 0.18, t + 0.14);
      this._sweep(640, 920, 'sine', 0.08, 0.12, t + 0.28);
    } else if (charId === 'robo') {
      // Quirky robot "beep-bloop-zort!"
      this._tone(720, 'square', 0.06, 0.09, this.sfx, t);
      this._tone(480, 'square', 0.07, 0.09, this.sfx, t + 0.07);
      this._sweep(920, 320, 'square', 0.11, 0.08, t + 0.15);
      this._tone(1080, 'sine', 0.14, 0.16, this.sfx, t + 0.26);
    } else if (charId === 'alien') {
      // Goofy wobbling alien giggle "gloop-bleep-hee-hee!"
      this._wobbleTone(460, 880, 18, 0.14, 0.2, 'sine', this.sfx, t);
      this._wobbleTone(780, 520, 24, 0.12, 0.17, 'sine', this.sfx, t + 0.14);
      this._sweep(680, 1180, 'sine', 0.08, 0.16, t + 0.26);
      this._sweep(760, 1280, 'sine', 0.09, 0.16, t + 0.34);
    } else {
      this.playClick();
    }
  }

  /** Light, cute throttled movement sound as characters walk or drive! */
  playCharacterStep(charId, key = charId) {
    if (!this.ctx || this.muted) return;
    const nowMs = performance.now();
    const minGap = charId === 'rover' || charId === 'skypod' ? 240 : 210;
    if (nowMs - (this.lastStepAt[key] || 0) < minGap) return;
    this.lastStepAt[key] = nowMs;

    const t = this.ctx.currentTime;
    const jit = 0.94 + Math.random() * 0.14;
    if (charId === 'ira') {
      this._tone(580 * jit, 'sine', 0.06, 0.055, this.sfx, t);
    } else if (charId === 'mia') {
      this._sweep(420 * jit, 660 * jit, 'triangle', 0.05, 0.05, t);
    } else if (charId === 'ziggy') {
      this._sweep(220 * jit, 380 * jit, 'triangle', 0.08, 0.075, t);
    } else if (charId === 'stella') {
      this._sweep(310 * jit, 230 * jit, 'triangle', 0.06, 0.06, t);
    } else if (charId === 'robo') {
      this._tone(860 * jit, 'square', 0.035, 0.03, this.sfx, t);
    } else if (charId === 'rover') {
      this._sweep(110 * jit, 138 * jit, 'triangle', 0.12, 0.05, t);
    } else if (charId === 'skypod') {
      this._sweep(240 * jit, 360 * jit, 'sine', 0.11, 0.048, t);
    }
  }

  playClick() {
    if (!this.ctx || this.muted) return;
    this._sweep(520, 680, 'triangle', 0.07, 0.14, this.ctx.currentTime);
  }

  playBuild() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._tone(392, 'triangle', 0.14, 0.22, this.sfx, t);
    this._tone(523, 'triangle', 0.16, 0.22, this.sfx, t + 0.07);
    this._tone(784, 'sine', 0.28, 0.24, this.sfx, t + 0.14);
  }

  playCollect() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._sweep(580, 1080, 'sine', 0.14, 0.18, t);
  }

  playLettuce() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._tone(523, 'sine', 0.12, 0.2, this.sfx, t);
    this._tone(659, 'sine', 0.12, 0.2, this.sfx, t + 0.06);
    this._tone(784, 'sine', 0.25, 0.22, this.sfx, t + 0.12);
  }

  playWarp() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._sweep(220, 960, 'sine', 0.36, 0.2, t);
    this._sweep(160, 720, 'triangle', 0.42, 0.12, t + 0.05);
  }

  playAlienBeep() {
    this.playCharacterTap('alien');
  }

  playSticker() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [523, 659, 784, 1046].forEach((hz, i) => {
      this._tone(hz, 'triangle', 0.26, 0.2, this.sfx, t + i * 0.065);
    });
  }

  playSneeze() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._sweep(300, 560, 'sawtooth', 0.14, 0.11, t);
    this._sweep(920, 140, 'square', 0.22, 0.18, t + 0.17);
    this._tone(1046, 'sine', 0.2, 0.16, this.sfx, t + 0.35);
    this._tone(1318, 'sine', 0.25, 0.16, this.sfx, t + 0.42);
  }

  playSupernovaBoom() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._sweep(220, 42, 'sawtooth', 0.75, 0.26, t);
    this._sweep(480, 120, 'triangle', 0.55, 0.18, t + 0.02);
    [523, 659, 784, 987, 1175].forEach((hz, i) => {
      this._tone(hz, 'sine', 0.65, 0.08, this.sfx, t + 0.18 + i * 0.05);
    });
  }

  playLigoWhoop() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._sweep(65, 390, 'sine', 0.55, 0.28, t);
  }

  playBeamSafe() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._sweep(880, 320, 'triangle', 0.3, 0.18, t);
    this._tone(523, 'sine', 0.2, 0.18, this.sfx, t + 0.25);
  }
}

export const spaceAudio = new SpaceAudio();
