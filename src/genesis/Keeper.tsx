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
import { Sheep } from "./creatures";
import {
  Bramble,
  clamp,
  ease,
  fizzOff,
  flickerOn,
  G,
  Glow,
  NeonTitle,
  Person,
  PipSays,
  Presence,
  Scripture,
  TitleSounds,
  TITLE_DUR,
  Tube,
  Vignette,
} from "./kit";
import type { Pose } from "../film/Character";

// ============================================================================
// KEEPER. (Genesis 4)
// The first brothers, and the first time sin "crouched at the door".
// ============================================================================

const D = {
  brothers: 600,
  offerings: 770,
  door: 780,
  field: 500,
  question: 600,
  mercy: 540,
  seth: 670,
  title: TITLE_DUR,
};
type Key = keyof typeof D;
const ORDER: Key[] = [
  "brothers",
  "offerings",
  "door",
  "field",
  "question",
  "mercy",
  "seth",
  "title",
];
export const KEEP_T = {} as Record<Key, number>;
{
  let t = 0;
  for (const k of ORDER) {
    KEEP_T[k] = t;
    t += D[k];
  }
}
export const KEEPER_DURATION = ORDER.reduce((n, k) => n + D[k], 0);

const CAIN = G.amber;
const ABEL = G.cyan;
const GROUND = 860;

const V: React.FC<{
  from: number;
  dur: number;
  text: string;
  r: string;
  rate?: number;
  big?: boolean;
  top?: number;
  c?: string;
  halo?: string;
}> = ({ from, dur, text, r, rate = 5, big, top, c, halo }) => (
  <Sequence from={from} durationInFrames={dur} layout="none">
    <Scripture
      text={text}
      refText={r}
      rate={rate}
      big={big}
      top={top}
      seed={r + from}
      c={c}
      halo={halo}
    />
  </Sequence>
);
// Cain's own words are in his colour, never in God's gold.
const CV: React.FC<{
  from: number;
  dur: number;
  text: string;
  r: string;
  rate?: number;
  big?: boolean;
  top?: number;
}> = (p) => <V {...p} c="#ffe2a8" halo={CAIN} />;
const N: React.FC<{ from: number; dur: number; text: string }> = ({
  from,
  dur,
  text,
}) => (
  <Sequence from={from} durationInFrames={dur} layout="none">
    <PipSays text={text} />
  </Sequence>
);

const Stage: React.FC<{
  under?: React.ReactNode;
  children: React.ReactNode;
  over?: React.ReactNode;
  vig: string;
}> = ({ under, children, over, vig }) => (
  <AbsoluteFill style={{ background: G.bg }}>
    <svg width={1920} height={1080}>
      <defs>
        <Glow />
      </defs>
      {under}
      <g filter="url(#glow)">{children}</g>
      <Vignette id={vig} />
    </svg>
    {over}
  </AbsoluteFill>
);

const Cam: React.FC<{
  s: number;
  fx: number;
  fy: number;
  children: React.ReactNode;
}> = ({ s, fx, fy, children }) => (
  <g transform={`translate(960 540) scale(${s}) translate(${-fx} ${-fy})`}>
    {children}
  </g>
);

// After Eden the ground grows thorns: a few bramble clumps along a smooth line.
const BRAMBLES = [-700, -420, -150, -40, 1850, 2120, 2400, 2700];
const Ground: React.FC<{ x0?: number; x1?: number; o?: number }> = ({
  x0 = -40,
  x1 = 1960,
  o = 1,
}) => (
  <g opacity={o}>
    <Tube c={G.skin} w={5}>
      <path d={`M ${x0} ${GROUND} L ${x1} ${GROUND}`} />
    </Tube>
    {BRAMBLES.filter((bx) => bx > x0 + 40 && bx < x1 - 40).map((bx, i) => (
      <Bramble key={bx} x={bx} y={GROUND} k={0.75} seed={`kb${i}`} />
    ))}
  </g>
);

// Cain's field: furrows and young shoots.
const Field: React.FC<{ x: number; o?: number; grow?: number }> = ({
  x,
  o = 1,
  grow = 1,
}) => (
  <g opacity={o}>
    <Tube c={G.skin} w={3} o={0.7}>
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M ${x - 200 + i * 20} ${GROUND + 20 + i * 22} L ${x + 200 - i * 20} ${GROUND + 20 + i * 22}`}
        />
      ))}
    </Tube>
    <Tube c={G.green} w={3}>
      {new Array(7).fill(0).map((_, i) => {
        const sx = x - 180 + i * 60;
        const h = 26 * grow;
        return (
          <path
            key={i}
            d={`M ${sx} ${GROUND} L ${sx} ${GROUND - h} M ${sx} ${GROUND - h * 0.6} Q ${sx - 10} ${GROUND - h} ${sx - 14} ${GROUND - h * 0.9}`}
          />
        );
      })}
    </Tube>
  </g>
);

const Cain: React.FC<{
  x: number;
  y?: number;
  s?: number;
  p?: Partial<Pose>;
  o?: number;
  mark?: number;
}> = ({ x, y = GROUND, s = 0.62, p, o = 1, mark = 0 }) => (
  <g>
    <Person
      x={x}
      y={y}
      s={s}
      c={CAIN}
      hair="short"
      clothes="skins"
      seed="cain"
      p={p}
      o={o}
    />
    {mark > 0 ? (
      <Mark x={x + (p?.slump ?? 0) * 12 * s} y={y + headTopY(p) * s} o={mark} />
    ) : null}
  </g>
);
const Abel: React.FC<{
  x: number;
  y?: number;
  s?: number;
  p?: Partial<Pose>;
  o?: number;
}> = ({ x, y = GROUND, s = 0.62, p, o = 1 }) => (
  <Person
    x={x}
    y={y}
    s={s}
    c={ABEL}
    hair="tuft"
    clothes="skins"
    seed="abel"
    p={p}
    o={o}
  />
);
// Head-top offset (unscaled) so the mark sits on the forehead.
const headTopY = (p?: Partial<Pose>) => {
  const squat = p?.squat ?? 0;
  const slump = p?.slump ?? 0;
  const hipY = -150 * (1 - 0.42 * squat);
  const bodyY = hipY - 55 + slump * 8;
  return bodyY - 122 + slump * 22 - 52;
};
// The mark: a small gold seal of protection.
const Mark: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={26} fill={G.gold} opacity={0.18} />
    <Tube c={G.gold} w={3}>
      <circle cx={x} cy={y} r={9} />
      <path
        d={`M ${x} ${y - 16} L ${x} ${y - 11} M ${x} ${y + 11} L ${x} ${y + 16} M ${x - 16} ${y} L ${x - 11} ${y} M ${x + 11} ${y} L ${x + 16} ${y}`}
      />
    </Tube>
  </g>
);

const Years: React.FC<{ value: number; o?: number; pop?: number }> = ({
  value,
  o = 1,
  pop = 0,
}) => (
  <Hud
    o={o}
    pop={pop}
    rows={[{ label: "YEARS", value: `${Math.floor(value)}`, c: G.glory }]}
  />
);

// ----------------------------------------------------------------------------
// 1 Two brothers
// ----------------------------------------------------------------------------
export const BRO = {
  cain: 40,
  abel: 100,
  grow: [160, 440] as [number, number],
  tags: 420,
  v: 400,
};
const Brothers: React.FC = () => {
  const frame = useCurrentFrame();
  const g = interpolate(frame, BRO.grow, [0, 1], ease);
  const s = 0.3 + 0.32 * g;
  const cx = 930 + (620 - 930) * g;
  const ax = 990 + (1300 - 990) * g;
  const parents = interpolate(
    frame,
    [BRO.grow[0], BRO.grow[0] + 90],
    [1, 0],
    clamp,
  );
  const yrs = interpolate(frame, [BRO.grow[0], 600], [0, 26], clamp);
  const walking = frame > BRO.grow[0] && frame < BRO.grow[1];
  const bob = (o: number) =>
    walking ? -Math.abs(Math.sin((frame + o) / 5)) * 6 : 0;
  return (
    <Stage
      vig="k1"
      over={
        <>
          <Years value={yrs} o={interpolate(frame, [10, 24], [0, 1], clamp)} />
          <V
            from={BRO.v}
            dur={190}
            text="And Abel was a keeper of sheep, but Cain was a tiller of the ground."
            r="GENESIS 4:2"
          />
          <N from={30} dur={150} text="Adam and Eve had two sons." />
        </>
      }
    >
      <Ground />
      <Field x={620} o={g} grow={g} />
      {[0, 1, 2].map((i) => (
        <Sheep
          key={i}
          x={1430 + i * 110}
          y={GROUND}
          s={0.6}
          t={frame + i * 11}
          o={flickerOn(frame, BRO.grow[0] + 120 + i * 30, `ks${i}`)}
          flip={i === 1}
        />
      ))}
      <Person
        x={820}
        y={GROUND}
        c={G.adam}
        hair="short"
        beard
        seed="adam"
        clothes="skins"
        o={parents}
        p={{ mouth: 1, lookX: 0.6, lookY: 0.6 }}
      />
      <Person
        x={1100}
        y={GROUND}
        c={G.eve}
        hair="long"
        seed="eve"
        clothes="skins"
        o={parents}
        p={{ mouth: 1, lookX: -0.6, lookY: 0.6 }}
      />
      <Cain
        x={cx}
        y={GROUND + bob(0)}
        s={s}
        o={flickerOn(frame, BRO.cain, "kc")}
        p={{
          mouth: 0.6,
          lookX: g > 0.9 ? 0.3 : -0.4,
          arms: g > 0.95 ? 0.15 : 0,
        }}
      />
      <Abel
        x={ax}
        y={GROUND + bob(3)}
        s={s}
        o={flickerOn(frame, BRO.abel, "ka")}
        p={{ mouth: 0.8, lookX: g > 0.9 ? 0.6 : 0.4 }}
      />
      
      <Tag
        x={620}
        y={GROUND - 230}
        dx={-110}
        dy={-130}
        text="CAIN"
        sub="tiller of the ground"
        c={CAIN}
        o={interpolate(
          frame,
          [BRO.tags, BRO.tags + 14, 585, 598],
          [0, 1, 1, 0],
          clamp,
        )}
      />
      <Tag
        x={1300}
        y={GROUND - 230}
        dx={110}
        dy={-130}
        text="ABEL"
        sub="keeper of sheep"
        c={ABEL}
        o={interpolate(
          frame,
          [BRO.tags + 20, BRO.tags + 34, 585, 598],
          [0, 1, 1, 0],
          clamp,
        )}
      />
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 2 Two offerings
// ----------------------------------------------------------------------------
export const OFF = { v1: 20, v2: 170, beam: 330, v3: 340, v4: 480, fall: 500 };
const ALT_C = 700;
const ALT_A = 1220;
const Altar: React.FC<{ x: number }> = ({ x }) => (
  <Tube c={G.skin} w={4} fill={G.bg}>
    <rect x={x - 80} y={GROUND - 46} width={160} height={46} rx={10} />
    <rect x={x - 62} y={GROUND - 86} width={124} height={40} rx={10} />
  </Tube>
);
// Offering smoke: soft strands that thin out and fade as they go. Abel's
// rises straight up in a column of light; Cain's drifts low and sideways.
const Smoke: React.FC<{
  x: number;
  y: number;
  c: string;
  o: number;
  up: boolean;
  seed: string;
}> = ({ x, y, c, o, up, seed }) => {
  const frame = useCurrentFrame();
  if (o <= 0.001) return null;
  const len = up ? 520 : 230;
  const N = 36;
  const strand = (k: number) => {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      pts.push({
        x:
          x +
          (k - 1) * 8 * (1 - u) +
          Math.sin(u * 6.5 - frame / 9 + seed.length + k * 2.1) * (6 + 18 * u) +
          (up ? 0 : u * u * 280),
        y: y - u * len * (up ? 1 : 0.42) - (up ? 0 : Math.sin(u * 3) * 10),
      });
    }
    return pts;
  };
  const CH = 6;
  return (
    <g>
      {up ? (
        <g opacity={o}>
          <defs>
            <linearGradient id={`colx${seed}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={c} stopOpacity={0} />
              <stop offset="50%" stopColor={c} stopOpacity={0.3} />
              <stop offset="100%" stopColor={c} stopOpacity={0} />
            </linearGradient>
            <linearGradient id={`coly${seed}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff" stopOpacity={0.04} />
              <stop offset="45%" stopColor="#fff" stopOpacity={0.45} />
              <stop offset="88%" stopColor="#fff" stopOpacity={1} />
              <stop offset="100%" stopColor="#fff" stopOpacity={0} />
            </linearGradient>
            <mask id={`colm${seed}`}>
              <rect x={x - 200} y={0} width={400} height={y + 50} fill={`url(#coly${seed})`} />
            </mask>
          </defs>
          {/* A soft shaft of light from above, widest at the top. */}
          <path
            d={`M ${x - 150} 0 L ${x + 150} 0 L ${x + 75} ${y + 50} L ${x - 75} ${y + 50} Z`}
            fill={`url(#colx${seed})`}
            mask={`url(#colm${seed})`}
          />
        </g>
      ) : null}
      {[0, 1, 2].map((k) => {
        const pts = strand(k);
        return new Array(CH).fill(0).map((_, j) => {
          const seg = pts.slice((j * N) / CH, ((j + 1) * N) / CH + 1);
          const u = j / CH;
          return (
            <Tube key={`${k}-${j}`} c={c} w={Math.max(1.5, 4 - u * 2.5)} o={o * (k === 1 ? 1 : 0.55) * Math.pow(1 - u, 1.2)}>
              <path d={seg.map((q, i) => `${i ? "L" : "M"} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" ")} />
            </Tube>
          );
        });
      })}
    </g>
  );
};
const Offerings: React.FC = () => {
  const frame = useCurrentFrame();
  const beam = interpolate(frame, [OFF.beam, OFF.beam + 40], [0, 1], ease);
  const fall = interpolate(frame, [OFF.fall, OFF.fall + 60], [0, 1], ease);
  const cainO = 1 - 0.45 * fall;
  return (
    <Stage
      vig="k2"
      under={
        <>
          <Presence id="kp2" o={0.2 + 0.4 * beam} x={1300} r={760} />
        </>
      }
      over={
        <>
          <V
            from={OFF.v1}
            dur={140}
            text="Cain brought of the fruit of the ground an offering unto the LORD."
            r="GENESIS 4:3"
          />
          <V
            from={OFF.v2}
            dur={150}
            text="And Abel, he also brought of the firstlings of his flock and of the fat thereof."
            r="GENESIS 4:4"
          />
          <V
            from={OFF.v3}
            dur={130}
            text="And the LORD had respect unto Abel and to his offering:"
            r="GENESIS 4:4"
          />
          <V
            from={OFF.v4}
            dur={150}
            text="But unto Cain and to his offering he had not respect."
            r="GENESIS 4:5"
          />
          <N from={OFF.v4 + 156} dur={124} text="God saw the heart behind each gift." />
        </>
      }
    >
      <Cam s={1.3} fx={960} fy={650}>
        <Ground />
        <Altar x={ALT_C} />
        <Altar x={ALT_A} />
        {/* Cain's sheaf and fruit */}
        <g opacity={flickerOn(frame, 30, "sheaf") * cainO}>
          <Tube c={CAIN} w={4}>
            {[-3, -2, -1, 0, 1, 2, 3].map((k) => (
              <path
                key={k}
                d={`M ${ALT_C} ${GROUND - 92} L ${ALT_C + k * 12} ${GROUND - 170 - Math.abs(k) * -4}`}
              />
            ))}
            <path
              d={`M ${ALT_C - 20} ${GROUND - 120} L ${ALT_C + 20} ${GROUND - 120}`}
            />
          </Tube>
          {[-40, 40].map((dx) => (
            <circle
              key={dx}
              cx={ALT_C + dx}
              cy={GROUND - 100}
              r={11}
              fill="none"
              stroke={G.eve}
              strokeWidth={4}
            />
          ))}
        </g>
        {/* Abel's firstling */}
        <Sheep
          x={ALT_A}
          y={GROUND - 86}
          s={0.5}
          t={frame}
          o={flickerOn(frame, OFF.v2 + 20, "lamb")}
        />
        <Smoke x={ALT_A} y={GROUND - 130} c={G.gold} o={beam} up seed="a" />
        <Smoke
          x={ALT_C}
          y={GROUND - 170}
          c="#8a7a68"
          o={interpolate(frame, [OFF.v4, OFF.v4 + 30], [0, 0.6], clamp)}
          up={false}
          seed="c"
        />
        <Cain
          x={ALT_C - 190}
          o={cainO}
          p={{
            lookX: frame < OFF.beam + 20 ? 0.7 : 1,
            lookY: frame < OFF.beam ? -0.5 : 0,
            brow: interpolate(frame, [OFF.fall, OFF.fall + 40], [0, 1], clamp),
            mouth: interpolate(
              frame,
              [OFF.beam, OFF.fall + 40],
              [0.4, -1],
              clamp,
            ),
            slump: 0.5 * fall,
          }}
        />
        <Abel
          x={ALT_A + 190}
          p={{
            lookX: -0.7,
            lookY: -0.5,
            mouth: interpolate(
              frame,
              [OFF.beam, OFF.beam + 30],
              [0.4, 1],
              clamp,
            ),
            arms: 0.25 * beam,
          }}
        />
        
      </Cam>
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 3 Sin crouches at the door
// ----------------------------------------------------------------------------
export const DOOR = {
  v1: 40,
  v2: 200,
  eyes: 290,
  emerge: 320,
  v3: 420,
  creep: [440, 600] as [number, number],
  glance: [470, 560] as [number, number],
  stew: [290, 460, 620] as number[],
  rise: [660, 740] as [number, number],
};
// Cain's house: a real house, taller than he is, with a dark doorway.
const HOUSE = { x0: 300, x1: 780, wall: 290, peak: 440, door: 560, dw: 130, dh: 225 };
const CAIN_DOOR_X = 1200;

// Sin, crouching: a shadow beast like a big cat ready to pounce. Solid black
// with a violet outline, one hot-pink slit eye, a twitching tail. Faces right.
export const Beast: React.FC<{
  x: number;
  y?: number;
  s?: number;
  o?: number;
  lift?: number; // 0 crouched -> 1 up on its legs
  eye?: number; // 0 closed -> 1 open and glowing
  t: number;
}> = ({ x, y = GROUND, s = 1, o = 1, lift = 0, eye = 1, t }) => {
  if (o <= 0.01) return null;
  const L = 34 * lift;
  const b = Math.sin(t / 11) * 3;
  const w = Math.sin(t / 13) * 12;
  const hum = 0.85 + 0.15 * Math.sin(t / 3.3);
  const tail = `M -166 ${-88 - L} C -236 ${-92 - L} -252 -22 -300 ${-20 + w} Q -334 ${-22 + w} -324 ${-56 + w}`;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      {/* A thick tail: violet edges round a black core */}
      <path d={tail} stroke={G.violet} strokeWidth={28} fill="none" strokeLinecap="round" />
      <path d={tail} stroke="#000" strokeWidth={19} fill="none" strokeLinecap="round" />
      <Tube c={G.violet} w={4 / s} fill="#000">
        {/* Body: high haunch, dipped back, shoulder hump, head held low */}
        <path
          d={`M 232 0 L 150 0 Q 138 -22 132 ${-36 - L} Q 100 ${-36 - L} 60 ${-34 - L} L -60 ${-34 - L} Q -84 ${-30 - L} -92 0 L -166 0 Q -190 ${-40 - L} -174 ${-82 - L} Q -152 ${-130 - L - b} -100 ${-128 - L - b} Q -30 ${-106 - L - b} 40 ${-118 - L - b} Q 84 ${-160 - L} 124 ${-116 - L} Q 160 ${-80 - L} 170 ${-46 - L} Q 180 -14 232 0 Z`}
        />
        {/* Rounded ears */}
        <path d={`M 162 ${-100 - L} L 168 ${-146 - L} L 194 ${-114 - L} Z`} />
        <path d={`M 194 ${-112 - L} L 210 ${-150 - L} L 226 ${-102 - L} Z`} />
        {/* Head: broad, with a blunt muzzle to the right */}
        <path
          d={`M 150 ${-70 - L} C 146 ${-120 - L} 214 ${-130 - L} 232 ${-94 - L} Q 254 ${-84 - L} 252 ${-62 - L} Q 244 ${-42 - L} 214 ${-42 - L} Q 166 ${-36 - L} 150 ${-70 - L} Z`}
        />
      </Tube>
      <Tube c={G.violet} w={3 / s} o={0.75}>
        {/* Folded front leg and the haunch */}
        <path d={`M 118 ${-80 - L} Q 136 -36 152 0`} />
        <path d={`M -152 ${-56 - L} Q -124 ${-104 - L} -84 ${-62 - L}`} />
      </Tube>
      {/* An angry brow, a hard mouth and one fang */}
      <Tube c={G.violet} w={5 / s}>
        <path d={`M 190 ${-108 - L} L 236 ${-90 - L}`} />
        <path d={`M 214 ${-52 - L} L 250 ${-60 - L}`} />
      </Tube>
      <path d={`M 232 ${-55 - L} L 237 ${-40 - L} L 243 ${-58 - L} Z`} fill="#f3e6ff" />
      {/* The eye: a hot-pink slit */}
      {eye > 0.02 ? (
        <g transform={`translate(214 ${-80 - L}) rotate(-14)`}>
          <ellipse rx={26} ry={14} fill={G.pink} opacity={0.4 * eye * hum} />
          <ellipse rx={13} ry={4.5 * eye} fill={G.pink} />
          <ellipse rx={6} ry={2 * eye} fill="#fff0fa" />
        </g>
      ) : null}
    </g>
  );
};

const Door: React.FC = () => {
  const frame = useCurrentFrame();
  const stew =
    DOOR.stew.reduce(
      (n, f) => n + interpolate(frame, [f, f + 30], [0, 1], ease),
      0,
    ) / DOOR.stew.length;
  const rk = interpolate(frame, DOOR.rise, [0, 1], ease);
  // Two eyes open in the dark doorway, then the beast crawls out and lies
  // down across the doorstep.
  const eyesO = interpolate(
    frame,
    [DOOR.eyes, DOOR.eyes + 14, DOOR.emerge + 10, DOOR.emerge + 30],
    [0, 1, 1, 0],
    clamp,
  );
  const outK = interpolate(frame, [DOOR.emerge, DOOR.emerge + 50], [0, 1], ease);
  const creep = interpolate(frame, DOOR.creep, [0, 1], ease);
  const bs = 0.78 + 0.3 * stew;
  const bx =
    lerp(HOUSE.door - 120, HOUSE.door + 10, outK) +
    (CAIN_DOOR_X - 90 - 252 * bs - (HOUSE.door + 10)) * creep;
  const stalking = frame > DOOR.creep[0] && frame < DOOR.creep[1];
  const by = GROUND - (stalking ? Math.abs(Math.sin(frame / 7)) * 5 : 0);
  const glance =
    frame > DOOR.glance[0] && frame < DOOR.glance[1] ? 1 : 0;
  const after = frame >= DOOR.rise[0];
  return (
    <Stage
      vig="k3"
      under={
        <Presence
          id="kp3"
          x={1100}
          o={interpolate(frame, [0, 60, 600, 700], [0, 0.35, 0.35, 0.1], clamp)}
          rays={false}
        />
      }
      over={
        <>
          <V
            from={DOOR.v1}
            dur={150}
            text="If thou doest well, shalt thou not be accepted?"
            r="GENESIS 4:7"
          />
          <V
            from={DOOR.v2}
            dur={200}
            text="and if thou doest not well, sin lieth at the door."
            r="GENESIS 4:7"
          />
          <V
            from={DOOR.v3}
            dur={200}
            text="And unto thee shall be his desire, and thou shalt rule over him."
            r="GENESIS 4:7"
          />
          <N from={DOOR.v3 + 210} dur={146} text="God warned him. Cain chose anyway." />
        </>
      }
    >
      <Cam s={1.25} fx={980} fy={640}>
        <Ground />
        {/* Warm window light spilling from the house */}
        <circle cx={410} cy={GROUND - 170} r={90} fill={G.amber} opacity={0.1} />
        <Tube c={CAIN} w={4} fill={G.bg} o={0.85}>
          {/* Walls and roof */}
          <path
            d={`M ${HOUSE.x0} ${GROUND} L ${HOUSE.x0} ${GROUND - HOUSE.wall} L ${HOUSE.x1} ${GROUND - HOUSE.wall} L ${HOUSE.x1} ${GROUND} M ${HOUSE.x0 - 40} ${GROUND - HOUSE.wall + 6} L ${(HOUSE.x0 + HOUSE.x1) / 2} ${GROUND - HOUSE.peak} L ${HOUSE.x1 + 40} ${GROUND - HOUSE.wall + 6}`}
          />
          {/* Window */}
          <rect x={365} y={GROUND - 210} width={90} height={80} rx={6} />
          <path d={`M 410 ${GROUND - 210} L 410 ${GROUND - 130}`} />
        </Tube>
        {/* The doorway: dark */}
        <Tube c={CAIN} w={4} fill="#000" o={0.9}>
          <path
            d={`M ${HOUSE.door - HOUSE.dw / 2} ${GROUND} L ${HOUSE.door - HOUSE.dw / 2} ${GROUND - HOUSE.dh + 30} Q ${HOUSE.door} ${GROUND - HOUSE.dh - 20} ${HOUSE.door + HOUSE.dw / 2} ${GROUND - HOUSE.dh + 30} L ${HOUSE.door + HOUSE.dw / 2} ${GROUND}`}
          />
        </Tube>
        {/* Eyes in the dark doorway */}
        {eyesO > 0 ? (
          <g opacity={eyesO}>
            <ellipse cx={HOUSE.door} cy={GROUND - 120} rx={46} ry={16} fill={G.pink} opacity={0.18} />
            <ellipse cx={HOUSE.door - 20} cy={GROUND - 120} rx={10} ry={3} fill="#ffd0ec" />
            <ellipse cx={HOUSE.door + 20} cy={GROUND - 120} rx={10} ry={3} fill="#ffd0ec" />
          </g>
        ) : null}
        <Beast
          x={bx}
          y={by}
          s={bs}
          o={outK}
          lift={0.15 * creep + 0.6 * rk}
          eye={1}
          t={frame}
        />
        <Cain
          x={CAIN_DOOR_X}
          p={{
            squat: 0.35 * (1 - rk),
            slump: 0.8 * (1 - rk) + 0.15,
            brow: 1,
            mouth: -1,
            lookX: after ? 1 : glance ? -0.9 : 0.3,
            lookY: after ? 0 : glance ? 0.3 : 0.8,
          }}
        />
      </Cam>
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 4 The field. The brothers walk out; Cain's anger rises; we cut away.
// When we come back, Abel lies still and his light goes out.
// ----------------------------------------------------------------------------
export const FIELD = {
  v: 20,
  stop: 210,
  arm: [250, 284] as [number, number],
  cut: 292,
  back: 330,
  flick: 352,
  out: 372,
  n: 368,
  look: [410, 490] as [number, number],
};
// Abel lying still on his back, eyes closed: drawn flat so his face stays
// the right way up (a rotated standing figure turns the eyes sideways).
const LyingAbel: React.FC<{ x: number; o: number }> = ({ x, o }) => {
  if (o <= 0.01) return null;
  const hx = x + 200;
  const hy = GROUND - 56;
  const by = GROUND - 34;
  return (
    <g opacity={o}>
      <Tube c={ABEL} w={5}>
        <path d={`M ${x + 70} ${GROUND - 22} L ${x - 30} ${GROUND - 20} L ${x - 34} ${GROUND - 40}`} />
        <path d={`M ${x + 70} ${GROUND - 44} L ${x - 20} ${GROUND - 46} L ${x - 24} ${GROUND - 66}`} />
        <path d={`M ${hx - 70} ${by - 20} Q ${x + 60} ${by - 4} ${x + 40} ${by + 8}`} />
      </Tube>
      <Tube c={ABEL} w={5} fill={G.bg}>
        <ellipse cx={x + 104} cy={by} rx={46} ry={31} />
      </Tube>
      <Tube c={G.skin} w={4} fill={G.bg}>
        <path d={`M ${x + 136} ${by - 26} L ${x + 136} ${by + 26} L ${x + 70} ${by + 34} L ${x + 76} ${by + 18} L ${x + 66} ${by + 6} L ${x + 76} ${by - 8} L ${x + 66} ${by - 22} Z`} />
      </Tube>
      <Tube c={ABEL} w={5} fill={G.bg}>
        <circle cx={hx} cy={hy} r={56} />
      </Tube>
      <Tube c={ABEL} w={4}>
        {/* Tuft, eyes gently closed, a still mouth */}
        <path d={`M ${hx + 6} ${hy - 55} Q ${hx + 14} ${hy - 74} ${hx + 26} ${hy - 66}`} />
        <path d={`M ${hx - 30} ${hy + 2} Q ${hx - 20} ${hy + 10} ${hx - 10} ${hy + 2} M ${hx + 10} ${hy + 2} Q ${hx + 20} ${hy + 10} ${hx + 30} ${hy + 2}`} />
        <path d={`M ${hx - 12} ${hy + 28} L ${hx + 12} ${hy + 28}`} />
      </Tube>
    </g>
  );
};
const ABEL_REST = 1120;
const CAIN_REST = 900;
const FieldScene: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= FIELD.cut && frame < FIELD.back) {
    return <AbsoluteFill style={{ background: "#000" }} />;
  }
  if (frame >= FIELD.back) {
    // Afterwards: Abel lies still. His light flickers once and goes out.
    const fade = fizzOff(frame, FIELD.out, "abel");
    const blip = frame >= FIELD.flick && frame < FIELD.flick + 4 ? 0.15 : 1;
    const lk = interpolate(frame, FIELD.look, [0, 1], clamp);
    const lookX =
      frame < FIELD.look[0] ? 0.8 : Math.sin(lk * Math.PI * 3) * 0.95;
    const glowO = interpolate(frame, [FIELD.out, FIELD.out + 30], [0.5, 0.18], clamp);
    return (
      <Stage
        vig="k4b"
        over={
          <N from={FIELD.n} dur={124} text="In anger, Cain killed his brother Abel." />
        }
      >
        <Cam s={1.2} fx={1000} fy={640}>
        <Ground x0={-40} x1={1960} />
        <Field x={300} />
        {/* Where Abel lies, the ground keeps a faint cyan glow */}
        <ellipse
          cx={ABEL_REST + 120}
          cy={GROUND}
          rx={160}
          ry={16}
          fill={ABEL}
          opacity={glowO}
        />
        <LyingAbel x={ABEL_REST} o={Math.max(0, fade) * blip} />
        <Beast
          x={CAIN_REST - 400}
          s={0.9}
          lift={0.6}
          o={interpolate(frame, [FIELD.look[0], FIELD.look[1]], [1, 0], clamp)}
          t={frame}
        />
        <Cain
          x={CAIN_REST}
          p={{
            arms: 0,
            slump: 0.5,
            brow: -0.8,
            mouth: -0.8,
            lookX,
            lookY: frame < FIELD.look[0] ? 0.9 : 0,
          }}
        />
        </Cam>
      </Stage>
    );
  }
  // Walking out into the field together, the shadow at Cain's heels.
  const wk = interpolate(frame, [0, FIELD.stop], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 2 });
  const walking = frame < FIELD.stop;
  const ax = lerp(640, ABEL_REST, wk);
  const cx = lerp(440, CAIN_REST, wk);
  const bob = (o: number) => (walking ? -Math.abs(Math.sin((frame + o) / 6)) * 5 : 0);
  const anger = interpolate(frame, [FIELD.stop, FIELD.arm[0]], [0, 1], clamp);
  const arm = interpolate(frame, FIELD.arm, [0, 1], ease);
  const push = interpolate(frame, [FIELD.stop, FIELD.cut], [0, 1], ease);
  return (
    <Stage
      vig="k4"
      over={
        <V
          from={FIELD.v}
          dur={200}
          text="And Cain talked with Abel his brother: and it came to pass, when they were in the field,"
          r="GENESIS 4:8"
        />
      }
    >
      {/* A slow push-in as Cain's anger rises. */}
      <Cam s={1.2 + 0.2 * push} fx={lerp(900, 1010, push)} fy={640 + 30 * push}>
        <Ground x0={-200} x1={2200} />
        <Field x={300} />
        <Beast
          x={cx - 390 + 90 * arm}
          y={GROUND + bob(5)}
          s={0.75 + 0.25 * anger}
          lift={0.3 + 0.7 * arm}
          o={interpolate(frame, [0, 30], [0.85, 1], clamp)}
          t={frame}
        />
        <Cain
          x={cx + 60 * arm}
          y={GROUND + bob(0)}
          p={{
            lookX: 0.8,
            brow: 1,
            mouth: -0.4 - 0.6 * anger,
            raiseR: arm,
            squat: 0.1 * arm,
          }}
        />
        <Abel
          x={ax}
          y={GROUND + bob(3)}
          p={{
            lookX: walking ? 0.6 : -0.8,
            mouth: walking ? 0.5 : 0.5 - 0.9 * arm,
            brow: -0.6 * arm,
          }}
        />
      </Cam>
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 5 Where is Abel thy brother?
// ----------------------------------------------------------------------------
export const Q = { v1: 30, turn: 150, big: 170, v3: 340, cry: 400 };
const Question: React.FC = () => {
  const frame = useCurrentFrame();
  const turned = frame >= Q.turn;
  const cry = frame >= Q.cry ? 0.5 + 0.5 * Math.sin((frame - Q.cry) / 7) : 0;
  const cryO = interpolate(
    frame,
    [Q.cry, Q.cry + 20, 580, 600],
    [0, 1, 1, 0],
    clamp,
  );
  return (
    <Stage
      vig="k5"
      under={
        <Presence id="kp5" o={interpolate(frame, [0, 40], [0, 0.55], clamp)} />
      }
      over={
        <>
          <V
            from={Q.v1}
            dur={120}
            text="Where is Abel thy brother?"
            r="GENESIS 4:9"
            rate={7}
          />
          <CV
            from={Q.big}
            dur={150}
            text="Am I my brother's keeper?"
            r="GENESIS 4:9"
            big
            top={170}
            rate={8}
          />
          <V
            from={Q.v3}
            dur={250}
            text="What hast thou done? the voice of thy brother's blood crieth unto me from the ground."
            r="GENESIS 4:10"
          />
        </>
      }
    >
      <Cam s={1.3} fx={1000} fy={650}>
        <Ground />
        <Field x={480} o={0.5} />
        {/* Where Abel fell: the ground still glows, faintly, cyan. */}
        {cryO > 0 ? (
          <g opacity={cryO}>
            <ellipse
              cx={1220}
              cy={GROUND}
              rx={90 + cry * 30}
              ry={12 + cry * 4}
              fill={ABEL}
              opacity={0.18}
            />
            <Tube c={ABEL} w={3} o={0.4 + 0.5 * cry}>
              <path d={`M 1170 ${GROUND - 2} L 1270 ${GROUND - 2}`} />
            </Tube>
          </g>
        ) : null}
        <Cain
          x={880}
          p={{
            brow: turned ? 1 : -0.4,
            mouth: turned ? -0.6 : -0.3,
            lookX: turned ? -1 : 0.2,
            lookY: turned ? 0.3 : -0.8,
            slump: frame > Q.v3 ? 0.6 : 0.2,
          }}
        />
        
      </Cam>
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 6 Mercy: the mark
// ----------------------------------------------------------------------------
export const MERCY = { v1: 20, v2: 170, mark: 260, n: 380, look: 300 };
const Mercy: React.FC = () => {
  const frame = useCurrentFrame();
  const markO = flickerOn(frame, MERCY.mark, "mark");
  const look = interpolate(frame, [MERCY.look, MERCY.look + 30], [0, 1], ease);
  const pres = interpolate(
    frame,
    [0, 60, MERCY.v2, MERCY.mark, MERCY.mark + 40],
    [0.1, 0.2, 0.4, 0.7, 0.45],
    clamp,
  );
  return (
    <Stage
      vig="k6"
      under={<Presence id="kp6" o={pres} x={900} />}
      over={
        <>
          <CV
            from={MERCY.v1}
            dur={140}
            text="every one that findeth me shall slay me."
            r="GENESIS 4:14"
          />
          <V
            from={MERCY.v2}
            dur={200}
            text="And the LORD set a mark upon Cain, lest any finding him should kill him."
            r="GENESIS 4:15"
          />
          <N from={MERCY.n} dur={150} text="Even then, God protected him." />
        </>
      }
    >
      <Ground />
      <Cain
        x={900}
        s={0.8}
        mark={markO}
        p={{
          squat: 0.55 * (1 - look * 0.4),
          slump: 0.8 * (1 - look),
          brow: -1 + 0.6 * look,
          mouth: -1 + 0.8 * look,
          lookY: frame < MERCY.look ? 0.9 : -0.9,
          lookX: frame < 120 ? Math.sin(frame / 6) * 0.8 : 0,
        }}
      />
      
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 7 Seth, and people begin to call on the LORD
// ----------------------------------------------------------------------------
export const SETH = {
  v1: 30,
  baby: 20,
  pull: [320, 420] as [number, number],
  lights: 370,
  v2: 380,
};
// Families across the land, each with a light, and a thread of light rising
// as they call on the LORD. None stand where Adam and Eve are.
// Houses are drawn bigger than the people (a person comes up to the eaves),
// so the scale reads at a glance.
const HOME_XS = [-500, -90, 320, 1500, 1910, 2320];
const HOMES = HOME_XS.map((x, i) => ({
  x: x + (random(`hx${i}`) - 0.5) * 40,
  at: SETH.lights + 10 + (i % 2 ? 60 : 0) + random(`ht${i}`) * 110,
  c: [G.gold, G.amber, G.seth, G.eve, G.mint][i % 5],
}));
const Seth: React.FC = () => {
  const frame = useCurrentFrame();
  const pk = interpolate(frame, SETH.pull, [0, 1], ease);
  const sc = 1 - 0.35 * pk;
  const yrs = interpolate(frame, [0, 70], [26, 130], {
    ...clamp,
    easing: (t) => 1 - (1 - t) ** 3,
  });
  const pop = interpolate(frame, [70, 78, 90], [0, 1, 0], clamp);
  const babyO = flickerOn(frame, SETH.baby, "seth");
  return (
    <Stage
      vig="k7"
      under={
        <Presence
          id="kp7"
          o={interpolate(frame, [0, 60], [0.1, 0.3], clamp)}
          rays={false}
        />
      }
      over={
        <>
          <Years
            value={yrs}
            pop={pop}
            o={interpolate(frame, [0, 10, 610, 640], [0, 1, 1, 0], clamp)}
          />
          <V
            from={SETH.v1}
            dur={230}
            text="For God, said she, hath appointed me another seed instead of Abel,"
            r="GENESIS 4:25"
          />
          <N from={SETH.v1 + 232} dur={116} text="A new son. A new beginning." />
          <V
            from={SETH.v2}
            dur={260}
            text="then began men to call upon the name of the LORD."
            r="GENESIS 4:26"
            rate={6}
          />
        </>
      }
    >
      <Cam s={sc} fx={960} fy={lerp(620, 700, pk)}>
        <Ground x0={-1000} x1={2900} />
        {HOMES.map((h, i) => {
          const o = flickerOn(frame, h.at, `home${i}`);
          if (o <= 0) return null;
          const rise = frame > h.at + 20 ? 1 : 0;
          return (
            <g
              key={i}
              opacity={o}
              transform={`translate(${h.x} ${GROUND})`}
            >
              <circle cx={0} cy={-150} r={250} fill={h.c} opacity={0.1} />
              {/* Prayers: small warm lights rising from each home */}
              {rise > 0
                ? [0, 1, 2].map((m) => {
                    const ph = ((frame - h.at - 20 + m * 30) % 90) / 90;
                    if (frame - h.at - 20 + m * 30 < 0) return null;
                    return (
                      <circle
                        key={m}
                        cx={Math.sin(ph * 6 + i + m) * 14}
                        cy={-420 - ph * 380}
                        r={7}
                        fill={G.gold}
                        opacity={Math.sin(ph * Math.PI) * 0.9}
                      />
                    );
                  })
                : null}
              <Tube c={h.c} w={5} fill={G.bg}>
                <path d="M -175 0 L -175 -250 L 0 -410 L 175 -250 L 175 0 Z" />
                <path d="M -38 0 L -38 -138 Q 0 -166 38 -138 L 38 0" />
                <rect x={78} y={-200} width={60} height={54} rx={5} />
              </Tube>
              {/* Warm light inside: in the window and the doorway */}
              <rect x={83} y={-195} width={50} height={44} fill="#fff3c8" opacity={0.55} />
              <path d="M -31 -2 L -31 -132 Q 0 -156 31 -132 L 31 -2 Z" fill="#ffd98a" opacity={0.28} />
            </g>
          );
        })}
        <Person
          x={860}
          y={GROUND}
          c={G.adam}
          hair="short"
          beard
          seed="adam"
          clothes="skins"
          p={{ mouth: 0.8, lookX: 0.7, lookY: 0.5, slump: 0.2 }}
        />
        <Person
          x={1030}
          y={GROUND}
          c={G.eve}
          hair="long"
          seed="eve"
          clothes="skins"
          p={{ mouth: 1, lookX: -0.4, lookY: 0.9, arms: 0.28 }}
        />
        {/* Seth, held: a small swaddled bundle */}
        <g
          opacity={babyO}
          transform={`translate(1030 ${GROUND - 128}) rotate(-12)`}
        >
          <circle cx={0} cy={0} r={60} fill={G.seth} opacity={0.12} />
          <Tube c={G.seth} w={4} fill={G.bg}>
            <ellipse cx={8} cy={0} rx={42} ry={22} />
            <circle cx={-34} cy={-4} r={17} />
          </Tube>
          <circle cx={-39} cy={-7} r={2.6} fill={G.seth} />
          <circle cx={-30} cy={-7} r={2.6} fill={G.seth} />
          <Tube c={G.seth} w={2.5}>
            <path d="M -39 1 Q -34 5 -29 1" />
          </Tube>
        </g>
        
      </Cam>
    </Stage>
  );
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Title: React.FC = () => (
  <NeonTitle
    word="KEEPER."
    line1="Yes. You are your brother's keeper."
    line2="Genesis 4"
  />
);

const SCENES: Record<Key, React.FC> = {
  brothers: Brothers,
  offerings: Offerings,
  door: Door,
  field: FieldScene,
  question: Question,
  mercy: Mercy,
  seth: Seth,
  title: Title,
};
export const KEEP_SCENES = SCENES;
const T = KEEP_T;

export const Keeper: React.FC = () => (
  <LookContext.Provider value={CHANNEL_LOOK}>
    <AbsoluteFill style={{ background: "#000" }}>
      {ORDER.map((k, i) => {
        const S = SCENES[k];
        return (
          <Sequence
            key={k}
            from={T[k]}
            durationInFrames={D[k]}
            name={`${i + 1} ${k}`}
          >
            <S />
          </Sequence>
        );
      })}
      <Letterbox />

      {/* Beds */}
      <Bed
        src="neonhum"
        from={0}
        to={T.field + FIELD.out}
        vol={0.1}
        fadeIn={20}
        fadeOut={4}
      />
      <Bed
        src="fieldday"
        from={0}
        to={T.door + 40}
        vol={0.4}
        fadeIn={20}
        fadeOut={40}
      />
      <Bed
        src="holy"
        from={T.offerings + OFF.beam - 20}
        to={T.offerings + OFF.fall}
        vol={0.35}
        fadeIn={30}
        fadeOut={40}
      />
      <Bed
        src="drone"
        from={T.offerings + OFF.fall}
        to={T.field + FIELD.cut}
        vol={0.14}
        fadeIn={60}
        fadeOut={20}
      />
      <Bed
        src="dusk"
        from={T.door}
        to={T.field + 20}
        vol={0.3}
        fadeIn={40}
        fadeOut={20}
      />
      <Bed
        src="fieldday"
        from={T.field}
        to={T.field + FIELD.cut}
        vol={0.3}
        fadeIn={20}
        fadeOut={10}
      />
      {/* After the light goes out: silence. Then the question. */}
      <Bed
        src="dusk"
        from={T.question}
        to={T.mercy + 30}
        vol={0.32}
        fadeIn={40}
        fadeOut={30}
      />
      <Bed
        src="neonhum"
        from={T.question}
        to={T.title}
        vol={0.08}
        fadeIn={60}
        fadeOut={30}
      />
      <Bed
        src="holy"
        from={T.mercy + MERCY.v2 - 20}
        to={T.title + TITLE_DUR - 4}
        vol={0.36}
        fadeIn={60}
        fadeOut={90}
      />

      {/* God's word: a shimmer only where God speaks or gives */}
      <Sfx src="shimmer2" at={T.offerings + OFF.v3} vol={0.28} />
      <Sfx src="shimmer1" at={T.door + DOOR.v1} vol={0.28} />
      <Sfx src="shimmer3" at={T.mercy + MERCY.v2} vol={0.28} />
      <Sfx src="shimmer4" at={T.seth + SETH.v2} vol={0.28} />

      {/* 1 Brothers: each son his own note */}
      <Sfx src="pluck1" at={BRO.cain} vol={0.45} />
      <Sfx src="pluck5" at={BRO.abel} vol={0.45} />
      <Sfx src="tick" at={BRO.grow[0] + 30} vol={0.25} />
      <Sfx src="grow" at={BRO.grow[0] + 120} vol={0.3} />
      <Sfx src="bleat" at={BRO.grow[0] + 190} vol={0.45} />
      <Sfx src="bell3" at={BRO.tags} vol={0.25} />
      <Sfx src="bell5" at={BRO.tags + 20} vol={0.25} />

      {/* 2 Offerings */}
      <Sfx src="pluck3" at={T.offerings + 30} vol={0.35} />
      <Sfx src="bleat" at={T.offerings + OFF.v2 + 26} vol={0.4} />
      <Sfx src="light" at={T.offerings + OFF.beam - 4} vol={0.5} />
      <Sfx src="sorrow" at={T.offerings + OFF.fall} vol={0.45} />

      {/* 3 The door: a heartbeat that builds */}
      {DOOR.stew.map((f, i) => (
        <Sfx key={`h${i}`} src="heart" at={T.door + f} vol={0.4 + i * 0.1} />
      ))}
      <Sfx src="hiss" at={T.door + DOOR.eyes + 6} vol={0.35} />
      <Sfx src="tension" at={T.door + DOOR.rise[0] - 40} vol={0.3} />

      {/* 4 The field: footsteps, rising tension, a cut to black on one
          dull thud, then a single fizz as Abel's light goes out */}
      <Sfx src="steps" at={T.field + 10} vol={0.3} />
      <Sfx src="steps" at={T.field + 110} vol={0.24} />
      <Sfx src="tension" at={T.field + FIELD.stop} vol={0.32} />
      <Sfx src="thud" at={T.field + FIELD.cut} vol={0.55} />
      <Sfx src="blip" at={T.field + FIELD.flick} vol={0.3} />
      <Sfx src="fizz" at={T.field + FIELD.out} vol={0.75} />

      {/* 5 The question */}
      <Sfx src="swell" at={T.question + Q.v1 - 20} vol={0.35} />
      <Sfx src="heart" at={T.question + Q.cry} vol={0.5} />

      {/* 6 Mercy */}
      <Sfx src="chime" at={T.mercy + MERCY.mark} vol={0.5} />
      <Sfx src="dawn" at={T.mercy + MERCY.look} vol={0.35} />

      {/* 7 Seth: a baby, then homes light up across the land, climbing a bell scale */}
      <Sfx src="tick" at={T.seth + 10} vol={0.3} />
      <Sfx src="pluck5" at={T.seth + SETH.baby} vol={0.35} />
      {[...HOMES]
        .sort((p, q) => p.at - q.at)
        .map((h, i) => (
        <Sfx
          key={`hm${i}`}
          src={`bell${Math.min(8, i + 1)}`}
          at={T.seth + Math.floor(h.at)}
          vol={0.22}
        />
      ))}
      <Sfx src="bloom" at={T.seth + SETH.v2 + 60} vol={0.4} />
      <Sfx src="swell" at={T.title - 70} vol={0.3} />

      {/* Title */}
      <TitleSounds word="KEEPER." at={T.title} />
    </AbsoluteFill>
  </LookContext.Provider>
);
