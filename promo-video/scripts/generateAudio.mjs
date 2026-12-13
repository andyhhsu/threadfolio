import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 44100;
const DURATION_SEC = 21.0;
const TOTAL_SAMPLES = Math.floor(SAMPLE_RATE * DURATION_SEC);

const left = new Float32Array(TOTAL_SAMPLES);
const right = new Float32Array(TOTAL_SAMPLES);

function addTone({
  startSec,
  durSec,
  freq,
  amp = 0.08,
  attack = 0.02,
  decay = 1.0,
  pan = 0,
  harmonics = [1],
}) {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const endIdx = Math.min(TOTAL_SAMPLES, Math.floor((startSec + durSec) * SAMPLE_RATE));
  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);

  for (let i = startIdx; i < endIdx; i++) {
    const t = (i - startIdx) / SAMPLE_RATE;
    const envAttack = t < attack ? t / attack : 1.0;
    const envDecay = Math.exp(-t / Math.max(0.01, decay));
    const fadeTail = t > durSec - 0.08 ? Math.max(0, (durSec - t) / 0.08) : 1.0;
    const env = envAttack * envDecay * fadeTail * amp;

    let sample = 0;
    for (let h = 0; h < harmonics.length; h++) {
      const mult = h + 1;
      const weight = harmonics[h];
      if (weight === 0) continue;
      sample += weight * Math.sin(2 * Math.PI * freq * mult * t);
    }

    left[i] += sample * env * panL;
    right[i] += sample * env * panR;
  }
}

function addWarmPadChord(startSec, durSec, freqs, amp = 0.032) {
  freqs.forEach((f, idx) => {
    const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
    const endIdx = Math.min(TOTAL_SAMPLES, Math.floor((startSec + durSec) * SAMPLE_RATE));
    const pan = (idx % 2 === 0 ? -1 : 1) * 0.35;
    const panL = Math.cos(((pan + 1) * Math.PI) / 4);
    const panR = Math.sin(((pan + 1) * Math.PI) / 4);

    for (let i = startIdx; i < endIdx; i++) {
      const t = (i - startIdx) / SAMPLE_RATE;
      const attack = Math.min(1, t / 0.85);
      const release = t > durSec - 1.1 ? Math.max(0, (durSec - t) / 1.1) : 1;
      // Gentle chorus detune between L and R
      const sigL =
        0.75 * Math.sin(2 * Math.PI * f * 0.999 * t) +
        0.25 * Math.sin(2 * Math.PI * f * 2.001 * t);
      const sigR =
        0.75 * Math.sin(2 * Math.PI * f * 1.001 * t) +
        0.25 * Math.sin(2 * Math.PI * f * 1.999 * t);
      const env = attack * release * amp;
      left[i] += sigL * env * panL;
      right[i] += sigR * env * panR;
    }
  });
}

function addSoftWhoosh(startSec, durSec = 0.42, amp = 0.045, panSweep = 0.5) {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const endIdx = Math.min(TOTAL_SAMPLES, Math.floor((startSec + durSec) * SAMPLE_RATE));
  let lpL = 0;
  let lpR = 0;
  // Deterministic PRNG for clean repeatable air texture
  let seed = Math.floor(startSec * 9973) + 12345;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647) * 2 - 1;
  };

  for (let i = startIdx; i < endIdx; i++) {
    const t = (i - startIdx) / SAMPLE_RATE;
    const norm = t / durSec;
    const bell = Math.sin(Math.PI * norm) ** 1.6;
    // Dynamic low-pass cutoff sweeps up then down
    const cutoff = 0.04 + 0.16 * Math.sin(Math.PI * norm);
    lpL += cutoff * (rand() - lpL);
    lpR += cutoff * (rand() - lpR);

    const pan = -panSweep + 2 * panSweep * norm;
    const panL = Math.cos(((pan + 1) * Math.PI) / 4);
    const panR = Math.sin(((pan + 1) * Math.PI) / 4);

    left[i] += lpL * bell * amp * panL;
    right[i] += lpR * bell * amp * panR;
  }
}

function addTactileClick(startSec, pitch = 1150, amp = 0.12) {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const dur = 0.035;
  const endIdx = Math.min(TOTAL_SAMPLES, Math.floor((startSec + dur) * SAMPLE_RATE));
  for (let i = startIdx; i < endIdx; i++) {
    const t = (i - startIdx) / SAMPLE_RATE;
    const env = Math.exp(-t / 0.006) * amp;
    // Pitch drops rapidly for authentic glass/wood click
    const instFreq = pitch * Math.exp(-t * 45);
    const sig = Math.sin(2 * Math.PI * instFreq * t);
    left[i] += sig * env;
    right[i] += sig * env;
  }
}

function addSubImpact(startSec, amp = 0.18) {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const dur = 0.95;
  const endIdx = Math.min(TOTAL_SAMPLES, Math.floor((startSec + dur) * SAMPLE_RATE));
  for (let i = startIdx; i < endIdx; i++) {
    const t = (i - startIdx) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.012) * Math.exp(-t / 0.28) * amp;
    const freq = 48 + 52 * Math.exp(-t * 14);
    const sig = Math.sin(2 * Math.PI * freq * t);
    left[i] += sig * env;
    right[i] += sig * env;
  }
}

// 1. Ambient Keynote Warm Chord Progression (Dmaj9 -> Bm9 -> Gmaj9 -> Asus4 -> Dmaj9)
addWarmPadChord(0.0, 4.2, [146.83, 220.0, 277.18, 329.63], 0.026);
addWarmPadChord(3.4, 4.0, [146.83, 220.0, 293.66, 369.99, 440.0], 0.034);
addWarmPadChord(6.8, 5.8, [123.47, 185.0, 246.94, 293.66, 369.99], 0.03);
addWarmPadChord(12.2, 5.2, [196.0, 246.94, 293.66, 369.99, 440.0], 0.032);
addWarmPadChord(17.0, 4.0, [146.83, 220.0, 293.66, 369.99, 440.0, 554.37], 0.036);

// Subtle rhythmic minimal pulse every 0.5s during feature showcase (3.5s -> 17.0s)
for (let t = 3.5; t < 17.0; t += 0.5) {
  addTone({
    startSec: t,
    durSec: 0.14,
    freq: t % 1.0 === 0 ? 110 : 146.83,
    amp: 0.024,
    attack: 0.005,
    decay: 0.05,
    harmonics: [1, 0.2],
  });
}

// 2. Act 1 (0.0s - 3.4s): Hook opening sub impact + floating shimmer
addSubImpact(0.08, 0.16);
addSoftWhoosh(0.1, 0.55, 0.04, 0.4);
addTone({ startSec: 0.55, durSec: 1.2, freq: 440, amp: 0.035, attack: 0.01, decay: 0.35, pan: -0.2, harmonics: [1, 0.3] });
addTone({ startSec: 1.15, durSec: 1.4, freq: 554.37, amp: 0.04, attack: 0.01, decay: 0.4, pan: 0.2, harmonics: [1, 0.35] });

// 3. Act 2 (3.4s): 3D Monolith Icon Hero Reveal
addSoftWhoosh(3.15, 0.48, 0.06, 0.6);
addSubImpact(3.4, 0.17);
addTone({ startSec: 3.42, durSec: 2.0, freq: 587.33, amp: 0.065, attack: 0.008, decay: 0.65, pan: -0.15, harmonics: [1, 0.4, 0.15] });
addTone({ startSec: 3.52, durSec: 2.2, freq: 880.0, amp: 0.05, attack: 0.01, decay: 0.7, pan: 0.2, harmonics: [1, 0.25] });

// 4. Act 3 (6.8s - 12.4s): 3D Phone Swoop -> Share Tap -> 3s QuickSave Pop -> Auto-Archive Chime
addSoftWhoosh(6.75, 0.5, 0.055, -0.5);
// Macro zoom onto Share icon & tap at ~8.5s (frame 510 @ 60fps -> 8.5s)
addTactileClick(8.45, 1320, 0.13);
addTone({ startSec: 8.46, durSec: 0.4, freq: 659.25, amp: 0.05, attack: 0.004, decay: 0.14, harmonics: [1, 0.3] });
// QuickSaveBar 3D pop-out at 9.2s (frame 552)
addSoftWhoosh(9.15, 0.32, 0.045, 0.3);
addTactileClick(9.25, 920, 0.09);
// Tap +#台北咖啡 -> Auto-archive confirmation chime at 10.7s (frame 642)
addTactileClick(10.7, 1420, 0.13);
addTone({ startSec: 10.72, durSec: 0.7, freq: 587.33, amp: 0.06, attack: 0.005, decay: 0.22, pan: -0.1, harmonics: [1, 0.35] });
addTone({ startSec: 10.84, durSec: 1.1, freq: 880.0, amp: 0.07, attack: 0.005, decay: 0.38, pan: 0.15, harmonics: [1, 0.3, 0.1] });

// 5. Act 4 (12.4s - 17.2s): Macro Search Typing -> Swipe Star Ribbon -> Dual-Theme Eclipse
addSoftWhoosh(12.35, 0.42, 0.05, -0.4);
// Typing "咖" "啡" at 13.0s & 13.28s
addTactileClick(13.0, 1580, 0.1);
addTactileClick(13.28, 1720, 0.11);
// Right-swipe gesture & terracotta ribbon unfurl at 14.2s -> 14.8s
addSoftWhoosh(14.2, 0.38, 0.055, 0.65);
addTone({ startSec: 14.72, durSec: 0.9, freq: 739.99, amp: 0.06, attack: 0.005, decay: 0.28, pan: 0.2, harmonics: [1, 0.4, 0.12] });
addTone({ startSec: 14.82, durSec: 1.2, freq: 1174.66, amp: 0.05, attack: 0.006, decay: 0.35, pan: -0.15, harmonics: [1, 0.2] });
// Dual-Theme Solar Eclipse sweep at 15.6s
addSoftWhoosh(15.55, 0.65, 0.06, -0.6);

// 6. Act 5 (17.2s - 21.0s): Keynote Bento Finale & CTA Shimmer
addSubImpact(17.2, 0.15);
addTactileClick(17.45, 1180, 0.07);
addTactileClick(17.6, 1280, 0.07);
addTactileClick(17.75, 1380, 0.07);
addTone({ startSec: 18.2, durSec: 2.4, freq: 587.33, amp: 0.055, attack: 0.015, decay: 0.9, pan: -0.2, harmonics: [1, 0.3] });
addTone({ startSec: 18.32, durSec: 2.5, freq: 739.99, amp: 0.05, attack: 0.015, decay: 0.95, pan: 0.2, harmonics: [1, 0.25] });
addTone({ startSec: 18.45, durSec: 2.5, freq: 1174.66, amp: 0.042, attack: 0.02, decay: 1.0, pan: 0, harmonics: [1, 0.15] });

// Master soft limiter + fade-in/out
const fadeInSamples = Math.floor(0.08 * SAMPLE_RATE);
const fadeOutSamples = Math.floor(0.85 * SAMPLE_RATE);

const pcmBuffer = Buffer.alloc(44 + TOTAL_SAMPLES * 4);
// WAV Header
pcmBuffer.write('RIFF', 0);
pcmBuffer.writeUInt32LE(36 + TOTAL_SAMPLES * 4, 4);
pcmBuffer.write('WAVE', 8);
pcmBuffer.write('fmt ', 12);
pcmBuffer.writeUInt32LE(16, 16);
pcmBuffer.writeUInt16LE(1, 20); // PCM
pcmBuffer.writeUInt16LE(2, 22); // Stereo
pcmBuffer.writeUInt32LE(SAMPLE_RATE, 24);
pcmBuffer.writeUInt32LE(SAMPLE_RATE * 4, 28);
pcmBuffer.writeUInt16LE(4, 32);
pcmBuffer.writeUInt16LE(16, 34);
pcmBuffer.write('data', 36);
pcmBuffer.writeUInt32LE(TOTAL_SAMPLES * 4, 40);

for (let i = 0; i < TOTAL_SAMPLES; i++) {
  let gain = 1.0;
  if (i < fadeInSamples) gain = i / fadeInSamples;
  if (i > TOTAL_SAMPLES - fadeOutSamples) {
    gain = (TOTAL_SAMPLES - i) / fadeOutSamples;
  }
  // Soft tanh limiter
  const l = Math.tanh(left[i] * gain * 1.15) * 0.92;
  const r = Math.tanh(right[i] * gain * 1.15) * 0.92;
  pcmBuffer.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
  pcmBuffer.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
}

const outPath = path.resolve(import.meta.dirname, '..', 'public', 'keynote-audio.wav');
fs.writeFileSync(outPath, pcmBuffer);
console.log(`Generated stereo keynote audio: ${outPath} (${(pcmBuffer.length / 1024 / 1024).toFixed(2)} MB)`);
