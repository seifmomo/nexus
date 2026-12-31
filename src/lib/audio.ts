/**
 * NEXUS ambient audio engine.
 * Procedural Web Audio only — no audio files, no network requests.
 * The ambient pad stays deliberately quiet; UI ticks play on hover and click.
 */

interface ToneOptions {
  freq: number;
  duration: number;
  gain: number;
  type?: OscillatorType;
  delay?: number;
  glideTo?: number;
}

class NexusAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambientStop: (() => void) | null = null;
  private active = false;
  private lastHover = 0;
  private suspendTimer = 0;

  get isActive(): boolean {
    return this.active;
  }

  private createContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;

    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);
    return this.ctx;
  }

  async enable(): Promise<void> {
    const ctx = this.createContext();
    if (!ctx || !this.master) return;
    this.active = true;
    window.clearTimeout(this.suspendTimer);

    try {
      if (ctx.state !== 'running') await ctx.resume();
    } catch {
      /* Audio is an enhancement — ignore blocked contexts. */
    }

    if (!this.ambientStop) {
      this.ambientStop = this.buildAmbient(ctx, this.master);
    }

    const now = ctx.currentTime;
    const gain = this.master.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(Math.max(gain.value, 0.0001), now);
    gain.exponentialRampToValueAtTime(0.85, now + 1.4);
  }

  disable(): void {
    this.active = false;
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const gain = master.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(Math.max(gain.value, 0.0001), now);
    gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    this.suspendTimer = window.setTimeout(() => {
      if (!this.active && this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => undefined);
      }
    }, 480);
  }

  hover(): void {
    if (!this.active) return;
    const now = performance.now();
    if (now - this.lastHover < 90) return;
    this.lastHover = now;
    this.tone({ freq: 1480, glideTo: 1760, duration: 0.09, gain: 0.016, type: 'sine' });
  }

  click(): void {
    if (!this.active) return;
    this.tone({ freq: 620, glideTo: 930, duration: 0.2, gain: 0.04, type: 'triangle' });
    this.tone({ freq: 1240, duration: 0.28, gain: 0.016, delay: 0.05, type: 'sine' });
  }

  private tone({ freq, duration, gain, type = 'sine', delay = 0, glideTo }: ToneOptions): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master || ctx.state !== 'running') return;

    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(gain, t0 + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(env);
    env.connect(master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.06);
  }

  /** A slow, breathing ambient pad: warm low voices, a gentle filter sweep and airy shimmer. */
  private buildAmbient(ctx: AudioContext, destination: GainNode): () => void {
    const pad = ctx.createGain();
    pad.gain.value = 0.55;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    filter.Q.value = 0.7;

    pad.connect(filter);
    filter.connect(destination);

    const voices: Array<{ freq: number; gain: number; type: OscillatorType; detune: number }> = [
      { freq: 110, gain: 0.055, type: 'sine', detune: 0 },
      { freq: 164.81, gain: 0.038, type: 'sine', detune: 4 },
      { freq: 220, gain: 0.02, type: 'triangle', detune: -5 },
      { freq: 246.94, gain: 0.016, type: 'sine', detune: 6 },
      { freq: 493.88, gain: 0.005, type: 'sine', detune: 3 },
    ];

    const nodes: OscillatorNode[] = [];

    for (const voice of voices) {
      const osc = ctx.createOscillator();
      osc.type = voice.type;
      osc.frequency.value = voice.freq;
      osc.detune.value = voice.detune;

      const gain = ctx.createGain();
      gain.gain.value = voice.gain;

      osc.connect(gain);
      gain.connect(pad);
      osc.start();
      nodes.push(osc);
    }

    // Slow filter movement — the pad opens and closes like a distant breath.
    const sweep = ctx.createOscillator();
    sweep.frequency.value = 0.055;
    const sweepDepth = ctx.createGain();
    sweepDepth.gain.value = 190;
    sweep.connect(sweepDepth);
    sweepDepth.connect(filter.frequency);
    sweep.start();
    nodes.push(sweep);

    // Shimmer tremolo on the pad bus.
    const tremolo = ctx.createOscillator();
    tremolo.frequency.value = 0.12;
    const tremoloDepth = ctx.createGain();
    tremoloDepth.gain.value = 0.14;
    tremolo.connect(tremoloDepth);
    tremoloDepth.connect(pad.gain);
    tremolo.start();
    nodes.push(tremolo);

    return () => {
      for (const node of nodes) {
        try {
          node.stop();
        } catch {
          /* already stopped */
        }
      }
      pad.disconnect();
      filter.disconnect();
    };
  }
}

export const nexusAudio = new NexusAudio();
