import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { NarratorLine, ShadowLine, SpeedLines } from "../../film/Overlays";
import { fontFamily } from "../../film/theme";
import {
  C,
  clamp,
  fizzOff,
  fmt,
  Footnote,
  Glow,
  Hud,
  neon,
  ShadowSpark,
  shake,
  Spark,
  Tag,
  TopShade,
  Tube,
} from "../neon";

// ----------------------------------------------------------------------------
// The Sun's core: a hot soup of nuclei (+) and electrons.
// ----------------------------------------------------------------------------
export const CoreField: React.FC<{
  seed: string;
  heat?: number;
  scrollY?: number;
  o?: number;
  n?: number;
}> = ({ seed, heat = 1, scrollY = 0, o = 1, n = 64 }) => {
  const frame = useCurrentFrame();
  const span = 1260;
  const nuclei = new Array(n).fill(0).map((_, i) => {
    const depth = 0.55 + random(`${seed}nd${i}`) * 0.45;
    const x0 = random(`${seed}nx${i}`) * 1920;
    const y0 = random(`${seed}ny${i}`) * span;
    const jx =
      heat *
      (Math.sin(frame * 0.9 + i * 1.3) * 5 + Math.sin(frame * 1.7 + i) * 3);
    const jy =
      heat *
      (Math.cos(frame * 1.1 + i * 0.7) * 5 + Math.sin(frame * 2.3 + i * 2) * 2);
    const y = ((((y0 + scrollY * depth) % span) + span) % span) - 90;
    return {
      x: x0 + jx + Math.sin(frame * 0.012 + i) * 24,
      y: y + jy,
      r: 9 + random(`${seed}nr${i}`) * 6,
      depth,
    };
  });
  const electrons = new Array(Math.round(n * 1.3)).fill(0).map((_, i) => {
    const depth = 0.5 + random(`${seed}ed${i}`) * 0.5;
    const y0 = random(`${seed}ey${i}`) * span;
    const y = ((((y0 + scrollY * depth) % span) + span) % span) - 90;
    return {
      x:
        random(`${seed}ex${i}`) * 1920 +
        heat * Math.sin(frame * 2.1 + i * 3) * 9,
      y: y + heat * Math.cos(frame * 2.6 + i) * 9,
    };
  });
  return (
    <g opacity={o}>
      <Tube c={C.amber} w={3}>
        {nuclei.map((p, i) => (
          <g key={i} opacity={0.45 + p.depth * 0.5}>
            <circle cx={p.x} cy={p.y} r={p.r} />
            <path
              d={`M ${p.x - p.r * 0.45} ${p.y} L ${p.x + p.r * 0.45} ${p.y} M ${p.x} ${p.y - p.r * 0.45} L ${p.x} ${p.y + p.r * 0.45}`}
            />
          </g>
        ))}
      </Tube>
      {electrons.map((e, i) => (
        <circle
          key={i}
          cx={e.x}
          cy={e.y}
          r={2.6}
          fill={C.cyan}
          opacity={0.75}
        />
      ))}
    </g>
  );
};

const CoreBackdrop: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <>
    <defs>
      <radialGradient id="coreHaze" cx="50%" cy="50%" r="70%">
        <stop offset="0%" stopColor="#3a1d06" stopOpacity={1} />
        <stop offset="100%" stopColor="#0c0503" stopOpacity={1} />
      </radialGradient>
    </defs>
    <rect
      x={0}
      y={0}
      width={1920}
      height={1080}
      fill="url(#coreHaze)"
      opacity={glow}
    />
  </>
);

// ----------------------------------------------------------------------------
// Random walk helper: light moves at a constant speed between hits.
// ----------------------------------------------------------------------------
export type V = { x: number; y: number; f: number };
type Bounds = { x0: number; x1: number; y0: number; y1: number };

export const makeWalk = (
  seed: string,
  start: { x: number; y: number },
  f0: number,
  fEnd: number,
  speed: number,
  b: Bounds,
  firstAngle?: number,
  minD = 60,
  maxD = 150,
): V[] => {
  const v: V[] = [{ ...start, f: f0 }];
  let { x, y } = start;
  let f = f0;
  let i = 0;
  while (f < fEnd) {
    const a =
      i === 0 && firstAngle !== undefined
        ? firstAngle
        : random(`${seed}a${i}`) * Math.PI * 2;
    const d =
      i === 0 && firstAngle !== undefined
        ? 75
        : minD + random(`${seed}d${i}`) * (maxD - minD);
    let nx = x + Math.cos(a) * d;
    let ny = y + Math.sin(a) * d;
    if (nx < b.x0) nx = 2 * b.x0 - nx;
    if (nx > b.x1) nx = 2 * b.x1 - nx;
    if (ny < b.y0) ny = 2 * b.y0 - ny;
    if (ny > b.y1) ny = 2 * b.y1 - ny;
    f += Math.hypot(nx - x, ny - y) / speed;
    x = nx;
    y = ny;
    v.push({ x, y, f });
    i++;
  }
  return v;
};

export const walkAt = (v: V[], frame: number) => {
  if (frame <= v[0].f)
    return { x: v[0].x, y: v[0].y, angle: 0, k: 0, since: 99 };
  let k = 0;
  while (k < v.length - 2 && v[k + 1].f <= frame) k++;
  const a = v[k];
  const b = v[k + 1];
  const t = Math.min(1, (frame - a.f) / (b.f - a.f));
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    angle: Math.atan2(b.y - a.y, b.x - a.x),
    k,
    since: frame - a.f,
  };
};

const WalkTrail: React.FC<{ v: V[]; frame: number; keep?: number }> = ({
  v,
  frame,
  keep = 12,
}) => {
  const p = walkAt(v, frame);
  if (frame <= v[0].f) return null;
  const pts = [
    ...v.slice(Math.max(0, p.k - keep), p.k + 1),
    { x: p.x, y: p.y, f: frame },
  ];
  return (
    <g>
      {pts.slice(1).map((q, j) => {
        const age = pts.length - 2 - j;
        return (
          <Tube key={j} c={C.mint} w={2.4} o={0.6 * (1 - age / (keep + 1))}>
            <line x1={pts[j].x} y1={pts[j].y} x2={q.x} y2={q.y} />
          </Tube>
        );
      })}
      {v.slice(1, p.k + 1).map((q, j) => {
        const t = frame - q.f;
        if (t < 0 || t > 12) return null;
        return (
          <circle
            key={`h${j}`}
            cx={q.x}
            cy={q.y}
            r={8 + t * 2.4}
            fill="none"
            stroke={C.amber}
            strokeWidth={3}
            opacity={1 - t / 12}
          />
        );
      })}
    </g>
  );
};

// Pip's face settings over a scene, keyed by frame.
const faceAt = (
  frame: number,
  keys: [number, { brow: number; mouth: number; blink?: number }][],
) => {
  const fs = keys.map((k) => k[0]);
  const pick = (key: "brow" | "mouth" | "blink") =>
    interpolate(
      frame,
      fs,
      keys.map((k) => k[1][key] ?? 0),
      clamp,
    );
  return { brow: pick("brow"), mouth: pick("mouth"), blink: pick("blink") };
};

// ----------------------------------------------------------------------------
// Scene 4: birth (12 s)
// ----------------------------------------------------------------------------
export const BIRTH_DUR = 360;
export const BIRTH_SFX = {
  fuse: 110,
  born: 118,
  open: 150,
  smile: 205,
  tag: 214,
};

export const CoreBirth: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const approach = interpolate(frame, [36, BIRTH_SFX.fuse], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const fused = frame >= BIRTH_SFX.fuse;
  const flash = interpolate(
    frame,
    [BIRTH_SFX.fuse, BIRTH_SFX.fuse + 3, BIRTH_SFX.fuse + 24],
    [0, 1, 0],
    clamp,
  );
  const ring = interpolate(
    frame,
    [BIRTH_SFX.fuse, BIRTH_SFX.fuse + 34],
    [0, 1],
    clamp,
  );
  const pr =
    spring({
      frame: frame - BIRTH_SFX.born,
      fps,
      config: { damping: 11, stiffness: 120 },
    }) * 46;
  const blink =
    frame < BIRTH_SFX.open
      ? 1
      : Math.max(
          interpolate(
            frame,
            [BIRTH_SFX.open, BIRTH_SFX.open + 6],
            [1, 0],
            clamp,
          ),
          interpolate(frame, [262, 265, 270], [0, 1, 0], clamp),
        );
  const lookX = interpolate(
    frame,
    [162, 172, 186, 196, 206],
    [0, -1, -1, 1, 0],
    clamp,
  );
  const mouth = interpolate(
    frame,
    [BIRTH_SFX.smile, BIRTH_SFX.smile + 8],
    [0.05, 0.95],
    { ...clamp, easing: Easing.out(Easing.back(2)) },
  );
  const brow = interpolate(
    frame,
    [BIRTH_SFX.open, BIRTH_SFX.open + 10],
    [0, -0.55],
    clamp,
  );
  const he = interpolate(
    frame,
    [BIRTH_SFX.fuse, BIRTH_SFX.fuse + 120],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) },
  );
  const cam = interpolate(frame, [120, BIRTH_DUR], [1, 1.13], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });
  const bob = Math.sin(frame / 12) * 5;
  const p1x = interpolate(approach, [0, 1], [560, 946]);
  const p2x = interpolate(approach, [0, 1], [1360, 974]);
  const jit = (1 - approach) * 6;

  return (
    <AbsoluteFill
      style={{
        background: "#0c0503",
        translate: shake(frame, BIRTH_SFX.fuse, 14, 16),
      }}
    >
      <svg width={1920} height={1080}>
        <defs>
          <Glow />
          <radialGradient id="flashG">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={1} />
            <stop offset="35%" stopColor="#fff1c8" stopOpacity={0.7} />
            <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
          </radialGradient>
        </defs>
        <CoreBackdrop />
        <g filter="url(#glow)">
          <g
            transform={`translate(960 560) scale(${cam}) translate(-960 -560)`}
          >
            <CoreField seed="birth" heat={1} />
            {!fused ? (
              <Tube c="#fff0b8" w={4.5}>
                {[p1x, p2x].map((x, i) => {
                  const y = 560 + Math.sin(frame * 1.3 + i * 2) * jit;
                  return (
                    <g key={i}>
                      <circle cx={x} cy={y} r={18} />
                      <path
                        d={`M ${x - 8} ${y} L ${x + 8} ${y} M ${x} ${y - 8} L ${x} ${y + 8}`}
                      />
                    </g>
                  );
                })}
              </Tube>
            ) : null}
            {fused ? (
              <>
                <Tube c={C.amber} w={4} o={1 - ring}>
                  <circle cx={960} cy={560} r={30 + ring * 900} />
                </Tube>
                <Tube
                  c="#fff0b8"
                  w={4}
                  o={interpolate(
                    frame,
                    [BIRTH_SFX.fuse + 100, BIRTH_SFX.fuse + 140],
                    [1, 0.5],
                    clamp,
                  )}
                >
                  <g
                    transform={`translate(${960 - he * 520} ${560 + he * 300})`}
                  >
                    <circle cx={0} cy={0} r={24} />
                    <path d="M -15 0 L -3 0 M -9 -6 L -9 6 M 3 0 L 15 0 M 9 -6 L 9 6" />
                  </g>
                </Tube>
                <Spark
                  id="born"
                  x={960}
                  y={560 + bob}
                  r={pr}
                  angle={0}
                  trail={pr * 1.8}
                  wave={9}
                  amp={5}
                  phase={-frame * 1.3}
                  brow={brow}
                  mouth={mouth}
                  blink={blink}
                  lookX={lookX}
                />
              </>
            ) : null}
            <Tag
              x={990}
              y={520 + bob}
              dx={100}
              dy={-120}
              text="GAMMA RAY"
              sub="very high energy light"
              c={C.mint}
              o={neon(frame, BIRTH_SFX.tag, null, 3)}
            />
          </g>
          {flash > 0 ? (
            <circle
              cx={960}
              cy={560}
              r={200 + flash * 900}
              fill="url(#flashG)"
              opacity={flash}
            />
          ) : null}
        </g>
      </svg>
      <TopShade />
      <Sequence from={14} durationInFrames={92} layout="none">
        <NarratorLine text="Deep in the core, hydrogen fuses." />
      </Sequence>
      <Sequence from={226} durationInFrames={110} layout="none">
        <NarratorLine text="A spark of light is born." />
      </Sequence>
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------------------
// Scene 5: trapped (17 s)
// ----------------------------------------------------------------------------
export const TRAP_DUR = 510;
export const TRAP_LAUNCH = 58;
export const TRAP_SHADOW = 300;
export const TRAP_WALK = makeWalk(
  "trap",
  { x: 960, y: 560 },
  TRAP_LAUNCH,
  TRAP_DUR + 20,
  14,
  { x0: 380, x1: 1560, y0: 300, y1: 860 },
  0,
);
export const trapYears = (f: number) =>
  1000 * Math.pow(interpolate(f, [70, TRAP_DUR], [0, 1], clamp), 3);

export const Trapped: React.FC = () => {
  const frame = useCurrentFrame();
  const pre = frame < TRAP_LAUNCH;
  const p = walkAt(TRAP_WALK, frame);
  const squash =
    !pre && p.since < 5
      ? 0.38 * (1 - p.since / 5)
      : pre
        ? interpolate(frame, [46, 56, 58], [0, 0.25, -0.2], clamp)
        : 0;
  const face = faceAt(frame, [
    [0, { brow: -0.4, mouth: 0.6 }],
    [40, { brow: -0.4, mouth: 0.6 }],
    [46, { brow: 1, mouth: 0.1 }],
    [64, { brow: 1, mouth: 0.1 }],
    [68, { brow: -0.9, mouth: -0.2 }],
    [140, { brow: -0.9, mouth: -0.2 }],
    [150, { brow: 1, mouth: -0.5 }],
    [290, { brow: 1, mouth: -0.5 }],
    [310, { brow: -1, mouth: -0.6 }],
  ]);
  const lookX = pre
    ? interpolate(frame, [18, 26], [0, 1], clamp)
    : Math.cos(p.angle) * 0.6;
  const lookY = pre
    ? -0.4 * interpolate(frame, [18, 26], [0, 1], clamp)
    : Math.sin(p.angle) * 0.6;
  const x = pre ? 960 : p.x;
  const y = pre ? 560 + Math.sin(frame / 12) * 4 : p.y;
  const shadowIn = interpolate(frame, [TRAP_SHADOW, TRAP_SHADOW + 40], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const shadowR =
    interpolate(frame, [TRAP_SHADOW, TRAP_DUR], [150, 235], clamp) *
    (0.6 + 0.4 * shadowIn);
  const signO = neon(frame, 10, null, 9);
  const typeLabel = frame < 380 ? "GAMMA RAY" : "X-RAY";
  const cam = interpolate(frame, [TRAP_SHADOW, TRAP_DUR], [1, 1.06], clamp);

  return (
    <AbsoluteFill style={{ background: "#0c0503" }}>
      <svg width={1920} height={1080}>
        <defs>
          <Glow />
        </defs>
        <CoreBackdrop />
        <g filter="url(#glow)">
          <g
            transform={`translate(960 560) scale(${cam}) translate(-960 -560)`}
          >
            <CoreField seed="trap" heat={1.1} n={70} />
            {/* Sign: the surface is far away */}
            <g opacity={signO}>
              <Tube c={C.cyan} w={4} fill="rgba(0,0,0,0.6)">
                <rect x={1590} y={150} width={270} height={118} rx={14} />
              </Tube>
              <text
                x={1725}
                y={204}
                textAnchor="middle"
                fontFamily={fontFamily}
                fontWeight={700}
                fontSize={36}
                fill="#fff"
                letterSpacing={2}
              >
                SURFACE →
              </text>
              <text
                x={1725}
                y={246}
                textAnchor="middle"
                fontFamily={fontFamily}
                fontWeight={700}
                fontSize={26}
                fill={C.cyan}
                letterSpacing={2}
              >
                ~700,000 KM
              </text>
            </g>
            <ShadowSpark
              x={1430}
              y={interpolate(shadowIn, [0, 1], [760, 470])}
              r={shadowR}
              o={shadowIn * neon(frame, TRAP_SHADOW, null, 11)}
              mouth={-0.2 + 0.5 * Math.sin(frame / 10)}
            />
            <WalkTrail v={TRAP_WALK} frame={frame} />
            <Spark
              id="trap"
              x={x}
              y={y}
              r={38}
              angle={pre ? 0 : p.angle}
              trail={pre ? 50 : 70}
              wave={9}
              amp={5}
              phase={-frame * 1.3}
              brow={face.brow}
              mouth={face.mouth}
              blink={face.blink}
              lookX={lookX}
              lookY={lookY}
              squash={squash}
            />
          </g>
        </g>
      </svg>
      <TopShade />
      <Hud
        o={neon(frame, 70, null, 2)}
        rows={[
          { label: "YEARS TRAPPED", value: fmt(trapYears(frame)) },
          { label: "LIGHT TYPE", value: typeLabel, c: C.mint },
        ]}
      />
      <Sequence from={84} durationInFrames={110} layout="none">
        <NarratorLine text="Everything is packed too tight to pass." />
      </Sequence>
      <Sequence from={196} durationInFrames={280} layout="none">
        <Footnote text="*Each hit absorbs the light. It is re-emitted in a random direction." />
      </Sequence>
      <Sequence from={TRAP_SHADOW + 30} durationInFrames={112} layout="none">
        <ShadowLine text="You'll never get out." x={1000} y={170} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------------------
// Scene 6: meanwhile on Earth (22 s)
// ----------------------------------------------------------------------------
export const MONTAGE_DUR = 660;
export const MONTAGE_WALK = makeWalk(
  "mont",
  { x: 1180, y: 560 },
  0,
  MONTAGE_DUR + 20,
  24,
  { x0: 900, x1: 1760, y0: 300, y1: 860 },
);
export const MONTAGE_EVENTS = [30, 150, 270, 390, 510];
const montYears = (f: number) =>
  interpolate(
    f,
    [0, 30, 150, 270, 390, 510, 640],
    [1000, 110000, 120000, 158000, 165500, 169800, 169900],
    clamp,
  );

const PANEL = { x: 80, y: 335, w: 720, h: 500 };

const Walker: React.FC<{ x: number; y: number; t: number; s?: number }> = ({
  x,
  y,
  t,
  s = 1,
}) => {
  const sw = Math.sin(t * 0.35) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-78} r={13} />
      <path d="M 0 -64 L 0 -26" />
      <path d={`M 0 -26 L ${sw} 0 M 0 -26 L ${-sw} 0`} />
      <path d={`M 0 -54 L ${-sw * 0.8} -34 M 0 -54 L ${sw * 0.8} -34`} />
    </g>
  );
};

const EventArt: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  if (i === 0) {
    // Humans spread across the world
    return (
      <g>
        <Tube c={C.cyan} w={3}>
          <path d="M 130 690 Q 440 600 750 690" />
        </Tube>
        <Tube c={C.amber} w={3.5}>
          {[0, 1, 2].map((k) => {
            const px = 200 + k * 90 + t * 1.6;
            const py = 690 - 90 * Math.sin(((px - 130) / 620) * Math.PI) * 0.95;
            return <Walker key={k} x={px} y={py + 2} t={t + k * 7} s={0.85} />;
          })}
        </Tube>
        {new Array(10).fill(0).map((_, k) => {
          const px = 160 + k * 22 + t * 1.6 - 40;
          if (px < 140) return null;
          const py = 690 - 90 * Math.sin(((px - 130) / 620) * Math.PI) * 0.95;
          return (
            <circle
              key={k}
              cx={px}
              cy={py - 4}
              r={2.5}
              fill={C.amber}
              opacity={0.6}
            />
          );
        })}
      </g>
    );
  }
  if (i === 1) {
    // People paint cave walls
    const flame = 1 + 0.2 * Math.sin(t * 0.9) + 0.1 * Math.sin(t * 2.3);
    return (
      <g>
        <Tube c={C.cyan} w={3}>
          <path d="M 130 700 C 150 420 730 420 750 700" />
        </Tube>
        <Tube c={C.pink} w={3}>
          <ellipse cx={360} cy={560} rx={32} ry={38} />
          {[-24, -9, 6, 20].map((dx, k) => (
            <path
              key={k}
              d={`M ${360 + dx} ${528 + Math.abs(dx) * 0.3} L ${360 + dx * 1.3} ${470 + Math.abs(dx) * 0.6}`}
            />
          ))}
          <path d="M 330 572 L 298 548" />
          <path d="M 440 520 q 30 -24 60 0 q 30 24 60 0" opacity={0.8} />
        </Tube>
        <Tube c={C.amber} w={3.5}>
          <Walker x={590} y={698} t={0} s={0.9} />
          <path d="M 600 650 L 620 610" />
          <path
            d={`M 620 610 q ${-10 * flame} ${-20 * flame} 0 ${-34 * flame} q ${10 * flame} ${14 * flame} 0 ${34 * flame}`}
          />
        </Tube>
      </g>
    );
  }
  if (i === 2) {
    // The ice age ends
    const melt = Math.min(1, t / 100);
    return (
      <g>
        <Tube c={C.amber} w={3}>
          <circle cx={650} cy={470 - melt * 30} r={40} />
          {new Array(8).fill(0).map((_, k) => {
            const a = (k / 8) * Math.PI * 2 + t * 0.01;
            return (
              <line
                key={k}
                x1={650 + Math.cos(a) * 54}
                y1={470 - melt * 30 + Math.sin(a) * 54}
                x2={650 + Math.cos(a) * 70}
                y2={470 - melt * 30 + Math.sin(a) * 70}
              />
            );
          })}
        </Tube>
        <g
          transform={`translate(0 700) scale(1 ${1 - melt * 0.45}) translate(0 -700)`}
        >
          <Tube c={C.cyan} w={3}>
            <path d="M 140 700 L 200 560 L 260 600 L 330 500 L 410 590 L 470 530 L 540 700" />
          </Tube>
        </g>
        <Tube c={C.cyan} w={2.5}>
          {[0, 1, 2, 3].map((k) => {
            const ph = (t * 2.2 + k * 23) % 90;
            return (
              <path
                key={k}
                d={`M ${230 + k * 70} ${600 + ph} q -5 9 0 13 q 5 -4 0 -13`}
                opacity={1 - ph / 90}
              />
            );
          })}
          <path d="M 120 700 L 760 700" />
        </Tube>
      </g>
    );
  }
  if (i === 3) {
    // The Great Pyramid
    return (
      <g>
        <Tube c={C.amber} w={3}>
          <circle cx={640} cy={470} r={34} />
          <path d="M 120 700 L 760 700" />
        </Tube>
        <Tube c={C.amber} w={3.5}>
          <path d="M 200 700 L 380 470 L 560 700" />
          <path d="M 470 700 L 590 560 L 710 700" />
          {[560, 610, 655].map((y, k) => (
            <path
              key={k}
              d={`M ${380 - (y - 470) * 0.78} ${y} L ${380 + (y - 470) * 0.78} ${y}`}
              opacity={0.6}
            />
          ))}
        </Tube>
      </g>
    );
  }
  // The first photograph
  const flash = interpolate(t, [40, 43, 60], [0, 1, 0], clamp);
  const photo = interpolate(t, [50, 70], [0, 1], clamp);
  return (
    <g>
      <Tube c={C.cyan} w={3.5}>
        <rect x={190} y={500} width={150} height={110} rx={8} />
        <path d="M 340 520 L 400 505 L 400 605 L 340 590" />
        <circle cx={428} cy={555} r={26} />
        <path d="M 265 610 L 225 700 M 265 610 L 265 700 M 265 610 L 305 700" />
      </Tube>
      {flash > 0 ? (
        <circle
          cx={430}
          cy={555}
          r={30 + flash * 70}
          fill="#fff"
          opacity={flash * 0.8}
        />
      ) : null}
      <g
        opacity={photo}
        transform={`translate(${520} ${470}) rotate(${-6 + photo * 4})`}
      >
        <Tube c="#fff" w={3}>
          <rect x={0} y={0} width={190} height={150} rx={4} />
        </Tube>
        <Tube c={C.amber} w={2.5}>
          <path d="M 18 130 L 18 74 L 60 50 L 60 130 M 60 92 L 118 92 L 118 130 M 118 70 L 150 50 L 172 70 L 172 130" />
        </Tube>
      </g>
    </g>
  );
};

const EVENTS = [
  { when: "~60,000 YEARS AGO", what: "Humans spread across the world." },
  { when: "~50,000 YEARS AGO", what: "People paint cave walls." },
  { when: "~12,000 YEARS AGO", what: "The ice age ends." },
  { when: "~4,500 YEARS AGO", what: "The Great Pyramid is built." },
  { when: "~200 YEARS AGO", what: "The first photograph." },
];

export const Montage: React.FC = () => {
  const frame = useCurrentFrame();
  const p = walkAt(MONTAGE_WALK, frame);
  const squash = p.since < 3 ? 0.3 * (1 - p.since / 3) : 0;
  const face = faceAt(frame, [
    [0, { brow: 1, mouth: -0.5 }],
    [220, { brow: 1, mouth: -0.5 }],
    [236, { brow: 0, mouth: 0, blink: 0.5 }],
    [430, { brow: 0, mouth: 0, blink: 0.5 }],
    [446, { brow: -1, mouth: -0.7, blink: 0.2 }],
  ]);
  const ev = MONTAGE_EVENTS.filter((s) => frame >= s).length - 1;
  const evStart = ev >= 0 ? MONTAGE_EVENTS[ev] : 0;
  const evEnd = ev >= 0 ? (MONTAGE_EVENTS[ev + 1] ?? 632) - 6 : 0;
  const evO = ev >= 0 ? neon(frame, evStart, evEnd, ev) : 0;
  const panelO = neon(frame, 22, 626, 1);
  const shadowR = interpolate(frame, [0, MONTAGE_DUR], [235, 300], clamp);

  return (
    <AbsoluteFill style={{ background: "#0c0503" }}>
      <svg width={1920} height={1080}>
        <defs>
          <Glow />
        </defs>
        <CoreBackdrop />
        <g filter="url(#glow)">
          <CoreField seed="mont" heat={1.3} n={70} o={0.75} />
          <ShadowSpark
            x={1450}
            y={480 + Math.sin(frame / 20) * 10}
            r={shadowR}
            o={neon(frame, -20, null, 4)}
            mouth={-0.1 + 0.4 * Math.sin(frame / 12)}
          />
          <WalkTrail v={MONTAGE_WALK} frame={frame} keep={16} />
          <Spark
            id="mont"
            x={p.x}
            y={p.y}
            r={34}
            angle={p.angle}
            trail={64}
            wave={11}
            amp={5}
            phase={-frame * 1.3}
            brow={face.brow}
            mouth={face.mouth}
            blink={face.blink}
            lookX={Math.cos(p.angle) * 0.5}
            lookY={Math.sin(p.angle) * 0.5}
            squash={squash}
          />
          {/* Meanwhile on Earth panel */}
          <g opacity={panelO}>
            <Tube c={C.cyan} w={4} fill="rgba(2,6,12,0.86)">
              <rect
                x={PANEL.x}
                y={PANEL.y}
                width={PANEL.w}
                height={PANEL.h}
                rx={22}
              />
            </Tube>
            <text
              x={PANEL.x + 24}
              y={PANEL.y - 18}
              fontFamily={fontFamily}
              fontWeight={700}
              fontSize={24}
              letterSpacing={4}
              fill={C.cyan}
            >
              MEANWHILE, ON EARTH
            </text>
          </g>
          {ev >= 0 ? (
            <g opacity={evO * panelO}>
              <text
                x={PANEL.x + PANEL.w / 2}
                y={PANEL.y + 64}
                textAnchor="middle"
                fontFamily={fontFamily}
                fontWeight={700}
                fontSize={40}
                fill="#fff"
                letterSpacing={2}
              >
                {EVENTS[ev].when}
              </text>
              <g transform={`translate(0 ${PANEL.y - 300})`}>
                <EventArt i={ev} t={frame - evStart} />
              </g>
              <text
                x={PANEL.x + PANEL.w / 2}
                y={PANEL.y + PANEL.h - 34}
                textAnchor="middle"
                fontFamily={fontFamily}
                fontWeight={700}
                fontSize={32}
                fill={C.cyan}
              >
                {EVENTS[ev].what}
              </text>
            </g>
          ) : null}
        </g>
      </svg>
      <TopShade />
      <Hud
        rows={[
          { label: "YEARS TRAPPED", value: fmt(montYears(frame)) },
          { label: "LIGHT TYPE", value: "X-RAY", c: C.mint },
        ]}
      />
      <Sequence from={584} durationInFrames={72} layout="none">
        <ShadowLine text="Nobody is waiting for you." x={980} y={112} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------------------
// Scene 7: the Sun boils (13 s)
// ----------------------------------------------------------------------------
export const CONV_DUR = 390;
export const CONV_SFX = {
  bubble: 36,
  catch: 70,
  riser: 330,
  plops: [90, 128, 171, 214, 250, 287, 318, 349, 372],
};

const bubblePath = (cx: number, cy: number, r: number, t: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const rr =
      r + 8 * Math.sin(3 * a + t * 0.2) + 5 * Math.sin(5 * a - t * 0.13);
    pts.push(
      `${i ? "L" : "M"} ${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`,
    );
  }
  return pts.join(" ") + " Z";
};

export const Convection: React.FC = () => {
  const frame = useCurrentFrame();
  const scroll = interpolate(frame, [CONV_SFX.catch, CONV_DUR], [0, 2600], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const by = interpolate(
    frame,
    [CONV_SFX.bubble, CONV_SFX.catch],
    [1320, 600],
    { ...clamp, easing: Easing.out(Easing.quad) },
  );
  const caught = frame >= CONV_SFX.catch;
  const px = caught
    ? 960 + Math.sin(frame / 17) * 18
    : 960 + Math.sin(frame * 1.9) * 26;
  const py = caught
    ? 600 + Math.cos(frame / 13) * 12
    : 600 + Math.cos(frame * 2.3) * 22;
  const face = faceAt(frame, [
    [0, { brow: -1, mouth: -0.6, blink: 0.2 }],
    [CONV_SFX.catch - 6, { brow: -1, mouth: -0.6, blink: 0.2 }],
    [CONV_SFX.catch, { brow: -0.9, mouth: 0.5 }],
    [130, { brow: -0.9, mouth: 0.5 }],
    [140, { brow: -0.5, mouth: 0.95 }],
  ]);
  const shrink = interpolate(frame, [CONV_SFX.catch, 340], [300, 70], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const shadowO =
    frame > 200
      ? random(`sf${frame}`) < interpolate(frame, [200, 380], [0.1, 0.5], clamp)
        ? 0.25
        : 1
      : 1;
  const bandY = interpolate(frame, [292, CONV_DUR], [-300, 150], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });
  const flowO = neon(frame, 14, null, 2);

  return (
    <AbsoluteFill style={{ background: "#0c0503" }}>
      <svg width={1920} height={1080}>
        <defs>
          <Glow />
        </defs>
        <CoreBackdrop />
        <g filter="url(#glow)">
          <CoreField seed="conv" heat={1.2} scrollY={scroll} n={60} o={0.8} />
          {/* Convection cells: hot plasma rising and sinking */}
          <g opacity={flowO}>
            {[0, 1, 2].map((i) => {
              const cx = 380 + i * 580;
              const cy =
                ((((620 + scroll * 0.6 + i * 300) % 1400) + 1400) % 1400) - 160;
              return (
                <Tube
                  key={i}
                  c={C.amber}
                  w={3}
                  o={0.55}
                  dash="26 18"
                  dashOffset={(i % 2 ? 1 : -1) * frame * 3}
                >
                  <ellipse cx={cx} cy={cy} rx={300} ry={250} />
                  <ellipse cx={cx} cy={cy} rx={190} ry={150} />
                </Tube>
              );
            })}
          </g>
          {/* The surface arrives */}
          {bandY > -260 ? (
            <g>
              <rect
                x={0}
                y={-400}
                width={1920}
                height={bandY + 400 - 40}
                fill={C.bg}
              />
              <Tube c={C.amber} w={3.5}>
                {new Array(18).fill(0).map((_, i) => (
                  <path
                    key={i}
                    d={bubblePath(i * 118 - 20, bandY, 64, frame + i * 9)}
                  />
                ))}
              </Tube>
            </g>
          ) : null}
          <ShadowSpark
            x={1500}
            y={360 + Math.sin(frame / 15) * 10}
            r={shrink}
            o={shadowO}
            mouth={interpolate(
              frame,
              [CONV_SFX.catch, 160],
              [0.2, -0.8],
              clamp,
            )}
            brow={interpolate(frame, [CONV_SFX.catch, 160], [1, -0.6], clamp)}
          />
          {/* Rising plasma bubble carries Pip */}
          <Tube c={C.amber} w={5} fill="rgba(255,211,107,0.06)">
            <path
              d={bubblePath(
                960,
                caught ? 600 + Math.cos(frame / 13) * 8 : by,
                150,
                frame,
              )}
            />
          </Tube>
          <Spark
            id="conv"
            x={px}
            y={py}
            r={38}
            angle={-Math.PI / 2}
            trail={caught ? 40 : 60}
            wave={12}
            amp={5}
            phase={-frame * 1.2}
            brow={face.brow}
            mouth={face.mouth}
            blink={face.blink}
            lookY={caught ? -0.8 : 0}
          />
          <Tag
            x={830}
            y={520}
            dx={-130}
            dy={-160}
            text="CONVECTIVE ZONE"
            sub="hot plasma rises"
            c={C.amber}
            o={neon(frame, 140, 330, 6)}
          />
        </g>
      </svg>
      <TopShade />
      <Hud
        rows={[
          {
            label: "YEARS TRAPPED",
            value: fmt(
              interpolate(frame, [0, CONV_DUR], [169900, 169999], clamp),
            ),
          },
          { label: "LIGHT TYPE", value: "X-RAY", c: C.mint },
        ]}
      />
      <Sequence from={16} durationInFrames={104} layout="none">
        <NarratorLine text="Then the Sun begins to boil." />
      </Sequence>
      <Sequence from={150} durationInFrames={230} layout="none">
        <Footnote text="*Near the surface, rising plasma carries the energy, not light." />
      </Sequence>
      <Sequence from={176} durationInFrames={80} layout="none">
        <ShadowLine text="No... no..." x={1590} y={150} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------------------
// Scene 8: escape (8 s)
// ----------------------------------------------------------------------------
export const ESC_DUR = 240;
export const ESC_SFX = {
  pop: 24,
  burst: 30,
  fizz: 34,
  type: 62,
  pop2: 84,
  away: 206,
};

export const Escape: React.FC = () => {
  const frame = useCurrentFrame();
  const before = frame < ESC_SFX.burst;
  const flash = interpolate(
    frame,
    [ESC_SFX.burst, ESC_SFX.burst + 2, ESC_SFX.burst + 16],
    [0, 1, 0],
    clamp,
  );
  // Part A: pressing against the surface.
  const by = interpolate(frame, [0, 22], [640, 500], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const squashA = interpolate(frame, [12, 22, 28], [0, 0.35, -0.3], clamp);
  // Part B: free above the Sun.
  const launch = interpolate(
    frame,
    [ESC_SFX.burst, ESC_SFX.burst + 34],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) },
  );
  const bx = interpolate(frame, [ESC_SFX.away, ESC_DUR], [960, 2200], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const byB =
    interpolate(launch, [0, 1], [640, 400]) + Math.sin(frame / 14) * 8;
  const spin = interpolate(frame, [120, 150], [0, 360], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const angle = interpolate(
    frame,
    [ESC_SFX.away - 20, ESC_SFX.away],
    [-Math.PI / 2, 0],
    clamp,
  );
  const wave = interpolate(
    frame,
    [ESC_SFX.type, ESC_SFX.type + 20],
    [12, 60],
    clamp,
  );
  const amp = interpolate(
    frame,
    [ESC_SFX.type, ESC_SFX.type + 20],
    [5, 14],
    clamp,
  );
  const debris = new Array(14).fill(0).map((_, i) => {
    const a = random(`db${i}`) * Math.PI * 2;
    const t = Math.max(0, frame - ESC_SFX.fizz);
    const d = t * (4 + random(`dv${i}`) * 6);
    return {
      x: 1500 + Math.cos(a) * d,
      y: 780 + Math.sin(a) * d,
      o: Math.max(0, 1 - t / 26),
    };
  });

  return (
    <AbsoluteFill
      style={{
        background: before ? "#0c0503" : C.bg,
        translate: shake(frame, ESC_SFX.burst, 16, 18),
      }}
    >
      <svg width={1920} height={1080}>
        <defs>
          <Glow />
          <radialGradient id="limbGlow" cx="50%" cy="100%" r="80%">
            <stop offset="0%" stopColor={C.amber} stopOpacity={0.35} />
            <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
          </radialGradient>
        </defs>
        {before ? <CoreBackdrop /> : null}
        <g filter="url(#glow)">
          {before ? (
            <g>
              <CoreField seed="esc" heat={1.2} n={50} o={0.7} />
              <rect x={0} y={-10} width={1920} height={300} fill={C.bg} />
              <Tube c={C.amber} w={3.5}>
                {new Array(18).fill(0).map((_, i) => (
                  <path
                    key={i}
                    d={bubblePath(
                      i * 118 - 20,
                      300 +
                        (frame > 14 && i >= 7 && i <= 9
                          ? -(frame - 14) * 3
                          : 0),
                      64,
                      frame + i * 9,
                    )}
                  />
                ))}
              </Tube>
              <Tube c={C.amber} w={5} fill="rgba(255,211,107,0.06)">
                <path
                  d={bubblePath(
                    960,
                    by,
                    150 * (1 - Math.max(0, frame - 18) * 0.05),
                    frame,
                  )}
                />
              </Tube>
              <ShadowSpark x={1500} y={780} r={70} o={0.7} />
              <Spark
                id="escA"
                x={960}
                y={by}
                r={38}
                angle={-Math.PI / 2}
                trail={40}
                wave={12}
                amp={5}
                phase={-frame * 1.2}
                brow={1}
                mouth={0.2}
                squash={squashA}
                lookY={-1}
              />
            </g>
          ) : (
            <g>
              <rect
                x={0}
                y={500}
                width={1920}
                height={580}
                fill="url(#limbGlow)"
              />
              <Tube c={C.amber} w={8}>
                <circle cx={960} cy={2700} r={2020} />
              </Tube>
              <Tube c={C.amber} w={4}>
                {[-1, 1].map((s) => {
                  const h = 70 + 30 * Math.sin(frame / 20 + s);
                  return (
                    <path
                      key={s}
                      d={`M ${960 + s * 560 - 50} ${708} Q ${960 + s * 560} ${708 - h * 2.2} ${960 + s * 560 + 50} ${708}`}
                    />
                  );
                })}
              </Tube>
              {debris.map((d, i) => (
                <circle
                  key={i}
                  cx={d.x}
                  cy={d.y}
                  r={4}
                  fill={C.violet}
                  opacity={d.o}
                />
              ))}
              <g opacity={fizzOff(frame, ESC_SFX.fizz, 8)}>
                <ShadowSpark x={1500} y={780} r={70} />
              </g>
              <g transform={`rotate(${spin} ${bx} ${byB})`}>
                <Spark
                  id="escB"
                  x={bx}
                  y={byB}
                  r={44}
                  angle={angle}
                  trail={interpolate(launch, [0, 1], [40, 380])}
                  wave={wave}
                  amp={amp}
                  phase={-frame * 0.7}
                  brow={-0.7}
                  mouth={1}
                  lookY={-0.4}
                />
              </g>
              <Tag
                x={bx + 30}
                y={byB - 30}
                dx={110}
                dy={-110}
                text="VISIBLE LIGHT"
                sub="it left as sunlight"
                c={C.mint}
                o={neon(frame, ESC_SFX.type, ESC_SFX.away - 30, 3)}
              />
            </g>
          )}
        </g>
        {flash > 0 ? (
          <rect
            x={0}
            y={0}
            width={1920}
            height={1080}
            fill="#ffffff"
            opacity={flash}
          />
        ) : null}
      </svg>
      <TopShade />
      <Sequence from={ESC_SFX.burst} durationInFrames={26}>
        <SpeedLines cx={960} cy={480} />
      </Sequence>
      {frame >= 0 ? (
        <Hud
          pop={
            Math.sin(
              Math.PI *
                interpolate(
                  frame,
                  [ESC_SFX.pop2, ESC_SFX.pop2 + 14],
                  [0, 1],
                  clamp,
                ),
            ) * 0.9
          }
          rows={[
            {
              label: "YEARS TRAPPED",
              value: frame >= ESC_SFX.pop2 ? "~170,000" : "169,999",
            },
            {
              label: "LIGHT TYPE",
              value: frame >= ESC_SFX.type ? "VISIBLE LIGHT" : "X-RAY",
              c: C.mint,
            },
          ]}
        />
      ) : null}
      <Sequence from={100} durationInFrames={100} layout="none">
        <NarratorLine text="Free. After ~170,000 years." />
      </Sequence>
    </AbsoluteFill>
  );
};
