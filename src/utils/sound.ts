class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean): void {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.12,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors in restricted environments
    }
  }

  public playMove(): void {
    this.tone(240, 0.075, 'triangle', 0.11);
    this.tone(160, 0.055, 'sine', 0.08, 0.02);
  }

  public playCapture(): void {
    this.tone(190, 0.11, 'sawtooth', 0.09);
    this.tone(110, 0.14, 'triangle', 0.13, 0.02);
  }

  public playCardDraw(): void {
    this.tone(420, 0.06, 'sine', 0.07);
    this.tone(580, 0.08, 'triangle', 0.08, 0.045);
  }

  public playCheck(): void {
    this.tone(523.25, 0.14, 'triangle', 0.12);
    this.tone(659.25, 0.18, 'triangle', 0.13, 0.09);
  }

  public playReverse(): void {
    this.tone(330, 0.1, 'sine', 0.1);
    this.tone(440, 0.1, 'sine', 0.1, 0.07);
    this.tone(330, 0.14, 'sine', 0.1, 0.14);
  }

  public playRevive(): void {
    this.tone(392, 0.11, 'triangle', 0.1);
    this.tone(523.25, 0.12, 'triangle', 0.11, 0.08);
    this.tone(659.25, 0.16, 'sine', 0.11, 0.16);
  }

  public playVictory(): void {
    this.tone(392, 0.14, 'triangle', 0.11);
    this.tone(493.88, 0.14, 'triangle', 0.11, 0.11);
    this.tone(587.33, 0.16, 'triangle', 0.12, 0.22);
    this.tone(783.99, 0.34, 'triangle', 0.14, 0.34);
  }

  public playInvalid(): void {
    this.tone(150, 0.1, 'sawtooth', 0.06);
  }
}

export const soundFx = new SoundEngine();
