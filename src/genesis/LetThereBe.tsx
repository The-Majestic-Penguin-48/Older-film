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
import { Letterbox, NarratorLine } from "../film/Overlays";
import { Hud, Spark, Tag } from "../older/neon";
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
  Presence,
  Scripture,
  titleLetters,
  TITLE_DUR,
  TITLE_OFF,
  Tree,
  Tube,
  VERSE_DELAY,
  Vignette,
} from "./kit";

// ============================================================================
// LET THERE BE. (Genesis 1-2)
// Pip is the light God spoke on Day 1, three days before the sun.
// ============================================================================

// Scene lengths (frames, 30 fps)
const D = {
  deep: 450,
  light: 420,
  day2: 330,
  day3: 480,
  day4: 480,
  day5: 330,
  day6: 300,
  adam: 540,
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
    <NarratorLine text={text} />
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
// 2 Let there be light: Pip is born
// ----------------------------------------------------------------------------
export const LIGHT = { v1: 16, flash: 150, born: 158, open: 206, v2: 168, split: 292, v3: 300 };

const Light: React.FC = () => {
  const frame = useCurrentFrame();
  const pres = interpolate(frame, [0, 110, LIGHT.flash, LIGHT.flash + 50, 300], [0, 0.4, 1, 0.55, 0.45], clamp);
  const flash = interpolate(frame, [LIGHT.flash - 2, LIGHT.flash + 2, LIGHT.flash + 55], [0, 1, 0], clamp);
  const waters = interpolate(frame, [0, 20, LIGHT.flash, LIGHT.flash + 30], [1, 0.6, 0.6, 0], clamp);
  const r = interpolate(frame, [LIGHT.born, LIGHT.born + 26], [0, 62], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const squash = frame > LIGHT.born && frame < LIGHT.born + 40 ? 0.25 * Math.sin((frame - LIGHT.born) / 3) * Math.exp(-(frame - LIGHT.born) / 14) : 0;
  const blink = interpolate(frame, [LIGHT.open, LIGHT.open + 6], [1, 0], clamp);
  const lookY = interpolate(frame, [212, 224, 250, 266], [0, 0.8, 0.8, -1], clamp);
  const lookX = frame > LIGHT.split ? Math.sin((frame - LIGHT.split) / 22) * 0.9 : 0;
  const split = interpolate(frame, [LIGHT.split, LIGHT.split + 40], [0, 1], ease);
  const bob = Math.sin(frame / 18) * 8;
  return (
    <Stage
      vig="vLight"
      under={
        <>
          {split > 0 ? (
            <g opacity={split}>
              <defs>
                <linearGradient id="dayNight" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={G.glory} stopOpacity={0.32} />
                  <stop offset="47%" stopColor={G.glory} stopOpacity={0.12} />
                  <stop offset="53%" stopColor="#000" stopOpacity={0} />
                  <stop offset="100%" stopColor="#000" stopOpacity={0} />
                </linearGradient>
              </defs>
              <rect x={0} y={0} width={1920} height={1080} fill="url(#dayNight)" />
            </g>
          ) : null}
          <Presence id="pLight" o={pres} />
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
      {r > 1 ? (
        <Spark
          id="pipBorn"
          x={960}
          y={600 + (frame > LIGHT.open ? bob : 0)}
          r={r}
          blink={blink}
          lookY={lookY}
          lookX={lookX}
          brow={-0.35}
          mouth={interpolate(frame, [250, 280], [0.1, 0.9], clamp)}
          squash={squash}
          halo={1.1}
        />
      ) : null}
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
  const pipY = upY - 56 + Math.sin(frame / 12) * 4;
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
      <Spark
        id="pip2"
        x={960}
        y={pipY}
        r={40}
        brow={-0.3}
        mouth={interpolate(frame, DAY2.split, [0.4, 1.1], clamp)}
        lookY={interpolate(frame, DAY2.split, [0.4, -0.6], clamp)}
        squash={frame > DAY2.split[0] && frame < DAY2.split[0] + 24 ? -0.18 : 0}
      />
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
  // Pip weaves between the sprouts.
  const px = interpolate(frame, [170, 420], [80, 1480], clamp);
  const py = landY(px) - 150 - Math.abs(Math.sin(frame / 14)) * 90;
  const vx = 1;
  const vy = Math.cos(frame / 14) * Math.sign(Math.sin(frame / 14)) * -0.7;
  const flying = frame >= 170 && frame < 420;
  const hx = flying ? px : frame < 170 ? 80 : 1480;
  const hy = flying ? py : frame < 170 ? landY(80) - 170 : landY(1480) - 160 + Math.sin(frame / 15) * 6;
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
      {frame >= 60 ? (
        <Spark
          id="pip3"
          x={hx}
          y={hy}
          r={34}
          angle={flying ? Math.atan2(vy, vx) : 0}
          trail={flying ? 160 : 0}
          wave={36}
          amp={7}
          phase={-frame * 0.8}
          brow={-0.3}
          mouth={1}
          lookX={flying ? 0.6 : 0}
          o={interpolate(frame, [60, 80], [0, 1], clamp)}
        />
      ) : null}
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 5 Day 4: sun, moon and stars. Pip was here first.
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
  const startle = frame >= DAY4.sun && frame < DAY4.sun + 30;
  const lookX = frame < DAY4.sun ? 0 : frame < DAY4.moon ? 1 : frame < DAY4.stars ? -1 : interpolate(frame, [DAY4.n, DAY4.n + 20], [0, 0.9], clamp);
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
          <N from={DAY4.n} dur={200} text="He was here before the sun." />
        </>
      }
    >
      <StarsField n={150} seed="d4" start={DAY4.stars} spread={70} />
      <Hills d={landPath(60)} c={G.skin} o={0.45} />
      <g opacity={sunO}>
        <Tube c={G.amber} w={9} fill="#1b1206">
          <circle cx={SUN.x} cy={SUN.y} r={SUN.r} />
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
      <g opacity={moonO}>
        <Tube c={G.moon} w={5} fill={G.bg}>
          <circle cx={380} cy={300} r={72} />
        </Tube>
        <Tube c={G.moon} w={3} o={0.7}>
          <circle cx={356} cy={282} r={14} />
          <circle cx={402} cy={318} r={10} />
          <circle cx={392} cy={268} r={7} />
        </Tube>
      </g>
      <Spark
        id="pip4"
        x={820}
        y={540 + Math.sin(frame / 18) * 6}
        r={30}
        brow={startle ? -0.8 : -0.25}
        mouth={startle ? -0.2 : frame > DAY4.n ? 1 : 0.5}
        lookX={lookX}
        lookY={frame < DAY4.sun ? -0.6 : 0}
        squash={startle ? -0.2 * Math.exp(-(frame - DAY4.sun) / 8) : 0}
      />
      <Tag
        x={820}
        y={575}
        dx={-90}
        dy={110}
        text="DAY 1 LIGHT"
        size={30}
        sub="three days older"
        c={G.mint}
        o={interpolate(frame, [DAY4.n + 20, DAY4.n + 34, 470, 480], [0, 1, 1, 0], clamp)}
      />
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
            y={340 + random(`by${i}`) * 240}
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
      <Spark
        id="pip5"
        x={px}
        y={py}
        r={32}
        angle={0}
        trail={140}
        wave={34}
        amp={6}
        phase={-frame * 0.6}
        brow={-0.3}
        mouth={1}
        lookX={frame > DAY5.buddy + 10 ? 0.9 : 0.3}
        lookY={frame > DAY5.buddy + 10 ? -0.4 : 0}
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
  const px = 1160 + Math.sin(frame / 40) * 270;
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
      <Spark
        id="pip6"
        x={px}
        y={460 + Math.sin(frame / 13) * 20}
        r={30}
        brow={-0.3}
        mouth={1}
        lookY={0.7}
        lookX={Math.cos(frame / 40) * 0.8 - 0.3}
      />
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
  const pip = { x: 1240, y: 520 + Math.sin(frame / 14) * 10 * (frame > ADAM.smile ? 2 : 1) };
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
          <N from={ADAM.n} dur={94} text="The first thing he saw was light." />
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
          blink: frame < ADAM.open + 6 ? blink : undefined,
          lookX: frame > ADAM.open + 14 ? 0.9 : 0,
          lookY: frame > ADAM.open + 14 ? -0.6 : 0,
          mouth: interpolate(frame, [ADAM.smile, ADAM.smile + 20], [0, 1], clamp),
          brow: interpolate(frame, [ADAM.open, ADAM.open + 20], [0, -0.3], clamp),
        }}
      />
      <Spark
        id="pipA"
        x={pip.x}
        y={pip.y}
        r={30}
        brow={-0.3}
        mouth={frame > ADAM.open ? 1 : 0.4}
        lookX={-0.8}
        lookY={0.5}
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

const Eve: React.FC = () => {
  const frame = useCurrentFrame();
  const rot = interpolate(frame, EVE.rise, [-90, 0], ease);
  const lyLift = interpolate(frame, EVE.rise, [-42, 0], ease);
  const orbK = interpolate(frame, EVE.orb, [0, 1], ease);
  const orbX = ADAM_X - 140 + (EVE_X - (ADAM_X - 140)) * orbK;
  const orbY = GROUND_E - 60 - Math.sin(orbK * Math.PI) * 220 - orbK * 100;
  const ghost = interpolate(frame, [EVE.form, EVE.form + 30, EVE.alive, EVE.alive + 10], [0, 0.45, 0.45, 0], clamp);
  const eveO = flickerOn(frame, EVE.alive, "eve");
  const awake = frame > EVE.rise[0] - 10;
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
      <g transform={`translate(0 ${lyLift}) rotate(${rot} ${ADAM_X} ${GROUND_E})`}>
        <Person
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
      <Spark
        id="pipE"
        x={965}
        y={430 + Math.sin(frame / 12) * 10}
        r={30}
        brow={-0.35}
        mouth={frame > 240 ? 1 : 0.5}
        lookY={0.6}
        lookX={Math.sin(frame / 30) * 0.8}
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

const EdenWorld: React.FC<{ dim?: number; pipAt?: { x: number; y: number; blink: number; mouth: number } }> = ({
  dim = 0,
  pipAt,
}) => {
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
      <Person x={540} y={ground(540)} s={0.56} c={G.adam} hair="short" beard seed="adam" p={{ arms: 0.18, mouth: 1, lookX: 0.6 }} />
      <Person x={650} y={ground(650)} s={0.56} c={G.eve} hair="long" seed="eve" p={{ arms: 0.18, mouth: 1, lookX: -0.6 }} />
      {new Array(3).fill(0).map((_, i) => (
        <Bird key={i} x={((random(`eb${i}`) * 1900 + frame * (1.6 + i * 0.3)) % 2200) - 140} y={220 + i * 90} s={0.5} c={i % 2 ? G.gold : "#fff"} t={frame + i * 9} />
      ))}
      {pipAt ? (
        <Spark id="pipEden" x={pipAt.x} y={pipAt.y} r={28} brow={-0.3} mouth={pipAt.mouth} blink={pipAt.blink} />
      ) : null}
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
        <EdenWorld pipAt={{ x: 980 + Math.sin(frame / 30) * 140, y: 420 + Math.sin(frame / 13) * 16, blink: 0, mouth: 1 }} />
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
  const k = interpolate(frame, REST.perch, [0, 1], ease);
  const x = 980 + (LIFE.x - 980) * k;
  const y = 430 + (468 - 430) * k - Math.sin(k * Math.PI) * 70;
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
        <EdenWorld
          dim={interpolate(frame, [0, 120], [0, 1], clamp)}
          pipAt={{ x, y, blink: interpolate(frame, [REST.sleep, REST.sleep + 20], [0, 1], clamp), mouth: 0.7 }}
        />
      </g>
    </Stage>
  );
};

const Title: React.FC = () => (
  <NeonTitle word="LET THERE BE." line1="Before the sun, there was light." line2="Genesis 1–2" />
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

      {/* Beds */}
      <Bed src="deep" from={0} to={T.light + LIGHT.flash + 10} vol={0.3} fadeIn={40} fadeOut={8} />
      <Bed src="holy" from={T.light + 40} to={T.day2 + 30} vol={0.4} fadeIn={60} fadeOut={40} />
      <Bed src="neonhum" from={T.light + LIGHT.flash} to={T.title} vol={0.1} fadeIn={30} fadeOut={30} />
      <Bed src="sea" from={T.day2 + DAY2.split[0]} to={T.day6} vol={0.32} fadeIn={40} fadeOut={20} />
      <Bed src="wind" from={T.day6} to={T.adam + 60} vol={0.25} />
      <Bed src="holy" from={T.adam + 20} to={T.eden + 40} vol={0.42} fadeIn={80} fadeOut={40} />
      <Bed src="garden" from={T.eden} to={T.rest + 200} vol={0.34} fadeIn={30} fadeOut={60} />
      <Bed src="holy" from={T.rest} to={T.title + TITLE_DUR - 4} vol={0.3} fadeIn={60} fadeOut={90} />

      {/* Every verse arrives with a soft shimmer */}
      {[
        verseAt("deep", DEEP.v1),
        verseAt("deep", DEEP.v2),
        verseAt("deep", DEEP.v3),
        verseAt("light", LIGHT.v1),
        verseAt("light", LIGHT.v3),
        verseAt("day2", DAY2.v1),
        verseAt("day2", DAY2.v2),
        verseAt("day3", DAY3.v1),
        verseAt("day3", DAY3.v2),
        verseAt("day4", DAY4.v),
        verseAt("day5", DAY5.v),
        verseAt("day6", DAY6.v),
        verseAt("adam", ADAM.v1),
        verseAt("adam", ADAM.v2),
        verseAt("eve", EVE.v),
        verseAt("rest", REST.v),
      ].map((f, i) => (
        <Sfx key={`v${i}`} src="verse" at={f} vol={0.3} />
      ))}

      {/* 1-2 The deep, then light */}
      <Sfx src="whoosh" at={T.deep + DEEP.glide[0] + 10} vol={0.35} />
      <Sfx src="light" at={T.light + LIGHT.flash - 4} vol={0.9} />
      <Sfx src="blip" at={T.light + LIGHT.open} vol={0.4} />
      <Sfx src="pop2" at={T.light + 270} vol={0.3} />
      <Sfx src="buzzon" at={T.light + LIGHT.v3} vol={0.35} />

      {/* 3 Day 2 */}
      <Sfx src="buzzon" at={T.day2 + 4} vol={0.35} />
      <Sfx src="whoosh" at={T.day2 + DAY2.split[0]} vol={0.5} />
      <Sfx src="riser" at={T.day2 + DAY2.split[0] - 20} vol={0.25} />

      {/* 4 Day 3 */}
      <Sfx src="buzzon" at={T.day3 + 4} vol={0.35} />
      <Sfx src="boom" at={T.day3 + DAY3.rise[0] + 10} vol={0.35} />
      {TUFTS.map((_, i) => (i % 3 === 0 ? <Sfx key={`g${i}`} src="tink2" at={T.day3 + DAY3.grass + i * 5} vol={0.18} /> : null))}
      {TREES3.map((_, i) => (
        <Sfx key={`t${i}`} src="buzzon" at={T.day3 + DAY3.trees + i * 18} vol={0.35} />
      ))}
      <Sfx src="whoosh" at={T.day3 + 168} vol={0.3} />
      <Sfx src="chime" at={T.day3 + DAY3.v3 + 30} vol={0.4} />

      {/* 5 Day 4 */}
      <Sfx src="buzzon" at={T.day4 + 4} vol={0.35} />
      <Sfx src="light" at={T.day4 + DAY4.sun - 2} vol={0.55} />
      <Sfx src="buzzon" at={T.day4 + DAY4.moon} vol={0.5} />
      <Sfx src="sparkle" at={T.day4 + DAY4.stars} vol={0.45} />
      <Sfx src="sparkle" at={T.day4 + DAY4.stars + 30} vol={0.3} />
      <Sfx src="swell" at={T.day4 + DAY4.n - 30} vol={0.3} />

      {/* 6 Day 5 */}
      <Sfx src="buzzon" at={T.day5 + 4} vol={0.35} />
      {[0, 2, 4, 6].map((i) => (
        <Sfx key={`f${i}`} src={`pop${(i % 3) + 1}`} at={T.day5 + DAY5.fish + i * 8} vol={0.3} />
      ))}
      {[0, 2, 4].map((i) => (
        <Sfx key={`b${i}`} src="chirp" at={T.day5 + DAY5.birds + i * 10} vol={0.35} />
      ))}
      <Sfx src="chirp" at={T.day5 + DAY5.buddy + 4} vol={0.45} />
      <Sfx src="chirp" at={T.day5 + DAY5.buddy + 90} vol={0.35} />

      {/* 7 Day 6 animals */}
      <Sfx src="buzzon" at={T.day6 + 4} vol={0.35} />
      {DAY6.animals.map((f, i) => (
        <Sfx key={`a${i}`} src="buzzon" at={T.day6 + f} vol={0.4} />
      ))}
      <Sfx src="bleat" at={T.day6 + DAY6.animals[3] + 16} vol={0.55} />
      <Sfx src="bleat" at={T.day6 + DAY6.animals[5] + 30} vol={0.4} />

      {/* 8 Adam */}
      <Sfx src="sparkle" at={T.adam + ADAM.dust + 10} vol={0.25} />
      <Sfx src="breath" at={T.adam + ADAM.breath - 6} vol={0.75} />
      <Sfx src="buzzon" at={T.adam + ADAM.alive} vol={0.4} />
      <Sfx src="hope" at={T.adam + ADAM.open} vol={0.5} />

      {/* 9 Eve */}
      <Sfx src="sparkle" at={T.eve + EVE.orb[0]} vol={0.3} />
      <Sfx src="breath" at={T.eve + EVE.alive - 50} vol={0.6} />
      <Sfx src="buzzon" at={T.eve + EVE.alive} vol={0.4} />
      <Sfx src="hope" at={T.eve + 240} vol={0.45} />

      {/* 10-11 Eden and rest */}
      <Sfx src="buzzon" at={T.eden + EDEN.tags} vol={0.3} />
      <Sfx src="buzzon" at={T.eden + EDEN.tags + 40} vol={0.3} />
      <Sfx src="verse" at={T.eden + EDEN.v} vol={0.35} />
      <Sfx src="chime" at={T.eden + EDEN.v + 90} vol={0.4} />
      <Sfx src="swell" at={T.title - 70} vol={0.3} />

      {/* Title */}
      {titleLetters("LET THERE BE.").map((f, i) =>
        f >= 0 ? <Sfx key={`l${i}`} src="buzzon" at={T.title + f} vol={0.5} /> : null,
      )}
      <Sfx src="fizz" at={T.title + TITLE_OFF} vol={0.5} />
    </AbsoluteFill>
  </LookContext.Provider>
);
