import React from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { Bed, Sfx } from "../film/audio";
import { CHANNEL_LOOK, LookContext } from "../film/looks";
import { Letterbox } from "../film/Overlays";
import { Hud, Tag } from "../older/neon";
import { Bird, Elephant, Fish, Giraffe, Lion, Rabbit, Sheep } from "./creatures";
import {
  clamp,
  ease,
  flickerOn,
  G,
  Glow,
  Hills,
  NeonTitle,
  Person,
  PipSays,
  Presence,
  Scripture,
  TitleSounds,
  TITLE_DUR,
  Tree,
  Tube,
  VERSE_DELAY,
  Vignette,
} from "./kit";

// ============================================================================
// God speaks, and creation answers. Pip narrates.
// Pip tells the story from the corner; God is warm light, never drawn.
// ============================================================================

// Scene lengths (frames, 30 fps)
const D = {
  deep: 450,
  light: 420,
  day2: 330,
  day3: 480,
  day4: 480,
  day5: 400,
  day6: 300,
  adam: 590,
  eve: 330,
  eden: 420,
  rest: 240,
  title: TITLE_DUR,
};
type Key = keyof typeof D;
const ORDER: Key[] = [
  "deep",
  "light",
  "day2",
  "day3",
  "day4",
  "day5",
  "day6",
  "adam",
  "eve",
  "eden",
  "rest",
  "title",
];
export const LTB_T = {} as Record<Key, number>;
{
  let t = 0;
  for (const k of ORDER) {
    LTB_T[k] = t;
    t += D[k];
  }
}
export const LET_THERE_BE_DURATION = ORDER.reduce((n, k) => n + D[k], 0);

// Verse helper: a Scripture inside its own Sequence.
const V: React.FC<{
  from: number;
  dur: number;
  text: string;
  r: string;
  rate?: number;
  big?: boolean;
  top?: number;
}> = ({ from, dur, text, r, rate = 5, big, top }) => (
  <Sequence from={from} durationInFrames={dur} layout="none">
    <Scripture text={text} refText={r} rate={rate} big={big} top={top} seed={r} />
  </Sequence>
);

const N: React.FC<{ from: number; dur: number; text: string }> = ({ from, dur, text }) => (
  <Sequence from={from} durationInFrames={dur} layout="none">
    <PipSays text={text} />
  </Sequence>
);

const DayHud: React.FC<{ day: number; from?: number }> = ({ day, from = 0 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [from, from + 12], [0, 1], clamp);
  const pop = Math.sin(Math.PI * interpolate(frame, [from, from + 14], [0, 1], clamp)) * 0.8;
  return <Hud o={o} pop={pop} rows={[{ label: "CREATION", value: `DAY ${day}`, c: G.glory }]} />;
};

// The land: a gentle hill line we can stand things on.
const landY = (x: number) =>
  790 -
  110 * Math.exp(-(((x - 520) / 430) ** 2)) -
  50 * Math.exp(-(((x - 1300) / 300) ** 2)) +
  (x > 1550 ? (x - 1550) * 0.12 : 0);
const landPath = (dy = 0) => {
  const pts: string[] = [];
  for (let x = -40; x <= 1960; x += 20) pts.push(`${x === -40 ? "M" : "L"} ${x} ${(landY(x) + dy).toFixed(1)}`);
  return pts.join(" ");
};

const wave = (y: number, amp: number, len: number, phase: number, x0 = -40, x1 = 1960) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 16) {
    pts.push(`${x === x0 ? "M" : "L"} ${x} ${(y + Math.sin(x / len + phase) * amp).toFixed(1)}`);
  }
  return pts.join(" ");
};

const SkyDay: React.FC<{ o?: number; id: string }> = ({ o = 1, id }) => (
  <g opacity={o}>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0d2547" />
        <stop offset="100%" stopColor="#081428" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={1920} height={1080} fill={`url(#${id})`} />
  </g>
);

const StarsField: React.FC<{ n: number; seed: string; o?: number; start?: number; spread?: number }> = ({
  n,
  seed,
  o = 1,
  start = -1000,
  spread = 60,
}) => {
  const frame = useCurrentFrame();
  return (
    <g opacity={o}>
      {new Array(n).fill(0).map((_, i) => {
        const on = flickerOn(frame, start + random(`${seed}s${i}`) * spread, `${seed}${i}`);
        if (on <= 0) return null;
        const tw = 0.55 + 0.45 * Math.abs(Math.sin(frame * (0.02 + random(`${seed}t${i}`) * 0.05) + i));
        return (
          <circle
            key={i}
            cx={random(`${seed}x${i}`) * 1920}
            cy={80 + random(`${seed}y${i}`) * 620}
            r={0.8 + random(`${seed}r${i}`) * 2}
            fill={random(`${seed}c${i}`) < 0.2 ? G.cyan : "#fff"}
            opacity={on * tw}
          />
        );
      })}
    </g>
  );
};

const Stage: React.FC<{ under?: React.ReactNode; children: React.ReactNode; over?: React.ReactNode; vig?: string }> = ({
  under,
  children,
  over,
  vig,
}) => (
  <AbsoluteFill style={{ background: G.bg }}>
    <svg width={1920} height={1080}>
      <defs>
        <Glow />
      </defs>
      {under}
      <g filter="url(#glow)">{children}</g>
      {vig ? <Vignette id={vig} /> : null}
    </svg>
    {over}
  </AbsoluteFill>
);

// ----------------------------------------------------------------------------
// 1 The deep
// ----------------------------------------------------------------------------
const DEEP = { v1: 30, v2: 182, v3: 336, glide: [340, 446] as [number, number] };

const DeepWaters: React.FC<{ o: number; glideX?: number }> = ({ o, glideX }) => {
  const frame = useCurrentFrame();
  return (
    <g opacity={o}>
      {new Array(7).fill(0).map((_, i) => {
        const y = 650 + i * 62;
        const d = wave(y, 7 + i, 90 + i * 14, frame / (40 - i * 3) + i);
        return (
          <g key={i}>
            <Tube c="#4f63ff" w={3} o={0.25 + i * 0.05}>
              <path d={d} />
            </Tube>
            {glideX !== undefined ? (
              <Tube c={G.gold} w={3} o={0.9 * Math.exp(-(i * 0.25))}>
                <path d={wave(y, 7 + i, 90 + i * 14, frame / (40 - i * 3) + i, glideX - 220, glideX + 220)} />
              </Tube>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

const Deep: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [40, 170], [0, 1], clamp);
  const gx = interpolate(frame, DEEP.glide, [-260, 2180], clamp);
  const gliding = frame >= DEEP.glide[0] && frame <= DEEP.glide[1];
  return (
    <Stage
      vig="vDeep"
      under={
        gliding ? (
          <g>
            <defs>
              <radialGradient id="spirit">
                <stop offset="0%" stopColor="#fff6dc" stopOpacity={0.55} />
                <stop offset="100%" stopColor={G.glory} stopOpacity={0} />
              </radialGradient>
            </defs>
            <ellipse cx={gx} cy={690} rx={300} ry={150} fill="url(#spirit)" />
          </g>
        ) : null
      }
      over={
        <>
          <V from={DEEP.v1} dur={145} text="In the beginning God created the heaven and the earth." r="GENESIS 1:1" rate={6} />
          <V
            from={DEEP.v2}
            dur={150}
            text="And the earth was without form, and void; and darkness was upon the face of the deep."
            r="GENESIS 1:2"
          />
          <V from={DEEP.v3} dur={114} text="And the Spirit of God moved upon the face of the waters." r="GENESIS 1:2" />
        </>
      }
    >
      <DeepWaters o={o} glideX={gliding ? gx : undefined} />
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 2 Let there be light
// ----------------------------------------------------------------------------
export const LIGHT = { v1: 16, flash: 150, born: 158, open: 206, v2: 168, split: 292, v3: 300 };

const Light: React.FC = () => {
  const frame = useCurrentFrame();
  const pres = interpolate(frame, [0, 110, LIGHT.flash, LIGHT.flash + 50, 300], [0, 0.4, 1, 0.55, 0.45], clamp);
  const flash = interpolate(frame, [LIGHT.flash - 2, LIGHT.flash + 2, LIGHT.flash + 55], [0, 1, 0], clamp);
  const waters = interpolate(frame, [0, 20, LIGHT.flash, LIGHT.flash + 30], [1, 0.6, 0.6, 0], clamp);
  const wash = interpolate(frame, [LIGHT.flash - 2, LIGHT.flash + 24, LIGHT.split, LIGHT.split + 40], [0, 1, 1, 0.3], clamp);
  const split = interpolate(frame, [LIGHT.split, LIGHT.split + 40], [0, 1], ease);
  return (
    <Stage
      vig="vLight"
      under={
        <>
          {split > 0 ? (
            <g opacity={split}>
              <defs>
                <linearGradient id="dayNight" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={G.glory} stopOpacity={0.42} />
                  <stop offset="30%" stopColor={G.glory} stopOpacity={0.2} />
                  <stop offset="70%" stopColor={G.glory} stopOpacity={0} />
                  <stop offset="100%" stopColor={G.glory} stopOpacity={0} />
                </linearGradient>
              </defs>
              <rect x={0} y={0} width={1920} height={1080} fill="url(#dayNight)" />
            </g>
          ) : null}
          <Presence id="pLight" o={pres} />
          {/* Light with no lamp and no sun: it simply fills everything. */}
          <g opacity={wash}>
            <defs>
              <radialGradient id="lightWash" cx="50%" cy="55%" r="75%">
                <stop offset="0%" stopColor="#fff6dc" stopOpacity={0.5} />
                <stop offset="45%" stopColor={G.glory} stopOpacity={0.22} />
                <stop offset="100%" stopColor={G.glory} stopOpacity={0.06} />
              </radialGradient>
            </defs>
            <rect x={0} y={0} width={1920} height={1080} fill="url(#lightWash)" />
          </g>
        </>
      }
      over={
        <>
          <V from={LIGHT.v1} dur={132} text="And God said, Let there be light:" r="GENESIS 1:3" rate={9} />
          <V from={LIGHT.v2} dur={118} text="and there was light." r="GENESIS 1:3" rate={7} big top={140} />
          <V
            from={LIGHT.v3}
            dur={120}
            text="And God called the light Day, and the darkness he called Night."
            r="GENESIS 1:5"
          />
          {frame >= LIGHT.v3 ? <DayHud day={1} from={LIGHT.v3} /> : null}
          {flash > 0 ? <AbsoluteFill style={{ background: "#fffaf0", opacity: flash }} /> : null}
        </>
      }
    >
      <DeepWaters o={waters} />
      
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 3 Day 2: the waters divided, the sky between
// ----------------------------------------------------------------------------
export const DAY2 = { v1: 10, split: [112, 200] as [number, number], v2: 212 };

const Day2: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, DAY2.split, [0, 1], ease);
  const upY = 560 - 250 * k;
  const loY = 560 + 240 * k;
  const ph = frame / 16;
  return (
    <Stage
      vig="vD2"
      under={<SkyDay id="sky2" o={k} />}
      over={
        <>
          <DayHud day={2} from={4} />
          <V from={DAY2.v1} dur={150} text="Let there be a firmament in the midst of the waters," r="GENESIS 1:6" />
          <V from={DAY2.v2} dur={118} text="And God called the firmament Heaven." r="GENESIS 1:8" />
        </>
      }
    >
      <Tube c={G.cyan} w={5}>
        <path d={wave(upY, 10, 80, ph)} />
      </Tube>
      <Tube c={G.cyan} w={5} o={k > 0.02 ? 1 : 0}>
        <path d={wave(loY, 10, 80, ph + 2)} />
      </Tube>
      {[1, 2, 3].map((i) => (
        <Tube key={i} c={G.cyan} w={3} o={0.35 * k}>
          <path d={wave(loY + i * 70, 6, 70 + i * 10, ph * 0.8 + i)} />
        </Tube>
      ))}
      
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 4 Day 3: land and plants
// ----------------------------------------------------------------------------
const TUFTS = new Array(16).fill(0).map((_, i) => 70 + i * 92 + random(`tuft${i}`) * 40);
const TREES3 = [
  { x: 230, s: 0.62, f: G.eve },
  { x: 500, s: 0.8, f: G.amber },
  { x: 790, s: 0.66, f: G.eve },
  { x: 1080, s: 0.72, f: G.amber },
  { x: 1330, s: 0.6, f: G.eve },
];
export const DAY3 = {
  v1: 8,
  rise: [36, 128] as [number, number],
  v2: 132,
  grass: 160,
  trees: 252,
  v3: 352,
};

const Grass: React.FC<{ x: number; o: number }> = ({ x, o }) => {
  const y = landY(x);
  return (
    <Tube c={G.green} w={3} o={o}>
      <path d={`M ${x - 10} ${y} Q ${x - 14} ${y - 16} ${x - 18} ${y - 26} M ${x} ${y} L ${x} ${y - 30} M ${x + 10} ${y} Q ${x + 14} ${y - 16} ${x + 18} ${y - 24}`} />
    </Tube>
  );
};

const Day3: React.FC = () => {
  const frame = useCurrentFrame();
  const dy = interpolate(frame, DAY3.rise, [360, 0], ease);
  const ph = frame / 16;
  return (
    <Stage
      vig="vD3"
      under={<SkyDay id="sky3" />}
      over={
        <>
          <DayHud day={3} from={4} />
          <V from={DAY3.v1} dur={118} text="Let the dry land appear:" r="GENESIS 1:9" rate={6} />
          <V
            from={DAY3.v2}
            dur={212}
            text="Let the earth bring forth grass, the herb yielding seed, and the fruit tree yielding fruit"
            r="GENESIS 1:11"
          />
          <V from={DAY3.v3} dur={128} text="and God saw that it was good." r="GENESIS 1:12" rate={6} />
        </>
      }
    >
      {[0, 1, 2].map((i) => (
        <Tube key={i} c={G.cyan} w={i ? 3 : 5} o={i ? 0.35 : 1}>
          <path d={wave(800 + i * 70, i ? 6 : 10, 80, ph + i)} />
        </Tube>
      ))}
      <Hills d={landPath(dy)} c={G.skin} />
      {frame >= DAY3.rise[1]
        ? TUFTS.map((x, i) => <Grass key={i} x={x} o={flickerOn(frame, DAY3.grass + i * 5, `g${i}`)} />)
        : null}
      {TREES3.map((t, i) => (
        <Tree
          key={i}
          x={t.x}
          y={landY(t.x) + 4}
          s={t.s}
          fruit={t.f}
          fruitO={flickerOn(frame, DAY3.trees + i * 18 + 30, `f${i}`)}
          o={flickerOn(frame, DAY3.trees + i * 18, `t${i}`)}
          seed={`t3${i}`}
        />
      ))}
      
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 5 Day 4: sun, moon and stars.
// ----------------------------------------------------------------------------
const V4 = 20;
// Words: And God made two great lights; the greater light ... (rate 5)
export const DAY4 = {
  v: V4,
  sun: V4 + VERSE_DELAY + 8 * 5,
  moon: V4 + VERSE_DELAY + 16 * 5,
  stars: V4 + VERSE_DELAY + 24 * 5,
  n: 262,
};
const SUN = { x: 1440, y: 650, r: 175 };

const Day4: React.FC = () => {
  const frame = useCurrentFrame();
  const sunO = flickerOn(frame, DAY4.sun, "sun");
  const moonO = flickerOn(frame, DAY4.moon, "moon");
  return (
    <Stage
      vig="vD4"
      under={
        <g opacity={sunO}>
          <defs>
            <radialGradient id="sunGlow">
              <stop offset="0%" stopColor={G.amber} stopOpacity={0.5} />
              <stop offset="40%" stopColor={G.amber} stopOpacity={0.14} />
              <stop offset="100%" stopColor={G.amber} stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={SUN.x} cy={SUN.y} r={SUN.r * 2.6} fill="url(#sunGlow)" />
        </g>
      }
      over={
        <>
          <DayHud day={4} from={4} />
          <V
            from={DAY4.v}
            dur={232}
            text="And God made two great lights; the greater light to rule the day, and the lesser light to rule the night: he made the stars also."
            r="GENESIS 1:16"
          />
          <N from={DAY4.n} dur={200} text="He hung every light in the sky." />
        </>
      }
    >
      <StarsField n={150} seed="d4" start={DAY4.stars} spread={70} />
      <g opacity={sunO}>
        <defs>
          <radialGradient id="sunFace" cx="45%" cy="42%" r="60%">
            <stop offset="0%" stopColor="#fff3c4" stopOpacity={0.95} />
            <stop offset="45%" stopColor={G.amber} stopOpacity={0.75} />
            <stop offset="100%" stopColor="#c9771b" stopOpacity={0.55} />
          </radialGradient>
        </defs>
        <circle cx={SUN.x} cy={SUN.y} r={SUN.r} fill="#120b03" />
        <circle cx={SUN.x} cy={SUN.y} r={SUN.r} fill="url(#sunFace)" />
        <Tube c={G.amber} w={9}>
          <circle cx={SUN.x} cy={SUN.y} r={SUN.r} />
        </Tube>
        <Tube c="#fff3c4" w={3} o={0.6}>
          <circle cx={SUN.x} cy={SUN.y} r={SUN.r - 26} />
        </Tube>
        <Tube c={G.amber} w={4}>
          {new Array(14).fill(0).map((_, i) => {
            const a = (i / 14) * Math.PI * 2 + frame / 300;
            const h = 26 + 12 * Math.sin(frame / 9 + i * 1.7);
            const x1 = SUN.x + Math.cos(a - 0.07) * (SUN.r + 10);
            const y1 = SUN.y + Math.sin(a - 0.07) * (SUN.r + 10);
            const x2 = SUN.x + Math.cos(a + 0.07) * (SUN.r + 10);
            const y2 = SUN.y + Math.sin(a + 0.07) * (SUN.r + 10);
            const cx = SUN.x + Math.cos(a) * (SUN.r + 10 + h * 2);
            const cy = SUN.y + Math.sin(a) * (SUN.r + 10 + h * 2);
            return <path key={i} d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`} />;
          })}
        </Tube>
      </g>
      <path d={`${landPath(60)} L 2000 1200 L -80 1200 Z`} fill={G.bg} />
      <Hills d={landPath(60)} c={G.skin} o={0.45} />
      <g opacity={moonO}>
        <defs>
          <radialGradient id="moonGlow">
            <stop offset="0%" stopColor={G.moon} stopOpacity={0.28} />
            <stop offset="100%" stopColor={G.moon} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="moonFace" cx="40%" cy="38%" r="70%">
            <stop offset="0%" stopColor="#f4f1ff" stopOpacity={0.5} />
            <stop offset="100%" stopColor={G.moon} stopOpacity={0.15} />
          </radialGradient>
        </defs>
        <circle cx={380} cy={300} r={190} fill="url(#moonGlow)" />
        <circle cx={380} cy={300} r={72} fill={G.bg} />
        <circle cx={380} cy={300} r={72} fill="url(#moonFace)" />
        <Tube c={G.moon} w={5}>
          <circle cx={380} cy={300} r={72} />
        </Tube>
        <Tube c={G.moon} w={3} o={0.7}>
          <circle cx={356} cy={282} r={14} />
          <circle cx={402} cy={318} r={10} />
          <circle cx={392} cy={268} r={7} />
        </Tube>
      </g>
      
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 6 Day 5: fish and birds
// ----------------------------------------------------------------------------
export const DAY5 = { v: 10, fish: 52, birds: 116, buddy: 150 };

const Day5: React.FC = () => {
  const frame = useCurrentFrame();
  const px = interpolate(frame, [0, 330], [520, 1240]);
  const py = 540 + Math.sin(frame / 20) * 14;
  return (
    <Stage
      vig="vD5"
      under={<SkyDay id="sky5" />}
      over={
        <>
          <DayHud day={5} from={4} />
          <V
            from={DAY5.v}
            dur={240}
            text="Let the waters bring forth abundantly the moving creature that hath life, and fowl that may fly above the earth"
            r="GENESIS 1:20"
          />
          <N from={250} dur={140} text="Every bird, every fish: His idea." />
        </>
      }
    >
      <Tube c={G.cyan} w={5}>
        <path d={wave(700, 10, 80, frame / 16)} />
      </Tube>
      {[1, 2, 3, 4].map((i) => (
        <Tube key={i} c={G.cyan} w={2.5} o={0.25}>
          <path d={wave(700 + i * 80, 6, 70 + i * 9, frame / 20 + i)} />
        </Tube>
      ))}
      {new Array(8).fill(0).map((_, i) => {
        const dir = i % 2 ? -1 : 1;
        const speed = 1.4 + random(`fs${i}`) * 1.6;
        const x0 = random(`fx${i}`) * 1920;
        const x = (((x0 + dir * frame * speed) % 2100) + 2100) % 2100 - 90;
        return (
          <Fish
            key={i}
            x={x}
            y={790 + random(`fy${i}`) * 220 + Math.sin(frame / 15 + i) * 6}
            s={0.7 + random(`fz${i}`) * 0.6}
            c={i % 3 === 0 ? G.amber : i % 3 === 1 ? G.cyan : G.eve}
            t={frame + i * 7}
            flip={dir < 0}
            o={flickerOn(frame, DAY5.fish + i * 8, `fish${i}`)}
          />
        );
      })}
      {new Array(5).fill(0).map((_, i) => {
        const x = ((random(`bx${i}`) * 1900 + frame * (2 + i * 0.4)) % 2200) - 140;
        return (
          <Bird
            key={i}
            x={x}
            y={390 + random(`by${i}`) * 110}
            s={0.6 + random(`bs${i}`) * 0.4}
            c={i % 2 ? G.gold : "#ffffff"}
            t={frame + i * 9}
            o={flickerOn(frame, DAY5.birds + i * 10, `bird${i}`)}
          />
        );
      })}
      <Bird
        x={px + 96}
        y={py - 50 + Math.sin(frame / 9) * 6}
        s={0.7}
        c={G.gold}
        t={frame}
        o={flickerOn(frame, DAY5.buddy, "buddy")}
      />
      
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 7 Day 6: the animals
// ----------------------------------------------------------------------------
export const DAY6 = { v: 10, animals: [60, 86, 112, 138, 160, 182] };

const Day6: React.FC = () => {
  const frame = useCurrentFrame();
  const a = DAY6.animals;
  const on = (i: number) => flickerOn(frame, a[i], `an${i}`);
  return (
    <Stage
      vig="vD6"
      under={<SkyDay id="sky6" />}
      over={
        <>
          <DayHud day={6} from={4} />
          <V from={DAY6.v} dur={230} text="Let the earth bring forth the living creature after his kind" r="GENESIS 1:24" />
        </>
      }
    >
      <Hills d={landPath(40)} c={G.skin} />
      {TUFTS.map((x, i) => (
        <Grass key={i} x={x} o={0.7} />
      ))}
      <g transform="translate(0 40)">
        <Elephant x={330} y={landY(330)} s={0.9} t={frame} o={on(0)} />
        <Giraffe x={640} y={landY(640)} s={0.95} t={frame} o={on(1)} />
        <Lion x={930} y={landY(930)} s={0.85} t={frame} o={on(2)} />
        <Sheep x={1210} y={landY(1210)} s={0.95} t={frame} o={on(3)} />
        <Rabbit x={1430} y={landY(1430)} s={1} t={frame} o={on(4)} />
        <Sheep x={1630} y={landY(1630)} s={0.8} t={frame + 20} o={on(5)} flip />
      </g>
      
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 8 Adam: dust, breath, a living soul. His first sight is light.
// ----------------------------------------------------------------------------
export const ADAM = { v1: 10, dust: 150, shape: 228, v2: 186, breath: 268, alive: 330, open: 382, smile: 420, n: 446 };
const ADAM_P = { x: 960, y: Math.round(landY(960) + 112) };
const ADAM_S = 0.85;

const Adam: React.FC = () => {
  const frame = useCurrentFrame();
  const pres = interpolate(frame, [0, 120, ADAM.breath, ADAM.alive, 540], [0, 0.55, 0.75, 0.55, 0.45], clamp);
  const ghost = interpolate(frame, [ADAM.shape, ADAM.shape + 40, ADAM.alive, ADAM.alive + 12], [0, 0.45, 0.45, 0], clamp);
  const alive = flickerOn(frame, ADAM.alive, "adam");
  const breathK = interpolate(frame, [ADAM.breath, ADAM.alive], [0, 1], ease);
  const headY = ADAM_P.y - ADAM_S * 330;
  const blink = interpolate(frame, [ADAM.open, ADAM.open + 6], [1, 0], clamp);
  return (
    <Stage
      vig="vAdam"
      under={
        <>
          <SkyDay id="skyA" o={0.6} />
          <Presence id="pAdam" o={pres} />
        </>
      }
      over={
        <>
          <DayHud day={6} from={4} />
          <V from={ADAM.v1} dur={170} text="And God said, Let us make man in our image, after our likeness:" r="GENESIS 1:26" />
          <V
            from={ADAM.v2}
            dur={250}
            text="And the LORD God formed man of the dust of the ground, and breathed into his nostrils the breath of life; and man became a living soul."
            r="GENESIS 2:7"
            rate={6}
          />
          <N from={ADAM.n} dur={136} text="His first sight was his Maker’s light." />
        </>
      }
    >
      <Hills d={landPath(110)} c={G.skin} o={0.8} />
      {/* Dust rising and gathering */}
      {new Array(70).fill(0).map((_, i) => {
        const t0 = ADAM.dust + random(`d${i}`) * 50;
        const k = interpolate(frame, [t0, t0 + 70], [0, 1], ease);
        if (k <= 0 || frame > ADAM.alive + 10) return null;
        const sx = ADAM_P.x + (random(`dx${i}`) - 0.5) * 900;
        const sy = ADAM_P.y + 10;
        const tx = ADAM_P.x + (random(`tx${i}`) - 0.5) * 150;
        const ty = ADAM_P.y - random(`ty${i}`) * 260;
        const sw = Math.sin(k * Math.PI) * 120 * (random(`sw${i}`) - 0.5);
        return (
          <circle
            key={i}
            cx={sx + (tx - sx) * k + sw}
            cy={sy + (ty - sy) * k}
            r={2.5}
            fill={G.adam}
            opacity={(1 - k * 0.6) * interpolate(frame, [ADAM.alive - 10, ADAM.alive + 10], [1, 0], clamp)}
          />
        );
      })}
      <Person x={ADAM_P.x} y={ADAM_P.y} s={ADAM_S} c={G.adam} hair="short" beard seed="adam" o={ghost} dash="6 12" p={{ blink: 1 }} />
      {/* The breath of life */}
      {breathK > 0 && breathK < 1 ? (
        <Tube c={G.gold} w={4} o={Math.sin(breathK * Math.PI)}>
          <path
            d={`M ${ADAM_P.x + 120} ${-20} C ${ADAM_P.x - 160} ${200} ${ADAM_P.x + 160} ${380} ${ADAM_P.x} ${headY + 20}`}
            strokeDasharray="60 1400"
            strokeDashoffset={-1400 * breathK + 60}
          />
        </Tube>
      ) : null}
      <Person
        x={ADAM_P.x}
        y={ADAM_P.y}
        s={ADAM_S}
        c={G.adam}
        hair="short"
        beard
        seed="adam"
        o={alive}
        p={{
          blink: frame < ADAM.open + 6 ? blink : 0,
          lookX: frame > ADAM.open + 14 ? 0.15 : 0,
          lookY: frame > ADAM.open + 14 ? -0.55 : 0,
          mouth: interpolate(frame, [ADAM.smile, ADAM.smile + 20], [0, 1], clamp),
          brow: interpolate(frame, [ADAM.open, ADAM.open + 20], [0, -0.3], clamp),
        }}
      />
      
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 9 Eve
// ----------------------------------------------------------------------------
export const EVE = { v: 18, orb: [64, 124] as [number, number], form: 124, alive: 172, rise: [190, 236] as [number, number] };
const ADAM_X = 780;
const EVE_X = 1150;
const GROUND_E = 900;

// Adam in his deep sleep, drawn lying flat (a rotated standing figure turns
// his face into odd vertical marks). Head left, feet right; eyes gently closed.
const SleepingAdam: React.FC<{ o: number; awake: boolean; frame: number }> = ({ o, awake, frame }) => {
  if (o <= 0.01) return null;
  const hx = 560;
  const hy = GROUND_E - 58;
  const by = GROUND_E - 34;
  const br = Math.sin(frame / 22) * 2.5; // slow sleeping breath
  return (
    <g opacity={o}>
      <Tube c={G.adam} w={5}>
        <path d={`M 660 ${GROUND_E - 22} L 770 ${GROUND_E - 20} L 776 ${GROUND_E - 40}`} />
        <path d={`M 660 ${GROUND_E - 44} L 760 ${GROUND_E - 46} L 766 ${GROUND_E - 66}`} />
        <path d={`M ${hx + 66} ${by - 22} Q 680 ${by - 6} 700 ${by + 8}`} />
      </Tube>
      <Tube c={G.adam} w={5} fill={G.bg}>
        <ellipse cx={640} cy={by - br * 0.4} rx={48} ry={31 + br} />
      </Tube>
      <Tube c={G.adam} w={5} fill={G.bg}>
        <circle cx={hx} cy={hy} r={56} />
      </Tube>
      <Tube c={G.adam} w={4}>
        {/* short hair on the crown (left), a soft beard along the jaw */}
        <path d={`M ${hx - 30} ${hy - 47} Q ${hx - 60} ${hy - 30} ${hx - 56} ${hy + 4}`} />
        <path d={`M ${hx - 22} ${hy + 50} Q ${hx + 10} ${hy + 66} ${hx + 44} ${hy + 34}`} />
        {awake ? (
          <path d={`M ${hx - 16} ${hy - 4} l 0 1 M ${hx + 16} ${hy - 4} l 0 1`} strokeWidth={9} />
        ) : (
          <path d={`M ${hx - 28} ${hy - 4} Q ${hx - 18} ${hy + 4} ${hx - 8} ${hy - 4} M ${hx + 8} ${hy - 4} Q ${hx + 18} ${hy + 4} ${hx + 28} ${hy - 4}`} />
        )}
        <path d={`M ${hx - 10} ${hy + 24} Q ${hx} ${hy + 28} ${hx + 10} ${hy + 24}`} />
      </Tube>
    </g>
  );
};

const Eve: React.FC = () => {
  const frame = useCurrentFrame();
  // He springs up from sleep: squash and stretch from the feet.
  const sy = interpolate(frame, [EVE.rise[0], EVE.rise[0] + 7, EVE.rise[0] + 14, EVE.rise[0] + 20], [0.35, 1.08, 0.97, 1], clamp);
  const orbK = interpolate(frame, EVE.orb, [0, 1], ease);
  const orbX = ADAM_X - 140 + (EVE_X - (ADAM_X - 140)) * orbK;
  const orbY = GROUND_E - 60 - Math.sin(orbK * Math.PI) * 220 - orbK * 100;
  const ghost = interpolate(frame, [EVE.form, EVE.form + 30, EVE.alive, EVE.alive + 10], [0, 0.45, 0.45, 0], clamp);
  const eveO = flickerOn(frame, EVE.alive, "eve");
  const awake = frame > EVE.rise[0] - 10;
  const sleepO = interpolate(frame, [EVE.rise[0], EVE.rise[0] + 4], [1, 0], clamp);
  return (
    <Stage
      vig="vEve"
      under={
        <>
          <SkyDay id="skyE" o={0.6} />
          <Presence id="pEve" o={0.45} />
        </>
      }
      over={
        <>
          <DayHud day={6} from={4} />
          <V
            from={EVE.v}
            dur={280}
            text="And the rib, which the LORD God had taken from man, made he a woman, and brought her unto the man."
            r="GENESIS 2:22"
            rate={6}
          />
        </>
      }
    >
      <Hills d={`M -40 ${GROUND_E} L 1960 ${GROUND_E}`} c={G.skin} o={0.8} />
      <SleepingAdam o={sleepO} awake={awake} frame={frame} />
      <g transform={`translate(${ADAM_X} ${GROUND_E}) scale(${2 - sy} ${sy}) translate(${-ADAM_X} ${-GROUND_E})`}>
        <Person
          o={1 - sleepO}
          x={ADAM_X}
          y={GROUND_E}
          c={G.adam}
          hair="short"
          beard
          seed="adam"
          p={{
            blink: awake ? 0 : 1,
            lookX: awake ? 0.9 : 0,
            mouth: interpolate(frame, [240, 262], [0.2, 1], clamp),
            brow: awake ? -0.3 : 0,
          }}
        />
      </g>
      {orbK > 0 && orbK < 1 ? (
        <g>
          <circle cx={orbX} cy={orbY} r={16} fill={G.gold} opacity={0.9} />
          <circle cx={orbX} cy={orbY} r={40} fill={G.glory} opacity={0.25} />
        </g>
      ) : null}
      <Person x={EVE_X} y={GROUND_E} c={G.eve} hair="long" seed="eve" o={ghost} dash="6 12" p={{ blink: 1 }} />
      <Person
        x={EVE_X}
        y={GROUND_E}
        c={G.eve}
        hair="long"
        seed="eve"
        o={eveO}
        p={{
          blink: frame < EVE.alive + 16 ? 1 : 0,
          lookX: -0.9,
          mouth: interpolate(frame, [250, 270], [0.2, 1], clamp),
          brow: -0.3,
        }}
      />
      
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 10 Eden: very good. 11 The seventh day.
// ----------------------------------------------------------------------------
export const EDEN = { tags: 30, v: 196 };
const EDEN_TREES = [
  { x: 130, s: 0.55, f: G.amber },
  { x: 270, s: 0.66, f: G.eve },
  { x: 1500, s: 0.62, f: G.amber },
  { x: 1690, s: 0.78, f: G.eve },
  { x: 1840, s: 0.5, f: G.amber },
];
const LIFE = { x: 830, s: 1.05 };
const KNOW = { x: 1140, s: 1.05 };

const EdenWorld: React.FC<{ dim?: number }> = ({ dim = 0 }) => {
  const frame = useCurrentFrame();
  const riverPts: string[] = [];
  for (let x = -40; x <= 1960; x += 16) riverPts.push(`${x === -40 ? "M" : "L"} ${x} ${(960 + Math.sin(x / 110 + frame / 20) * 8).toFixed(1)}`);
  const ground = (x: number) => 860 - 40 * Math.exp(-(((x - 980) / 500) ** 2));
  const gpath: string[] = [];
  for (let x = -40; x <= 1960; x += 20) gpath.push(`${x === -40 ? "M" : "L"} ${x} ${ground(x).toFixed(1)}`);
  const o = 1 - dim * 0.45;
  return (
    <g opacity={o}>
      <Hills d={gpath.join(" ")} c={G.green} />
      <Tube c={G.cyan} w={4} o={0.8}>
        <path d={riverPts.join(" ")} />
      </Tube>
      <Tube c={G.cyan} w={2.5} o={0.4}>
        <path d={riverPts.join(" ").replace(/ (\d+\.\d) /g, (m) => m)} transform="translate(0 40)" />
      </Tube>
      {EDEN_TREES.map((t, i) => (
        <Tree key={i} x={t.x} y={ground(t.x) + 4} s={t.s} fruit={t.f} seed={`e${i}`} />
      ))}
      <Tree x={LIFE.x} y={ground(LIFE.x) + 4} s={LIFE.s} c={G.mint} fruit={G.mint} seed="life" />
      <Tree x={KNOW.x} y={ground(KNOW.x) + 4} s={KNOW.s} c={G.green} fruit={G.violet} seed="know" />
      <Sheep x={1390} y={ground(1390)} s={0.7} t={frame} />
      <Rabbit x={1300} y={ground(1300)} s={0.8} t={frame} />
      <Giraffe x={1610} y={ground(1610) - 2} s={0.6} t={frame} flip />
      <Person x={480} y={ground(480)} s={0.56} c={G.adam} hair="short" beard seed="adam" p={{ arms: 0.18, mouth: 1, lookX: 0.6 }} />
      <Person x={612} y={ground(612)} s={0.56} c={G.eve} hair="long" seed="eve" p={{ arms: 0.18, mouth: 1, lookX: -0.6 }} />
      {new Array(3).fill(0).map((_, i) => (
        <Bird key={i} x={((random(`eb${i}`) * 1900 + frame * (1.6 + i * 0.3)) % 2200) - 140} y={410 - i * 30} s={0.45} c={i % 2 ? G.gold : "#fff"} t={frame + i * 9} />
      ))}
      
    </g>
  );
};

const Eden: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 420], [1, 1.06]);
  return (
    <Stage
      vig="vEden"
      under={
        <>
          <SkyDay id="skyEden" />
          <Presence id="pEden" o={0.3} />
        </>
      }
      over={
        <>
          <DayHud day={6} from={4} />
          <V
            from={EDEN.v}
            dur={224}
            text="And God saw every thing that he had made, and, behold, it was very good."
            r="GENESIS 1:31"
          />
        </>
      }
    >
      <g transform={`translate(960 700) scale(${zoom}) translate(-960 -700)`}>
        <EdenWorld />
        <Tag
          x={LIFE.x - 30}
          y={560}
          dx={-110}
          dy={-150}
          text="THE TREE OF LIFE"
          sub="Genesis 2:9"
          c={G.mint}
          size={24}
          o={interpolate(frame, [EDEN.tags, EDEN.tags + 14, 180, 194], [0, 1, 1, 0], clamp)}
        />
        <Tag
          x={KNOW.x + 40}
          y={560}
          dx={110}
          dy={-150}
          text="THE TREE OF KNOWLEDGE"
          sub="of good and evil"
          c={G.violet}
          size={24}
          o={interpolate(frame, [EDEN.tags + 40, EDEN.tags + 54, 180, 194], [0, 1, 1, 0], clamp)}
        />
      </g>
    </Stage>
  );
};

export const REST = { v: 10, perch: [60, 130] as [number, number], sleep: 160 };
const Rest: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage
      vig="vRest"
      under={
        <>
          <SkyDay id="skyRest" o={interpolate(frame, [0, 120], [1, 0.25], clamp)} />
          <Presence id="pRest" o={0.25} rays={false} />
        </>
      }
      over={
        <>
          <DayHud day={7} from={4} />
          <V
            from={REST.v}
            dur={222}
            text="And on the seventh day God ended his work which he had made; and he rested"
            r="GENESIS 2:2"
          />
        </>
      }
    >
      <StarsField n={120} seed="rest" start={40} spread={120} />
      <g transform="translate(960 700) scale(1.06) translate(-960 -700)">
        <EdenWorld dim={interpolate(frame, [0, 120], [0, 1], clamp)} />
      </g>
    </Stage>
  );
};

const Title: React.FC = () => (
  <NeonTitle word="LET THERE BE." line1="He spoke, and it was." line2="Genesis 1–2" />
);

// ----------------------------------------------------------------------------
// The film
// ----------------------------------------------------------------------------
const SCENES: Record<Key, React.FC> = {
  deep: Deep,
  light: Light,
  day2: Day2,
  day3: Day3,
  day4: Day4,
  day5: Day5,
  day6: Day6,
  adam: Adam,
  eve: Eve,
  eden: Eden,
  rest: Rest,
  title: Title,
};
export const LTB_SCENES = SCENES;

const T = LTB_T;
const verseAt = (scene: Key, local: number) => T[scene] + local;

export const LetThereBe: React.FC = () => (
  <LookContext.Provider value={CHANNEL_LOOK}>
    <AbsoluteFill style={{ background: "#000" }}>
      {ORDER.map((k, i) => {
        const S = SCENES[k];
        return (
          <Sequence key={k} from={T[k]} durationInFrames={D[k]} name={`${i + 1} ${k}`}>
            <S />
          </Sequence>
        );
      })}
      <Letterbox />

      {/* Score: melodic beds, all in D major (see scripts/make-music.mjs).
          No hum, no noise, no air: just music, and creatures once made. */}
      <Bed src="m_void" from={0} to={T.light + LIGHT.flash + 6} vol={0.5} fadeIn={40} fadeOut={6} />
      <Bed src="m_wonder" from={T.light + LIGHT.flash + 30} to={T.adam + 40} vol={0.44} fadeIn={90} fadeOut={90} />
      <Bed src="m_birds" from={T.day5 + DAY5.birds + 20} to={T.day6 + 60} vol={0.22} fadeIn={40} fadeOut={40} />
      <Bed src="m_grace" from={T.adam - 70} to={T.title + TITLE_DUR - 4} vol={0.4} fadeIn={90} fadeOut={90} />
      <Bed src="m_birds" from={T.eden} to={T.rest + 200} vol={0.24} fadeIn={40} fadeOut={60} start={25} />

      {/* God's first word */}
      <Sfx src="n_word1" at={verseAt("deep", DEEP.v1)} vol={0.3} />
      {/* The days of creation climb a bell scale, one note per day; the
          seventh day (rest) takes the seventh note. */}
      <Sfx src="n_bell1" at={T.light + LIGHT.v3} vol={0.3} />
      <Sfx src="n_bell2" at={T.day2 + 4} vol={0.3} />
      <Sfx src="n_bell3" at={T.day3 + 4} vol={0.3} />
      <Sfx src="n_bell4" at={T.day4 + 4} vol={0.3} />
      <Sfx src="n_bell5" at={T.day5 + 4} vol={0.3} />
      <Sfx src="n_bell6" at={T.day6 + 4} vol={0.3} />
      <Sfx src="n_bell7" at={T.rest + 4} vol={0.28} />
      {/* 1-2 The deep, then light */}
      <Sfx src="n_glide" at={T.deep + DEEP.glide[0] + 10} vol={0.32} />
      <Sfx src="n_light" at={T.light + LIGHT.flash - 4} vol={0.75} />
      {/* 3 Day 2: the waters part */}
      <Sfx src="splash" at={T.day2 + DAY2.split[0] + 6} vol={0.4} />
      {/* 4 Day 3: land rises, grass, then each tree plucks the next harp note */}
      <Sfx src="n_rise" at={T.day3 + DAY3.rise[0] - 6} vol={0.4} />
      <Sfx src="n_grow" at={T.day3 + DAY3.grass} vol={0.3} />
      {TREES3.map((_, i) => (
        <Sfx key={`t${i}`} src={`n_pluck${i + 1}`} at={T.day3 + DAY3.trees + i * 18} vol={0.36} />
      ))}
      {/* 5 Day 4: sun, moon, stars */}
      <Sfx src="n_dawn" at={T.day4 + DAY4.sun - 20} vol={0.36} />
      <Sfx src="n_ding" at={T.day4 + DAY4.moon} vol={0.28} />
      <Sfx src="n_stars" at={T.day4 + DAY4.stars} vol={0.3} />
      {/* 6 Day 5: water and wings */}
      <Sfx src="splash" at={T.day5 + DAY5.fish} vol={0.32} />
      <Sfx src="wings" at={T.day5 + DAY5.birds} vol={0.4} />
      <Sfx src="chirp" at={T.day5 + DAY5.buddy + 4} vol={0.34} />
      {/* 7 Day 6: each animal knocks a wooden note, low (elephant) to high
          (rabbit): a different instrument from the trees' harp */}
      {DAY6.animals.map((f, i) => (
        <Sfx key={`a${i}`} src={`wood${i + 1}`} at={T.day6 + f} vol={0.4} />
      ))}
      <Sfx src="bleat" at={T.day6 + DAY6.animals[3] + 16} vol={0.4} />
      {/* 8 Adam */}
      <Sfx src="n_sparkle" at={T.adam + ADAM.dust + 10} vol={0.25} />
      <Sfx src="n_breath" at={T.adam + ADAM.breath - 6} vol={0.45} />
      <Sfx src="n_bloom" at={T.adam + ADAM.alive - 6} vol={0.38} />
      {/* 9 Eve */}
      <Sfx src="n_breath" at={T.eve + EVE.alive - 50} vol={0.36} />
      <Sfx src="n_chime" at={T.eve + EVE.alive + 6} vol={0.3} />
      {/* 10-11 Eden and rest */}
      <Sfx src="n_bell8" at={T.eden + EDEN.tags} vol={0.24} />
      <Sfx src="n_chime" at={T.eden + EDEN.v + 90} vol={0.26} />
      <Sfx src="n_swell" at={T.title - 70} vol={0.28} />
      {/* Title */}
      <TitleSounds word="LET THERE BE." at={T.title} />
    </AbsoluteFill>
  </LookContext.Provider>
);
