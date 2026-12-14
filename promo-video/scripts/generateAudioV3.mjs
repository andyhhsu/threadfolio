import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 44100;
const DURATION_SEC = 15.0;
const TOTAL_SAMPLES = Math.floor(SAMPLE_RATE * DURATION_SEC);

const left = new Float32Array(TOTAL_SAMPLES);
const right = new Float32Array(TOTAL_SAMPLES);

function addMarimbaNote({
  startSec,
  durSec = 0.45,
  freq,
  amp = 0.12,
  pan = 0,
}) {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const endIdx = Math.min(TOTAL_SAMPLES, Math.floor((startSec + durSec) * SAMPLE_RATE));
  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);

  for (let i = startIdx; i < endIdx; i++) {
    const t = (i - startIdx) / SAMPLE_RATE;
    const attack = t < 0.004 ? t / 0.004 : 1.0;
    const decay1 = Math.exp(-t / 0.14);
    const decay4 = Math.exp(-t / 0.035); // Marimba 4th harmonic overtone decays fast
    const fade = t > durSec - 0.04 ? Math.max(0, (durSec - t) / 0.04) : 1.0;
    const sig =
      Math.sin(2 * Math.PI * freq * t) * decay1 +
      0.28 * Math.sin(2 * Math.PI * freq * 4 * t) * decay4;
    const env = attack * fade * amp;
    left[i] += sig * env * panL;
    right[i] += sig * env * panR;
  }
}

function addCrispTick(startSec, pitch = 1850, amp = 0.14, pan = 0) {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const dur = 0.028;
  const endIdx = Math.min(TOTAL_SAMPLES, Math.floor((startSec + dur) * SAMPLE_RATE));
  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);

  for (let i = startIdx; i < endIdx; i++) {
    const t = (i - startIdx) / SAMPLE_RATE;
    const env = Math.exp(-t / 0.0045) * amp;
    const freq = pitch * Math.exp(-t * 55);
    const sig = Math.sin(2 * Math.PI * freq * t);
    left[i] += sig * env * panL;
    right[i] += sig * env * panR;
  }
}

function addPaperFlip(startSec, durSec = 0.24, amp = 0.075, panSweep = 0.55) {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const endIdx = Math.min(TOTAL_SAMPLES, Math.floor((startSec + durSec) * SAMPLE_RATE));
  let lpL = 0;
  let lpR = 0;
  let hpPrevL = 0;
  let hpPrevR = 0;
  let seed = Math.floor(startSec * 7919) + 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647) * 2 - 1;
  };

  for (let i = startIdx; i < endIdx; i++) {
    const t = (i - startIdx) / SAMPLE_RATE;
    const norm = t / durSec;
    const bell = Math.sin(Math.PI * norm) ** 1.4;
    const cutoff = 0.1 + 0.22 * Math.sin(Math.PI * norm);
    const nL = rand();
    const nR = rand();
    lpL += cutoff * (nL - lpL);
    lpR += cutoff * (nR - lpR);
    // Crisp papery band-pass edge
    const bpL = lpL - hpPrevL * 0.72;
    const bpR = lpR - hpPrevR * 0.72;
    hpPrevL = lpL;
    hpPrevR = lpR;

    const pan = -panSweep + 2 * panSweep * norm;
    const panL = Math.cos(((pan + 1) * Math.PI) / 4);
    const panR = Math.sin(((pan + 1) * Math.PI) / 4);

    left[i] += bpL * bell * amp * panL;
    right[i] += bpR * bell * amp * panR;
  }
}

function addSoftKick(startSec, amp = 0.17) {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const dur = 0.22;
  const endIdx = Math.min(TOTAL_SAMPLES, Math.floor((startSec + dur) * SAMPLE_RATE));
  for (let i = startIdx; i < endIdx; i++) {
    const t = (i - startIdx) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.004) * Math.exp(-t / 0.065) * amp;
    const freq = 54 + 90 * Math.exp(-t * 32);
    const sig = Math.sin(2 * Math.PI * freq * t);
    left[i] += sig * env;
    right[i] += sig * env;
  }
}

function addWarmChord(startSec, durSec, freqs, amp = 0.025) {
  freqs.forEach((f, idx) => {
    const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
    const endIdx = Math.min(TOTAL_SAMPLES, Math.floor((startSec + durSec) * SAMPLE_RATE));
    const pan = (idx % 2 === 0 ? -1 : 1) * 0.3;
    const panL = Math.cos(((pan + 1) * Math.PI) / 4);
    const panR = Math.sin(((pan + 1) * Math.PI) / 4);
    for (let i = startIdx; i < endIdx; i++) {
      const t = (i - startIdx) / SAMPLE_RATE;
      const att = Math.min(1, t / 0.25);
      const rel = t > durSec - 0.65 ? Math.max(0, (durSec - t) / 0.65) : 1;
      const sig = 0.8 * Math.sin(2 * Math.PI * f * t) + 0.2 * Math.sin(2 * Math.PI * f * 2 * t);
      const env = att * rel * amp;
      left[i] += sig * env * panL;
      right[i] += sig * env * panR;
    }
  });
}

// Upbeat 120 BPM Kinetic Minimal Pulse (warm sunny F major pentatonic)
// Gentle harmonic bed
addWarmChord(0.0, 2.5, [174.61, 261.63, 329.63], 0.018);
addWarmChord(2.5, 5.5, [174.61, 220.0, 261.63, 349.23], 0.022);
addWarmChord(8.0, 5.0, [196.0, 261.63, 329.63, 392.0], 0.022);
addWarmChord(13.0, 2.0, [174.61, 220.0, 261.63, 349.23, 440.0], 0.028);

// Rhythmic light marimba groove at 120 BPM (0.25s eighth-note feel)
const grooveNotes = [349.23, 440.0, 523.25, 440.0, 392.0, 523.25, 587.33, 523.25];
let step = 0;
for (let t = 2.5; t < 11.1; t += 0.25) {
  const isDownbeat = step % 4 === 0;
  const isOffbeat = step % 2 === 1;
  if (isDownbeat) addSoftKick(t, 0.13);
  if (isOffbeat) addCrispTick(t, 2400, 0.038, step % 4 === 1 ? -0.25 : 0.25);
  if (step % 2 === 0 || step % 8 === 5) {
    addMarimbaNote({
      startSec: t,
      durSec: 0.28,
      freq: grooveNotes[step % grooveNotes.length],
      amp: isDownbeat ? 0.068 : 0.044,
      pan: (step % 2 === 0 ? -0.2 : 0.2),
    });
  }
  step++;
}

// === SCENE 1 (0.0s - 2.5s): Kinetic Pain-Point Slam ===
addSoftKick(0.05, 0.18);
addCrispTick(0.05, 1600, 0.12);
addPaperFlip(0.85, 0.22, 0.07, 0.45);
addSoftKick(0.9, 0.15);
// "找 · 不 · 到。" triple rhythmic punches at 1.7s, 1.88s, 2.06s
addCrispTick(1.7, 1300, 0.16, -0.3);
addSoftKick(1.7, 0.16);
addCrispTick(1.88, 1500, 0.16, 0);
addSoftKick(1.88, 0.16);
addCrispTick(2.06, 1750, 0.18, 0.3);
addSoftKick(2.06, 0.19);
// Terracotta Bookmark Curtain wipe into Scene 2
addPaperFlip(2.35, 0.32, 0.09, 0.7);

// === SCENE 2 (2.5s - 4.5s): Brand Reveal ===
addMarimbaNote({ startSec: 2.52, durSec: 0.7, freq: 523.25, amp: 0.11, pan: -0.15 });
addMarimbaNote({ startSec: 2.64, durSec: 0.85, freq: 698.46, amp: 0.12, pan: 0.15 });
addMarimbaNote({ startSec: 2.76, durSec: 0.9, freq: 880.0, amp: 0.09, pan: 0 });

// === SCENE 3 (4.5s - 8.0s): Share -> 3s QuickSave ===
addPaperFlip(4.45, 0.24, 0.075, -0.5);
// Kinetic words "按分享" (4.55s) / "3 秒歸檔" (4.85s)
addCrispTick(4.55, 1680, 0.12);
addCrispTick(4.85, 1920, 0.13);
// Slide up to Share Sheet (5.45s)
addPaperFlip(5.42, 0.24, 0.07, 0.4);
// Tap "脆箋" icon at 6.40s (frame 384)
addCrispTick(6.4, 1480, 0.16);
addMarimbaNote({ startSec: 6.41, durSec: 0.35, freq: 659.25, amp: 0.09 });
// QuickSaveBar morph at 6.75s
addPaperFlip(6.72, 0.2, 0.065, -0.35);
// Tap #台北咖啡 -> Auto-archive chime at 7.30s (frame 438)
addCrispTick(7.3, 1750, 0.15);
addMarimbaNote({ startSec: 7.32, durSec: 0.55, freq: 698.46, amp: 0.11, pan: -0.15 });
addMarimbaNote({ startSec: 7.42, durSec: 0.7, freq: 1046.5, amp: 0.11, pan: 0.15 });

// === SCENE 4 (8.0s - 11.2s): Search "布丁" + Index Cascade ===
addPaperFlip(7.96, 0.24, 0.075, 0.55);
// Typewriter "布" (8.50s) and "丁" (8.77s)
addCrispTick(8.5, 2100, 0.16, -0.15);
addCrispTick(8.77, 2280, 0.16, 0.15);
// Instant match pop at 8.97s
addMarimbaNote({ startSec: 8.97, durSec: 0.5, freq: 880.0, amp: 0.1 });
// Flip to Index tags & authors at 9.80s
addPaperFlip(9.76, 0.24, 0.08, -0.5);
addCrispTick(9.92, 1600, 0.09, -0.3);
addCrispTick(10.06, 1750, 0.09, -0.1);
addCrispTick(10.2, 1900, 0.09, 0.1);
addCrispTick(10.34, 2050, 0.09, 0.3);

// === SCENE 5 (11.2s - 13.0s): Apple-style Trust Triple-Beat Slam ===
// Beat 1: 免登入帳號 (11.2s)
addSoftKick(11.2, 0.2);
addCrispTick(11.2, 1500, 0.16);
addMarimbaNote({ startSec: 11.2, durSec: 0.45, freq: 523.25, amp: 0.11, pan: -0.2 });
// Beat 2: 完全零廣告 (11.8s)
addSoftKick(11.8, 0.2);
addCrispTick(11.8, 1720, 0.16);
addMarimbaNote({ startSec: 11.8, durSec: 0.45, freq: 659.25, amp: 0.11, pan: 0.2 });
// Beat 3: 純本機儲存 (12.4s)
addSoftKick(12.4, 0.22);
addCrispTick(12.4, 1960, 0.17);
addMarimbaNote({ startSec: 12.4, durSec: 0.55, freq: 783.99, amp: 0.12, pan: 0 });

// === SCENE 6 (13.0s - 15.0s): Radiant Ivory Finale ===
addPaperFlip(12.95, 0.26, 0.08, 0.5);
addSoftKick(13.0, 0.18);
addMarimbaNote({ startSec: 13.02, durSec: 1.4, freq: 698.46, amp: 0.11, pan: -0.2 });
addMarimbaNote({ startSec: 13.12, durSec: 1.5, freq: 880.0, amp: 0.1, pan: 0.2 });
addMarimbaNote({ startSec: 13.24, durSec: 1.6, freq: 1046.5, amp: 0.095, pan: 0 });

// Write 16-bit Stereo WAV
const fadeInSamples = Math.floor(0.03 * SAMPLE_RATE);
const fadeOutSamples = Math.floor(0.55 * SAMPLE_RATE);
const pcmBuffer = Buffer.alloc(44 + TOTAL_SAMPLES * 4);
pcmBuffer.write('RIFF', 0);
pcmBuffer.writeUInt32LE(36 + TOTAL_SAMPLES * 4, 4);
pcmBuffer.write('WAVE', 8);
pcmBuffer.write('fmt ', 12);
pcmBuffer.writeUInt32LE(16, 16);
pcmBuffer.writeUInt16LE(1, 20);
pcmBuffer.writeUInt16LE(2, 22);
pcmBuffer.writeUInt32LE(SAMPLE_RATE, 24);
pcmBuffer.writeUInt32LE(SAMPLE_RATE * 4, 28);
pcmBuffer.writeUInt16LE(4, 32);
pcmBuffer.writeUInt16LE(16, 34);
pcmBuffer.write('data', 36);
pcmBuffer.writeUInt32LE(TOTAL_SAMPLES * 4, 40);

for (let i = 0; i < TOTAL_SAMPLES; i++) {
  let gain = 1.0;
  if (i < fadeInSamples) gain = i / fadeInSamples;
  if (i > TOTAL_SAMPLES - fadeOutSamples) gain = (TOTAL_SAMPLES - i) / fadeOutSamples;
  const l = Math.tanh(left[i] * gain * 1.15) * 0.92;
  const r = Math.tanh(right[i] * gain * 1.15) * 0.92;
  pcmBuffer.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
  pcmBuffer.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
}

const outPath = path.resolve(import.meta.dirname, '..', 'public', 'kinetic-audio-v3.wav');
fs.writeFileSync(outPath, pcmBuffer);
console.log(`Generated V3 Kinetic audio: ${outPath} (${(pcmBuffer.length / 1024 / 1024).toFixed(2)} MB)`);
