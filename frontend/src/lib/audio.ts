export type SoundKind = 'hover' | 'click' | 'success' | 'error' | 'toggle';

interface WebkitWindow {
  webkitAudioContext?: typeof AudioContext;
}

/** Деликатный синтезатор микро-звуков: чистый Web Audio API, ноль внешних файлов. */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private enabled = false;
  private lastHover = 0;

  setEnabled(value: boolean): void {
    this.enabled = value;
    if (value) {
      this.ensureContext();
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): void {
    if (this.ctx) return;
    const w = window as Window & WebkitWindow;
    const Ctor = window.AudioContext ?? w.webkitAudioContext;
    if (!Ctor) return;
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.14;
    this.master.connect(this.ctx.destination);
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType,
    peak: number,
    delay = 0,
    glideTo?: number,
  ): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (glideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(glideTo, t + duration);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  }

  private whoosh(): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const t = ctx.currentTime;
    const length = Math.floor(ctx.sampleRate * 0.2);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, t);
    filter.frequency.exponentialRampToValueAtTime(220, t + 0.2);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(t);
  }

  play(kind: SoundKind): void {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx || !this.master) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    switch (kind) {
      case 'hover': {
        const now = performance.now();
        if (now - this.lastHover < 70) return;
        this.lastHover = now;
        this.tone(1800, 0.05, 'sine', 0.045, 0, 2400);
        break;
      }
      case 'click':
        this.tone(240, 0.09, 'triangle', 0.1);
        this.tone(960, 0.06, 'sine', 0.05, 0.012);
        break;
      case 'success': {
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((freq, index) => {
          this.tone(freq, 0.16, 'sine', 0.08, index * 0.085);
        });
        break;
      }
      case 'error':
        this.tone(160, 0.22, 'sawtooth', 0.07, 0, 110);
        break;
      case 'toggle':
        this.whoosh();
        break;
    }
  }

  dispose(): void {
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close();
    }
    this.ctx = null;
    this.master = null;
  }
}