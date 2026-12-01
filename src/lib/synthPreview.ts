import type { AudioGig } from "@/types/audio";

/**
 * Lightweight Web Audio API musical preview synthesizer used as a fallback
 * when a demo track has no external/Firebase Storage audioUrl yet.
 */
export class SynthPreviewEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private step = 0;
  private isMuted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.25;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.25,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public start(track: AudioGig) {
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const bpm = track.bpm && track.bpm > 40 ? track.bpm : 100;
    const stepMs = (60 / bpm / 2) * 1000; // eighth-note pulse
    this.step = 0;

    const triggerStep = () => {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const idx = this.step % 16;

      if (track.category === "cinematic-scores") {
        // Lush ambient pad chord on bar boundaries + gentle bell arp
        if (idx % 8 === 0) {
          const chord =
            idx === 0 ? [146.83, 220, 261.63, 329.63] : [130.81, 196, 246.94, 293.66];
          chord.forEach((freq) => this.playPad(freq, now, 2.2));
        }
        if (idx % 2 === 0) {
          const notes = [440, 523.25, 659.25, 587.33];
          this.playPluck(notes[(idx / 2) % notes.length], now, 0.55, 0.14);
        }
      } else if (track.category === "hip-hop-beats") {
        // Kick on 0, 6, 10; Snare on 4, 12; Hi-hat every 2; moody Rhodes chord
        if (idx === 0 || idx === 6 || idx === 10) this.playKick(now);
        if (idx === 4 || idx === 12) this.playSnare(now);
        this.playHat(now, idx % 2 === 0 ? 0.09 : 0.05);
        if (idx === 0 || idx === 8) {
          const chord = idx === 0 ? [196, 233.08, 293.66] : [174.61, 207.65, 261.63];
          chord.forEach((f) => this.playPluck(f, now, 0.7, 0.12));
        }
      } else if (track.category === "sound-design") {
        // Crystalline harmonic pings
        if (idx % 3 === 0) {
          const freqs = [523.25, 659.25, 783.99, 987.77, 1174.66];
          this.playPluck(freqs[this.step % freqs.length], now, 0.9, 0.16);
        }
        if (idx === 0) this.playPad(110, now, 1.8);
      } else {
        // Personal profit / Freelance: warm Rhodes + soft four-on-floor pulse
        if (idx % 4 === 0) this.playKick(now, 0.25);
        if (idx % 2 === 1) this.playHat(now, 0.05);
        if (idx === 0 || idx === 8) {
          const chord =
            idx === 0 ? [220, 261.63, 329.63, 392] : [196, 246.94, 293.66, 349.23];
          chord.forEach((f) => this.playPad(f, now, 1.2));
        }
      }

      this.step += 1;
    };

    triggerStep();
    this.timerId = window.setInterval(triggerStep, stepMs);
  }

  public stop() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private playPad(freq: number, start: number, dur: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.11, start + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  private playPluck(freq: number, start: number, dur: number, peak: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(start);
    osc.stop(start + dur + 0.04);
  }

  private playKick(start: number, volume = 0.45) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(135, start);
    osc.frequency.exponentialRampToValueAtTime(42, start + 0.14);

    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(start);
    osc.stop(start + 0.24);
  }

  private playSnare(start: number) {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = this.ctx.sampleRate * 0.12;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 1100;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(start);
  }

  private playHat(start: number, peak = 0.07) {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = this.ctx.sampleRate * 0.045;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 6000;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(peak, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.045);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(start);
  }
}

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
