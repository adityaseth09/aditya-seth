/**
 * Rich multi-voice Web Audio Music & Kitchen SFX Engine for Yum Across the Universe!
 * Zero external audio files — warm filtered chords, bouncy marimba/music-box melodies,
 * subtle echo feedback, gentle basslines, soft shaker ticks, and goofy cosmic fills!
 *
 * 4 Switchable Cooking Music Tracks (Ira's picks!):
 *   1. 'bubbly' — bouncy marimba pop + cheerful bubbly off-beats + warm maj7 chords
 *   2. 'cozy'   — twinkling café music-box + lush drifting chord pads + soft plucked bass
 *   3. 'sleepy' — dreamy slow lullaby harp + warm low-passed pad chords
 *   4. 'space'  — goofy cosmic groove with bass boings, alien giggles & slide-whistle fills!
 */
const HZ = {
  A2: 110.0, B2: 123.47,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.0, B5: 987.77, C6: 1046.5,
};

const BUBBLY_MELODY = [
  'E5', 'G5', 'A5', null,  'C6', 'A5', 'G5', 'POP',
  'F5', 'A5', 'G5', null,  'E5', 'D5', 'C5', null,
  'D5', 'E5', 'G5', 'A5',  'G5', 'E5', 'D5', 'POP',
  'E5', 'G5', 'C6', 'B5',  'G5', null, 'CHIME', null,
];
const BUBBLY_BASS = [
  'C3', null, 'G3', null,  'C3', null, 'E3', null,
  'F3', null, 'C3', null,  'F3', null, 'A3', null,
  'G3', null, 'D3', null,  'G3', null, 'B3', null,
  'C3', null, 'G3', null,  'C3', 'D3', 'E3', 'G3',
];
const BUBBLY_CHORDS = [
  ['C4', 'E4', 'G4', 'B4'],
  ['F4', 'A4', 'C5', 'E5'],
  ['G4', 'B4', 'D5', 'F5'],
  ['C4', 'E4', 'G4', 'A4'],
];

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

const SLEEPY_MELODY = [
  'E5', null, null, 'D5',  'C5', null, 'G4', null,
  'A4', null, null, 'C5',  'B4', null, null, null,
  'G4', null, null, 'A4',  'C5', null, 'E5', null,
  'D5', null, null, 'B4',  'C5', null, null, null,
];
const SLEEPY_CHORDS = [
  ['C3', 'G3', 'E4'],
  ['A2', 'E3', 'C4'],
  ['F3', 'C4', 'A4'],
  ['G3', 'D4', 'B4'],
];

const SPACE_MELODY = [
  'C5', 'E5', 'G5', null,  'A5', 'G5', 'E5', 'GIGGLE',
  'F4', 'A4', 'C5', null,  'D5', 'C5', 'A4', 'BOING',
  'G4', 'B4', 'D5', 'F5',  'E5', null, 'C5', 'WHEEE',
  'D5', 'E5', 'G5', 'E5',  'C5', null, 'BLIP', null,
];
const SPACE_BASS = [
  'C3', null, 'G3', null,  'C3', null, 'E3', null,
  'F3', null, 'C3', null,  'F3', null, 'A3', null,
  'G3', null, 'D3', null,  'G3', null, 'B3', null,
  'C3', null, 'G3', null,  'C3', 'D3', 'E3', 'G3',
];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicBus = null;
    this.musicFilter = null;
    this.sfxBus = null;
    this.noiseBuf = null;
    this.muted = false;
    this.musicStyle = 'bubbly'; // 'bubbly' | 'cozy' | 'sleepy' | 'space' | 'off'
    this.musicTimer = null;
    this.running = false;
    this.stepIdx = 0;
  }

  ensure() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(this.ctx.destination);

      // Warm low-pass filter on music bus so chords & bells feel velvety, never harsh!
      this.musicFilter = this.ctx.createBiquadFilter();
      this.musicFilter.type = 'lowpass';
      this.musicFilter.frequency.value = 2600;
      this.musicFilter.Q.value = 0.6;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.28;
      this.musicBus.connect(this.musicFilter);
      this.musicFilter.connect(this.master);

      // Soft kitchen-echo send (gentle delay reverb feel!)
      const delay = this.ctx.createDelay(0.6);
      delay.delayTime.value = 0.26;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.22;
      const wet = this.ctx.createGain();
      wet.gain.value = 0.22;
      this.musicFilter.connect(delay);
      delay.connect(fb);
      fb.connect(delay);
      delay.connect(wet);
      wet.connect(this.master);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.85;
      this.sfxBus.connect(this.master);

      // Short white noise buffer for gentle shaker & sizzle textures
      const len = Math.floor(this.ctx.sampleRate * 0.25);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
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
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.05);
    }
    if (this.muted) this.stopMusic();
    else this.startMusic();
  }

  setMusicStyle(style) {
    this.musicStyle = style;
    this.stepIdx = 0;
    if (this.musicFilter && this.ctx) {
      const cut = style === 'sleepy' ? 1150 : style === 'cozy' ? 1850 : style === 'bubbly' ? 2900 : 2600;
      this.musicFilter.frequency.setTargetAtTime(cut, this.ctx.currentTime, 0.12);
    }
    this.stopMusic();
    if (!this.muted && style !== 'off') this.startMusic();
  }

  _note(hz, dur, type, vol, dest, when, attack = 0.015) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol, when + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.03);
  }

  _sweep(fromHz, toHz, dur, vol, type, dest, when) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, fromHz), when);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, toHz), when + dur);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.03);
  }

  _wobble(baseHz, topHz, lfoHz, dur, vol, type, dest, when) {
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(baseHz, when);
    osc.frequency.exponentialRampToValueAtTime(topHz, when + dur);
    lfo.frequency.setValueAtTime(lfoHz, when);
    lfoGain.gain.setValueAtTime(22, when);
    lfo.connect(lfoGain).connect(osc.frequency);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g).connect(dest);
    osc.start(when); lfo.start(when);
    osc.stop(when + dur + 0.03); lfo.stop(when + dur + 0.03);
  }

  _shaker(vol, when, dur = 0.045) {
    if (!this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5200;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(hp).connect(g).connect(this.musicBus);
    src.start(when);
    src.stop(when + dur + 0.01);
  }

  tone(freq, dur = 0.14, type = 'triangle', gainPeak = 0.08, delay = 0, slideTo = null) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    if (slideTo) this._sweep(freq, slideTo, dur, gainPeak, type, this.sfxBus, t0);
    else this._note(freq, dur, type, gainPeak, this.sfxBus, t0);
  }

  stopMusic() {
    this.running = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  startMusic() {
    if (this.running || this.muted || this.musicStyle === 'off') return;
    if (!this.ensure()) return;
    this.running = true;

    const tick = () => {
      if (!this.running || !this.ctx || this.muted || this.musicStyle === 'off') {
        this.running = false;
        return;
      }
      const now = this.ctx.currentTime;
      const style = this.musicStyle;
      let delayMs = 260;

      if (this.ctx.state === 'running') {
        if (style === 'bubbly') {
          // Super rich bubbly kitchen pop — marimba + maj7 shimmer arpeggio + sparkly bubble pops + crisp shaker!
          delayMs = 190;
          const idx = this.stepIdx % BUBBLY_MELODY.length;
          const m = BUBBLY_MELODY[idx];
          const b = BUBBLY_BASS[idx];
          const ch = BUBBLY_CHORDS[Math.floor(idx / 8) % BUBBLY_CHORDS.length];

          if (idx % 8 === 0) {
            ch.forEach((cn, i) => this._note(HZ[cn], 1.6, 'sine', 0.044, this.musicBus, now + i * 0.025, 0.07));
          }
          // Light dancing background arpeggio chime on off-beats!
          if (idx % 2 === 1) {
            const arp = ch[(idx >> 1) % ch.length];
            this._note(HZ[arp] * 2, 0.16, 'sine', 0.028, this.musicBus, now, 0.008);
          }
          if (b && HZ[b]) {
            this._sweep(HZ[b] * 0.94, HZ[b] * 1.02, 0.19, 0.17, 'triangle', this.musicBus, now);
          }
          if (m === 'POP') {
            this._sweep(480, 1240, 0.085, 0.095, 'sine', this.musicBus, now);
            this._sweep(760, 1620, 0.075, 0.065, 'sine', this.musicBus, now + 0.055);
          } else if (m === 'CHIME') {
            this._note(HZ.E5, 0.28, 'sine', 0.09, this.musicBus, now);
            this._note(HZ.G5, 0.34, 'sine', 0.1, this.musicBus, now + 0.05);
            this._note(HZ.C6, 0.52, 'triangle', 0.085, this.musicBus, now + 0.1);
          } else if (m && HZ[m]) {
            // Warm wooden marimba bell = fundamental + soft octave + tiny attack click
            this._note(HZ[m], 0.26, 'triangle', 0.165, this.musicBus, now, 0.006);
            this._note(HZ[m] * 2, 0.11, 'sine', 0.042, this.musicBus, now, 0.004);
            this._note(HZ[m] * 3, 0.045, 'sine', 0.015, this.musicBus, now, 0.002);
          }
          if (idx % 2 === 1) this._shaker(idx % 4 === 1 ? 0.036 : 0.058, now);
        } else if (style === 'cozy') {
          // Twinkling celesta music-box + warm drifting café pads + soft bass pulse
          delayMs = 315;
          const idx = this.stepIdx % COZY_MELODY.length;
          const m = COZY_MELODY[idx];
          if (idx % 8 === 0) {
            const ch = COZY_CHORDS[(idx / 8) % COZY_CHORDS.length];
            ch.forEach((cn, i) => this._note(HZ[cn], 2.5, 'sine', 0.048, this.musicBus, now + i * 0.04, 0.14));
          }
          if (m && HZ[m]) {
            this._note(HZ[m], 0.62, 'sine', 0.145, this.musicBus, now, 0.012);
            this._note(HZ[m] * 2, 0.28, 'triangle', 0.032, this.musicBus, now, 0.008);
          }
          if (idx % 4 === 2) {
            const ch = COZY_CHORDS[Math.floor(idx / 8) % COZY_CHORDS.length];
            this._note(HZ[ch[2]] * 2, 0.32, 'sine', 0.025, this.musicBus, now, 0.015);
          }
        } else if (style === 'sleepy') {
          // Dreamy starlight lullaby — rolled harp chords, warm velvet bass hum & twinkling celesta overtones
          delayMs = 450;
          const idx = this.stepIdx % SLEEPY_MELODY.length;
          const m = SLEEPY_MELODY[idx];
          const ch = SLEEPY_CHORDS[Math.floor(idx / 8) % SLEEPY_CHORDS.length];
          if (idx % 8 === 0) {
            ch.forEach((cn, i) => this._note(HZ[cn], 3.8, 'sine', 0.05, this.musicBus, now + i * 0.18, 0.24));
            // Gentle deep warm lullaby root note
            this._note(HZ[ch[0]] * 0.5, 3.6, 'sine', 0.06, this.musicBus, now, 0.32);
          } else if (idx % 4 === 0) {
            this._note(HZ[ch[1]] * 2, 1.4, 'sine', 0.032, this.musicBus, now, 0.12);
          }
          if (m && HZ[m]) {
            this._note(HZ[m], 1.25, 'sine', 0.125, this.musicBus, now, 0.035);
            this._note(HZ[m] * 2, 0.65, 'triangle', 0.024, this.musicBus, now + 0.03, 0.04);
          }
        } else if (style === 'space') {
          // Goofy Silly Space groove from Ira's Planet Odyssey Explorers!
          delayMs = 215;
          const idx = this.stepIdx % SPACE_MELODY.length;
          const m = SPACE_MELODY[idx];
          const b = SPACE_BASS[idx];

          if (b && HZ[b]) {
            this._sweep(HZ[b] * 0.92, HZ[b] * 1.06, 0.18, 0.16, 'triangle', this.musicBus, now);
          }
          if (m === 'GIGGLE') {
            this._sweep(660, 880, 0.11, 0.065, 'sine', this.musicBus, now);
            this._sweep(720, 960, 0.11, 0.065, 'sine', this.musicBus, now + 0.065);
            this._sweep(790, 1080, 0.11, 0.07, 'sine', this.musicBus, now + 0.13);
          } else if (m === 'BOING') {
            this._wobble(260, 520, 26, 0.24, 0.12, 'triangle', this.musicBus, now);
          } else if (m === 'WHEEE') {
            this._sweep(440, 1180, 0.22, 0.11, 'sine', this.musicBus, now);
          } else if (m === 'BLIP') {
            this._sweep(980, 520, 0.06, 0.055, 'square', this.musicBus, now);
            this._sweep(620, 1160, 0.1, 0.08, 'sine', this.musicBus, now + 0.07);
          } else if (m && HZ[m]) {
            this._sweep(HZ[m] * 0.96, HZ[m], 0.18, 0.15, 'triangle', this.musicBus, now);
            this._note(HZ[m] * 1.5, 0.09, 'sine', 0.036, this.musicBus, now);
          }
          if (idx % 4 === 2) {
            this._sweep(1200, 620, 0.04, 0.045, 'sine', this.musicBus, now);
          }
        }
        this.stepIdx += 1;
      }
      this.musicTimer = setTimeout(tick, delayMs);
    };
    tick();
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
    const seq = [
      [392, 0.16], [392, 0.12], [440, 0.24], [392, 0.24], [523, 0.24], [494, 0.42],
    ];
    let offset = 0;
    seq.forEach(([freq, dur]) => {
      this.tone(freq, dur * 0.9, 'triangle', 0.085, offset);
      offset += dur;
    });
  }

  /** Speaks a food name out loud using browser Web Speech (Ira stays spelled I-R-A on screen, spoken as "EE-rah"!). */
  speak(text, slow = false) {
    try {
      if (!('speechSynthesis' in window)) return false;
      window.speechSynthesis.cancel();
      const spoken = String(text || '')
        .replace(/\bIra's\b/gi, "Eera's")
        .replace(/\bIra\b/gi, 'Eera')
        .replace(/\bTRAPPIST-1e\b/gi, 'Trappist one E');
      const utter = new SpeechSynthesisUtterance(spoken);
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
