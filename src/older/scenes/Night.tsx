import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { Character, headOffset, Pose } from "../../film/Character";
import { NarratorLine } from "../../film/Overlays";
import { C, clamp, Glow, neon, Spark, Stars, Tube } from "../neon";

// ----------------------------------------------------------------------------
// The night world: a hill, a house, a tree, the Moon and the kid.
// ----------------------------------------------------------------------------
export const KID = { x: 700, y: 770, s: 0.78 };
export const MOON = { x: 1530, y: 250, r: 85 };

const kidPose = (frame: number, smile: number, blink: number): Pose => ({
  squat: 0,
  brow: -0.15 + 0.15 * smile,
  mouth: 0.25 + 0.65 * smile,
  arms: 0.08 + 0.04 * Math.sin(frame / 23),
  slump: 0,
  blink,
  breathe: Math.sin(frame / 14) * 2.2,
  lookX: 0.62,
  lookY: -0.85,
});

// Where the kid's right eye is on screen.
export const kidEye = (frame: number) => {
  const h = headOffset(kidPose(frame, 0, 0));
  return {
    x: KID.x + (h.x + 30 + 0.62 * 9) * KID.s,
    y: KID.y + (h.y + 8 - 0.85 * 9) * KID.s,
  };
};

type On = {
  ground: number;
  tree: number;
  house: number;
  window: number;
  moon: number;
  kid: number;
  stars: number;
};

export const NightWorld: React.FC<{
  on: On;
  off?: number | null;
  smile?: number;
  blink?: number;
  glint?: number;
  children?: React.ReactNode;
}> = ({ on, off = null, smile = 0, blink = 0, glint = 0, children }) => {
  const frame = useCurrentFrame();
  const o = (key: keyof On, seed: number) =>
    neon(frame, on[key], off === null ? null : off + seed * 2, seed);
  const pose = kidPose(frame, smile, blink);
  const h = headOffset(pose);
  const eye = kidEye(frame);
  const moonO = o("moon", 4);
  const winO = o("window", 3);
  const starsO =
    interpolate(frame, [on.stars, on.stars + 25], [0, 1], clamp) *
    (off === null ? 1 : interpolate(frame, [off, off + 14], [1, 0], clamp));

  return (
    <g>
      <defs>
        <radialGradient id="moonGlow">
          <stop offset="0%" stopColor={C.moon} stopOpacity={0.2} />
          <stop offset="30%" stopColor={C.moon} stopOpacity={0.08} />
          <stop offset="100%" stopColor={C.moon} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="winGlow">
          <stop offset="0%" stopColor={C.amber} stopOpacity={0.35} />
          <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
        </radialGradient>
      </defs>
      <Stars n={150} seed="night" o={starsO} maxY={700} />

      {/* Moon */}
      <circle
        cx={MOON.x}
        cy={MOON.y}
        r={520}
        fill="url(#moonGlow)"
        opacity={moonO}
      />
      <Tube c={C.moon} w={6} o={moonO} fill={C.bg}>
        <circle cx={MOON.x} cy={MOON.y} r={MOON.r} />
      </Tube>
      <Tube c={C.moon} w={3} o={moonO * 0.75}>
        <circle cx={MOON.x - 25} cy={MOON.y - 20} r={15} />
        <circle cx={MOON.x + 30} cy={MOON.y + 25} r={10} />
        <circle cx={MOON.x + 14} cy={MOON.y - 38} r={7} />
        <circle cx={MOON.x - 32} cy={MOON.y + 32} r={8} />
      </Tube>

      {/* Ground */}
      <Tube c={C.cyan} w={4} o={o("ground", 1)}>
        <path d="M -20 930 C 300 930 450 770 700 770 C 950 770 1100 880 1940 900" />
      </Tube>

      {/* Tree */}
      <Tube c={C.cyan} w={4} o={o("tree", 2)}>
        <path d="M 300 874 L 300 770" />
        <path d="M 300 800 L 272 772" />
        <path d="M 245 770 C 188 766 192 700 242 698 C 248 636 342 622 362 680 C 424 688 414 768 356 770 Z" />
      </Tube>

      {/* House */}
      <circle cx={1412} cy={810} r={230} fill="url(#winGlow)" opacity={winO} />
      <Tube c={C.cyan} w={4} o={o("house", 3)}>
        <path d="M 1360 864 L 1360 760 L 1520 760 L 1520 879" />
        <path d="M 1338 762 L 1440 680 L 1542 762" />
        <path d="M 1470 874 L 1470 816 L 1500 816 L 1500 876" />
      </Tube>
      <Tube c={C.amber} w={4} o={winO}>
        <rect x={1385} y={786} width={54} height={46} rx={3} />
        <path d="M 1412 786 L 1412 832 M 1385 809 L 1439 809" />
      </Tube>

      {/* The kid */}
      <g opacity={o("kid", 5)}>
        <g transform={`translate(${KID.x} ${KID.y}) scale(${KID.s})`}>
          <Character
            pose={pose}
            fill={C.bg}
            line={C.amber}
            feature={C.amber}
            lineWidth={5}
            outlineOnly
          />
          <Tube c={C.amber} w={4}>
            <path
              d={`M ${h.x - 8} ${h.y - 91} Q ${h.x + 2} ${h.y - 124} ${h.x + 22} ${h.y - 112} Q ${h.x + 30} ${h.y - 102} ${h.x + 16} ${h.y - 98}`}
            />
          </Tube>
        </g>
        {glint > 0 ? (
          <circle
            cx={eye.x + 2}
            cy={eye.y - 2}
            r={3.2}
            fill={C.mint}
            opacity={glint}
          />
        ) : null}
      </g>
      {children}
    </g>
  );
};

// ----------------------------------------------------------------------------
// Scene 1: the hook (9 s)
// ----------------------------------------------------------------------------
export const HOOK_DUR = 270;
export const HOOK_SFX = {
  on: [4, 10, 16, 22, 28, 36],
  spark: 150,
  arrive: 185,
  off: 236,
};

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const on = {
    stars: 0,
    ground: 4,
    tree: 10,
    house: 16,
    window: 22,
    moon: 28,
    kid: 36,
  };
  const eye = kidEye(frame);
  const t = interpolate(
    frame,
    [HOOK_SFX.spark, HOOK_SFX.arrive],
    [0, 1],
    clamp,
  ); // light: constant speed
  const sx = interpolate(t, [0, 1], [MOON.x - 60, eye.x]);
  const sy = interpolate(t, [0, 1], [MOON.y + 30, eye.y]);
  const angle = Math.atan2(eye.y - (MOON.y + 30), eye.x - (MOON.x - 60));
  const flash = interpolate(
    frame,
    [HOOK_SFX.arrive, HOOK_SFX.arrive + 3, HOOK_SFX.arrive + 18],
    [0, 1, 0],
    clamp,
  );
  const blink = interpolate(
    frame,
    [HOOK_SFX.arrive, HOOK_SFX.arrive + 3, HOOK_SFX.arrive + 8],
    [0, 1, 0],
    clamp,
  );
  const cam = interpolate(frame, [0, HOOK_DUR], [1, 1.09], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={1920} height={1080}>
        <defs>
          <Glow />
        </defs>
        <g filter="url(#glow)">
          <g
            transform={`translate(${KID.x} 515) scale(${cam}) translate(${-KID.x} -515)`}
          >
            <NightWorld on={on} off={HOOK_SFX.off} blink={blink}>
              {frame >= HOOK_SFX.spark && frame < HOOK_SFX.arrive ? (
                <Spark
                  id="hookspark"
                  x={sx}
                  y={sy}
                  r={7}
                  angle={angle}
                  trail={190}
                  wave={20}
                  amp={4}
                  phase={-frame * 0.9}
                  face={false}
                  halo={0.9}
                />
              ) : null}
              {flash > 0 ? (
                <circle
                  cx={eye.x}
                  cy={eye.y}
                  r={10 + 60 * (1 - flash)}
                  fill="none"
                  stroke={C.mint}
                  strokeWidth={4}
                  opacity={flash}
                />
              ) : null}
              {flash > 0 ? (
                <circle
                  cx={eye.x}
                  cy={eye.y}
                  r={26}
                  fill={C.mint}
                  opacity={flash * 0.6}
                />
              ) : null}
            </NightWorld>
          </g>
        </g>
      </svg>
      <Sequence from={42} durationInFrames={100} layout="none">
        <NarratorLine text="Tonight, moonlight will touch your eyes." />
      </Sequence>
      <Sequence from={192} durationInFrames={66} layout="none">
        <NarratorLine text="But this light has a secret." />
      </Sequence>
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------------------
// Scene 11: homecoming (12 s). Wide -> eye close-up -> wide.
// ----------------------------------------------------------------------------
export const HOME_DUR = 360;
export const HOME_CUT1 = 92;
export const HOME_CUT2 = 196;
export const HOME_ENTER = 176;

const EyeCloseUp: React.FC = () => {
  const frame = useCurrentFrame(); // local to the close-up
  const blink = interpolate(frame, [30, 33, 37], [0, 1, 0], clamp);
  const lidTop = 300 + 260 * blink;
  const lidBot = 780 - 220 * blink;
  const eyePath = `M 520 560 Q 960 ${lidTop} 1400 560 Q 960 ${lidBot} 520 560 Z`;
  const t = interpolate(frame, [8, HOME_ENTER - HOME_CUT1], [0, 1], clamp);
  const px = interpolate(t, [0, 1], [1760, 960]);
  const py = interpolate(t, [0, 1], [130, 560]);
  const pr = interpolate(t, [0, 0.75, 1], [62, 40, 6], clamp);
  const bloom = interpolate(
    frame,
    [
      HOME_ENTER - HOME_CUT1,
      HOME_ENTER - HOME_CUT1 + 5,
      HOME_ENTER - HOME_CUT1 + 20,
    ],
    [0, 1, 0.0],
    clamp,
  );
  const irisPulse = 1 + 0.015 * Math.sin(frame / 6);
  const cam = interpolate(frame, [0, 104], [1, 1.12], clamp);
  const angle = Math.atan2(560 - 130, 960 - 1760);

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={1920} height={1080}>
        <defs>
          <Glow />
          <clipPath id="eyeClip">
            <path d={eyePath} />
          </clipPath>
          <radialGradient id="bloom">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={1} />
            <stop offset="40%" stopColor={C.mint} stopOpacity={0.7} />
            <stop offset="100%" stopColor={C.mint} stopOpacity={0} />
          </radialGradient>
        </defs>
        <g filter="url(#glow)">
          <g
            transform={`translate(960 560) scale(${cam}) translate(-960 -560)`}
          >
            <g clipPath="url(#eyeClip)">
              <g
                transform={`translate(960 560) scale(${irisPulse}) translate(-960 -560)`}
              >
                <Tube c={C.cyan} w={6}>
                  <circle cx={960} cy={560} r={170} />
                </Tube>
                <Tube c={C.cyan} w={2.5} o={0.75}>
                  {new Array(28).fill(0).map((_, i) => {
                    const a = (i / 28) * Math.PI * 2;
                    const r1 = 84;
                    const r2 = i % 2 ? 150 : 128;
                    return (
                      <line
                        key={i}
                        x1={960 + Math.cos(a) * r1}
                        y1={560 + Math.sin(a) * r1}
                        x2={960 + Math.cos(a) * r2}
                        y2={560 + Math.sin(a) * r2}
                      />
                    );
                  })}
                </Tube>
                <circle cx={960} cy={560} r={76} fill="#000" />
                <Tube c={C.cyan} w={3}>
                  <circle cx={960} cy={560} r={76} />
                </Tube>
                {/* the Moon, reflected in the eye */}
                <Tube c={C.moon} w={3} o={0.9}>
                  <circle cx={1040} cy={490} r={18} />
                </Tube>
                <circle cx={918} cy={520} r={9} fill="#ffffff" opacity={0.85} />
              </g>
            </g>
            <Tube c={C.amber} w={7}>
              <path d={eyePath} />
            </Tube>
            <Tube c={C.amber} w={4}>
              {[0.18, 0.3, 0.42, 0.54, 0.66, 0.78].map((k, i) => {
                const x = 520 + 880 * k;
                const yTop = 560 + (lidTop - 560) * 2 * k * (1 - k);
                return (
                  <line
                    key={i}
                    x1={x}
                    y1={yTop}
                    x2={x + (k - 0.5) * 50}
                    y2={yTop - 48 - 14 * Math.sin(k * Math.PI)}
                  />
                );
              })}
            </Tube>
            <Spark
              id="eyespark"
              x={px}
              y={py}
              r={pr}
              angle={angle}
              trail={pr * 9}
              wave={pr * 1.4}
              amp={pr * 0.25}
              phase={-frame * 0.6}
              brow={-0.6}
              mouth={1}
              lookX={-0.6}
              lookY={0.5}
              o={frame < HOME_ENTER - HOME_CUT1 + 1 ? 1 : 0}
            />
          </g>
          {bloom > 0 ? (
            <circle
              cx={960}
              cy={560}
              r={200 + 900 * bloom}
              fill="url(#bloom)"
              opacity={bloom}
            />
          ) : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const Homecoming: React.FC = () => {
  const frame = useCurrentFrame();
  const allOn = {
    stars: -30,
    ground: -30,
    tree: -30,
    house: -30,
    window: -30,
    moon: -30,
    kid: -30,
  };
  const eye = kidEye(frame);
  // Part A: the same shot as the hook, now we know who is coming.
  const t = interpolate(frame, [6, HOME_CUT1 - 2], [0, 1], clamp);
  const sx = interpolate(t, [0, 1], [MOON.x - 70, eye.x + 70]);
  const sy = interpolate(t, [0, 1], [MOON.y + 36, eye.y - 24]);
  const angle = Math.atan2(
    eye.y - 24 - (MOON.y + 36),
    eye.x + 70 - (MOON.x - 70),
  );
  const camA = interpolate(frame, [0, HOME_CUT1], [1.06, 1.3], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });
  // Part C: wide again, the kid smiles.
  const local = frame - HOME_CUT2;
  const smile = interpolate(local, [6, 26], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.6)),
  });
  const blinkC = interpolate(local, [0, 3, 8], [1, 1, 0], clamp);
  const glint = local >= 0 ? 0.65 + 0.35 * Math.sin(local / 5) : 0;
  const camC = interpolate(local, [0, 164], [1.12, 1.2], clamp);

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {frame < HOME_CUT1 ? (
        <svg width={1920} height={1080}>
          <defs>
            <Glow />
          </defs>
          <g filter="url(#glow)">
            <g
              transform={`translate(${KID.x} 515) scale(${camA}) translate(${-KID.x} -515)`}
            >
              <NightWorld on={allOn}>
                <Spark
                  id="homespark"
                  x={sx}
                  y={sy}
                  r={15}
                  angle={angle}
                  trail={210}
                  wave={26}
                  amp={6}
                  phase={-frame * 0.6}
                  brow={-0.5}
                  mouth={0.8}
                  lookX={-0.8}
                  lookY={0.6}
                />
              </NightWorld>
            </g>
          </g>
        </svg>
      ) : null}
      {frame >= HOME_CUT1 && frame < HOME_CUT2 ? (
        <Sequence
          from={HOME_CUT1}
          durationInFrames={HOME_CUT2 - HOME_CUT1}
          layout="none"
        >
          <EyeCloseUp />
        </Sequence>
      ) : null}
      {frame >= HOME_CUT2 ? (
        <svg width={1920} height={1080}>
          <defs>
            <Glow />
          </defs>
          <g filter="url(#glow)">
            <g
              transform={`translate(${KID.x} 515) scale(${camC}) translate(${-KID.x} -515)`}
            >
              <NightWorld
                on={allOn}
                off={HOME_DUR - 26}
                smile={smile}
                blink={blinkC}
                glint={glint}
              />
            </g>
          </g>
        </svg>
      ) : null}
      <Sequence
        from={HOME_CUT2 + 12}
        durationInFrames={HOME_DUR - HOME_CUT2 - 40}
        layout="none"
      >
        <NarratorLine text="~170,000 years. Just to reach you." />
      </Sequence>
    </AbsoluteFill>
  );
};
