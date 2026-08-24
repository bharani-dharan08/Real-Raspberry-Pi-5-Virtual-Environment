// Web Audio API helper for Buzzer & Hardware sounds

class AudioEngine {
  private ctx: AudioContext | null = null;
  private buzzerOsc: OscillatorNode | null = null;
  private buzzerGain: GainNode | null = null;
  public isMuted: boolean = false;
  public volume: number = 0.2;

  private initContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.stopBuzzer();
    }
  }

  public startBuzzer(frequency: number = 1000) {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    if (this.buzzerOsc) {
      try {
        this.buzzerOsc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
      } catch {
        // ignore
      }
      return;
    }

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);

      gain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      this.buzzerOsc = osc;
      this.buzzerGain = gain;
    } catch (e) {
      console.warn('Audio start error:', e);
    }
  }

  public setBuzzerFrequency(frequency: number) {
    if (!this.ctx || !this.buzzerOsc) return;
    try {
      this.buzzerOsc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
    } catch {
      // ignore
    }
  }

  public stopBuzzer() {
    if (this.buzzerOsc) {
      try {
        this.buzzerOsc.stop();
        this.buzzerOsc.disconnect();
      } catch {
        // ignore
      }
      this.buzzerOsc = null;
      this.buzzerGain = null;
    }
  }

  public playRelayClick(isClosed: boolean) {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      const startFreq = isClosed ? 350 : 180;
      const endFreq = isClosed ? 80 : 50;

      osc.frequency.setValueAtTime(startFreq, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(endFreq, this.ctx.currentTime + 0.04);

      gain.gain.setValueAtTime(this.volume * 0.8, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch {
      // ignore
    }
  }

  public playKeyClick() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);

      gain.gain.setValueAtTime(this.volume * 0.3, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.02);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.025);
    } catch {
      // ignore
    }
  }
}

export const audioEngine = new AudioEngine();
