/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class AudioEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled: boolean = true;

  constructor() {
    // Lazy initialized when first sound plays to satisfy browser autoplay security policies
  }

  private initContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      } catch (e) {
        console.warn('Web Audio API not supported in this environment:', e);
      }
    }
    // Resume context if suspended (browser security policy policy)
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
  }

  isSoundEnabled(): boolean {
    return this.soundEnabled;
  }

  private createOscillator(
    type: OscillatorType,
    freqs: number[],
    durations: number[],
    vol: number = 0.1
  ) {
    if (!this.soundEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      let startTime = now;

      // Master gain node
      const masterGain = this.ctx.createGain();
      masterGain.gain.setValueAtTime(0, now);
      masterGain.gain.linearRampToValueAtTime(vol, now + 0.01);
      masterGain.connect(this.ctx.destination);

      freqs.forEach((freq, index) => {
        const duration = durations[index] || 0.1;
        const currentOsc = this.ctx!.createOscillator();
        currentOsc.type = type;
        currentOsc.frequency.setValueAtTime(freq, startTime);
        currentOsc.connect(masterGain);
        currentOsc.start(startTime);
        
        // Decay volume toward the end of each note
        masterGain.gain.setValueAtTime(vol, startTime);
        masterGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
        
        currentOsc.stop(startTime + duration);
        startTime += duration;
      });
    } catch (err) {
      console.warn('Failed to play synthesized sound effect', err);
    }
  }

  playClick() {
    // Short crisp high-hat / clicking sound (sine waves)
    this.createOscillator('sine', [1000, 1600], [0.03, 0.03], 0.1);
  }

  playSuccess() {
    // Upbeat major-sounding tri-tone chord (classic retro triumph)
    this.createOscillator('triangle', [523.25, 659.25, 783.99, 1046.50], [0.08, 0.08, 0.08, 0.15], 0.15);
  }

  playError() {
    // Low double buzz
    this.createOscillator('sawtooth', [180, 120], [0.15, 0.25], 0.15);
  }

  playTick() {
    // Subtle wooden clock tick
    this.createOscillator('sine', [800], [0.04], 0.06);
  }

  playTimeWarning() {
    // Warning ding
    this.createOscillator('sine', [440, 440], [0.08, 0.08], 0.12);
  }

  playTriumph() {
    // Beautiful celebratory chime
    this.createOscillator('sine', [587.33, 659.25, 783.99, 880.00, 987.77, 1174.66], [0.1, 0.1, 0.1, 0.1, 0.1, 0.3], 0.15);
  }
}

export const audioEngine = new AudioEngine();
