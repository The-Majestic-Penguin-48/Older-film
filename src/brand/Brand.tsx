import React from "react";
import { AbsoluteFill, random } from "remotion";
import { fontFamily } from "../film/theme";
import { C, Spark, Tube } from "../older/neon";
import { Icon, IconName } from "./Icons";

// Channel branding for "Neon Footnotes", drawn in the same neon look as the films.
export const CHANNEL_NAME = "Neon Footnotes";
export const TAGLINE = "tiny true stories, told in light";

// A glow filter whose region covers any canvas size.
export const BrandGlow: React.FC<{
  w: number;
  h: number;
  near?: number;
  far?: number;
}> = ({ w, h, near = 4, far = 16 }) => (
  <filter
    id="bglow"
    filterUnits="userSpaceOnUse"
    x={-80}
    y={-80}
    width={w + 160}
    height={h + 160}
  >
    <feGaussianBlur in="SourceGraphic" stdDeviation={near} result="b1" />
    <feGaussianBlur in="SourceGraphic" stdDeviation={far} result="b2" />
    <feComponentTransfer in="b2" result="b2b">
      <feFuncA type="linear" slope={1.4} />
    </feComponentTransfer>
    <feMerge>
      <feMergeNode in="b2b" />
      <feMergeNode in="b1" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
);

export const StarField: React.FC<{
  w: number;
  h: number;
  n: number;
  seed: string;
  keepOut?: (x: number, y: number) => boolean;
}> = ({ w, h, n, seed, keepOut }) => (
  <g>
    {new Array(n).fill(0).map((_, i) => {
      const x = random(`${seed}x${i}`) * w;
      const y = random(`${seed}y${i}`) * h;
      if (keepOut?.(x, y)) return null;
      const r = 0.8 + random(`${seed}r${i}`) * 2.2;
      const tint = random(`${seed}c${i}`);
      return (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r}
          fill={tint < 0.2 ? C.cyan : "#ffffff"}
          opacity={0.35 + random(`${seed}o${i}`) * 0.55}
        />
      );
    })}
  </g>
);

// The footnote mark: a six-armed neon asterisk.
export const Asterisk: React.FC<{
  x: number;
  y: number;
  r: number;
  c?: string;
  w?: number;
}> = ({ x, y, r, c = C.amber, w = 6 }) => (
  <Tube c={c} w={w}>
    {[0, 60, 120].map((a) => {
      const t = (a * Math.PI) / 180;
      return (
        <line
          key={a}
          x1={x - Math.sin(t) * r}
          y1={y - Math.cos(t) * r}
          x2={x + Math.sin(t) * r}
          y2={y + Math.cos(t) * r}
        />
      );
    })}
  </Tube>
);

export const Vignette: React.FC<{ id: string; w: number; h: number }> = ({
  id,
  w,
  h,
}) => (
  <>
    <defs>
      <radialGradient id={id} cx="50%" cy="50%" r="75%">
        <stop offset="55%" stopColor="#000" stopOpacity={0} />
        <stop offset="100%" stopColor="#000" stopOpacity={0.7} />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={w} height={h} fill={`url(#${id})`} />
  </>
);

// ---------------------------------------------------------------------------
// Profile picture: 800x800. YouTube crops it to a circle and shows it as small
// as 98px, so it is one bold idea: Pip, with the footnote asterisk. No subject
// props: the channel covers any kind of true story.
// ---------------------------------------------------------------------------
export const ProfilePic: React.FC = () => {
  const S = 800;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={S} height={S}>
        <defs>
          <BrandGlow w={S} h={S} near={5} far={20} />
          <radialGradient id="pp-bg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0d2a26" />
            <stop offset="100%" stopColor={C.bg} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={S} height={S} fill="url(#pp-bg)" />
        <StarField
          w={S}
          h={S}
          n={60}
          seed="pp"
          keepOut={(x, y) => Math.hypot(x - 388, y - 428) < 280}
        />
        <g filter="url(#bglow)">
          <Spark
            id="pp"
            x={388}
            y={428}
            r={190}
            brow={-0.1}
            mouth={1.1}
            lookX={0.3}
            lookY={-0.3}
            halo={0.9}
          />
          <Asterisk x={604} y={196} r={58} w={9} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Banner: 2560x1440. Every device shows the centre strip, 1546x423
// (x 507-2053, y 508-931): Pip and the name live there. Desktop shows the full
// width of that strip, and TVs the whole canvas: both get neon icons from many
// subjects, so the channel reads as "all kinds of true stories".
// ---------------------------------------------------------------------------
export const BANNER_SAFE = { x: 507, y: 508, w: 1546, h: 423 };

type Placed = [IconName, number, number, number, number]; // name, x, y, size, rot

// Seen on desktop and TV, either side of the safe area.
const WING_ICONS: Placed[] = [
  ["atom", 165, 630, 1.05, 12],
  ["leaf", 395, 570, 0.72, -14],
  ["pyramid", 270, 835, 0.95, 0],
  ["drop", 440, 745, 0.62, 8],
  ["heart", 2140, 600, 0.82, -8],
  ["dna", 2335, 690, 0.95, 16],
  ["planet", 2165, 840, 0.9, 0],
  ["bolt", 2475, 560, 0.7, 10],
  ["hourglass", 2470, 860, 0.68, -10],
];

// Seen on TVs only.
const TV_ICONS: Placed[] = [
  ["flask", 230, 300, 0.85, -10],
  ["eye", 700, 210, 0.9, 0],
  ["envelope", 1180, 330, 0.8, -8],
  ["crescent", 1640, 190, 0.8, 20],
  ["tree", 2060, 330, 0.9, 0],
  ["gear", 2420, 200, 0.8, 0],
  ["tree", 330, 1150, 0.85, 0],
  ["gear", 820, 1260, 0.75, 15],
  ["bone", 1280, 1100, 0.8, -20],
  ["atom", 1760, 1240, 0.8, 30],
  ["envelope", 2250, 1130, 0.75, 10],
];

export const Banner: React.FC<{ showSafeArea?: boolean }> = ({
  showSafeArea = false,
}) => {
  const W = 2560;
  const H = 1440;
  const cy = 720;
  const titleX = 1470;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={W} height={H}>
        <defs>
          <BrandGlow w={W} h={H} />
          <radialGradient id="bn-pip" cx="29%" cy="50%" r="30%">
            <stop offset="0%" stopColor={C.mint} stopOpacity={0.1} />
            <stop offset="100%" stopColor={C.mint} stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={W} height={H} fill="url(#bn-pip)" />
        <StarField
          w={W}
          h={H}
          n={360}
          seed="bn"
          keepOut={(x, y) => x > 600 && x < 2020 && y > 560 && y < 880}
        />
        <g filter="url(#bglow)">
          {TV_ICONS.map(([n, x, y, sz, r], i) => (
            <Icon
              key={`t${i}`}
              name={n}
              x={x}
              y={y}
              size={sz}
              rot={r}
              o={0.55}
            />
          ))}
          {WING_ICONS.map(([n, x, y, sz, r], i) => (
            <Icon key={`w${i}`} name={n} x={x} y={y} size={sz} rot={r} />
          ))}
          <Spark
            id="bn"
            x={740}
            y={cy - 4}
            r={92}
            brow={-0.1}
            mouth={1.1}
            lookX={0.6}
            lookY={-0.1}
          />
          {/* Name */}
          <text
            x={titleX}
            y={cy + 18}
            textAnchor="middle"
            fontFamily={fontFamily}
            fontWeight={700}
            fontSize={148}
            letterSpacing={3}
            fill="#ffffff"
            stroke={C.mint}
            strokeWidth={5}
            paintOrder="stroke"
          >
            {CHANNEL_NAME}
          </text>
          <Asterisk x={titleX + 548} y={cy - 100} r={26} w={6} />
          <Tube c={C.violet} w={5}>
            <path
              d={new Array(25)
                .fill(0)
                .map((_, i) => {
                  const x = titleX - 470 + i * (940 / 24);
                  const y = cy + 60 + Math.sin(i * 0.9) * 7;
                  return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                })
                .join(" ")}
            />
          </Tube>
          <text
            x={titleX}
            y={cy + 140}
            textAnchor="middle"
            fontFamily={fontFamily}
            fontWeight={400}
            fontSize={50}
            letterSpacing={2}
            fill={C.amber}
          >
            {`* ${TAGLINE}`}
          </text>
        </g>
        {showSafeArea ? (
          <rect
            x={BANNER_SAFE.x}
            y={BANNER_SAFE.y}
            width={BANNER_SAFE.w}
            height={BANNER_SAFE.h}
            fill="none"
            stroke="#ff4fb8"
            strokeWidth={3}
            strokeDasharray="14 10"
          />
        ) : null}
        <Vignette id="bn-vig" w={W} h={H} />
      </svg>
    </AbsoluteFill>
  );
};
