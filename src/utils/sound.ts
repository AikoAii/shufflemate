class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.7; // 0..1
  private lastPlayedAt: Record<string, number> = {};

  public setEnabled(val: boolean): void {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setVolume(val: number): void {
    this.volume = Math.max(0, Math.min(1, val));
  }

  public getVolume(): number {
    return this.volume;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || this.volume <= 0.01 || typeof window === 'undefined') {
      return null;
    }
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

  private canPlay(channel: string, minGapMs = 45): boolean {
    const now = performance.now();
    const prev = this.lastPlayedAt[channel] ?? 0;
    if (now - prev < minGapMs) return false;
    this.lastPlayedAt[channel] = now;
    return true;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.1,
    delay = 0,
    freqEnd?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const scaledPeak = Math.max(0.0002, Math.min(0.22, gainPeak * this.volume));
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(scaledPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors in restricted environments
    }
  }

  public playUiClick(): void {
    if (!this.canPlay('ui', 40)) return;
    this.tone(420, 0.035, 'sine', 0.05, 0, 320);
  }

  public playTurnTransition(): void {
    if (!this.canPlay('turn', 120)) return;
    this.tone(310, 0.07, 'sine', 0.06, 0, 390);
  }

  public playMove(): void {
    if (!this.canPlay('move', 50)) return;
    this.tone(220, 0.065, 'triangle', 0.11, 0, 145);
    this.tone(135, 0.045, 'sine', 0.07, 0.015);
  }

  public playCapture(): void {
    if (!this.canPlay('capture', 60)) return;
    this.tone(185, 0.09, 'sawtooth', 0.08, 0, 95);
    this.tone(115, 0.12, 'triangle', 0.13, 0.015, 78);
  }

  public playCardDraw(): void {
    if (!this.canPlay('card', 70)) return;
    this.tone(340, 0.055, 'sine', 0.065, 0, 520);
    this.tone(540, 0.065, 'triangle', 0.07, 0.04);
  }

  public playNumberCard(value: 1 | 2 | 3 | 4): void {
    if (!this.canPlay('cardEffect', 70)) return;
    const base = 360 + value * 45;
    this.tone(base, 0.09, 'triangle', 0.085, 0.06);
  }

  public playActionCard(): void {
    if (!this.canPlay('cardEffect', 70)) return;
    this.tone(330, 0.08, 'triangle', 0.09, 0.04);
    this.tone(277.18, 0.11, 'sine', 0.08, 0.1);
  }

  public playCheck(): void {
    if (!this.canPlay('check', 120)) return;
    this.tone(523.25, 0.12, 'triangle', 0.11);
    this.tone(659.25, 0.16, 'triangle', 0.12, 0.085);
  }

  public playReverse(): void {
    if (!this.canPlay('reverse', 140)) return;
    this.tone(330, 0.09, 'sine', 0.09, 0, 440);
    this.tone(440, 0.1, 'sine', 0.095, 0.075, 330);
    this.tone(392, 0.13, 'triangle', 0.085, 0.15);
  }

  public playRevive(): void {
    if (!this.canPlay('revive', 120)) return;
    this.tone(392, 0.1, 'triangle', 0.09);
    this.tone(493.88, 0.11, 'triangle', 0.095, 0.07);
    this.tone(587.33, 0.15, 'sine', 0.1, 0.14);
  }

  public playVictory(): void {
    if (!this.canPlay('victory', 300)) return;
    this.tone(392, 0.12, 'triangle', 0.1);
    this.tone(493.88, 0.12, 'triangle', 0.1, 0.1);
    this.tone(587.33, 0.14, 'triangle', 0.11, 0.2);
    this.tone(783.99, 0.32, 'triangle', 0.12, 0.31);
  }

  public playInvalid(): void {
    if (!this.canPlay('invalid', 100)) return;
    this.tone(160, 0.09, 'sawtooth', 0.055, 0, 125);
  }
}

export const soundFx = new SoundEngine();
