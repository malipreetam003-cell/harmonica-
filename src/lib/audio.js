import { midiToFrequency } from './harmonica.js';

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Play a warm, vintage free-reed harmonica tone using Web Audio API:
 * - Triangle fundamental + soft detuned sawtooth harmonic layer
 * - Gentle low-pass filter to eliminate harsh high-frequency buzz
 * - Smooth breath-like attack & natural release envelope
 * - Subtle organic pitch scoop on bent notes
 */
export function playHarmonicaNote(
  midi,
  { duration = 0.5, breath = 'blow', category = null, volume = 0.22 } = {}
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const freq = midiToFrequency(midi);
  const safeDuration = Math.max(0.14, duration);
  const attackTime = Math.min(0.032, safeDuration * 0.22);
  const releaseStart = Math.max(now + attackTime + 0.02, now + safeDuration - 0.1);

  // Master breath envelope
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.linearRampToValueAtTime(volume, now + attackTime);
  masterGain.gain.setValueAtTime(volume * 0.88, releaseStart);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + safeDuration);

  // Warm analog low-pass filter (draw notes slightly richer/brighter than blow)
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  const cutoff =
    breath === 'draw'
      ? Math.min(freq * 4.2, 3400)
      : Math.min(freq * 3.4, 2900);
  filter.frequency.setValueAtTime(cutoff * 0.85, now);
  filter.frequency.linearRampToValueAtTime(cutoff, now + attackTime * 1.4);
  filter.Q.setValueAtTime(1.15, now);

  // Warm body fundamental (triangle)
  const oscMain = ctx.createOscillator();
  oscMain.type = 'triangle';

  // Free-reed brass overtone layer (soft sawtooth with slight acoustic detune)
  const oscReed = ctx.createOscillator();
  oscReed.type = 'sawtooth';
  oscReed.detune.setValueAtTime(breath === 'draw' ? -3.5 : 2.5, now);

  const isBend = category === 'draw-bend' || category === 'blow-bend';
  if (isBend) {
    // Tiny organic reed-bend scoop into the target pitch
    const startFreq = freq * 1.018;
    oscMain.frequency.setValueAtTime(startFreq, now);
    oscMain.frequency.exponentialRampToValueAtTime(freq, now + 0.035);
    oscReed.frequency.setValueAtTime(startFreq, now);
    oscReed.frequency.exponentialRampToValueAtTime(freq, now + 0.035);
  } else {
    oscMain.frequency.setValueAtTime(freq, now);
    oscReed.frequency.setValueAtTime(freq, now);
  }

  const reedGain = ctx.createGain();
  reedGain.gain.setValueAtTime(breath === 'draw' ? 0.2 : 0.16, now);

  oscMain.connect(filter);
  oscReed.connect(reedGain);
  reedGain.connect(filter);
  filter.connect(masterGain);
  masterGain.connect(ctx.destination);

  oscMain.start(now);
  oscReed.start(now);
  oscMain.stop(now + safeDuration + 0.04);
  oscReed.stop(now + safeDuration + 0.04);
}
