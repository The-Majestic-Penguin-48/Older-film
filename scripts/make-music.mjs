// The channel's score, generated in code (YouTube-safe, nothing downloaded).
// Run: npm run music   -> writes public/sfx/m_*.wav (music beds) and n_*.wav
// (melodic one-shots).
//
// Rules this follows, from what viewers told us:
// - No noise, hiss, static, hum, drones, vibrato or pitch glides. Those read
//   as "static" or "a UFO". Everything here is a clean, pitched note.
// - One key for the whole channel: D major. Sad and tense scenes use
//   B minor, which shares every note with D major, so a bell or harp from
//   a scene can never clash with the score under it.
// - Real voices: a harp (plucked string), a celesta (music box), a soft
//   piano, and quiet sustained pads, all in the same small reverb room.
// - Nothing repeats: notes are chosen from the chord with seeded random
//   rhythm and rests, and each piece is longer than any scene that uses it.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RATE = 44100;
const TAU = Math.PI * 2;
const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "sfx");
mkdirSync(outDir, { recursive: true });

const write = (name, samples, peakTo = 0.9) => {
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const k = peak > 0 ? peakTo / peak : 0;
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i] * k));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  writeFileSync(join(outDir, `${name}.wav`), buf);
  console.log(`sfx/${name}.wav`);
};

const rngOf = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const mf = (m) => 440 * 2 ** ((m - 69) / 12);

// ---------------------------------------------------------------------------
// Voices. Each adds one note into a buffer.
// ---------------------------------------------------------------------------
const at = (t) => Math.max(0, Math.floor(t * RATE));

// Harp: a plucked string (Karplus-Strong) with a soft, rounded pluck. Tuned
// exactly with a fractional (allpass) delay, so it never beats against the
// celesta or piano playing the same note: beating is what sounds like a whirr.
const harp = (buf, t0, midi, vel, r, len = 3.2) => {
  const f = mf(midi);
  const L = RATE / f - 0.5; // the averaging filter adds half a sample
  const n = Math.max(2, Math.floor(L - 0.1));
  const frac = L - n;
  const Ca = (1 - frac) / (1 + frac);
  const line = new Float32Array(n);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    lp += 0.22 * (r() * 2 - 1 - lp);
    line[i] = lp;
  }
  let mean = 0;
  for (let i = 0; i < n; i++) mean += line[i];
  mean /= n;
  for (let i = 0; i < n; i++) line[i] -= mean;
  const s0 = at(t0);
  const N = Math.min(buf.length - s0, Math.floor(len * RATE));
  const keep = 0.9986 + Math.min(0.001, 0.06 / f);
  let idx = 0;
  let last = 0;
  let ax = 0;
  let ay = 0;
  for (let k = 0; k < N; k++) {
    const out = line[idx];
    const filt = 0.5 * (out + last) * keep;
    last = out;
    const ap = Ca * filt + ax - Ca * ay;
    ax = filt;
    ay = ap;
    line[idx] = ap;
    idx = (idx + 1) % n;
    const tail = k > N - 2000 ? (N - k) / 2000 : 1;
    const att = Math.min(1, k / 220) ** 2;
    buf[s0 + k] += 4 * vel * out * tail * att;
  }
};

// Celesta / music box: a sweet, harmonic bell (no clangy overtones).
const celesta = (buf, t0, midi, vel, len = 3.5) => {
  const f = mf(midi);
  const s0 = at(t0);
  const N = Math.min(buf.length - s0, Math.floor(len * RATE));
  for (let k = 0; k < N; k++) {
    const t = k / RATE;
    const a = Math.min(1, t / 0.003);
    const tail = k > N - 2000 ? (N - k) / 2000 : 1;
    buf[s0 + k] +=
      vel *
      a *
      tail *
      (Math.exp(-t / 1.1) * Math.sin(TAU * f * t) +
        0.28 * Math.exp(-t / 0.4) * Math.sin(TAU * 2 * f * t) +
        0.08 * Math.exp(-t / 0.18) * Math.sin(TAU * 4 * f * t));
  }
};

// Soft piano: warm, round, quick hammer and a long gentle fade.
const piano = (buf, t0, midi, vel, len = 4.5) => {
  const f = mf(midi);
  const s0 = at(t0);
  const N = Math.min(buf.length - s0, Math.floor(len * RATE));
  const d = 1.2 + 120 / f; // low notes ring longer
  for (let k = 0; k < N; k++) {
    const t = k / RATE;
    const a = Math.min(1, t / 0.012) ** 2;
    const tail = k > N - 3000 ? (N - k) / 3000 : 1;
    buf[s0 + k] +=
      vel *
      a *
      tail *
      (Math.exp(-t / d) * Math.sin(TAU * f * t) +
        0.4 * Math.exp(-t / (d * 0.5)) * Math.sin(TAU * 2 * f * t) +
        0.15 * Math.exp(-t / (d * 0.3)) * Math.sin(TAU * 3 * f * t) +
        0.05 * Math.exp(-t / (d * 0.2)) * Math.sin(TAU * 4 * f * t));
  }
};

// Pad: quiet sustained chord tones. Pure, steady, no detune, no vibrato.
const pad = (buf, t0, t1, midis, vel, att = 1.4, rel = 1.2) => {
  const s0 = at(t0);
  const N = Math.min(buf.length - s0, Math.floor((t1 - t0 + rel * 4) * RATE));
  const fs = midis.map(mf);
  for (let k = 0; k < N; k++) {
    const t = t0 + k / RATE;
    const u = k / RATE;
    const e =
      Math.min(1, (u / att) ** 2) *
      (t > t1 ? Math.exp(-(t - t1) / rel) : 1);
    if (e < 1e-4 && t > t1) break;
    let s = 0;
    for (let i = 0; i < fs.length; i++) s += Math.sin(TAU * fs[i] * t) + 0.1 * Math.sin(TAU * 2 * fs[i] * t);
    buf[s0 + k] += (vel * e * s) / fs.length;
  }
};

// A small warm room (Freeverb-style: parallel damped combs, then allpasses).
const reverb = (dry, wet = 0.32, size = 0.84) => {
  const combs = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116].map((d) => ({
    b: new Float32Array(d),
    i: 0,
    lp: 0,
  }));
  const aps = [556, 441, 341, 225].map((d) => ({ b: new Float32Array(d), i: 0 }));
  const out = new Float32Array(dry.length);
  const damp = 0.3;
  let rmsD = 0;
  let rmsW = 0;
  const w = new Float32Array(dry.length);
  for (let n = 0; n < dry.length; n++) {
    const x = dry[n] * 0.1;
    let y = 0;
    for (const c of combs) {
      const o = c.b[c.i];
      c.lp = o * (1 - damp) + c.lp * damp;
      c.b[c.i] = x + c.lp * size;
      c.i = (c.i + 1) % c.b.length;
      y += o;
    }
    for (const a of aps) {
      const o = a.b[a.i];
      a.b[a.i] = y + o * 0.5;
      a.i = (a.i + 1) % a.b.length;
      y = o - y * 0.5;
    }
    w[n] = y;
    rmsD += dry[n] * dry[n];
    rmsW += y * y;
  }
  const g = rmsW > 0 ? Math.sqrt(rmsD / rmsW) : 0;
  for (let n = 0; n < dry.length; n++) out[n] = dry[n] * (1 - wet * 0.5) + w[n] * g * wet;
  return out;
};

// Gentle fade at both ends of a piece, so a bed can start or stop anywhere.
const fadeEnds = (b, fin = 2, fout = 4) => {
  const a = Math.floor(fin * RATE);
  const z = Math.floor(fout * RATE);
  for (let i = 0; i < a && i < b.length; i++) b[i] *= i / a;
  for (let i = 0; i < z && i < b.length; i++) b[b.length - 1 - i] *= i / z;
  return b;
};

// ---------------------------------------------------------------------------
// Chords (MIDI). All diatonic to D major / B minor.
// bass: one low note; tones: the chord in the middle; top: notes a melody
// may use over it (chord tones + the pentatonic notes that sit sweetly).
// ---------------------------------------------------------------------------
const C = {
  D: { bass: 38, tones: [50, 54, 57, 62], top: [66, 69, 71, 74, 76, 78, 81] },
  G: { bass: 43, tones: [50, 55, 59, 62], top: [66, 67, 71, 74, 76, 79] },
  Bm: { bass: 47, tones: [50, 54, 59, 62], top: [66, 69, 71, 74, 78, 81] },
  A: { bass: 45, tones: [49, 52, 57, 61], top: [64, 66, 69, 71, 73, 76] },
  Asus: { bass: 45, tones: [50, 52, 57, 62], top: [64, 66, 69, 71, 74, 76] },
  Em: { bass: 40, tones: [52, 55, 59, 64], top: [64, 66, 67, 71, 74, 76] },
  Fsm: { bass: 42, tones: [49, 54, 57, 61], top: [66, 69, 71, 73, 76] },
  DoverFs: { bass: 42, tones: [50, 54, 57, 62], top: [66, 69, 71, 74, 76, 78] },
  AoverCs: { bass: 37, tones: [49, 52, 57, 61], top: [64, 66, 69, 71, 73, 76] },
};

const piece = (seconds, seed, fn, wet = 0.32) => {
  const r = rngOf(seed);
  const buf = new Float32Array(Math.floor(seconds * RATE));
  fn(buf, r);
  return fadeEnds(reverb(buf, wet));
};

// Walk a progression for `seconds`, calling body(chord, t0, t1, bar).
const walk = (seconds, prog, barSec, body) => {
  let bar = 0;
  for (let t = 0.2; t < seconds - 1; t += barSec, bar++) {
    body(C[prog[bar % prog.length]], t, Math.min(seconds, t + barSec), bar);
  }
};

// ---- WONDER: creation. Flowing harp, a celesta melody, warm pad. -----------
write(
  "m_wonder",
  piece(110, 11, (buf, r) => {
    const beat = 60 / 72;
    const prog = ["D", "G", "Bm", "Asus", "D", "Bm", "G", "A"];
    let mel = 74;
    walk(110, prog, beat * 4, (c, t0, t1, bar) => {
      pad(buf, t0, t1, c.tones, 0.11);
      harp(buf, t0, c.bass + 12, 0.55, r, 4);
      // Rising-falling harp arpeggio in eighths, with a few rests.
      const arp = [...c.tones.slice(1), ...c.tones.slice(1).map((m) => m + 12)];
      const up = r() > 0.5;
      for (let i = 1; i < 8; i++) {
        if (r() < 0.18) continue;
        const j = up ? i % arp.length : (arp.length - 1 - (i % arp.length));
        const tt = t0 + (i * beat) / 2 + (r() - 0.5) * 0.015;
        harp(buf, tt, Math.min(76, arp[j]), 0.22 + 0.12 * r(), r, 2.6);
      }
      // A slow celesta melody: stepwise, mostly on beat 1 and 3.
      if (bar % 8 !== 7) {
        for (const b of [0, 2]) {
          if (r() < 0.3) continue;
          const opts = c.top.filter((m) => Math.abs(m - mel) <= 5);
          mel = opts.length ? opts[Math.floor(r() * opts.length)] : c.top[2];
          celesta(buf, t0 + b * beat + 0.01, mel, 0.18 + 0.06 * r());
        }
      }
    });
  }),
);

// ---- GRACE: God's presence, mercy, hope. Slower, warm, a little hymn. -----
write(
  "m_grace",
  piece(110, 22, (buf, r) => {
    const beat = 60 / 58;
    const prog = ["D", "AoverCs", "Bm", "G", "D", "G", "Asus", "D"];
    let mel = 69;
    walk(110, prog, beat * 4, (c, t0, t1) => {
      pad(buf, t0, t1, c.tones, 0.14, 1.8, 1.4);
      piano(buf, t0, c.bass + 12, 0.32);
      // Gentle broken chord: quarter notes.
      for (let i = 1; i < 4; i++) {
        if (r() < 0.25) continue;
        harp(buf, t0 + i * beat, c.tones[1 + ((i + Math.floor(r() * 2)) % 3)] + 12, 0.18 + 0.08 * r(), r, 3);
      }
      // Hymn-like melody in the celesta, one or two notes a bar.
      const n = r() < 0.5 ? 1 : 2;
      for (let k = 0; k < n; k++) {
        const opts = c.top.filter((m) => Math.abs(m - mel) <= 4 && m <= 78);
        mel = opts.length ? opts[Math.floor(r() * opts.length)] : c.top[1];
        celesta(buf, t0 + (k === 0 ? 0 : 2 * beat) + 0.02, mel, 0.17 + 0.05 * r(), 4);
      }
    });
  }),
);

// ---- VOID: before light. Low, slow, very sparse. ---------------------------
write(
  "m_void",
  piece(50, 33, (buf, r) => {
    const beat = 60 / 40;
    const prog = ["Bm", "G", "Em", "Asus"];
    walk(50, prog, beat * 4, (c, t0, t1) => {
      pad(buf, t0, t1, c.tones, 0.13, 2.5, 2);
      piano(buf, t0 + 0.05, c.bass, 0.25, 6);
      if (r() < 0.6) harp(buf, t0 + 2 * beat, c.tones[2], 0.14, r, 4);
    });
  }, 0.4),
);

// ---- SORROW: the fall, loss. B minor, soft piano, slow. --------------------
write(
  "m_sorrow",
  piece(90, 44, (buf, r) => {
    const beat = 60 / 54;
    const prog = ["Bm", "G", "Em", "Fsm", "Bm", "G", "D", "Fsm"];
    let mel = 71;
    walk(90, prog, beat * 4, (c, t0, t1) => {
      pad(buf, t0, t1, c.tones, 0.12, 2, 1.5);
      piano(buf, t0, c.bass + 12, 0.36);
      // A falling three-note figure, now and then.
      if (r() < 0.75) {
        const opts = c.top.filter((m) => m <= 76);
        let m = opts.filter((x) => Math.abs(x - mel) <= 5)[0] ?? opts[2];
        for (let i = 0; i < 3; i++) {
          if (i > 0 && r() < 0.25) break;
          piano(buf, t0 + (1 + i) * beat + 0.02, m, 0.2 - i * 0.03);
          const lower = opts.filter((x) => x < m);
          m = lower.length ? lower[lower.length - 1] : m;
        }
        mel = m + (r() < 0.5 ? 3 : 5);
      }
    });
  }),
);

// ---- TENSION: temptation, anger. Low, soft, uneasy, but never harsh. ------
write(
  "m_tension",
  piece(90, 55, (buf, r) => {
    const beat = 60 / 66;
    const prog = ["Em", "Em", "Bm", "Bm", "G", "G", "Fsm", "Fsm"];
    walk(90, prog, beat * 4, (c, t0, t1) => {
      pad(buf, t0, t1, c.tones, 0.14, 1.5, 1.2);
      // A slow, low pulse: root, rest, fifth, rest (like a held breath).
      for (const [b, add] of [[0, 0], [2, 7]]) {
        piano(buf, t0 + b * beat, c.bass + add, 0.3 + 0.08 * r(), 3.5);
      }
      if (r() < 0.35) harp(buf, t0 + 3 * beat, c.tones[3], 0.1, r, 3);
    });
  }, 0.38),
);

// ---------------------------------------------------------------------------
// Nature, with no air or static under it: just the creatures.
// ---------------------------------------------------------------------------
{
  const r = rngOf(66);
  const len = 70;
  const buf = new Float32Array(len * RATE);
  for (let c = 0.4 + r(); c < len - 1; c += 1.1 + r() * 2.8) {
    const notes = 1 + Math.floor(r() * 4);
    const base = 2300 + r() * 1500;
    const sweep = (r() - 0.4) * 900;
    const vol = 0.3 + r() * 0.5;
    const l = 0.06 + r() * 0.07;
    let t = c;
    for (let n = 0; n < notes; n++) {
      const f0 = base * (1 + (r() - 0.5) * 0.12);
      const s0 = at(t);
      const N = Math.floor(l * RATE);
      let ph = 0;
      for (let k = 0; k < N && s0 + k < buf.length; k++) {
        const u = k / N;
        ph += (TAU * (f0 + sweep * u)) / RATE;
        buf[s0 + k] += vol * Math.sin(Math.PI * u) ** 2 * Math.sin(ph);
      }
      t += l + 0.04 + r() * 0.07;
    }
  }
  write("m_birds", fadeEnds(reverb(buf, 0.25), 1, 2), 0.7);
}
{
  const r = rngOf(77);
  const len = 70;
  const buf = new Float32Array(len * RATE);
  for (let c = 0; c < 2; c++) {
    const f = 3900 + r() * 600;
    const vol = c ? 0.6 : 1;
    let t = r();
    let resting = 0;
    while (t < len - 1) {
      if (resting <= 0 && r() < 0.06) resting = 2 + r() * 4;
      if (resting > 0) {
        resting -= 0.8;
        t += 0.8;
        continue;
      }
      for (let p = 0; p < 3; p++) {
        const s0 = at(t + p * 0.045);
        const N = Math.floor(0.022 * RATE);
        for (let k = 0; k < N && s0 + k < buf.length; k++) {
          const u = k / N;
          buf[s0 + k] += vol * Math.sin(Math.PI * u) * Math.sin((TAU * f * k) / RATE);
        }
      }
      t += 0.6 + r() * 0.8;
    }
  }
  write("m_crickets", fadeEnds(reverb(buf, 0.2), 1, 2), 0.5);
}

// ---------------------------------------------------------------------------
// Melodic one-shots (n_*), all in D major / B minor.
// ---------------------------------------------------------------------------
const shot = (name, seconds, seed, fn, wet = 0.3, peak = 0.9) => {
  const r = rngOf(seed);
  const buf = new Float32Array(Math.floor(seconds * RATE));
  fn(buf, r);
  const out = reverb(buf, wet);
  const z = Math.floor(0.3 * RATE);
  for (let i = 0; i < z; i++) out[out.length - 1 - i] *= i / z;
  write(name, out, peak);
};

// "Let there be light": a bright harp sweep up into a full D major chord.
shot("n_light", 6, 101, (b, r) => {
  [50, 54, 57, 62, 66, 69, 74].forEach((m, i) => harp(b, i * 0.06, Math.min(76, m), 0.4, r, 5));
  pad(b, 0.35, 3.2, [38, 50, 57, 62, 66, 69, 74], 0.5, 0.25, 1.2);
  [74, 78, 81, 86].forEach((m, i) => celesta(b, 0.4 + i * 0.12, m, 0.3, 4));
  piano(b, 0.35, 38, 0.5, 5);
});
// Tension: a low B minor chord that swells in and fades (no clash, no air).
shot("n_tension", 3.4, 102, (b) => {
  pad(b, 0, 2.4, [35, 42, 47, 50, 54], 0.55, 1.6, 0.6);
  piano(b, 2.2, 35, 0.35, 1.2);
});
// Swell before a title: D major opening up.
shot("n_swell", 3, 103, (b) => {
  pad(b, 0, 2.2, [50, 57, 62, 66, 69], 0.5, 1.8, 0.5);
});
// The breath of life: three soft rising celesta notes over a warm chord.
shot("n_breath", 3.5, 104, (b) => {
  pad(b, 0, 1.6, [50, 57, 62, 66], 0.25, 0.8, 1);
  [66, 69, 74].forEach((m, i) => celesta(b, 0.3 + i * 0.28, m, 0.32, 3));
});
// Land rising: low harp notes climbing.
shot("n_rise", 3.5, 105, (b, r) => {
  [38, 45, 50, 54, 57].forEach((m, i) => harp(b, i * 0.22, m, 0.45 - i * 0.04, r, 3));
});
// Growing things: a quick little harp run up.
shot("n_grow", 2.5, 106, (b, r) => {
  [62, 64, 66, 69, 71, 74].forEach((m, i) => harp(b, i * 0.07, m, 0.28, r, 2));
});
// A glide through the deep: a harp run falling softly.
shot("n_glide", 3, 107, (b, r) => {
  [74, 71, 69, 66, 64, 62, 57].forEach((m, i) => harp(b, i * 0.09, m, 0.22, r, 2.2));
});
// A light going out: a soft two-note fall (four pitches, a falling line).
[[76, 71], [71, 66], [69, 64], [66, 62]].forEach(([a, z], i) => {
  shot(`n_fall${i + 1}`, 2.6, 110 + i, (b) => {
    celesta(b, 0, a, 0.35, 2);
    celesta(b, 0.22, z, 0.3, 2.3);
  });
});
// God's word: four soft chord voicings with a high celesta note.
[
  [62, 66, 69, 74, 81],
  [59, 62, 66, 71, 78],
  [55, 59, 62, 67, 74],
  [57, 61, 64, 69, 76],
].forEach((ch, i) => {
  shot(`n_word${i + 1}`, 3.4, 120 + i, (b) => {
    pad(b, 0, 1.2, ch.slice(0, 4), 0.35, 0.5, 0.8);
    celesta(b, 0.15, ch[4], 0.25, 3);
  });
});
// Stars: a twinkling cascade of high celesta notes on the pentatonic scale.
shot("n_stars", 3.5, 130, (b, r) => {
  [86, 83, 88, 81, 86, 90, 85].forEach((m, i) => celesta(b, i * 0.2 + r() * 0.03, m, 0.16, 1.8));
});
// Sparkle (dust gathering): quick tiny pings.
shot("n_sparkle", 2, 131, (b, r) => {
  [81, 85, 88, 83, 86, 90, 88, 93].forEach((m, i) => celesta(b, i * 0.08 + r() * 0.02, m, 0.12, 1));
});
// The end of a film: one low warm chord with a high bell.
shot("n_end", 6, 132, (b, r) => {
  piano(b, 0, 38, 0.55, 6);
  piano(b, 0, 50, 0.35, 6);
  harp(b, 0.02, 57, 0.3, r, 5);
  harp(b, 0.05, 62, 0.25, r, 5);
  celesta(b, 0.1, 78, 0.22, 5);
});
// Sorrow: a B minor chord that comes and goes.
shot("n_sorrow", 5, 133, (b) => {
  pad(b, 0, 3, [47, 54, 59, 62, 66], 0.45, 1.4, 1.2);
  piano(b, 0.1, 35, 0.3, 4.5);
});
// Abel's light going out: one high note, then the same note an octave down.
shot("n_out", 4, 134, (b) => {
  celesta(b, 0, 78, 0.3, 2);
  celesta(b, 0.45, 66, 0.26, 3.5);
});
// The Shadow arriving: two low piano notes, a minor sixth falling.
shot("n_shadow", 4, 135, (b) => {
  piano(b, 0, 43, 0.4, 4);
  piano(b, 0.6, 35, 0.45, 3.4);
});
// The Shadow sinking into Cain: a low E minor chord, soft and dark.
shot("n_sinkin", 4, 136, (b) => {
  pad(b, 0, 1.6, [28, 40, 47, 52, 55], 0.5, 0.9, 1.2);
  piano(b, 1.4, 28, 0.5, 2.5);
});
// The thorns: three low, plucked notes falling.
shot("n_thorns", 3, 137, (b, r) => {
  [54, 50, 47].forEach((m, i) => harp(b, i * 0.16, m, 0.4, r, 2.4));
});
// A moon / small light: a bright two-note bell.
shot("n_ding", 2.5, 138, (b) => {
  celesta(b, 0, 81, 0.3, 2.4);
  celesta(b, 0.12, 86, 0.2, 2.2);
});
// Dawn / turning toward the light: a slow D major chord rising.
shot("n_dawn", 4.5, 139, (b) => {
  pad(b, 0, 2.8, [50, 57, 62, 66, 69, 73], 0.45, 1.8, 1.2);
  celesta(b, 1.6, 78, 0.18, 2.8);
});
// A gift / life given: a warm chord with a little harp spread.
shot("n_bloom", 4.5, 140, (b, r) => {
  pad(b, 0, 2.6, [38, 50, 57, 62, 66], 0.45, 0.6, 1.4);
  [62, 66, 69, 74].forEach((m, i) => harp(b, 0.1 + i * 0.1, m, 0.26, r, 3));
});
// A small good moment: two bright celesta notes (a fourth up).
shot("n_chime", 2.5, 141, (b) => {
  celesta(b, 0, 76, 0.32, 2.2);
  celesta(b, 0.13, 81, 0.3, 2.3);
});
// Bells for rows and the title (D major pentatonic, D5 up to F#6), in the
// sweet celesta voice so they sit inside the score.
[74, 76, 78, 81, 83, 86, 88, 90].forEach((m, i) => {
  shot(`n_bell${i + 1}`, 3, 150 + i, (b) => celesta(b, 0, m, 0.35, 2.8), 0.25);
});
// Harp plucks for rows (G3 up to A4), tuned exactly.
[55, 57, 62, 64, 66, 69].forEach((m, i) => {
  shot(`n_pluck${i + 1}`, 2.6, 160 + i, (b, r) => harp(b, 0, m, 0.5, r, 2.5), 0.25);
});
// Darkness falling (a great light goes out): a low B minor piano chord.
shot("n_dark", 4.5, 170, (b) => {
  [35, 47, 54, 59].forEach((m, i) => piano(b, i * 0.03, m, 0.4 - i * 0.05, 4.4));
});
