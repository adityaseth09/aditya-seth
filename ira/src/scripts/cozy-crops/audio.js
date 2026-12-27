/**
 * Zero-download Web Audio API SFX + Soothing Background Music + Garden Ambience!
 * - Gentle F-major pentatonic music-box melody over warm soft chords
 * - Weather-aware ambience: birdsong (Normal/Sun), soft rain patter (Rain), icy chimes (Winter)
 * - Unique sounds when clicking/petting every helper pet & playable character
 * - Merchant Milo chuckle ("hmm! ha-ha!") on funny sale reactions!
 */

const NOTE_HZ = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
};

const CHORD_PROGRESSION = [
  ['F3', 'A3', 'C4', 'E4'],
  ['D3', 'F3', 'A3', 'C4'],
  ['Bb3', 'D4', 'F4', 'A4'],
  ['C3', 'E3', 'G3', 'A3'],
];

const MELODY_NORMAL = [
  'A4', null, 'C5', 'D5',  'C5', null, 'A4', null,
  'G4', 'A4', 'F4', null,  'A4', null, null, null,
  'F4', null, 'A4', 'C5',  'D5', null, 'F5', null,
  'E5', 'D5', 'C5', null,  'G4', null, null, null,
];

const MELODY_RAIN = [
  'E5', null, 'C5', null,  'A4', null, 'G4', null,
  'F4', null, null, 'A4',  'G4', null, null, null,
  'D5', null, 'A4', null,  'F4', null, 'E4', null,
  'G4', null, 'C5', null,  'E4', null, null, null,
];

const MELODY_WINTER = [
  'A5', null, null, 'G5',  'F5', null, 'C5', null,
  'D5', null, 'F5', null,  'E5', null, null, null,
  'F5', null, null, 'E5',  'D5', null, 'A4', null,
  'C5', null, 'G4', null,  'A4', null, null, null,
];

class CozyAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.muted = false;
    this.musicEnabled = true;
    this.musicRunning = false;
    this.musicTimer = null;
    this.stepIdx = 0;
    this.weatherMood = 'normal';
    this.ambientTimer = null;
    this.rainNode = null;
    this.rainGain = null;
  }

  unlock() {
    if (typeof window === 'undefined') return false;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.92;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.34;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.88;
      this.sfxGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.musicEnabled && !this.muted && !this.musicRunning) {
      this.startMusic();
    }
    this._startAmbientLoop();
    this._syncRainAmbience();
    return true;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.92, this.ctx.currentTime, 0.06);
    }
    if (!this.muted && this.musicEnabled && this.ctx) {
      this.startMusic();
      this._startAmbientLoop();
    }
    this._syncRainAmbience();
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicEnabled ? 0.34 : 0, this.ctx.currentTime, 0.08);
    }
    if (this.musicEnabled && !this.muted && this.ctx) {
      this.startMusic();
    }
  }

  setWeatherMood(phase) {
    this.weatherMood = phase || 'normal';
    this._syncRainAmbience();
  }

  _createNoiseBuffer(durationSec = 2.0) {
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * durationSec);
    const buf = this.ctx.createBuffer(1, len, rate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      // Smooth edge fade so looped drizzle never clicks or sounds harsh
      const edge = Math.min(1, i / (rate * 0.08), (len - i) / (rate * 0.08));
      data[i] = last * 2.2 * edge;
    }
    return buf;
  }

  _syncRainAmbience() {
    if (!this.ctx || !this.masterGain) return;
    const wantRain = this.weatherMood === 'rain' && !this.muted;
    if (wantRain && !this.rainNode) {
      const src = this.ctx.createBufferSource();
      src.buffer = this._createNoiseBuffer(3.0);
      src.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      // Warm muffled drizzle (no static hiss!)
      filter.frequency.value = 420;
      const g = this.ctx.createGain();
      g.gain.value = 0.0001;
      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start();
      this.rainNode = src;
      this.rainGain = g;
    }
    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(wantRain ? 0.014 : 0.0001, this.ctx.currentTime, 0.6);
    }
  }

  _startAmbientLoop() {
    if (this.ambientTimer) return;
    const scheduleNext = () => {
      const waitMs = this.weatherMood === 'rain'
        ? 1800 + Math.random() * 2400
        : 4500 + Math.random() * 5500;
      this.ambientTimer = window.setTimeout(() => {
        if (this.ctx && this.ctx.state === 'running' && !this.muted) {
          if (this.weatherMood === 'normal' || this.weatherMood === 'sun') {
            this.gardenBirdChirp();
          } else if (this.weatherMood === 'rain') {
            // Delicate soft raindrop plink that blends sweetly with the music!
            const f = 820 + Math.random() * 380;
            this._tone(f, f * 1.18, 0.14, 'sine', 0.032, 0);
          } else if (this.weatherMood === 'winter') {
            this._tone(1318, 1760, 0.35, 'sine', 0.045, 0);
            this._tone(1568, 2093, 0.38, 'sine', 0.035, 0.16);
          }
        }
        scheduleNext();
      }, waitMs);
    };
    scheduleNext();
  }

  gardenBirdChirp() {
    if (!this._ready()) return;
    const base = 1850 + Math.random() * 650;
    this._tone(base, base * 1.28, 0.09, 'sine', 0.06, 0);
    this._tone(base * 1.12, base * 1.42, 0.11, 'sine', 0.055, 0.13);
    if (Math.random() < 0.45) {
      this._tone(base * 1.05, base * 1.32, 0.08, 'sine', 0.045, 0.3);
    }
  }

  _playNoiseBurst(duration, filterHz, gainPeak, delay = 0) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this._createNoiseBuffer(Math.max(0.25, duration + 0.05));
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterHz, now);
    filter.Q.value = 1.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainPeak, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + duration + 0.04);
  }

  startMusic() {
    if (this.musicRunning || !this.ctx) return;
    this.musicRunning = true;
    const stepMs = 460;

    const tick = () => {
      if (!this.musicRunning) return;
      if (this.ctx && this.ctx.state === 'running' && !this.muted && this.musicEnabled) {
        this._playMusicStep(this.stepIdx);
        this.stepIdx = (this.stepIdx + 1) % 32;
      }
      this.musicTimer = window.setTimeout(tick, stepMs);
    };
    tick();
  }

  stopMusic() {
    this.musicRunning = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _playMusicStep(step) {
    const now = this.ctx.currentTime;

    if (step % 8 === 0) {
      const chordIdx = Math.floor(step / 8) % CHORD_PROGRESSION.length;
      const chord = CHORD_PROGRESSION[chordIdx];
      chord.forEach((n, i) => {
        const hz = NOTE_HZ[n];
        if (!hz) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(i === 0 ? 0.095 : 0.055, now + 0.55);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 3.9);
      });
    }

    const melody = this.weatherMood === 'rain'
      ? MELODY_RAIN
      : this.weatherMood === 'winter'
        ? MELODY_WINTER
        : MELODY_NORMAL;
    const note = melody[step % melody.length];
    if (note && NOTE_HZ[note]) {
      const hz = NOTE_HZ[note];
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const g = this.ctx.createGain();

      osc.type = this.weatherMood === 'winter' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(hz, now);

      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(hz * 2, now);

      const og = this.ctx.createGain();
      og.gain.value = this.weatherMood === 'winter' ? 0.25 : 0.12;

      const decay = this.weatherMood === 'rain' ? 1.15 : 0.9;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(g);
      overtone.connect(og);
      og.connect(g);
      g.connect(this.musicGain);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + decay + 0.05);
      overtone.stop(now + decay + 0.05);
    }
  }

  _ready() {
    if (this.muted) return false;
    return this.unlock() && Boolean(this.ctx);
  }

  _tone(freq, endFreq, duration, type = 'sine', gainPeak = 0.22, delay = 0) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() { this._tone(540, 660, 0.06, 'triangle', 0.14); }
  plant() {
    this._tone(210, 320, 0.1, 'triangle', 0.18);
    this._tone(340, 460, 0.09, 'sine', 0.14, 0.05);
  }
  pop() {
    this._tone(330, 780, 0.12, 'sine', 0.24);
    this._tone(660, 990, 0.09, 'triangle', 0.14, 0.04);
  }
  water() {
    this._tone(680, 420, 0.11, 'sine', 0.16);
    this._tone(880, 560, 0.1, 'sine', 0.14, 0.06);
  }
  refill() {
    [420, 520, 660, 820].forEach((f, i) => {
      this._tone(f, f * 1.08, 0.12, 'sine', 0.16, i * 0.055);
    });
  }
  splashGiggle() {
    this._tone(700, 980, 0.09, 'sine', 0.18);
    this._tone(920, 600, 0.1, 'sine', 0.18, 0.08);
    this._tone(780, 1080, 0.1, 'sine', 0.16, 0.16);
  }
  teamHeart() {
    [523, 659, 784, 1046].forEach((f, i) => {
      this._tone(f, f * 1.02, 0.18, 'triangle', 0.16, i * 0.06);
    });
  }
  coin() {
    this._tone(988, 988, 0.1, 'sine', 0.19);
    this._tone(1319, 1340, 0.22, 'sine', 0.18, 0.07);
  }
  buy() {
    this._tone(587, 740, 0.11, 'triangle', 0.18);
    this._tone(880, 1046, 0.18, 'triangle', 0.16, 0.08);
  }
  hatch() {
    this._tone(300, 190, 0.09, 'square', 0.1);
    [523, 659, 784, 1046, 1318].forEach((f, i) => {
      this._tone(f, f, 0.2, 'triangle', 0.18, 0.09 + i * 0.07);
    });
  }
  petChirp() {
    this._tone(680, 1050, 0.11, 'sine', 0.18);
    this._tone(880, 1260, 0.13, 'sine', 0.16, 0.1);
  }

  /** Merchant Milo's cozy greeting ("hmm!") and cheerful chuckle ("hmm! ha-ha!"). */
  merchantChuckle(big = false) {
    if (!this._ready()) return;
    // Friendly warm "hmm!"
    this._tone(175, 225, 0.16, 'triangle', 0.18, 0);
    if (big) {
      // Hearty "ha-ha-ha!" chuckle on special/funny crop reactions!
      this._tone(275, 315, 0.09, 'triangle', 0.2, 0.22);
      this._tone(315, 275, 0.09, 'triangle', 0.2, 0.34);
      this._tone(355, 295, 0.11, 'triangle', 0.19, 0.46);
      this._playNoiseBurst(0.06, 950, 0.16, 0.22);
      this._playNoiseBurst(0.06, 1050, 0.16, 0.34);
      this._playNoiseBurst(0.07, 1150, 0.15, 0.46);
    } else {
      // Soft friendly "ha-ha!"
      this._tone(260, 295, 0.08, 'triangle', 0.15, 0.2);
      this._tone(295, 265, 0.09, 'triangle', 0.14, 0.32);
    }
  }

  /** Unique sound when clicking/petting each helper animal! */
  playPetSound(species) {
    if (!this._ready()) return;
    if (species === 'rabbit') {
      // Soft cozy "hush-hush" snuffle-hop!
      this._playNoiseBurst(0.11, 1600, 0.3, 0);
      this._playNoiseBurst(0.12, 1900, 0.28, 0.13);
      this._tone(360, 480, 0.07, 'sine', 0.07, 0.03);
    } else if (species === 'dog') {
      // Playful little doggy bark ("arf! arf!")
      this._tone(340, 560, 0.09, 'sawtooth', 0.11, 0);
      this._tone(560, 210, 0.09, 'triangle', 0.13, 0.04);
      this._tone(390, 620, 0.08, 'sawtooth', 0.11, 0.17);
      this._tone(620, 230, 0.1, 'triangle', 0.12, 0.2);
    } else if (species === 'bee') {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoG = this.ctx.createGain();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(215, now);
      lfo.frequency.value = 34;
      lfoG.gain.value = 26;
      lfo.connect(lfoG);
      lfoG.connect(osc.frequency);
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 680;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.36);
      lfo.stop(now + 0.36);
    } else if (species === 'bird') {
      this._tone(1750, 2450, 0.09, 'sine', 0.14, 0);
      this._tone(2050, 2850, 0.1, 'sine', 0.13, 0.11);
    } else if (species === 'frog') {
      this._tone(155, 225, 0.1, 'square', 0.09, 0);
      this._tone(210, 310, 0.12, 'square', 0.08, 0.12);
    } else if (species === 'axolotl') {
      this._tone(420, 920, 0.09, 'sine', 0.15, 0);
      this._tone(540, 1120, 0.09, 'sine', 0.14, 0.1);
      this._tone(680, 1320, 0.1, 'sine', 0.12, 0.19);
    } else if (species === 'capybara') {
      // Warm cozy "hmm-mm" hum!
      this._tone(195, 235, 0.18, 'triangle', 0.17, 0);
      this._tone(235, 215, 0.22, 'triangle', 0.15, 0.19);
    } else if (species === 'butterfly') {
      [1046, 1318, 1568, 1760].forEach((f, i) => {
        this._tone(f, f * 1.04, 0.14, 'sine', 0.1, i * 0.055);
      });
    } else {
      this.petChirp();
    }
  }

  /** Unique sound when clicking any of the 5 playable characters! */
  playCharacterSound(charId) {
    if (!this._ready()) return;
    if (charId === 'stella') {
      this._tone(430, 690, 0.09, 'triangle', 0.16, 0);
      this._tone(680, 320, 0.08, 'triangle', 0.13, 0.06);
      this._tone(780, 1080, 0.1, 'sine', 0.14, 0.16);
    } else if (charId === 'robo') {
      this._tone(660, 660, 0.08, 'square', 0.09, 0);
      this._tone(990, 1320, 0.1, 'square', 0.09, 0.09);
      this._tone(520, 780, 0.1, 'triangle', 0.11, 0.2);
    } else if (charId === 'ira') {
      [784, 987, 1318, 1568].forEach((f, i) => {
        this._tone(f, f, 0.18, 'triangle', 0.13, i * 0.05);
      });
    } else if (charId === 'mia') {
      this._tone(520, 820, 0.09, 'triangle', 0.15, 0);
      this._tone(640, 1020, 0.11, 'triangle', 0.15, 0.1);
    } else if (charId === 'ziggy') {
      this._tone(320, 880, 0.15, 'sine', 0.17, 0);
      this._tone(880, 640, 0.09, 'triangle', 0.13, 0.13);
    } else {
      this.click();
    }
  }

  hybridDiscover() {
    [523, 659, 784, 987, 1175, 1568].forEach((f, i) => {
      this._tone(f, f * 1.01, 0.26, 'sine', 0.18, i * 0.065);
    });
  }
  giantCombo() {
    [523, 659, 784, 1046].forEach((f, i) => {
      this._tone(f, f, 0.45, 'triangle', 0.16, i * 0.05);
    });
    [1318, 1568, 2093].forEach((f, i) => {
      this._tone(f, f, 0.3, 'sine', 0.14, 0.22 + i * 0.08);
    });
  }
  dealChime() {
    this._tone(740, 987, 0.13, 'triangle', 0.15);
    this._tone(1108, 1480, 0.2, 'sine', 0.13, 0.09);
  }
  error() { this._tone(210, 165, 0.14, 'sawtooth', 0.11); }
}

export const audio = new CozyAudio();
