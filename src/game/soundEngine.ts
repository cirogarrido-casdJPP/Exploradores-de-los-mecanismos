// Lightweight Web Audio API sound & pastoral chiptune synthesizer for Mechanic Valley

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicEnabled = false;
  private sfxEnabled = true;
  private stepIdx = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setSettings(sfx: boolean, music: boolean) {
    this.sfxEnabled = sfx;
    if (music !== this.musicEnabled) {
      this.musicEnabled = music;
      if (music) {
        this.startMusic();
      } else {
        this.stopMusic();
      }
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.08,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playUiClick() {
    if (!this.sfxEnabled) return;
    this.playTone(587.33, 0.07, 'triangle', 0.06);
  }

  public playStep() {
    if (!this.sfxEnabled) return;
    this.playTone(135 + Math.random() * 25, 0.045, 'sine', 0.025);
  }

  public playPickup() {
    if (!this.sfxEnabled) return;
    this.playTone(523.25, 0.09, 'square', 0.045, 0);
    this.playTone(659.25, 0.09, 'square', 0.045, 0.07);
    this.playTone(783.99, 0.14, 'triangle', 0.07, 0.14);
  }

  public playDoor() {
    if (!this.sfxEnabled) return;
    this.playTone(220, 0.09, 'triangle', 0.07, 0);
    this.playTone(329.63, 0.12, 'triangle', 0.07, 0.08);
  }

  public playTalk() {
    if (!this.sfxEnabled) return;
    this.playTone(440 + Math.random() * 60, 0.055, 'triangle', 0.05);
  }

  public playDiscover() {
    if (!this.sfxEnabled) return;
    this.playTone(392.0, 0.12, 'triangle', 0.07, 0);
    this.playTone(493.88, 0.12, 'triangle', 0.07, 0.1);
    this.playTone(587.33, 0.14, 'triangle', 0.08, 0.2);
    this.playTone(783.99, 0.28, 'triangle', 0.08, 0.32);
  }

  public playLevelUp() {
    if (!this.sfxEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.16, 'triangle', 0.08, i * 0.09);
    });
  }

  public playError() {
    if (!this.sfxEnabled) return;
    this.playTone(220, 0.12, 'sawtooth', 0.04, 0);
    this.playTone(174.61, 0.18, 'sawtooth', 0.04, 0.11);
  }

  public startMusic() {
    if (this.musicTimer !== null || !this.musicEnabled) return;
    // Gentle pastoral valley melody loop in C major / A minor pentatonic
    const melody = [
      523.25, 0, 587.33, 659.25, 783.99, 0, 659.25, 587.33,
      523.25, 0, 440.0, 523.25, 587.33, 0, 493.88, 0,
      523.25, 0, 659.25, 783.99, 880.0, 0, 783.99, 659.25,
      587.33, 0, 523.25, 493.88, 523.25, 0, 392.0, 0,
    ];
    const bass = [
      130.81, 0, 196.0, 0, 146.83, 0, 196.0, 0,
      110.0, 0, 164.81, 0, 196.0, 0, 146.83, 0,
      130.81, 0, 196.0, 0, 174.61, 0, 130.81, 0,
      196.0, 0, 146.83, 0, 130.81, 0, 130.81, 0,
    ];

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const m = melody[this.stepIdx % melody.length];
      const b = bass[this.stepIdx % bass.length];
      if (m > 0) this.playTone(m, 0.24, 'triangle', 0.025);
      if (b > 0) this.playTone(b, 0.32, 'sine', 0.022);
      this.stepIdx = (this.stepIdx + 1) % melody.length;
    }, 310);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
