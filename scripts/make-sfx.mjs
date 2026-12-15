// Generates every sound effect in code (sine waves + noise), so they're safe for YouTube.
// Run: npm run sfx   -> writes public/sfx/*.wav
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RATE = 44100;
const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "sfx");
mkdirSync(outDir, { recursive: true });

// Deterministic noise so files are identical on every run.
let seed = 12345;
const noise = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
};

const make = (seconds, fn) => {
  const n = Math.floor(seconds * RATE);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = fn(i / RATE, i);
  return out;
};

const write = (name, samples, gain = 0.9) => {
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const k = peak > 0 ? gain / peak : 0;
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
  samples.forEach((s, i) => {
    const v = Math.max(-1, Math.min(1, s * k));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  });
  writeFileSync(join(outDir, `${name}.wav`), buf);
  console.log(`sfx/${name}.wav`);
};

const TAU = Math.PI * 2;
const env = (t, attack, decay) => (t < attack ? t / attack : Math.exp(-(t - attack) / decay));

// Low ambient room hum (10s, loopable feel).
write(
  "hum",
  make(10, (t) => {
    const fade = Math.min(1, t / 1.5, (10 - t) / 1.0);
    return fade * (0.5 * Math.sin(TAU * 55 * t) + 0.3 * Math.sin(TAU * 82.4 * t) + 0.15 * Math.sin(TAU * 110 * t + Math.sin(TAU * 0.3 * t))) * (0.85 + 0.15 * Math.sin(TAU * 0.25 * t));
  }),
  0.35,
);

// Phone buzz-beep.
write("beep", make(0.16, (t) => env(t, 0.005, 0.06) * (Math.sin(TAU * 1046 * t) + 0.3 * Math.sin(TAU * 2092 * t))), 0.6);

// Lamp switch click.
write("click", make(0.08, (t) => env(t, 0.0005, 0.008) * noise() + env(t, 0.001, 0.02) * Math.sin(TAU * 1800 * t) * 0.5), 0.8);

// Whoosh: noise through a sweeping one-pole low-pass filter.
{
  let y = 0;
  write(
    "whoosh",
    make(1.0, (t) => {
      const shape = Math.sin(Math.PI * Math.min(1, t / 1.0)) ** 2;
      const cutoff = 0.02 + 0.25 * shape;
      y += cutoff * (noise() - y);
      return y * shape;
    }),
    0.8,
  );
}

// Rep pops, rising in pitch.
[420, 520, 640].forEach((f, idx) => {
  write(`pop${idx + 1}`, make(0.14, (t) => {
    const freq = f * 1.8 - f * 0.8 * Math.min(1, t / 0.05);
    return env(t, 0.002, 0.04) * Math.sin(TAU * freq * t);
  }), 0.8);
});

// Big hit: deep sine drop + noise crack.
write(
  "boom",
  make(1.4, (t) => {
    const freq = 90 - 50 * Math.min(1, t / 0.4);
    return env(t, 0.003, 0.35) * Math.sin(TAU * freq * t) + env(t, 0.001, 0.05) * noise() * 0.6;
  }),
  0.95,
);

// Little victory chime.
write(
  "chime",
  make(1.6, (t) => {
    const a = env(t, 0.003, 0.5) * (Math.sin(TAU * 1318.5 * t) + 0.4 * Math.sin(TAU * 2637 * t));
    const b = t > 0.12 ? env(t - 0.12, 0.003, 0.6) * Math.sin(TAU * 1975.5 * (t - 0.12)) : 0;
    return a + b;
  }),
  0.55,
);

// ---------------------------------------------------------------------------
// Sounds for the film "OLDER." (all synthesised, YouTube-safe)
// ---------------------------------------------------------------------------

// Seamless loop: render a little extra and crossfade the tail into the head.
const loopify = (seconds, fn, cf = 0.5) => {
  const n = Math.floor(seconds * RATE);
  const c = Math.floor(cf * RATE);
  const raw = make(seconds + cf, fn);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = raw[i];
  for (let i = 0; i < c; i++) {
    const a = i / c;
    out[i] = raw[i] * a + raw[n + i] * (1 - a);
  }
  return out;
};
const lowpass = (cut) => {
  let y = 0;
  return (x) => (y += cut * (x - y));
};

// Neon tube hum (loop).
{
  const lp = lowpass(0.05);
  write(
    "neonhum",
    loopify(10, (t) => {
      const am = 0.85 + 0.15 * Math.sin(TAU * 0.5 * t);
      return am * (0.5 * Math.sin(TAU * 60 * t) + 0.25 * Math.sin(TAU * 120 * t) + 0.12 * Math.sin(TAU * 180 * t)) + 0.6 * lp(noise());
    }),
    0.5,
  );
}

// Night: soft wind + two crickets (loop).
{
  const lp = lowpass(0.012);
  const chirpsA = [0.3, 1.25, 2.1, 3.05, 3.9, 4.85, 5.7, 6.65, 7.5, 8.45];
  const chirpsB = [0.75, 2.6, 4.4, 6.2, 8.0];
  const chirp = (t, starts, f) => {
    let s = 0;
    for (const c of starts) {
      for (let p = 0; p < 3; p++) {
        const u = t - c - p * 0.045;
        if (u > 0 && u < 0.022) s += Math.sin(Math.PI * (u / 0.022)) * Math.sin(TAU * f * u);
      }
    }
    return s;
  };
  write(
    "night",
    loopify(10, (t) => 1.6 * lp(noise()) * (0.7 + 0.3 * Math.sin(TAU * 0.1 * t)) + 0.18 * chirp(t, chirpsA, 4300) + 0.12 * chirp(t, chirpsB, 3900)),
    0.45,
  );
}

// Sun core: deep rumble (loop).
{
  const lp = lowpass(0.02);
  write(
    "corebed",
    loopify(10, (t) => {
      const am = 0.8 + 0.2 * Math.sin(TAU * 0.3 * t);
      return am * (0.55 * Math.sin(TAU * 35 * t) + 0.35 * Math.sin(TAU * 52 * t + 0.7)) + 1.8 * lp(noise());
    }),
    0.6,
  );
}

// Space: slow, wide pad (loop).
write(
  "spacebed",
  loopify(10, (t) => {
    const am = 0.75 + 0.25 * Math.sin(TAU * 0.2 * t);
    let s = 0;
    for (const f of [110, 164.8, 220, 277.2, 329.6]) s += Math.sin(TAU * f * t) + Math.sin(TAU * (f + 0.2) * t);
    return am * s;
  }),
  0.4,
);

// Tape rewind.
{
  let ph = 0;
  write(
    "rewind",
    make(3.0, (t) => {
      const f = 250 + 1400 * Math.sin((Math.PI / 2) * (t / 3.0)) ** 2;
      ph += (TAU * f) / RATE;
      const e = Math.min(1, t / 0.1, (3.0 - t) / 0.08);
      return e * (Math.sin(ph) * (0.6 + 0.4 * Math.sin(TAU * 22 * t)) + 0.15 * noise());
    }),
    0.6,
  );
}

// Bounce tinks.
[1800, 2200, 2650].forEach((f, i) => {
  write(`tink${i + 1}`, make(0.15, (t) => env(t, 0.001, 0.035) * (Math.sin(TAU * f * t) + 0.5 * Math.sin(TAU * 2.76 * f * t))), 0.5);
});

// Fusion impact.
write(
  "fuse",
  make(1.6, (t) => {
    const boom = env(t, 0.003, 0.5) * Math.sin(TAU * (70 - 35 * Math.min(1, t / 0.6)) * t);
    const crack = env(t, 0.001, 0.04) * noise() * 0.7;
    const shimmer = env(t, 0.01, 0.4) * (0.6 + 0.4 * Math.sin(TAU * 9 * t)) * (Math.sin(TAU * 2000 * t) + Math.sin(TAU * 2500 * t) + Math.sin(TAU * 3150 * t)) * 0.12;
    return boom + crack + shimmer;
  }),
  0.95,
);

// Birth sparkle arpeggio.
write(
  "birth",
  make(1.3, (t) => {
    let s = 0;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const u = t - i * 0.08;
      if (u > 0) s += env(u, 0.004, 0.35) * (Math.sin(TAU * f * u) + 0.25 * Math.sin(TAU * 2 * f * u));
    });
    return s;
  }),
  0.6,
);

// UI blip.
write("blip", make(0.07, (t) => env(t, 0.002, 0.015) * Math.sin(TAU * 1400 * t)), 0.4);

// Riser into the escape.
{
  let y = 0;
  let ph = 0;
  write(
    "riser",
    make(3.0, (t) => {
      const k = t / 3.0;
      y += (0.02 + 0.38 * k) * (noise() - y);
      ph += (TAU * (180 + 920 * k * k)) / RATE;
      return k * k * (0.8 * y + 0.5 * Math.sin(ph));
    }),
    0.8,
  );
}

// Plasma bubble plop.
{
  let ph = 0;
  write(
    "plop",
    make(0.16, (t) => {
      ph += (TAU * (300 + 600 * Math.min(1, t / 0.06))) / RATE;
      return env(t, 0.003, 0.04) * Math.sin(ph);
    }),
    0.6,
  );
}

// Bright bell for the Moon bounce.
write(
  "ding",
  make(2.0, (t) => env(t, 0.002, 0.7) * (Math.sin(TAU * 1568 * t) + 0.35 * Math.sin(TAU * 3136 * t) + 0.25 * Math.sin(TAU * 2349 * t))),
  0.6,
);

// Soft clock tick.
{
  let prev = 0;
  write(
    "tick",
    make(0.04, (t) => {
      const n = noise();
      const hp = n - prev;
      prev = n;
      return env(t, 0.0005, 0.004) * hp;
    }),
    0.5,
  );
}

// Warm swell (light entering the eye).
write(
  "swell",
  make(2.4, (t) => {
    const e = Math.min((t / 2.2) ** 2, 1) * Math.min(1, (2.4 - t) / 0.15);
    let s = 0;
    for (const f of [261.63, 329.63, 392.0, 523.25]) s += Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * 2 * f * t);
    return e * s;
  }),
  0.55,
);

// Sparkle pings.
{
  const pings = [0, 0.09, 0.17, 0.3, 0.38, 0.52, 0.61, 0.77, 0.9].map((s, i) => [s, 2000 + ((i * 733) % 2200)]);
  write(
    "sparkle",
    make(1.6, (t) => {
      let s = 0;
      for (const [st, f] of pings) {
        const u = t - st;
        if (u > 0) s += env(u, 0.002, 0.12) * Math.sin(TAU * f * u);
      }
      return s;
    }),
    0.5,
  );
}

// The Shadow's low drone.
write(
  "drone",
  make(3.5, (t) => {
    const e = Math.min(1, t / 1.2) * Math.min(1, (3.5 - t) / 1.0);
    let s = 0;
    for (let k = 1; k <= 6; k++) s += (Math.sin(TAU * 55 * k * t) + Math.sin(TAU * 58.3 * k * t)) / k;
    return e * Math.tanh(1.5 * s);
  }),
  0.7,
);

// Neon tube switching on: click + crackly buzz.
write(
  "buzzon",
  make(0.4, (t) => {
    const click = env(t, 0.0005, 0.005) * noise();
    const gate = Math.sin(TAU * 37 * t) > -0.3 ? 1 : 0.2;
    const buzz = Math.exp(-t / 0.12) * gate * (0.6 * Math.sign(Math.sin(TAU * 120 * t)) + 0.4 * Math.sin(TAU * 240 * t)) * 0.35;
    return click + buzz;
  }),
  0.6,
);

// Neon tube dying: crackle + falling buzz.
{
  let ph = 0;
  write(
    "fizz",
    make(0.7, (t) => {
      ph += (TAU * (120 - 60 * (t / 0.7))) / RATE;
      const crackle = (noise() > 0.6 ? 1 : 0) * noise() * Math.exp(-t / 0.25);
      return 0.6 * crackle + 0.3 * Math.exp(-t / 0.3) * Math.sign(Math.sin(ph));
    }),
    0.55,
  );
}

// ===========================================================================
// Neon Ministries (Genesis) sounds
// ===========================================================================

// A soft choir-like "ah" pad for God's presence (loop). Each voice is a sum of
// harmonics weighted around the formants of an open "ah" (~700 Hz, ~1150 Hz),
// with slow vibrato and a little detune between voices.
{
  const voices = [146.83, 220.25, 293.66, 367.08, 440.49]; // D3 A3 D4 F#4 A4, tuned pure so nothing beats
  const formant = (f) => Math.exp(-(((f - 720) / 260) ** 2)) + 0.6 * Math.exp(-(((f - 1150) / 320) ** 2)) + 0.25 * Math.exp(-(((f - 2600) / 500) ** 2));
  write(
    "holy",
    loopify(12, (t) => {
      let s = 0;
      voices.forEach((f0, vi) => {
        for (const det of [0]) {
          const f = f0 + det;
          for (let k = 1; k <= 10; k++) {
            const fk = f * k;
            if (fk > 4000) break;
            s += (formant(fk) / k ** 0.6) * Math.sin(TAU * fk * t + k * vi);
          }
        }
      });
      return s * (0.9 + 0.1 * Math.sin(TAU * 0.05 * t));
    }, 1.0),
    0.42,
  );
}

// God's word arriving: a soft shimmer that swells and fades.
{
  const lp = lowpass(0.05);
  write(
    "verse",
    make(3.2, (t) => {
      const e = Math.min(1, (t / 0.9) ** 2) * Math.exp(-Math.max(0, t - 0.9) / 0.9);
      let s = 0;
      for (const f of [587.33, 880, 1174.66, 1760]) s += Math.sin(TAU * f * t + Math.sin(TAU * 5 * t) * 0.3) / (f / 587);
      return e * (s + 0.4 * lp(noise()));
    }),
    0.5,
  );
}

// "Let there be light": a huge bright bloom (rising air + a wide major chord).
{
  const lp = lowpass(0.03);
  write(
    "light",
    make(6, (t) => {
      const rise = Math.min(1, (t / 0.25) ** 2);
      const e = rise * Math.exp(-Math.max(0, t - 0.25) / 2.2);
      let s = 0;
      for (const f of [73.42, 146.83, 220, 293.66, 369.99, 440, 587.33, 880]) {
        s += 1.5 * Math.sin(TAU * f * t);
      }
      return e * (0.5 * s + 6 * lp(noise()) * Math.exp(-t / 0.8));
    }),
    0.8,
  );
}

// The deep: dark water in the void (loop).
{
  const lp1 = lowpass(0.004);
  const lp2 = lowpass(0.02);
  write(
    "deep",
    loopify(12, (t) => {
      const swell = 0.6 + 0.4 * Math.sin(TAU * t / 6);
      return 4 * lp1(noise()) * swell + 0.6 * lp2(noise()) * (0.5 + 0.5 * Math.sin(TAU * t / 4 + 1)) + 0.3 * Math.sin(TAU * 41 * t);
    }),
    0.55,
  );
}

// Sea: gentle waves (loop).
{
  const lp = lowpass(0.03);
  write(
    "sea",
    loopify(10, (t) => {
      const wave = Math.max(0, Math.sin(TAU * t / 5)) ** 2 + 0.5 * Math.max(0, Math.sin(TAU * t / 5 + 2.4)) ** 3;
      return lp(noise()) * (0.25 + wave);
    }),
    0.5,
  );
}

// Eden: warm air, soft birdsong (loop).
{
  const lp = lowpass(0.01);
  const calls = [0.4, 1.7, 2.3, 4.1, 5.6, 6.2, 7.9, 9.0];
  write(
    "garden",
    loopify(10, (t) => {
      let s = 1.2 * lp(noise());
      calls.forEach((c, i) => {
        for (let n = 0; n < 3; n++) {
          const u = t - c - n * 0.13;
          if (u > 0 && u < 0.09) {
            const f = 2600 + 900 * Math.sin(Math.PI * u / 0.09) + 300 * i;
            s += 0.12 * Math.sin(Math.PI * u / 0.09) * Math.sin(TAU * f * u);
          }
        }
      });
      return s;
    }),
    0.4,
  );
}

// Wind over open fields (loop).
{
  const lp = lowpass(0.008);
  write(
    "wind",
    loopify(10, (t) => lp(noise()) * (0.6 + 0.4 * Math.sin(TAU * t / 5) * Math.sin(TAU * t / 3.3))),
    0.45,
  );
}

// A bird call.
write(
  "chirp",
  make(0.5, (t) => {
    let s = 0;
    for (let n = 0; n < 2; n++) {
      const u = t - n * 0.16;
      if (u > 0 && u < 0.1) s += Math.sin(Math.PI * u / 0.1) * Math.sin(TAU * (3000 + 1500 * (u / 0.1)) * u);
    }
    return s;
  }),
  0.4,
);

// The breath of life: an inhale swell, then a soft release.
{
  const lp = lowpass(0.06);
  write(
    "breath",
    make(2.6, (t) => {
      const e = t < 1.6 ? (t / 1.6) ** 2 : Math.exp(-(t - 1.6) / 0.35);
      let tone = 0;
      for (const f of [293.66, 440, 587.33]) tone += Math.sin(TAU * f * t);
      return e * (2.5 * lp(noise()) + 0.12 * tone * Math.min(1, t / 1.2));
    }),
    0.6,
  );
}

// The serpent: a soft hiss with tremolo.
{
  let prev = 0;
  write(
    "hiss",
    make(1.4, (t) => {
      const n = noise();
      const hp = n - prev;
      prev = n;
      const e = Math.min(1, t / 0.15) * Math.min(1, (1.4 - t) / 0.4);
      return e * hp * (0.7 + 0.3 * Math.sin(TAU * 11 * t));
    }),
    0.35,
  );
}

// A bite into fruit.
write(
  "bite",
  make(0.3, (t) => {
    const crunch = (noise() > 0.2 ? 1 : 0) * noise() * Math.exp(-t / 0.05);
    return crunch + 0.5 * Math.exp(-t / 0.03) * Math.sin(TAU * 180 * t);
  }),
  0.6,
);

// A sheep's bleat (vibrato buzz through an "eh" formant).
{
  const lp = lowpass(0.25);
  let ph = 0;
  write(
    "bleat",
    make(0.8, (t) => {
      const f = 320 * (1 + 0.035 * Math.sin(TAU * 7 * t)) * (1 - 0.1 * t);
      ph += (TAU * f) / RATE;
      const e = Math.min(1, t / 0.05) * Math.min(1, (0.8 - t) / 0.25);
      const saw = (ph / TAU) % 1;
      return e * lp(saw * 2 - 1);
    }),
    0.4,
  );
}

// A heartbeat (two thumps).
write(
  "heart",
  make(1.0, (t) => {
    let s = 0;
    for (const [st, a] of [[0, 1], [0.28, 0.7]]) {
      const u = t - st;
      if (u > 0) s += a * Math.exp(-u / 0.06) * Math.sin(TAU * (55 - 20 * u) * u);
    }
    return s;
  }),
  0.85,
);

// The flaming sword (loop): crackle and roar.
{
  const lp = lowpass(0.05);
  write(
    "flame",
    loopify(4, (t) => {
      const crack = (noise() > 0.97 ? 1 : 0) * noise();
      return 1.4 * lp(noise()) * (0.8 + 0.2 * Math.sin(TAU * 3 * t)) + 0.6 * crack;
    }),
    0.5,
  );
}

// A low, sad tone for loss (soft minor chord fading in and out).
write(
  "sorrow",
  make(5, (t) => {
    const e = Math.min(1, t / 1.5) * Math.min(1, (5 - t) / 2);
    let s = 0;
    for (const f of [110, 130.81, 164.81, 220]) s += 1.4 * Math.sin(TAU * f * t);
    return e * s;
  }),
  0.45,
);

// Hope: a rising major arpeggio with a bell top.
write(
  "hope",
  make(3.5, (t) => {
    let s = 0;
    [293.66, 369.99, 440, 587.33, 739.99].forEach((f, i) => {
      const u = t - i * 0.18;
      if (u > 0) s += env(u, 0.01, 1.2) * (Math.sin(TAU * f * u) + 0.3 * Math.sin(TAU * 2 * f * u));
    });
    return s;
  }),
  0.5,
);

// ===========================================================================
// Variety pack: so the films never lean on one sound. Pitched families play
// melodies instead of repeating; each kind of event gets its own sound.
// ===========================================================================

// Glass bells on a D major pentatonic scale (bell1 low .. bell8 high).
[587.33, 659.26, 739.99, 880, 987.77, 1174.66, 1318.51, 1479.98].forEach((f, i) => {
  write(
    `bell${i + 1}`,
    make(2.6, (t) => {
      const a = Math.min(1, t / 0.003);
      return a * (Math.exp(-t / 0.9) * Math.sin(TAU * f * t) + 0.35 * Math.exp(-t / 0.35) * Math.sin(TAU * f * 2.76 * t) + 0.12 * Math.exp(-t / 0.15) * Math.sin(TAU * f * 5.4 * t));
    }),
    0.5,
  );
});

// Harp plucks (Karplus-Strong), pluck1 low .. pluck6 high.
[196, 220, 293.66, 329.63, 369.99, 440].forEach((f, i) => {
  const n = Math.round(RATE / f);
  const buf = new Float32Array(n);
  for (let k = 0; k < n; k++) buf[k] = noise();
  let idx = 0;
  write(
    `pluck${i + 1}`,
    make(2.0, () => {
      const a = buf[idx];
      const b = buf[(idx + 1) % n];
      buf[idx] = 0.4985 * (a + b);
      idx = (idx + 1) % n;
      return a;
    }),
    0.5,
  );
});

// A harp run up the scale (for grace and "it was good").
{
  const notes = [293.66, 369.99, 440, 587.33, 739.99, 880];
  write(
    "harp",
    make(3.2, (t) => {
      let s = 0;
      notes.forEach((f, i) => {
        const u = t - i * 0.09;
        if (u > 0) s += Math.exp(-u / 0.8) * (Math.sin(TAU * f * u) + 0.25 * Math.sin(TAU * 2 * f * u)) * Math.min(1, u / 0.004);
      });
      return s;
    }),
    0.5,
  );
}

// Bird wings: a quick flutter.
{
  const lp = lowpass(0.25);
  write(
    "wings",
    make(0.9, (t) => {
      const flap = Math.abs(Math.sin(TAU * 7 * t)) ** 3;
      return flap * lp(noise()) * Math.sin(Math.PI * Math.min(1, t / 0.9));
    }),
    0.55,
  );
}

// Big wings: the cherub. Slow, deep, wide.
{
  const lp = lowpass(0.06);
  write(
    "bigwings",
    make(2.2, (t) => {
      const flap = Math.abs(Math.sin(TAU * 1.4 * t)) ** 2;
      return flap * lp(noise()) * Math.sin(Math.PI * Math.min(1, t / 2.2));
    }),
    0.7,
  );
}

// Water: a fish splash with a few bubbles.
{
  const lp = lowpass(0.2);
  write(
    "splash",
    make(1.0, (t) => {
      const burst = lp(noise()) * Math.exp(-t / 0.12);
      let bub = 0;
      [0.12, 0.25, 0.41].forEach((d, i) => {
        const u = t - d;
        if (u > 0) bub += Math.exp(-u / 0.05) * Math.sin(TAU * (500 + i * 180 + 900 * u) * u);
      });
      return burst + 0.4 * bub;
    }),
    0.55,
  );
}

// The land rising: a long low rumble that swells and settles.
{
  const lp = lowpass(0.012);
  write(
    "rumble",
    make(3.0, (t) => {
      const e = Math.sin(Math.PI * Math.min(1, t / 3.0)) ** 1.5;
      return e * (6 * lp(noise()) + 0.5 * Math.sin(TAU * 41 * t) + 0.3 * Math.sin(TAU * 55 * t));
    }),
    0.8,
  );
}

// Growing: soft, quick harp-like ticks over a breath of air (no pitch glide).
{
  const lp = lowpass(0.05);
  const notes = [587.33, 739.99, 880, 1174.66, 987.77, 1318.51];
  write(
    "grow",
    make(1.8, (t) => {
      let s = 0;
      notes.forEach((f, i) => {
        const u = t - 0.08 - i * 0.16;
        if (u > 0) s += Math.exp(-u / 0.25) * Math.sin(TAU * f * u) * Math.min(1, u / 0.004);
      });
      const air = 0.5 * lp(noise()) * Math.sin(Math.PI * Math.min(1, t / 1.8));
      return 0.6 * s + air;
    }),
    0.4,
  );
}

// Leaves rustling (hiding in the bushes).
{
  const lp = lowpass(0.5);
  write(
    "rustle",
    make(1.4, (t) => {
      const grains = noise() > 0.82 ? 1 : 0.15;
      return grains * lp(noise()) * Math.sin(Math.PI * Math.min(1, t / 1.4));
    }),
    0.55,
  );
}

// Footsteps on soft ground: three slow, gentle steps.
write(
  "steps",
  make(2.4, (t) => {
    let s = 0;
    [0.05, 0.85, 1.65].forEach((d) => {
      const u = t - d;
      if (u > 0) s += Math.exp(-u / 0.06) * (Math.sin(TAU * (70 - 30 * Math.min(1, u / 0.1)) * u) + 0.3 * noise());
    });
    return s;
  }),
  0.7,
);

// A light going out: a soft falling glide (three pitches, so a row of lights
// dying sounds like a falling line, not one sound repeated).
[[660, 330], [523.25, 261.63], [440, 220], [349.23, 174.61]].forEach(([a, b], i) => {
  let ph = 0;
  write(
    `dim${i + 1}`,
    make(1.3, (t) => {
      const k = Math.min(1, t / 1.0);
      ph += (TAU * (a + (b - a) * k * k)) / RATE;
      const crackle = (noise() > 0.92 ? 1 : 0) * noise() * Math.exp(-t / 0.15) * 0.3;
      return Math.exp(-t / 0.45) * Math.min(1, t / 0.01) * (Math.sin(ph) + 0.2 * Math.sin(3 * ph)) + crackle;
    }),
    0.5,
  );
});

// God's word, four voicings of the shimmer (so verses don't all sound alike).
[
  [392, 587.33, 783.99, 1174.66], // G
  [493.88, 739.99, 987.77, 1479.98], // Bm
  [369.99, 587.33, 880, 1174.66], // D/F#
  [329.63, 493.88, 659.26, 987.77], // Em
].forEach((chord, i) => {
  const lp = lowpass(0.04);
  write(
    `shimmer${i + 1}`,
    make(3.2, (t) => {
      const e = Math.min(1, (t / 0.6) ** 2) * Math.exp(-Math.max(0, t - 0.6) / 0.8);
      let s = 0;
      chord.forEach((f, j) => (s += (Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * f * 2 * t)) / (1 + j * 0.5)));
      return e * (s + 0.15 * lp(noise()));
    }),
    0.45,
  );
});

// Dawn: a slow, warm swell (a gentler cousin of "hope").
write(
  "dawn",
  make(4.0, (t) => {
    const e = Math.sin(Math.PI * Math.min(1, t / 4.0)) ** 2;
    let s = 0;
    [146.83, 220, 277.18, 329.63, 440].forEach((f, i) => (s += 1.3 * Math.sin(TAU * f * t + i)));
    return e * s;
  }),
  0.45,
);

// Thorns: dry crackles, like twigs snapping.
write(
  "thorns",
  make(1.4, (t, i) => {
    const pop = noise() > 0.995 ? 1 : 0;
    return (pop ? noise() : 0) + 0.15 * noise() * Math.exp(-((t * 10) % 1) * 20) * Math.exp(-t / 0.6);
  }),
  0.5,
);

// A soft, deep thud (something falls, a door closes).
write(
  "thud",
  make(1.0, (t) => Math.exp(-t / 0.18) * (Math.sin(TAU * (60 - 20 * Math.min(1, t / 0.3)) * t) + 0.2 * noise() * Math.exp(-t / 0.03))),
  0.85,
);

// Stars: a soft cascade of tiny high bells.
write(
  "stars",
  make(3.0, (t) => {
    let s = 0;
    [1760, 2093, 2349.32, 2637.02, 3135.96, 2349.32, 2793.83].forEach((f, i) => {
      const u = t - i * 0.21;
      if (u > 0) s += Math.exp(-u / 0.5) * Math.sin(TAU * f * u) * Math.min(1, u / 0.003);
    });
    return s;
  }),
  0.35,
);

// A soft low gong for the end of a film (warm, not a buzz).
write(
  "gong",
  make(5.0, (t) => {
    let s = 0;
    [[73.42, 1], [146.83, 0.6], [220.5, 0.35], [311, 0.2], [415, 0.12]].forEach(([f, a]) => (s += a * Math.sin(TAU * f * t)));
    return Math.min(1, t / 0.02) * Math.exp(-t / 1.6) * s;
  }),
  0.6,
);

// Tension: a low held chord and soft air that swell together (no pitch glide,
// so it never sounds like a sci-fi sweep).
{
  const lp = lowpass(0.03);
  write(
    "tension",
    make(3.0, (t) => {
      const k = Math.min(1, t / 2.6);
      const e = k * k * Math.min(1, (3.0 - t) / 0.12);
      let s = 0;
      [110, 116.54, 164.81, 220].forEach((f) => (s += Math.sin(TAU * f * t)));
      return e * (0.5 * s + 3 * lp(noise()));
    }),
    0.6,
  );
}

// Bloom: one warm chord that rises and settles. A single sound, no run of
// notes and no wobble (for a life given, a gift, a moment of grace).
write(
  "bloom",
  make(4.0, (t) => {
    const e = Math.min(1, (t / 0.5) ** 2) * Math.exp(-Math.max(0, t - 0.5) / 1.3);
    let s = 0;
    [[146.83, 1], [220.25, 0.8], [293.66, 0.7], [367.08, 0.5], [440.49, 0.4], [587.33, 0.25]].forEach(([f, a]) => (s += a * (Math.sin(TAU * f * t) + 0.2 * Math.sin(TAU * 2 * f * t))));
    return e * s;
  }),
  0.5,
);

// Cloth: a soft wrap of fabric (coats of skins being put on).
{
  const lp = lowpass(0.15);
  write(
    "cloth",
    make(1.2, (t) => {
      const a = Math.exp(-(((t - 0.25) / 0.12) ** 2));
      const b = 0.7 * Math.exp(-(((t - 0.7) / 0.15) ** 2));
      return (a + b) * lp(noise());
    }),
    0.6,
  );
}

// Open field by day: a very soft, steady air (no swells, so it never sounds
// like waves) and a few distant birds (loop).
{
  const lp = lowpass(0.006);
  const calls = [1.1, 3.6, 6.4, 8.7];
  write(
    "fieldday",
    loopify(10, (t) => {
      let s = 0.5 * lp(noise());
      calls.forEach((c, i) => {
        for (let n = 0; n < 2; n++) {
          const u = t - c - n * 0.16;
          if (u > 0 && u < 0.08) {
            const f = 3000 + 700 * Math.sin(Math.PI * u / 0.08) + 250 * i;
            s += 0.07 * Math.sin(Math.PI * u / 0.08) * Math.sin(TAU * f * u);
          }
        }
      });
      return s;
    }),
    0.35,
  );
}

// Dusk: crickets over near-silence. Steady, no wind swells (loop).
{
  const chirpsA = [0.3, 1.25, 2.1, 3.05, 3.9, 4.85, 5.7, 6.65, 7.5, 8.45];
  const chirpsB = [0.75, 2.6, 4.4, 6.2, 8.0];
  const lp = lowpass(0.005);
  const chirp = (t, starts, f) => {
    let s = 0;
    for (const c of starts) {
      for (let p = 0; p < 3; p++) {
        const u = t - c - p * 0.045;
        if (u > 0 && u < 0.022) s += Math.sin(Math.PI * (u / 0.022)) * Math.sin(TAU * f * u);
      }
    }
    return s;
  };
  write(
    "dusk",
    loopify(10, (t) => 0.35 * lp(noise()) + 0.2 * chirp(t, chirpsA, 4300) + 0.13 * chirp(t, chirpsB, 3900)),
    0.4,
  );
}

// ===========================================================================
// Long beds (v2). The first beds were 3.5-12 s loops: you could hear the
// same birds, waves and crickets come round again, and the drone pulsed.
// These are 60 s long with every event placed at seeded random times and
// every level drifting slowly, so nothing audibly repeats in a scene.
// Each has its own random stream, so adding one never changes another.
// ===========================================================================
const rngOf = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const drift = (r, hz, seconds) => {
  // Smooth random curve in 0..1, one new point every 1/hz seconds.
  const n = Math.ceil(seconds * hz) + 3;
  const pts = Array.from({ length: n }, () => r());
  return (t) => {
    const x = t * hz;
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    return pts[i] * (1 - u) + pts[i + 1] * u;
  };
};
const BED = 60;
const bed = (name, gain, seedN, build) => {
  const r = rngOf(seedN);
  const wn = () => r() * 2 - 1;
  write(name, loopify(BED, build(r, wn), 2.0), gain);
};

// A quiet neon hum: steady mains tone, no wobble, no buzz.
bed("bed_hum", 0.3, 101, (r, wn) => {
  const lp = lowpass(0.02);
  const d = drift(r, 0.08, BED + 3);
  return (t) => (0.85 + 0.15 * d(t)) * (0.6 * Math.sin(TAU * 60 * t) + 0.18 * Math.sin(TAU * 120 * t)) + 0.25 * lp(wn());
});

// Dread: a low, dark, slowly shifting chord. It swells and settles at random,
// never on a beat.
bed("bed_dread", 0.55, 202, (r, wn) => {
  const lp = lowpass(0.006);
  const parts = [55, 65.41, 82.41, 110, 130.81].map((f) => ({ f, d: drift(r, 0.05 + r() * 0.05, BED + 3) }));
  return (t) => {
    let s = 0;
    parts.forEach(({ f, d }, i) => (s += (0.25 + 0.75 * d(t)) * (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * f * 2.003 * t)) / (1 + i * 0.4)));
    return 0.6 * s + 1.5 * lp(wn());
  };
});

// God's presence: the same warm "ah" voices, each voice slowly rising and
// falling on its own, so the chord breathes instead of looping.
{
  const voices = [146.83, 220.25, 293.66, 367.08, 440.49];
  const formant = (f) => Math.exp(-(((f - 720) / 260) ** 2)) + 0.6 * Math.exp(-(((f - 1150) / 320) ** 2)) + 0.25 * Math.exp(-(((f - 2600) / 500) ** 2));
  bed("bed_holy", 0.4, 303, (r) => {
    const lv = voices.map(() => drift(r, 0.06 + r() * 0.04, BED + 3));
    const amp = voices.map((f0) => {
      const a = [];
      for (let k = 1; k <= 10 && f0 * k <= 4000; k++) a.push(formant(f0 * k) / k ** 0.6);
      return a;
    });
    return (t) => {
      let s = 0;
      voices.forEach((f0, vi) => {
        const v = 0.45 + 0.55 * lv[vi](t);
        const vib = 1 + 0.0025 * Math.sin(TAU * (4.6 + vi * 0.3) * t + vi);
        amp[vi].forEach((a, k) => (s += v * a * Math.sin(TAU * f0 * (k + 1) * vib * t + (k + 1) * vi)));
      });
      return s;
    };
  });
}

// Garden: warm air and birds that never sing the same phrase twice.
bed("bed_garden", 0.4, 404, (r, wn) => {
  const lp = lowpass(0.01);
  const d = drift(r, 0.1, BED + 3);
  const calls = [];
  for (let c = 0.3 + r(); c < BED + 2; c += 0.9 + r() * 2.6) {
    const notes = 1 + Math.floor(r() * 4);
    const base = 2200 + r() * 1800;
    const sweep = (r() - 0.4) * 1400;
    const vol = 0.05 + r() * 0.09;
    const len = 0.05 + r() * 0.08;
    for (let n = 0; n < notes; n++) calls.push({ t: c + n * (len + 0.03 + r() * 0.06), base: base * (1 + (r() - 0.5) * 0.15), sweep, vol, len });
  }
  return (t) => {
    let s = (0.8 + 0.4 * d(t)) * lp(wn());
    for (const k of calls) {
      const u = t - k.t;
      if (u > 0 && u < k.len) {
        const e = Math.sin((Math.PI * u) / k.len);
        s += k.vol * e * Math.sin(TAU * (k.base + k.sweep * (u / k.len)) * u);
      }
    }
    return s;
  };
});

// Open field by day: soft air, a distant bird now and then.
bed("bed_field", 0.32, 505, (r, wn) => {
  const lp = lowpass(0.006);
  const d = drift(r, 0.07, BED + 3);
  const calls = [];
  for (let c = 1 + r() * 2; c < BED + 2; c += 3 + r() * 6) {
    const notes = 1 + Math.floor(r() * 3);
    const base = 2600 + r() * 1200;
    for (let n = 0; n < notes; n++) calls.push({ t: c + n * 0.18, f: base * (1 + (r() - 0.5) * 0.2), vol: 0.03 + r() * 0.04 });
  }
  return (t) => {
    let s = (0.5 + 0.25 * d(t)) * lp(wn());
    for (const k of calls) {
      const u = t - k.t;
      if (u > 0 && u < 0.08) s += k.vol * Math.sin((Math.PI * u) / 0.08) * Math.sin(TAU * (k.f + 600 * Math.sin((Math.PI * u) / 0.08)) * u);
    }
    return s;
  };
});

// Night: crickets that chirp at their own uneven pace, and rest now and then.
const crickets = (r, count) => {
  const out = [];
  for (let c = 0; c < count; c++) {
    const f = 3700 + r() * 900;
    const vol = 0.08 + r() * 0.1;
    const gate = drift(r, 0.08, BED + 3);
    let t = r();
    while (t < BED + 2) {
      out.push({ t, f, vol, gate });
      t += 0.55 + r() * 0.9;
    }
  }
  return (t) => {
    let s = 0;
    for (const k of out) {
      if (k.gate(k.t) < 0.3) continue;
      for (let p = 0; p < 3; p++) {
        const u = t - k.t - p * 0.045;
        if (u > 0 && u < 0.022) s += k.vol * Math.sin(Math.PI * (u / 0.022)) * Math.sin(TAU * k.f * u);
      }
    }
    return s;
  };
};
bed("bed_night", 0.4, 606, (r, wn) => {
  const lp = lowpass(0.008);
  const d = drift(r, 0.05, BED + 3);
  const cr = crickets(r, 3);
  return (t) => (0.7 + 0.5 * d(t)) * 1.2 * lp(wn()) + cr(t);
});
bed("bed_dusk", 0.36, 707, (r, wn) => {
  const lp = lowpass(0.005);
  const cr = crickets(r, 2);
  return (t) => 0.35 * lp(wn()) + cr(t);
});

// Wind: slow gusts at uneven times.
bed("bed_wind", 0.42, 808, (r, wn) => {
  const lp = lowpass(0.008);
  const g = drift(r, 0.12, BED + 3);
  return (t) => lp(wn()) * (0.35 + 0.75 * g(t) ** 2);
});

// Sea: soft waves that each arrive at their own time and size.
bed("bed_sea", 0.42, 909, (r, wn) => {
  const lp = lowpass(0.03);
  const waves = [];
  for (let c = r() * 2; c < BED + 4; c += 4 + r() * 4.5) waves.push({ t: c, a: 0.4 + r() * 0.6, len: 2.5 + r() * 2 });
  return (t) => {
    let w = 0.2;
    for (const k of waves) {
      const u = (t - k.t) / k.len;
      if (u > 0 && u < 1) w += k.a * Math.sin(Math.PI * u) ** 2 * (1 - 0.4 * u);
    }
    return lp(wn()) * w;
  };
});

// The deep: dark water in the void, uneven swells.
bed("bed_deep", 0.5, 1010, (r, wn) => {
  const lp1 = lowpass(0.004);
  const lp2 = lowpass(0.02);
  const a = drift(r, 0.1, BED + 3);
  const b = drift(r, 0.17, BED + 3);
  return (t) => 4 * lp1(wn()) * (0.4 + 0.6 * a(t)) + 0.6 * lp2(wn()) * b(t) + 0.25 * Math.sin(TAU * 41 * t);
});

// The flaming sword: roar with uneven flicker and scattered crackles.
bed("bed_flame", 0.45, 1111, (r, wn) => {
  const lp = lowpass(0.05);
  const f = drift(r, 1.3, BED + 3);
  const cracks = [];
  for (let c = r() * 0.3; c < BED + 2; c += 0.04 + r() * 0.5) cracks.push({ t: c, a: 0.2 + r() * 0.6 });
  let ci = 0;
  return (t) => {
    while (ci < cracks.length - 1 && cracks[ci].t + 0.01 < t) ci++;
    const k = cracks[ci];
    const u = t - k.t;
    const cr = u > 0 && u < 0.008 ? k.a * wn() : 0;
    return 1.2 * lp(wn()) * (0.65 + 0.35 * f(t)) + cr;
  };
});

// Wooden mallet notes (a pitched family) for a row of animals.
[196, 220, 261.63, 293.66, 329.63, 392].forEach((f, i) => {
  write(
    `wood${i + 1}`,
    make(0.9, (t) => {
      const e = Math.min(1, t / 0.003) * Math.exp(-t / 0.18);
      const e2 = Math.exp(-t / 0.05);
      return e * Math.sin(TAU * f * t) + 0.35 * e2 * Math.sin(TAU * f * 3.93 * t) + 0.12 * e2 * Math.sin(TAU * f * 9.2 * t);
    }),
    0.5,
  );
});

// The Shadow appearing: a dark breath that swells out of nothing.
{
  const r = rngOf(1212);
  const lp = lowpass(0.01);
  write(
    "shadow",
    make(2.4, (t) => {
      const e = Math.sin(Math.PI * Math.min(1, t / 2.4)) ** 1.5;
      return e * (2.5 * lp(r() * 2 - 1) + 0.5 * Math.sin(TAU * 49 * t) + 0.3 * Math.sin(TAU * 73.4 * t));
    }),
    0.6,
  );
}

// The Shadow sinking into Cain: a low swell that lands in a soft dark thump.
write(
  "sinkin",
  make(2.2, (t) => {
    const sw = Math.min(1, (t / 1.3) ** 2) * (t < 1.3 ? 1 : Math.exp(-(t - 1.3) / 0.25));
    const hit = t > 1.3 ? Math.exp(-(t - 1.3) / 0.35) : 0;
    const f = 70 - 25 * Math.min(1, Math.max(0, t - 1.3) / 0.4);
    return 0.5 * sw * (Math.sin(TAU * 55 * t) + 0.5 * Math.sin(TAU * 82.4 * t)) + hit * Math.sin(TAU * f * t);
  }),
  0.7,
);
