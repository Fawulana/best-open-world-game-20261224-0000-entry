// Valley sounds, synthesized live: soft chimes for parcels and shards,
// a wooden creak for the cart, and a gentle plucked melody at dusk.
// No audio files — everything is an oscillator and an envelope.

export class ValleyAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.nextNote = 0;
    this.step = 0;
  }

  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, gain, type = 'sine', when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  parcelDelivered() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.7, 0.12, 'triangle', i * 0.11));
  }

  shardFound() {
    this.tone(1318.5, 0.45, 0.09, 'sine');
    this.tone(1760, 0.6, 0.07, 'sine', 0.09);
  }

  cartBell() {
    this.tone(1567.98, 0.35, 0.06, 'triangle');
  }

  footstep() {
    this.tone(90 + Math.random() * 30, 0.08, 0.025, 'sine');
  }

  // A slow pentatonic wander, one pluck every couple of seconds.
  ambience(now, dusk) {
    if (!this.ctx || this.muted || now < this.nextNote) return;
    this.nextNote = now + 1.6 + Math.random() * 1.8;
    const scale = [261.63, 293.66, 329.63, 392, 440, 523.25];
    const idx = Math.abs(Math.round(Math.sin(this.step * 1.7) * 3 + 2.5)) % scale.length;
    this.step++;
    this.tone(scale[idx], 1.6, 0.035 + dusk * 0.02, 'triangle');
    if (this.step % 4 === 0) this.tone(scale[idx] / 2, 2.4, 0.03, 'sine');
  }
}
