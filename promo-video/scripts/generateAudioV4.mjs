import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 44100;

function createTrack(durationSec) {
  const total = Math.floor(SAMPLE_RATE * durationSec);
  const left = new Float32Array(total);
  const right = new Float32Array(total);

  const addMarimba = ({ startSec, durSec = 0.42, freq, amp = 0.11, pan = 0 }) => {
    const s = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
    const e = Math.min(total, Math.floor((startSec + durSec) * SAMPLE_RATE));
    const panL = Math.cos(((pan + 1) * Math.PI) / 4);
    const panR = Math.sin(((pan + 1) * Math.PI) / 4);
    for (let i = s; i < e; i++) {
      const t = (i - s) / SAMPLE_RATE;
      const att = t < 0.004 ? t / 0.004 : 1;
      const dec1 = Math.exp(-t / 0.14);
      const dec4 = Math.exp(-t / 0.035);
      const fade = t > durSec - 0.04 ? Math.max(0, (durSec - t) / 0.04) : 1;
      const sig =
        Math.sin(2 * Math.PI * freq * t) * dec1 +
        0.26 * Math.sin(2 * Math.PI * freq * 4 * t) * dec4;
      const env = att * fade * amp;
      left[i] += sig * env * panL;
      right[i] += sig * env * panR;
    }
  };

  const addTick = (startSec, pitch = 1850, amp = 0.14, pan = 0) => {
    const s = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
    const e = Math.min(total, Math.floor((startSec + 0.028) * SAMPLE_RATE));
    const panL = Math.cos(((pan + 1) * Math.PI) / 4);
    const panR = Math.sin(((pan + 1) * Math.PI) / 4);
    for (let i = s; i < e; i++) {
      const t = (i - s) / SAMPLE_RATE;
      const env = Math.exp(-t / 0.0045) * amp;
      const f = pitch * Math.exp(-t * 55);
      const sig = Math.sin(2 * Math.PI * f * t);
      left[i] += sig * env * panL;
      right[i] += sig * env * panR;
    }
  };

  const addPop = (startSec, startFreq = 420, endFreq = 920, amp = 0.12) => {
    const s = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
    const dur = 0.09;
    const e = Math.min(total, Math.floor((startSec + dur) * SAMPLE_RATE));
    for (let i = s; i < e; i++) {
      const t = (i - s) / SAMPLE_RATE;
      const norm = t / dur;
      const f = startFreq + (endFreq - startFreq) * norm;
      const env = Math.sin(Math.PI * norm) * Math.exp(-t / 0.045) * amp;
      const sig = Math.sin(2 * Math.PI * f * t);
      left[i] += sig * env;
      right[i] += sig * env;
    }
  };

  const addFlip = (startSec, durSec = 0.22, amp = 0.075, panSweep = 0.5) => {
    const s = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
    const e = Math.min(total, Math.floor((startSec + durSec) * SAMPLE_RATE));
    let lpL = 0, lpR = 0, hpL = 0, hpR = 0;
    let seed = Math.floor(startSec * 7919) + 3133;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed / 2147483647) * 2 - 1;
    };
    for (let i = s; i < e; i++) {
      const t = (i - s) / SAMPLE_RATE;
      const norm = t / durSec;
      const bell = Math.sin(Math.PI * norm) ** 1.4;
      const cut = 0.1 + 0.22 * Math.sin(Math.PI * norm);
      lpL += cut * (rand() - lpL);
      lpR += cut * (rand() - lpR);
      const bpL = lpL - hpL * 0.72;
      const bpR = lpR - hpR * 0.72;
      hpL = lpL; hpR = lpR;
      const pan = -panSweep + 2 * panSweep * norm;
      const panL = Math.cos(((pan + 1) * Math.PI) / 4);
      const panR = Math.sin(((pan + 1) * Math.PI) / 4);
      left[i] += bpL * bell * amp * panL;
      right[i] += bpR * bell * amp * panR;
    }
  };

  const addKick = (startSec, amp = 0.16) => {
    const s = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
    const e = Math.min(total, Math.floor((startSec + 0.22) * SAMPLE_RATE));
    for (let i = s; i < e; i++) {
      const t = (i - s) / SAMPLE_RATE;
      const env = Math.min(1, t / 0.004) * Math.exp(-t / 0.065) * amp;
      const f = 54 + 88 * Math.exp(-t * 32);
      const sig = Math.sin(2 * Math.PI * f * t);
      left[i] += sig * env;
      right[i] += sig * env;
    }
  };

  const addChord = (startSec, durSec, freqs, amp = 0.022) => {
    freqs.forEach((f, idx) => {
      const s = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
      const e = Math.min(total, Math.floor((startSec + durSec) * SAMPLE_RATE));
      const pan = (idx % 2 === 0 ? -1 : 1) * 0.3;
      const panL = Math.cos(((pan + 1) * Math.PI) / 4);
      const panR = Math.sin(((pan + 1) * Math.PI) / 4);
      for (let i = s; i < e; i++) {
        const t = (i - s) / SAMPLE_RATE;
        const att = Math.min(1, t / 0.24);
        const rel = t > durSec - 0.6 ? Math.max(0, (durSec - t) / 0.6) : 1;
        const sig = 0.8 * Math.sin(2 * Math.PI * f * t) + 0.2 * Math.sin(2 * Math.PI * f * 2 * t);
        const env = att * rel * amp;
        left[i] += sig * env * panL;
        right[i] += sig * env * panR;
      }
    });
  };

  const saveWav = (filename) => {
    const fadeIn = Math.floor(0.03 * SAMPLE_RATE);
    const fadeOut = Math.floor(0.55 * SAMPLE_RATE);
    const buf = Buffer.alloc(44 + total * 4);
    buf.write('RIFF', 0);
    buf.writeUInt32LE(36 + total * 4, 4);
    buf.write('WAVE', 8);
    buf.write('fmt ', 12);
    buf.writeUInt32LE(16, 16);
    buf.writeUInt16LE(1, 20);
    buf.writeUInt16LE(2, 22);
    buf.writeUInt32LE(SAMPLE_RATE, 24);
    buf.writeUInt32LE(SAMPLE_RATE * 4, 28);
    buf.writeUInt16LE(4, 32);
    buf.writeUInt16LE(16, 34);
    buf.write('data', 36);
    buf.writeUInt32LE(total * 4, 40);
    for (let i = 0; i < total; i++) {
      let gain = 1;
      if (i < fadeIn) gain = i / fadeIn;
      if (i > total - fadeOut) gain = (total - i) / fadeOut;
      const l = Math.tanh(left[i] * gain * 1.15) * 0.92;
      const r = Math.tanh(right[i] * gain * 1.15) * 0.92;
      buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
      buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
    }
    const outPath = path.resolve(import.meta.dirname, '..', 'public', filename);
    fs.writeFileSync(outPath, buf);
    console.log(`Generated ${filename}: ${(buf.length / 1024 / 1024).toFixed(2)} MB`);
  };

  return { addMarimba, addTick, addPop, addFlip, addKick, addChord, saveWav };
}

// ======================================================
// TRACK 1: V4A (18.0s) — Pain Hook + Companion Hero Show
// ======================================================
{
  const tr = createTrack(18.0);
  tr.addChord(0.0, 2.4, [174.61, 261.63, 329.63], 0.018);
  tr.addChord(2.4, 5.0, [174.61, 220.0, 261.63, 349.23], 0.022);
  tr.addChord(7.4, 6.0, [196.0, 246.94, 293.66, 392.0], 0.024);
  tr.addChord(13.4, 4.6, [174.61, 220.0, 261.63, 349.23, 440.0], 0.026);

  // Sunny 120 BPM groove (2.4s -> 13.2s)
  const notes = [349.23, 440.0, 523.25, 440.0, 392.0, 523.25, 587.33, 523.25];
  let step = 0;
  for (let t = 2.4; t < 13.3; t += 0.25) {
    if (step % 4 === 0) tr.addKick(t, 0.13);
    if (step % 2 === 1) tr.addTick(t, 2400, 0.036, step % 4 === 1 ? -0.25 : 0.25);
    if (step % 2 === 0 || step % 8 === 5) {
      tr.addMarimba({
        startSec: t,
        durSec: 0.26,
        freq: notes[step % notes.length],
        amp: step % 4 === 0 ? 0.065 : 0.042,
        pan: step % 2 === 0 ? -0.2 : 0.2,
      });
    }
    step++;
  }

  // Act 1 (0 - 2.4s): Hook slam
  tr.addKick(0.05, 0.18);
  tr.addFlip(0.82, 0.2, 0.07);
  tr.addTick(1.55, 1300, 0.16, -0.3); tr.addKick(1.55, 0.16);
  tr.addTick(1.73, 1520, 0.16, 0); tr.addKick(1.73, 0.16);
  tr.addTick(1.91, 1780, 0.18, 0.3); tr.addKick(1.91, 0.18);
  tr.addFlip(2.26, 0.28, 0.09, 0.7);

  // Act 2 (2.4 - 4.2s): Brand reveal
  tr.addMarimba({ startSec: 2.42, durSec: 0.65, freq: 523.25, amp: 0.11, pan: -0.15 });
  tr.addMarimba({ startSec: 2.54, durSec: 0.8, freq: 698.46, amp: 0.12, pan: 0.15 });

  // Act 3 (4.2 - 7.4s): Quick Share + Search "布丁"
  tr.addFlip(4.16, 0.22, 0.075, -0.5);
  tr.addTick(4.85, 1620, 0.15);
  tr.addMarimba({ startSec: 4.88, durSec: 0.45, freq: 698.46, amp: 0.1 });
  tr.addFlip(5.75, 0.22, 0.07, 0.5);
  tr.addTick(6.1, 2100, 0.15, -0.15);
  tr.addTick(6.32, 2280, 0.15, 0.15);
  tr.addPop(6.52, 520, 980, 0.11);

  // Act 4 (7.4 - 13.4s): COMPANION HERO! Stroll -> Nap zZ -> Startle Tap Pop -> 12-Grid + Gold Owl Reveal!
  tr.addFlip(7.36, 0.24, 0.08, -0.4);
  // Cute little hop pops as Shiba strolls on search bar (7.9, 8.3, 8.7s)
  tr.addPop(7.9, 480, 740, 0.08);
  tr.addPop(8.3, 500, 760, 0.08);
  // Startle wake-up tap at 9.65s!
  tr.addTick(9.62, 1750, 0.15);
  tr.addPop(9.65, 520, 1240, 0.15);
  tr.addMarimba({ startSec: 9.7, durSec: 0.5, freq: 880.0, amp: 0.11, pan: 0.15 });
  // 12-companion gallery cascade at 10.6s
  tr.addFlip(10.55, 0.25, 0.085, 0.6);
  for (let i = 0; i < 6; i++) {
    tr.addTick(10.75 + i * 0.11, 1500 + i * 130, 0.09, -0.35 + i * 0.14);
  }
  // Legendary Gold-Foil Owl & Deer shimmer at 12.1s!
  tr.addMarimba({ startSec: 12.1, durSec: 0.9, freq: 783.99, amp: 0.12, pan: -0.2 });
  tr.addMarimba({ startSec: 12.22, durSec: 1.0, freq: 1046.5, amp: 0.12, pan: 0.2 });
  tr.addMarimba({ startSec: 12.35, durSec: 1.1, freq: 1318.5, amp: 0.09, pan: 0 });

  // Act 5 (13.4 - 15.6s): Trust Triple-Beat Slam (0.73s each)
  [13.4, 14.13, 14.86].forEach((t, i) => {
    tr.addKick(t, 0.2);
    tr.addTick(t, 1520 + i * 220, 0.16);
    tr.addMarimba({ startSec: t, durSec: 0.45, freq: [523.25, 659.25, 783.99][i], amp: 0.11 });
  });

  // Act 6 (15.6 - 18.0s): Sunlit Ivory Finale
  tr.addFlip(15.55, 0.26, 0.08, 0.5);
  tr.addKick(15.6, 0.18);
  tr.addMarimba({ startSec: 15.62, durSec: 1.5, freq: 698.46, amp: 0.11, pan: -0.2 });
  tr.addMarimba({ startSec: 15.74, durSec: 1.6, freq: 880.0, amp: 0.1, pan: 0.2 });
  tr.addMarimba({ startSec: 15.86, durSec: 1.8, freq: 1046.5, amp: 0.095, pan: 0 });

  tr.saveWav('v4a-audio.wav');
}

// ======================================================
// TRACK 2: V4B (15.0s) — Sleek Real-UI Product Flow + Puppet Easter Egg
// ======================================================
{
  const tr = createTrack(15.0);
  tr.addChord(0.0, 2.2, [196.0, 246.94, 293.66, 369.99], 0.018);
  tr.addChord(2.2, 5.2, [174.61, 220.0, 261.63, 349.23], 0.022);
  tr.addChord(7.4, 5.2, [196.0, 261.63, 329.63, 392.0], 0.022);
  tr.addChord(12.6, 2.4, [174.61, 220.0, 261.63, 349.23, 440.0], 0.026);

  const notes = [392.0, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 349.23];
  let step = 0;
  for (let t = 1.6; t < 12.5; t += 0.25) {
    if (step % 4 === 0) tr.addKick(t, 0.12);
    if (step % 2 === 1) tr.addTick(t, 2500, 0.032, step % 4 === 1 ? -0.2 : 0.2);
    if (step % 2 === 0) {
      tr.addMarimba({
        startSec: t,
        durSec: 0.24,
        freq: notes[step % notes.length],
        amp: step % 4 === 0 ? 0.058 : 0.036,
        pan: step % 4 === 0 ? -0.18 : 0.18,
      });
    }
    step++;
  }

  // 0.0 - 2.2s: Clean Editorial Opener
  tr.addKick(0.05, 0.16);
  tr.addMarimba({ startSec: 0.15, durSec: 0.6, freq: 523.25, amp: 0.09 });
  tr.addMarimba({ startSec: 0.35, durSec: 0.7, freq: 698.46, amp: 0.1 });

  // 2.2 - 5.4s: Real Phone Frame — Share -> 3s QuickSave + Puppet Cheer "+1 ✦"
  tr.addFlip(2.16, 0.22, 0.075, 0.5);
  tr.addTick(3.2, 1650, 0.15); // Tap #台北咖啡
  tr.addPop(3.24, 520, 1080, 0.13); // Auto-archive + kitten cheer jump!
  tr.addMarimba({ startSec: 3.3, durSec: 0.6, freq: 880.0, amp: 0.11 });

  // 5.4 - 8.6s: Real Phone Frame — Star Swipe Ribbon & Personal Note
  tr.addFlip(5.36, 0.24, 0.08, -0.5);
  tr.addFlip(6.4, 0.26, 0.07, 0.6); // Right swipe star
  tr.addMarimba({ startSec: 6.72, durSec: 0.55, freq: 783.99, amp: 0.1 });
  tr.addMarimba({ startSec: 6.84, durSec: 0.65, freq: 1046.5, amp: 0.1 });

  // 8.6 - 12.6s: Real Phone Frame — Instant Search "布丁" -> Index Tags & Authors
  tr.addFlip(8.56, 0.22, 0.075, 0.5);
  tr.addTick(9.1, 2100, 0.15, -0.15);
  tr.addTick(9.35, 2280, 0.15, 0.15);
  tr.addPop(9.55, 500, 960, 0.11);
  tr.addFlip(10.8, 0.24, 0.08, -0.5); // Switch to Index tab
  tr.addTick(11.1, 1650, 0.09);
  tr.addTick(11.25, 1850, 0.09);
  tr.addTick(11.4, 2050, 0.09);

  // 12.6 - 15.0s: Clean Evergreen Finale
  tr.addFlip(12.56, 0.25, 0.08, 0.5);
  tr.addKick(12.6, 0.17);
  tr.addMarimba({ startSec: 12.62, durSec: 1.5, freq: 698.46, amp: 0.11, pan: -0.2 });
  tr.addMarimba({ startSec: 12.74, durSec: 1.6, freq: 880.0, amp: 0.1, pan: 0.2 });
  tr.addMarimba({ startSec: 12.86, durSec: 1.7, freq: 1046.5, amp: 0.095, pan: 0 });

  tr.saveWav('v4b-audio.wav');
}
