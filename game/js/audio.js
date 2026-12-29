// audio.js — every sound in Feather Frenzy is synthesised with WebAudio:
// no audio files, nothing to load, and a mute toggle on M.

export class SoundBox {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = 0;
    this.musicStep = 0;
  }

  unlock() {
    if (!this.context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.context = new AudioCtor();
    }
    if (this.context && this.context.state === 'suspended') this.context.resume();
  }

  tone(freqFrom, freqTo, seconds, type, volume, when = 0) {
    if (!this.context || this.muted) return;
    const ctx = this.context;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + when;
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  gobble() {
    // A wobbly triple-syllable gobble: the turkey's signature noise.
    for (let i = 0; i < 3; i++) {
      this.tone(420 + i * 60, 180, 0.09, 'sawtooth', 0.12, i * 0.1);
    }
  }

  squawk() {
    this.tone(900, 300, 0.16, 'square', 0.14);
    this.tone(1200, 500, 0.12, 'square', 0.1, 0.05);
  }

  munch() {
    this.tone(220, 90, 0.07, 'triangle', 0.2);
    this.tone(330, 140, 0.07, 'triangle', 0.16, 0.06);
  }

  thud() {
    this.tone(120, 50, 0.18, 'sine', 0.3);
  }

  whoosh() {
    this.tone(300, 1400, 0.14, 'sine', 0.06);
  }

  alarmSting() {
    // The farmer has spotted the turkey: two brassy notes.
    this.tone(392, 392, 0.12, 'square', 0.12);
    this.tone(311, 311, 0.2, 'square', 0.12, 0.12);
  }

  fanfare(escaped) {
    const notes = escaped ? [523, 659, 784, 1047] : [392, 330, 262, 196];
    notes.forEach((freq, i) => this.tone(freq, freq, 0.22, 'triangle', 0.16, i * 0.16));
  }

  // A lazy banjo-ish bass line while a run is on; steps advance in update().
  updateMusic(dt, playing) {
    if (!this.context || this.muted || !playing) return;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    this.musicTimer = 0.24;
    const line = [196, 0, 262, 0, 294, 0, 262, 220];
    const freq = line[this.musicStep % line.length];
    this.musicStep += 1;
    if (freq) this.tone(freq, freq, 0.2, 'triangle', 0.05);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
