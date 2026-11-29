/**
 * Synthesised car audio (no sound files): engine = two detuned oscillators through a low-pass
 * filter, pitch following RPM through 5 gears; tyre screech = band-passed noise; crashes = noise
 * burst. Starts on the first click/keypress (browsers block audio before that).
 */
const GEARS = [0, 9, 17, 25, 33, 60]; // upshift speeds in m/s

export class CarAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private engGain!: GainNode;
  private o1!: OscillatorNode;
  private o2!: OscillatorNode;
  private lp!: BiquadFilterNode;
  private screech!: GainNode;
  private noise!: AudioBuffer;
  muted = false;

  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') void this.ctx.resume(); return; }
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.master = ctx.createGain(); this.master.gain.value = 0.5; this.master.connect(ctx.destination);
    this.lp = ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 900; this.lp.Q.value = 3;
    this.engGain = ctx.createGain(); this.engGain.gain.value = 0;
    this.o1 = ctx.createOscillator(); this.o1.type = 'sawtooth';
    this.o2 = ctx.createOscillator(); this.o2.type = 'square';
    const g2 = ctx.createGain(); g2.gain.value = 0.35;
    this.o1.connect(this.lp); this.o2.connect(g2).connect(this.lp);
    this.lp.connect(this.engGain).connect(this.master);
    this.o1.start(); this.o2.start();
    // noise buffer shared by screech and crashes
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = this.noise; src.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2300; bp.Q.value = 6;
    this.screech = ctx.createGain(); this.screech.gain.value = 0;
    src.connect(bp).connect(this.screech).connect(this.master); src.start();
  }

  toggleMute() { this.muted = !this.muted; if (this.master) this.master.gain.value = this.muted ? 0 : 0.5; }

  /** speed m/s (abs), throttle 0..1, skid 0..1; driving=false fades the engine out. */
  update(speed: number, throttle: number, skid: number, driving: boolean) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    let g = 1;
    while (g < GEARS.length - 1 && speed > GEARS[g]) g++;
    const lo = GEARS[g - 1], hi = GEARS[g];
    const rpm = 0.25 + 0.75 * Math.min(1, (speed - lo) / (hi - lo)); // 0.25..1 within the gear
    const f = 38 + rpm * 95 + g * 6;
    this.o1.frequency.setTargetAtTime(f, t, 0.05);
    this.o2.frequency.setTargetAtTime(f * 1.505, t, 0.05);
    this.lp.frequency.setTargetAtTime(500 + throttle * 1500 + rpm * 600, t, 0.08);
    this.engGain.gain.setTargetAtTime(driving ? 0.1 + throttle * 0.1 : 0, t, 0.15);
    this.screech.gain.setTargetAtTime(driving ? Math.min(0.22, skid * 0.22) : 0, t, 0.06);
  }

  crash(strength: number) {
    const ctx = this.ctx;
    if (!ctx || strength < 3) return;
    const src = ctx.createBufferSource(); src.buffer = this.noise;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500 + strength * 40;
    const g = ctx.createGain();
    const t = ctx.currentTime;
    g.gain.setValueAtTime(Math.min(0.9, strength * 0.05), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    src.connect(lp).connect(g).connect(this.master);
    src.start(t, Math.random()); src.stop(t + 0.4);
  }
}
