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
import { Hud, ShadowSpark, Tag } from "../older/neon";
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
  field: 390,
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
      beard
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
  emerge: 290,
  block: 330,
  v3: 420,
  stew: [290, 460, 620] as number[],
  rise: [660, 740] as [number, number],
};
const TENT = { x: 1160, w: 260, h: 300 };
const Crouch: React.FC<{ x: number; y: number; k: number; t: number }> = ({
  x,
  y,
  k,
  t,
}) => {
  if (k <= 0.01) return null;
  const s = 0.5 + 0.9 * k;
  const breathe = Math.sin(t / 10) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Tube c={G.violet} w={4 / s} fill="#000">
        <path
          d={`M -70 0 C -80 -50 -40 ${-80 - breathe} 10 ${-76 - breathe} C 50 -72 70 -40 66 0 Z`}
        />
        <path d="M -60 0 L -70 -14 M 56 0 L 66 -14" />
      </Tube>
      <ShadowSpark x={52} y={-86 - breathe} r={36} brow={1} mouth={-0.2} />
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
  const k = frame < DOOR.emerge ? 0 : 0.35 + 0.65 * stew;
  const rk = interpolate(frame, DOOR.rise, [0, 1], ease);
  const doorX = TENT.x - 20;
  return (
    <Stage
      vig="k3"
      under={
        <Presence
          id="kp3"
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
      <Cam s={1.35} fx={960} fy={650}>
        <Ground />
        {/* The tent, its door dark */}
        <Tube c={CAIN} w={4} fill={G.bg} o={0.8}>
          <path
            d={`M ${TENT.x - TENT.w / 2} ${GROUND} L ${TENT.x} ${GROUND - TENT.h} L ${TENT.x + TENT.w / 2} ${GROUND} Z`}
          />
        </Tube>
        <path
          d={`M ${doorX - 50} ${GROUND} L ${doorX} ${GROUND - 150} L ${doorX + 50} ${GROUND} Z`}
          fill="#000"
          stroke={G.violet}
          strokeWidth={2}
          opacity={0.9}
        />
        <Crouch x={doorX - 70} y={GROUND} k={k} t={frame} />
        <Cain
          x={720}
          p={{
            squat: 0.35 * (1 - rk),
            slump: 0.8 * (1 - rk) + 0.2,
            brow: 1,
            mouth: -1,
            lookX: frame < DOOR.rise[0] ? 0.3 : 1,
            lookY: frame < DOOR.rise[0] ? 0.8 : 0,
          }}
        />
        
      </Cam>
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 4 The field. We never see it. A light goes out.
// ----------------------------------------------------------------------------
export const FIELD = { v: 20, cut: 230, flick: 296, out: 318 };
const ease_ = (t: number) => t * t * (3 - 2 * t);
const FieldScene: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= FIELD.cut) {
    // Close-up: one cyan tube. It flickers once and goes out.
    const o = frame < FIELD.flick ? 1 : fizzOff(frame, FIELD.out, "abel");
    const blip = frame >= FIELD.flick && frame < FIELD.flick + 4 ? 0.15 : 1;
    return (
      <Stage vig="k4b">
        {/* Abel's face, close: his light flickers once and goes out. */}
        <g opacity={o * blip}>
          <Tube c={ABEL} w={12}>
            <circle cx={960} cy={560} r={230} />
            <path d="M 960 330 Q 944 270 990 262 Q 1022 262 1010 296" />
          </Tube>
          {/* Eyes gently closed; a still mouth. */}
          <Tube c={ABEL} w={9}>
            <path d="M 842 548 Q 870 562 898 548 M 1022 548 Q 1050 562 1078 548" />
            <path d="M 925 652 L 995 652" />
          </Tube>
        </g>
      </Stage>
    );
  }
  const wk = interpolate(frame, [0, FIELD.cut], [0, 1]);
  const x = 1000 - 240 * wk;
  const bob = (o: number) => -Math.abs(Math.sin((frame + o) / 6)) * 3;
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
      {/* A slow push-in as the brothers walk out into the field alone. */}
      <Cam
        s={0.55 + 0.3 * ease_(wk)}
        fx={960 + (x + 65 - 960) * ease_(wk)}
        fy={700 + 40 * ease_(wk)}
      >
        <Ground x0={-900} x1={2800} />
        <Field x={300} />
        <Cain
          x={x}
          s={0.62}
          p={{ lookX: 0.6, brow: 1, mouth: -0.4 }}
          y={GROUND + bob(0)}
        />
        <Abel
          x={x + 130}
          s={0.62}
          p={{ lookX: -0.6, mouth: 0.4 }}
          y={GROUND + bob(3)}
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
const HOMES = new Array(18)
  .fill(0)
  .map((_, i) => ({
    x: -440 + i * 170 + random(`hx${i}`) * 60,
    at: SETH.lights + 10 + random(`ht${i}`) * 170,
    c: [G.gold, G.amber, G.seth, G.eve, G.mint][i % 5],
  }))
  .filter((h) => h.x < 700 || h.x > 1250);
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
          const rise = interpolate(
            frame,
            [h.at + 20, h.at + 80],
            [0, 300],
            ease,
          );
          return (
            <g
              key={i}
              opacity={o}
              transform={`translate(${h.x} ${GROUND}) scale(1.5)`}
            >
              <circle cx={0} cy={-40} r={50} fill={h.c} opacity={0.14} />
              {rise > 1 ? (
                <Tube c={G.gold} w={2.5} o={0.55}>
                  <line
                    x1={0}
                    y1={-72}
                    x2={0}
                    y2={-72 - rise}
                    strokeDasharray="26 20"
                    strokeDashoffset={frame * 1.5}
                  />
                </Tube>
              ) : null}
              <Tube c={h.c} w={4} fill={G.bg}>
                <path d="M -30 0 L -30 -40 L 0 -66 L 30 -40 L 30 0 Z" />
              </Tube>
              <circle cx={0} cy={-26} r={7} fill="#fffbe8" />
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
        src="wind"
        from={0}
        to={T.door + 40}
        vol={0.3}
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
        src="night"
        from={T.door}
        to={T.field + FIELD.cut}
        vol={0.3}
        fadeIn={40}
        fadeOut={20}
      />
      <Bed
        src="wind"
        from={T.field}
        to={T.field + FIELD.cut}
        vol={0.35}
        fadeIn={20}
        fadeOut={10}
      />
      {/* After the light goes out: silence. Then the question. */}
      <Bed
        src="night"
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
      <Sfx src="hiss" at={T.door + DOOR.emerge + 4} vol={0.35} />
      <Sfx src="tension" at={T.door + DOOR.rise[0] - 40} vol={0.3} />

      {/* 4 The field: one fizz, then nothing at all */}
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
      {HOMES.filter((_, i) => i % 3 === 0)
        .sort((p, q) => p.at - q.at)
        .map((h, i) => (
        <Sfx
          key={`hm${i}`}
          src={`bell${Math.min(8, i + 1)}`}
          at={T.seth + Math.floor(h.at)}
          vol={0.26}
        />
      ))}
      <Sfx src="bloom" at={T.seth + SETH.v2 + 60} vol={0.4} />
      <Sfx src="swell" at={T.title - 70} vol={0.3} />

      {/* Title */}
      <TitleSounds word="KEEPER." at={T.title} />
    </AbsoluteFill>
  </LookContext.Provider>
);
