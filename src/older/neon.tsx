import React from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { InShorts } from "../film/shorts";
import { BAR, fontFamily } from "../film/theme";

// ----------------------------------------------------------------------------
// Palette for "OLDER." (channel neon palette)
// ----------------------------------------------------------------------------
export const C = {
  mint: "#4dffd2", // Pip
  cyan: "#3de0ff", // world, Earth
  violet: "#c16bff", // accent, the Shadow
  amber: "#ffd36b", // the Sun, warm light, the kid
  pink: "#ff4fb8", // danger
  moon: "#dff6ff",
  bg: "#050409",
};

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const W = 1920;
export const H = 1080;

// ----------------------------------------------------------------------------
// Glow: apply ONCE on an untransformed root <g>, so the blur is computed at
// screen resolution. Camera moves go on an inner <g>.
// ----------------------------------------------------------------------------
export const Glow: React.FC<{
  id?: string;
  near?: number;
  far?: number;
  boost?: number;
  w?: number;
  h?: number;
}> = ({ id = "glow", near = 3.5, far = 13, boost = 1, w = W, h = H }) => (
  <filter
    id={id}
    filterUnits="userSpaceOnUse"
    x={-60}
    y={-60}
    width={w + 120}
    height={h + 120}
  >
    <feGaussianBlur in="SourceGraphic" stdDeviation={near} result="b1" />
    <feGaussianBlur in="SourceGraphic" stdDeviation={far} result="b2" />
    <feComponentTransfer in="b2" result="b2b">
      <feFuncA type="linear" slope={1.35 * boost} />
    </feComponentTransfer>
    <feMerge>
      <feMergeNode in="b2b" />
      <feMergeNode in="b1" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
);

// A neon tube: coloured stroke plus a hot, near-white core.
export const Tube: React.FC<{
  c: string;
  w?: number;
  o?: number;
  dash?: string;
  dashOffset?: number;
  fill?: string;
  children: React.ReactNode;
}> = ({ c, w = 5, o = 1, dash, dashOffset, fill = "none", children }) => {
  if (o <= 0.001) return null;
  return (
    <g
      opacity={o}
      fill={fill}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dash}
      strokeDashoffset={dashOffset}
    >
      <g stroke={c} strokeWidth={w}>
        {children}
      </g>
      <g
        stroke="#ffffff"
        strokeOpacity={0.55}
        strokeWidth={Math.max(1, w * 0.32)}
        fill="none"
      >
        {children}
      </g>
    </g>
  );
};

// ----------------------------------------------------------------------------
// Neon behaviour: flicker on, constant hum, fizz off.
// ----------------------------------------------------------------------------
const ON = [1, 0.12, 0.85, 0.05, 0.05, 1, 0.35, 1, 0.9, 1];
const OFF = [0.7, 1, 0.25, 0.8, 0.05, 0.45, 0.02, 0.15, 0];

export const flickerOn = (
  frame: number,
  start: number,
  seed: string | number = 0,
) => {
  const t = Math.floor(frame - start);
  if (t < 0) return 0;
  if (t >= ON.length) return 1;
  const r = random(`on-${seed}-${t}`);
  return t > 0 && t < 6 && r < 0.3 ? 0.08 : ON[t];
};

export const fizzOff = (
  frame: number,
  start: number,
  seed: string | number = 0,
) => {
  const t = Math.floor(frame - start);
  if (t < 0) return 1;
  if (t >= OFF.length) return 0;
  const r = random(`off-${seed}-${t}`);
  return r < 0.25 ? OFF[t] * 0.3 : OFF[t];
};

export const hum = (frame: number, seed = 0) =>
  0.94 +
  0.06 * Math.sin(frame * 1.7 + seed) * Math.sin(frame * 0.31 + seed * 2);

export const neon = (
  frame: number,
  on: number,
  off: number | null,
  seed: string | number = 0,
) =>
  flickerOn(frame, on, seed) *
  (off === null ? 1 : fizzOff(frame, off, seed)) *
  hum(frame, typeof seed === "number" ? seed : seed.length);

export const shake = (frame: number, start: number, dur = 10, amp = 14) => {
  const t = frame - start;
  if (t < 0 || t > dur) return "0px 0px";
  const k = 1 - t / dur;
  return `${Math.sin(t * 2.9) * amp * k}px ${Math.cos(t * 3.7) * amp * k}px`;
};

export const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

// ----------------------------------------------------------------------------
// Stars (with optional horizontal scroll for flying).
// ----------------------------------------------------------------------------
export const Stars: React.FC<{
  n?: number;
  seed?: string;
  scroll?: number;
  o?: number;
  minY?: number;
  maxY?: number;
}> = ({
  n = 140,
  seed = "s",
  scroll = 0,
  o = 1,
  minY = BAR,
  maxY = H - BAR,
}) => {
  const frame = useCurrentFrame();
  return (
    <g opacity={o}>
      {new Array(n).fill(0).map((_, i) => {
        const depth = 0.25 + random(`${seed}d${i}`) * 0.75;
        const x0 = random(`${seed}x${i}`) * (W + 40);
        const x =
          ((((x0 - scroll * depth) % (W + 40)) + (W + 40)) % (W + 40)) - 20;
        const y = minY + random(`${seed}y${i}`) * (maxY - minY);
        const size = (0.8 + random(`${seed}r${i}`) * 1.9) * (0.6 + depth * 0.6);
        const tw =
          0.45 +
          0.55 *
            Math.abs(
              Math.sin(frame * (0.02 + random(`${seed}t${i}`) * 0.06) + i),
            );
        const tint = random(`${seed}c${i}`) < 0.25 ? C.cyan : "#ffffff";
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={size}
            fill={tint}
            opacity={tw * (0.4 + depth * 0.6)}
          />
        );
      })}
    </g>
  );
};

// ----------------------------------------------------------------------------
// Pip as a spark of light: his big round head, plus a light-wave tail.
// ----------------------------------------------------------------------------
export type SparkProps = {
  id: string;
  x: number;
  y: number;
  r?: number;
  angle?: number; // direction of travel, radians (0 = right)
  trail?: number; // tail length in px
  wave?: number; // wavelength of the tail in px
  amp?: number; // wave amplitude
  phase?: number;
  brow?: number;
  mouth?: number;
  blink?: number;
  lookX?: number;
  lookY?: number;
  squash?: number; // + squash along travel, - stretch
  color?: string;
  o?: number;
  halo?: number;
  face?: boolean;
};

export const wavePath = (
  len: number,
  start: number,
  wave: number,
  amp: number,
  phase: number,
) => {
  const pts: string[] = [];
  const step = Math.max(2, Math.min(5, wave / 8));
  for (let s = 0; s <= len; s += step) {
    const taper = Math.min(1, s / 26) * (1 - 0.35 * (s / Math.max(1, len)));
    const px = -start - s;
    const py = amp * taper * Math.sin((2 * Math.PI * s) / wave + phase);
    pts.push(`${pts.length ? "L" : "M"} ${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  return pts.join(" ");
};

export const Spark: React.FC<SparkProps> = ({
  id,
  x,
  y,
  r = 34,
  angle = 0,
  trail = 0,
  wave = 30,
  amp = 10,
  phase = 0,
  brow = 0,
  mouth = 0.3,
  blink = 0,
  lookX = 0,
  lookY = 0,
  squash = 0,
  color = C.mint,
  o = 1,
  halo = 1,
  face = true,
}) => {
  if (o <= 0.001) return null;
  const deg = (angle * 180) / Math.PI;
  const sx = 1 + squash;
  const sy = 1 - squash * 0.6;
  const lw = Math.max(2.5, r * 0.11);
  return (
    <g opacity={o}>
      <defs>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0%" stopColor={color} stopOpacity={0.45} />
          <stop offset="45%" stopColor={color} stopOpacity={0.12} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
        <linearGradient
          id={`${id}-fade`}
          gradientUnits="userSpaceOnUse"
          x1={-r}
          y1={0}
          x2={-r - trail}
          y2={0}
        >
          <stop offset="0%" stopColor="#fff" stopOpacity={1} />
          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask
          id={`${id}-mask`}
          maskUnits="userSpaceOnUse"
          x={-r - trail - 40}
          y={-300}
          width={trail + r + 80}
          height={600}
        >
          <rect
            x={-r - trail - 40}
            y={-300}
            width={trail + r + 80}
            height={600}
            fill={`url(#${id}-fade)`}
          />
        </mask>
      </defs>
      {halo > 0 ? (
        <circle
          cx={x}
          cy={y}
          r={r * 3.4}
          fill={`url(#${id}-halo)`}
          opacity={halo}
        />
      ) : null}
      <g transform={`translate(${x} ${y}) rotate(${deg})`}>
        {trail > 0 ? (
          <g mask={`url(#${id}-mask)`}>
            <Tube c={color} w={Math.max(2.5, r * 0.1)}>
              <path d={wavePath(trail, r * 0.85, wave, amp, phase)} />
            </Tube>
          </g>
        ) : null}
        <g transform={`scale(${sx} ${sy}) rotate(${-deg})`}>
          <Tube c={color} w={lw} fill={C.bg}>
            <circle cx={0} cy={0} r={r} />
          </Tube>
          {face ? (
            <g>
              {[-1, 1].map((s) => (
                <ellipse
                  key={`e${s}`}
                  cx={s * r * 0.33 + lookX * r * 0.1}
                  cy={-r * 0.02 + lookY * r * 0.1}
                  rx={r * 0.105}
                  ry={Math.max(r * 0.02, r * 0.115 * (1 - blink))}
                  fill={color}
                />
              ))}
              <Tube c={color} w={Math.max(2, r * 0.075)}>
                {[-1, 1].map((s) => (
                  <line
                    key={`b${s}`}
                    x1={s * r * 0.6}
                    y1={-r * 0.34 - r * 0.09 * brow}
                    x2={s * r * 0.15}
                    y2={-r * 0.34 + r * 0.15 * brow}
                  />
                ))}
                <path
                  d={`M ${-r * 0.27} ${r * 0.4} Q 0 ${r * 0.4 + mouth * r * 0.24} ${r * 0.27} ${r * 0.4}`}
                />
              </Tube>
            </g>
          ) : null}
        </g>
      </g>
    </g>
  );
};

// The Shadow, as a spark: solid black, violet neon outline, slit eyes.
export const ShadowSpark: React.FC<{
  x: number;
  y: number;
  r: number;
  o?: number;
  brow?: number;
  mouth?: number;
}> = ({ x, y, r, o = 1, brow = 1, mouth = -0.4 }) => {
  if (o <= 0.001 || r <= 1) return null;
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <Tube c={C.violet} w={Math.max(3, r * 0.05)} fill="#000">
        <circle cx={0} cy={0} r={r} />
      </Tube>
      {[-1, 1].map((s) => (
        <path
          key={s}
          d={`M ${s * r * 0.58} ${-r * 0.08} Q ${s * r * 0.36} ${r * 0.1} ${s * r * 0.12} ${r * 0.06} Q ${s * r * 0.36} ${-r * 0.02} ${s * r * 0.58} ${-r * 0.08} Z`}
          fill={C.violet}
        />
      ))}
      <Tube c={C.violet} w={Math.max(2, r * 0.045)}>
        {[-1, 1].map((s) => (
          <line
            key={s}
            x1={s * r * 0.62}
            y1={-r * 0.3 - r * 0.08 * brow}
            x2={s * r * 0.14}
            y2={-r * 0.3 + r * 0.14 * brow}
          />
        ))}
        <path
          d={`M ${-r * 0.3} ${r * 0.42} Q 0 ${r * 0.42 + mouth * r * 0.25} ${r * 0.3} ${r * 0.42}`}
        />
      </Tube>
    </g>
  );
};

// ----------------------------------------------------------------------------
// In-world neon label with a leader line (SVG, glows with the scene).
// ----------------------------------------------------------------------------
export const Tag: React.FC<{
  x: number;
  y: number;
  dx: number;
  dy: number;
  text: string;
  sub?: string;
  c?: string;
  o?: number;
  size?: number;
}> = ({ x, y, dx, dy, text, sub, c = C.cyan, o = 1, size = 28 }) => {
  if (o <= 0.001) return null;
  const ex = x + dx;
  const ey = y + dy;
  const dir = dx >= 0 ? 1 : -1;
  return (
    <g opacity={o}>
      <Tube c={c} w={2.5}>
        <path d={`M ${x} ${y} L ${ex} ${ey} L ${ex + dir * 34} ${ey}`} />
        <circle cx={x} cy={y} r={4} />
      </Tube>
      <text
        x={ex + dir * 46}
        y={ey + size * 0.35}
        textAnchor={dir > 0 ? "start" : "end"}
        fontFamily={fontFamily}
        fontWeight={700}
        fontSize={size}
        letterSpacing={2}
        fill="#ffffff"
      >
        {text}
      </text>
      {sub ? (
        <text
          x={ex + dir * 46}
          y={ey + size * 0.35 + size * 1.05}
          textAnchor={dir > 0 ? "start" : "end"}
          fontFamily={fontFamily}
          fontWeight={700}
          fontSize={size * 0.78}
          letterSpacing={2}
          fill={c}
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
};

// ----------------------------------------------------------------------------
// HTML overlays: HUD counter (top left) and footnote (bottom).
// ----------------------------------------------------------------------------
export const Hud: React.FC<{
  rows: { label: string; value: string; c?: string }[];
  o?: number;
  pop?: number;
}> = ({ rows, o = 1, pop = 0 }) => {
  const boxes = rows.map((r) => (
    <div
      key={r.label}
      style={{
        fontFamily,
        color: "#fff",
        border: `2px solid ${r.c ?? C.cyan}`,
        borderRadius: 12,
        padding: "6px 16px 8px",
        boxShadow: `0 0 14px ${r.c ?? C.cyan}, inset 0 0 10px ${r.c ?? C.cyan}55`,
        background: "rgba(0,0,0,0.82)",
        minWidth: 250,
      }}
    >
      <div
        style={{
          fontSize: 19,
          letterSpacing: 3,
          fontWeight: 700,
          color: r.c ?? C.cyan,
          textShadow: `0 0 8px ${r.c ?? C.cyan}`,
        }}
      >
        {r.label}
      </div>
      <div
        style={{
          fontSize: 40,
          fontWeight: 700,
          lineHeight: 1.05,
          textShadow: "0 0 10px #fff8, 0 0 22px #fff4",
        }}
      >
        {r.value}
      </div>
    </div>
  ));
  return (
    <InShorts
      slot="hud"
      normal={
        <div
          style={{
            position: "absolute",
            top: BAR + 26,
            left: 46,
            opacity: o,
            display: "flex",
            flexDirection: "column",
            gap: 10,
            scale: `${1 + pop * 0.12}`,
            transformOrigin: "0% 0%",
          }}
        >
          {boxes}
        </div>
      }
      short={
        <div
          style={{
            gridArea: "1 / 1",
            opacity: o,
            display: "flex",
            justifyContent: "center",
            gap: 16,
            scale: `${1 + pop * 0.12}`,
            transformOrigin: "50% 50%",
          }}
        >
          {boxes}
        </div>
      }
    />
  );
};

// Fades in/out over its Sequence.
export const Footnote: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const style: React.CSSProperties = {
    textAlign: "center",
    fontFamily,
    color: "rgba(240,240,255,0.92)",
    letterSpacing: 0.5,
    textShadow: "0 0 4px #000, 0 0 10px #000, 0 0 18px #000",
    opacity: interpolate(
      frame,
      [0, 12, durationInFrames - 12, durationInFrames],
      [0, 1, 1, 0],
      clamp,
    ),
  };
  return (
    <InShorts
      slot="note"
      normal={
        <div
          style={{
            ...style,
            position: "absolute",
            bottom: BAR + 26,
            width: "100%",
            fontSize: 26,
          }}
        >
          {text}
        </div>
      }
      short={
        <div
          style={{
            ...style,
            gridArea: "1 / 1",
            fontSize: 34,
            textWrap: "balance",
            lineHeight: 1.2,
          }}
        >
          {text}
        </div>
      }
    />
  );
};

// Darkens the top strip so narrator text stays readable over busy scenes.
export const TopShade: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div
    style={{
      position: "absolute",
      top: BAR,
      left: 0,
      right: 0,
      height: 200,
      opacity: o,
      background: "linear-gradient(rgba(0,0,0,0.62), rgba(0,0,0,0))",
    }}
  />
);
