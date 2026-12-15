import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Sfx } from "../film/audio";
import { Character, Pose } from "../film/Character";
import { InShorts } from "../film/shorts";
import { fontFamily } from "../film/theme";
import { C, clamp, fizzOff, flickerOn, Glow, neon, Spark, Tube } from "../older/neon";

// ----------------------------------------------------------------------------
// Neon Ministries: shared pieces for the Bible films.
// ----------------------------------------------------------------------------
export const G = {
  ...C,
  gold: "#fff0c2", // God's words
  glory: "#ffd98a", // God's presence
  adam: "#ffb36b",
  eve: "#ff9ec7",
  green: "#7dff6a", // growing things
  skin: "#e0a46a", // garments of skins
  seth: "#9fb4ff",
};

export { C, clamp, fizzOff, flickerOn, Glow, neon, Tube };

export const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };

// ----------------------------------------------------------------------------
// God's presence: never a figure. A warm light from above, with slow rays.
// Draw it inside the SVG, outside the glow filter.
// ----------------------------------------------------------------------------
export const Presence: React.FC<{
  id: string;
  o: number;
  x?: number;
  y?: number;
  r?: number;
  rays?: boolean;
}> = ({ id, o, x = 960, y = -160, r = 900, rays = true }) => {
  const frame = useCurrentFrame();
  if (o <= 0.001) return null;
  return (
    <g opacity={o}>
      <defs>
        <radialGradient id={`${id}-p`} cx={x} cy={y} r={r} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={0.8} />
          <stop offset="16%" stopColor={G.glory} stopOpacity={0.36} />
          <stop offset="50%" stopColor={G.glory} stopOpacity={0.06} />
          <stop offset="100%" stopColor={G.glory} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}-ray`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff6dc" stopOpacity={0.16} />
          <stop offset="100%" stopColor="#fff6dc" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1920} height={1080} fill={`url(#${id}-p)`} />
      {rays
        ? new Array(7).fill(0).map((_, i) => {
            const a =
              ((i - 3) / 3) * 0.55 + 0.04 * Math.sin(frame / 50 + i * 1.7);
            const len = r * 1.25;
            const w = 0.03 + 0.02 * random(`${id}w${i}`);
            const p = (ang: number) =>
              `${x + Math.sin(ang) * len} ${y + Math.cos(ang) * len}`;
            return (
              <polygon
                key={i}
                points={`${x} ${y} ${p(a - w)} ${p(a + w)}`}
                fill={`url(#${id}-ray)`}
                opacity={0.35 + 0.65 * Math.sin(frame / 37 + i * 2.1) ** 2}
              />
            );
          })
        : null}
    </g>
  );
};

// ----------------------------------------------------------------------------
// Scripture (KJV), written word by word in glowing gold, each word flickering
// on like a neon tube. Fades out over the end of its Sequence. In a Short it
// moves to the caption band above the picture.
// ----------------------------------------------------------------------------
export const VERSE_DELAY = 8;
export const verseEnd = (text: string, rate = 5) =>
  VERSE_DELAY + text.split(" ").length * rate;

export const Scripture: React.FC<{
  text: string;
  refText: string;
  top?: number;
  size?: number;
  rate?: number;
  width?: number;
  big?: boolean;
  seed?: string;
  /** Text colour; gold for God's words. The serpent speaks in violet. */
  c?: string;
  halo?: string;
}> = ({
  text,
  refText,
  c = G.gold,
  halo = G.glory,
  top = 150,
  size = 52,
  rate = 5,
  width = 1240,
  big = false,
  seed = "v",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const words = text.split(" ");
  const end = verseEnd(text, rate);
  const out = interpolate(
    frame,
    [durationInFrames - 14, durationInFrames],
    [1, 0],
    clamp,
  );
  const refO = interpolate(frame, [end + 6, end + 20], [0, 1], clamp) * out;
  const glow = `0 0 2px #000, 0 0 8px ${halo}, 0 0 22px ${halo}99`;
  const body = (fs: number) => (
    <>
      <div style={{ textWrap: "balance" }}>
        {words.map((w, i) => {
          const o = flickerOn(frame, VERSE_DELAY + i * rate, `${seed}${i}`);
          return (
            <span key={i} style={{ opacity: o * out }}>
              {w}
              {i < words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
      <div
        style={{
          marginTop: fs * 0.35,
          fontSize: Math.max(24, fs * 0.46),
          fontWeight: 700,
          letterSpacing: 4,
          color: halo,
          opacity: refO,
          textShadow: `0 0 2px #000, 0 0 10px ${halo}`,
        }}
      >
        {refText}
      </div>
    </>
  );
  const fs = big ? size * 1.9 : size;
  return (
    <InShorts
      slot="caption"
      normal={
        <div
          style={{
            position: "absolute",
            top,
            left: (1920 - width) / 2,
            width,
            textAlign: "center",
            fontFamily,
            fontWeight: big ? 700 : 400,
            fontSize: fs,
            lineHeight: 1.22,
            color: c,
            textShadow: glow,
          }}
        >
          {body(fs)}
        </div>
      }
      short={
        <div
          style={{
            gridArea: "1 / 1",
            textAlign: "center",
            fontFamily,
            fontWeight: big ? 700 : 400,
            fontSize: big ? 74 : 44,
            lineHeight: 1.18,
            color: c,
            textShadow: glow,
          }}
        >
          {body(big ? 74 : 44)}
        </div>
      }
    />
  );
};

// ----------------------------------------------------------------------------
// People: the Pip build, as neon outlines, with a few identity details.
// ----------------------------------------------------------------------------
export const pose = (p: Partial<Pose> = {}): Pose => ({
  squat: 0,
  brow: 0,
  mouth: 0.3,
  arms: 0,
  slump: 0,
  blink: 0,
  breathe: 0,
  ...p,
});

export const handPos = (p: Pose, side: -1 | 1) => {
  const hipY = -150 * (1 - 0.42 * p.squat);
  const bodyY = hipY - 55 + p.slump * 8 + p.breathe * 0.5;
  const t = p.arms;
  return {
    x: side * (66 + (150 - 66) * t),
    y: bodyY + 62 + (-30 - 62) * t,
  };
};

const headOf = (p: Pose) => {
  const hipY = -150 * (1 - 0.42 * p.squat);
  const bodyY = hipY - 55 + p.slump * 8 + p.breathe * 0.5;
  return {
    bodyY,
    hx: p.slump * 12,
    hy: bodyY - 122 + p.slump * 22 + p.breathe,
  };
};

// Blink every few seconds, deterministic per person.
export const blinkAt = (frame: number, seed: string) => {
  const period = 95 + Math.floor(random(`blink${seed}`) * 60);
  const t = (frame + Math.floor(random(`bo${seed}`) * period)) % period;
  return t < 3 ? [0.6, 1, 0.6][t] : 0;
};

export const Person: React.FC<{
  x: number;
  y: number;
  s?: number;
  c: string;
  p?: Partial<Pose>;
  o?: number;
  hair?: "long" | "short" | "tuft" | "none";
  beard?: boolean;
  clothes?: "none" | "leaves" | "skins";
  seed?: string;
  w?: number;
  dash?: string;
}> = ({
  x,
  y,
  s = 0.62,
  c,
  p = {},
  o = 1,
  hair = "none",
  beard = false,
  clothes = "none",
  seed = "p",
  w = 6,
  dash,
}) => {
  const frame = useCurrentFrame();
  if (o <= 0.001) return null;
  const ps = pose({
    breathe: Math.sin(frame / 22 + seed.length) * 3,
    blink: blinkAt(frame, seed),
    ...p,
  });
  const { bodyY, hx, hy } = headOf(ps);
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      <Character
        pose={ps}
        fill={G.bg}
        line={c}
        feature={c}
        lineWidth={w}
        outlineOnly
        dash={dash}
      />
      {hair === "long" ? (
        <Tube c={c} w={w}>
          <path
            d={`M ${hx - 86} ${hy - 30} Q ${hx - 130} ${hy + 70} ${hx - 100} ${hy + 160}`}
          />
          <path
            d={`M ${hx + 86} ${hy - 30} Q ${hx + 130} ${hy + 70} ${hx + 100} ${hy + 160}`}
          />
          <path
            d={`M ${hx - 88} ${hy - 26} Q ${hx - 40} ${hy - 120} ${hx + 30} ${hy - 86} Q ${hx + 80} ${hy - 70} ${hx + 88} ${hy - 26}`}
          />
        </Tube>
      ) : null}
      {hair === "short" ? (
        <Tube c={c} w={w}>
          <path
            d={`M ${hx - 90} ${hy - 20} Q ${hx - 70} ${hy - 110} ${hx} ${hy - 104} Q ${hx + 70} ${hy - 110} ${hx + 90} ${hy - 20}`}
          />
        </Tube>
      ) : null}
      {hair === "tuft" ? (
        <Tube c={c} w={w * 0.8}>
          <path
            d={`M ${hx - 8} ${hy - 91} Q ${hx + 2} ${hy - 124} ${hx + 22} ${hy - 112} Q ${hx + 30} ${hy - 102} ${hx + 16} ${hy - 98}`}
          />
        </Tube>
      ) : null}
      {beard ? (
        <Tube c={c} w={w * 0.8}>
          <path
            d={`M ${hx - 74} ${hy + 34} Q ${hx - 40} ${hy + 132} ${hx} ${hy + 128} Q ${hx + 40} ${hy + 132} ${hx + 74} ${hy + 34}`}
          />
        </Tube>
      ) : null}
      {clothes === "leaves" ? (
        <Tube c={G.green} w={w * 0.8}>
          {[-1, 0, 1].map((k) => (
            <path
              key={k}
              d={`M ${k * 34} ${bodyY + 30} q ${-22 + k * 6} ${30} ${0} ${62} q ${22 + k * 6} ${-30} ${0} ${-62} Z`}
            />
          ))}
        </Tube>
      ) : null}
      {clothes === "skins" ? (
        <Tube c={G.skin} w={w * 0.9} fill={G.bg}>
          {/* The tunic starts under the chin, so the mouth stays visible. */}
          <path
            d={`M -44 ${hy + 88} L 44 ${hy + 88} L 64 ${bodyY + 70} L 40 ${bodyY + 60} L 20 ${bodyY + 74} L 0 ${bodyY + 62} L -20 ${bodyY + 74} L -40 ${bodyY + 60} L -64 ${bodyY + 70} Z`}
          />
          <path d={`M -12 ${hy + 88} L 0 ${hy + 106} L 12 ${hy + 88}`} />
        </Tube>
      ) : null}
    </g>
  );
};

// Neon ground: a hill line with a soft fill below.
export const Hills: React.FC<{
  d: string;
  c: string;
  o?: number;
  w?: number;
}> = ({ d, c, o = 1, w = 5 }) => (
  <g opacity={o}>
    <path d={`${d} L 2000 1200 L -80 1200 Z`} fill={G.bg} />
    <Tube c={c} w={w}>
      <path d={d} />
    </Tube>
  </g>
);

// A simple neon tree (trunk + rounded crown), drawn as tubes.
export const Tree: React.FC<{
  x: number;
  y: number;
  s?: number;
  c?: string;
  trunk?: string;
  o?: number;
  fruit?: string;
  fruitO?: number;
  seed?: string;
}> = ({
  x,
  y,
  s = 1,
  c = G.green,
  trunk = G.skin,
  o = 1,
  fruit,
  fruitO = 1,
  seed = "t",
}) => {
  if (o <= 0.001) return null;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      <Tube c={trunk} w={6 / s}>
        <path d="M -14 0 L -10 -120 M 14 0 L 10 -120 M -10 -90 L -40 -130 M 10 -100 L 44 -140" />
      </Tube>
      <Tube c={c} w={6 / s} fill={G.bg}>
        <path d="M -10 -120 C -120 -120 -130 -220 -70 -240 C -70 -320 40 -330 60 -260 C 140 -260 140 -140 10 -120 Z" />
      </Tube>
      {fruit
        ? [
            [-60, -190],
            [10, -250],
            [60, -180],
            [-20, -160],
            [80, -230],
          ].map(([fx, fy], i) => (
            <circle
              key={i}
              cx={fx + 4 * (random(`${seed}${i}`) - 0.5)}
              cy={fy}
              r={9}
              fill={fruit}
              opacity={fruitO}
            />
          ))
        : null}
    </g>
  );
};

// ----------------------------------------------------------------------------
// Title card: the film's words light up letter by letter, a wavy underline
// follows, then a white line and a violet line; then everything switches off.
// ----------------------------------------------------------------------------
export const TITLE_DUR = 360;
export const TITLE_OFF = 316;
export const titleLetters = (word: string) => {
  const out: number[] = [];
  let k = 0;
  for (const ch of word) {
    out.push(ch === " " ? -1 : 24 + k * 13);
    if (ch !== " ") k++;
  }
  return out;
};

export const NeonTitle: React.FC<{
  word: string;
  line1: string;
  line2: string;
}> = ({ word, line1, line2 }) => {
  const frame = useCurrentFrame();
  const letters = titleLetters(word);
  const lastLetter = Math.max(...letters);
  const fontSize = Math.min(250, 1640 / (word.length * 0.62));
  const uStart = lastLetter + 20;
  const under = interpolate(frame, [uStart, uStart + 38], [0, 1], ease);
  const offAll = (k: number) => fizzOff(frame, TITLE_OFF + k * 2, k);
  const l1s = Math.max(176, uStart + 34);
  const l1 = interpolate(frame, [l1s, l1s + 16], [0, 1], clamp) * offAll(7);
  const l2 = interpolate(frame, [l1s + 42, l1s + 58], [0, 1], clamp) * offAll(8);
  const uw = Math.min(1500, word.length * fontSize * 0.58);
  const ux = 960 - uw / 2;
  const uy = 452 + fontSize * 0.78;
  const pts: string[] = [];
  for (let x = 0; x <= uw; x += 6) {
    pts.push(`${x ? "L" : "M"} ${ux + x} ${uy + Math.sin(x / 34 + frame * 0.12) * 9}`);
  }
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1920} height={1080}>
        <defs>
          <Glow />
          <clipPath id="tUnder">
            <rect x={ux - 10} y={uy - 40} width={(uw + 20) * under} height={80} />
          </clipPath>
        </defs>
        <g filter="url(#glow)">
          <g clipPath="url(#tUnder)">
            <Tube c={C.violet} w={6} o={offAll(6) * (under > 0 ? 1 : 0)}>
              <path d={pts.join(" ")} />
            </Tube>
          </g>
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          top: 452 - fontSize * 0.55,
          width: "100%",
          textAlign: "center",
          fontFamily,
          fontWeight: 700,
          fontSize,
          lineHeight: 1,
          letterSpacing: fontSize * 0.06,
          whiteSpace: "nowrap",
        }}
      >
        {word.split("").map((ch, i) => {
          if (letters[i] < 0) return <span key={i}> </span>;
          const o = neon(frame, letters[i], TITLE_OFF + i * 2, i);
          return (
            <span
              key={i}
              style={{
                color: "#fff",
                opacity: Math.max(o, frame >= letters[i] ? 0.05 : 0),
                textShadow:
                  o > 0.5
                    ? `0 0 8px #fff, 0 0 22px #fff8, 0 0 48px ${G.glory}aa`
                    : "none",
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          top: uy + 70,
          width: "100%",
          textAlign: "center",
          fontFamily,
          fontSize: 54,
          color: "#fff",
          opacity: l1,
          textShadow: "0 0 12px #fff8",
        }}
      >
        {line1}
      </div>
      <div
        style={{
          position: "absolute",
          top: uy + 154,
          width: "100%",
          textAlign: "center",
          fontFamily,
          fontWeight: 700,
          fontSize: 40,
          color: C.violet,
          opacity: l2,
          textShadow: `0 0 14px ${C.violet}`,
        }}
      >
        {line2}
      </div>
    </AbsoluteFill>
  );
};

// Soft vignette over a whole scene.
export const Vignette: React.FC<{ id: string; o?: number }> = ({ id, o = 1 }) => (
  <g opacity={o}>
    <defs>
      <radialGradient id={id} cx="50%" cy="50%" r="72%">
        <stop offset="60%" stopColor="#000" stopOpacity={0} />
        <stop offset="100%" stopColor="#000" stopOpacity={0.75} />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={1920} height={1080} fill={`url(#${id})`} />
  </g>
);

// ----------------------------------------------------------------------------
// Pip, the storyteller. Pip is never in the scene: Pip pops up small in the
// bottom-left corner only while speaking, with the line beside them, like a
// narrator's subtitle. In a Short, Pip and the line sit below the picture.
// Use inside a <Sequence> as long as the line should stay on screen.
// ----------------------------------------------------------------------------
export const SAY_RATE = 6; // frames per word
const PipFace: React.FC<{ size: number; frame: number; words: number; seed: string; o: number }> = ({
  size,
  frame,
  words,
  seed,
  o,
}) => {
  // A soft pulse on each new word while Pip is "speaking".
  const talking = frame < 8 + words * SAY_RATE;
  const wordT = ((frame - 8) % SAY_RATE) / SAY_RATE;
  const pulse = talking && frame >= 8 ? Math.exp(-wordT * 4) : 0;
  const blink = blinkAt(frame, seed);
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" style={{ overflow: "visible", opacity: o }}>
      <defs>
        <filter id={`pg-${seed}`} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur in="SourceGraphic" stdDeviation={3} result="b1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation={8} result="b2" />
          <feComponentTransfer in="b2" result="b2b">
            <feFuncA type="linear" slope={1.2 + 0.6 * pulse} />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode in="b2b" />
            <feMergeNode in="b1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#pg-${seed})`}>
        <Spark
          id={`say-${seed}`}
          x={70}
          y={70 + Math.sin(frame / 14) * 2}
          r={40}
          brow={-0.25}
          mouth={talking ? 0.5 + 0.5 * pulse : 0.9}
          squash={-0.06 * pulse}
          blink={blink}
          lookX={0.5}
          lookY={-0.1}
          halo={0}
        />
      </g>
    </svg>
  );
};

export const PipSays: React.FC<{ text: string; seed?: string }> = ({ text, seed = "pip" }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const words = text.split(" ");
  const pop = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const out = interpolate(frame, [durationInFrames - 14, durationInFrames], [1, 0], clamp);
  const o = Math.min(1, frame / 8) * out;
  const line = (fs: number) => (
    <span>
      {words.map((w, i) => {
        const wo = interpolate(frame, [8 + i * SAY_RATE, 8 + i * SAY_RATE + 6], [0, 1], clamp);
        return (
          <span key={i} style={{ opacity: wo }}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
      <span style={{ fontSize: fs }} />
    </span>
  );
  const pill = (fs: number): React.CSSProperties => ({
    fontFamily,
    fontSize: fs,
    lineHeight: 1.2,
    color: "#ffffff",
    background: "rgba(5,4,9,0.78)",
    border: `2px solid ${G.mint}88`,
    borderRadius: fs * 0.7,
    padding: `${fs * 0.28}px ${fs * 0.6}px`,
    boxShadow: `0 0 18px ${G.mint}33`,
    textShadow: `0 0 10px ${G.mint}66`,
    opacity: o,
  });
  return (
    <InShorts
      slot="narr"
      normal={
        <div
          style={{
            position: "absolute",
            left: 28,
            bottom: 82,
            display: "flex",
            alignItems: "center",
            gap: 10,
            transform: `scale(${0.6 + 0.4 * pop})`,
            transformOrigin: "60px 50%",
          }}
        >
          <PipFace size={116} frame={frame} words={words.length} seed={seed} o={o} />
          <div style={pill(38)}>{line(38)}</div>
        </div>
      }
      short={
        <div
          style={{
            gridArea: "1 / 1",
            display: "flex",
            alignItems: "center",
            gap: 8,
            maxWidth: 960,
          }}
        >
          <PipFace size={120} frame={frame} words={words.length} seed={seed} o={o} />
          <div style={pill(40)}>{line(40)}</div>
        </div>
      }
    />
  );
};

// ----------------------------------------------------------------------------
// Title card sounds: each letter rings the next glass bell up the scale (one
// rising melody, not a row of identical buzzes), then a soft fade as the neon
// switches off. `at` is the frame the title card starts.
// ----------------------------------------------------------------------------
export const TitleSounds: React.FC<{ word: string; at: number }> = ({ word, at }) => {
  const letters = titleLetters(word).filter((f) => f >= 0);
  const n = letters.length;
  return (
    <>
      {letters.map((f, i) => (
        <Sfx
          key={i}
          src={`n_bell${1 + Math.round((i / Math.max(1, n - 1)) * 7)}`}
          at={at + f}
          vol={0.2}
        />
      ))}
      <Sfx src="n_end" at={at + letters[n - 1] + 20} vol={0.4} />
      <Sfx src="n_fall4" at={at + TITLE_OFF} vol={0.3} />
    </>
  );
};

// Thorns and thistles (Genesis 3:18): a bramble clump growing from the ground.
export const Bramble: React.FC<{ x: number; y: number; k: number; seed: string; c?: string }> = ({
  x,
  y,
  k,
  seed,
  c = G.skin,
}) => {
  if (k <= 0.001) return null;
  const stems = 4;
  const lines: string[] = [];
  const buds: { x: number; y: number }[] = [];
  for (let j = 0; j < stems; j++) {
    const a = -0.85 + (j / (stems - 1)) * 1.7 + (random(`${seed}a${j}`) - 0.5) * 0.3;
    const h = (52 + random(`${seed}h${j}`) * 46) * k;
    const ex = Math.sin(a) * h * 0.9;
    const ey = -Math.cos(a) * h;
    const cx = ex * 0.15;
    const cy = ey * 0.75;
    lines.push(`M 0 0 Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
    // Thorns: short spikes on alternating sides along the stem.
    for (const [n, tt] of [0.32, 0.55, 0.78].entries()) {
      const px = 2 * (1 - tt) * tt * cx + tt * tt * ex;
      const py = 2 * (1 - tt) * tt * cy + tt * tt * ey;
      const dx = 2 * (1 - tt) * cx + 2 * tt * (ex - cx);
      const dy = 2 * (1 - tt) * cy + 2 * tt * (ey - cy);
      const m = Math.hypot(dx, dy) || 1;
      const side = (n + j) % 2 ? 1 : -1;
      const sx = (-dy / m) * side * 11 + (dx / m) * 6;
      const sy = (dx / m) * side * 11 + (dy / m) * 6;
      lines.push(`M ${px.toFixed(1)} ${py.toFixed(1)} l ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    if (j === 1 || j === 2) buds.push({ x: ex, y: ey });
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <Tube c={c} w={4}>
        {lines.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </Tube>
      {/* Thistle heads */}
      <Tube c={G.pink} w={3} o={0.8 * Math.max(0, k * 2 - 1)}>
        {buds.map((q, i) => (
          <path
            key={i}
            d={`M ${q.x - 7} ${q.y - 10} L ${q.x} ${q.y} L ${q.x + 7} ${q.y - 10} M ${q.x} ${q.y} L ${q.x} ${q.y - 13}`}
          />
        ))}
      </Tube>
    </g>
  );
};
