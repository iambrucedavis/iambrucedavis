"use client";

export type ClickKind = "toggle" | "tick" | "drawer";

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

/**
 * Synthesizes a subtle Dieter-Rams / Teenage-Engineering style mechanical micro-switch click.
 * Uses pure Web Audio API with zero external assets.
 */
export function playMechanicalClick(kind: ClickKind = "toggle"): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Short high-pass filtered transient (plastic/metal keycap detent)
    const duration = kind === "toggle" ? 0.016 : kind === "drawer" ? 0.022 : 0.011;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, 3.2);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(
      kind === "toggle" ? 2400 : kind === "drawer" ? 1600 : 3100,
      now
    );
    filter.Q.setValueAtTime(1.8, now);

    const noiseGain = ctx.createGain();
    const peakGain = kind === "toggle" ? 0.075 : kind === "drawer" ? 0.06 : 0.045;
    noiseGain.gain.setValueAtTime(peakGain, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    // 2. Crisp tonal body impulse (subtle tactile latch resonance)
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "triangle";

    const startFreq = kind === "toggle" ? 1250 : kind === "drawer" ? 840 : 1680;
    const endFreq = kind === "toggle" ? 320 : kind === "drawer" ? 240 : 520;

    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.012);

    oscGain.gain.setValueAtTime(peakGain * 0.55, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.014);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.016);
  } catch {
    // Fail silently if audio hardware or autoplay policy restricts playback
  }
}
