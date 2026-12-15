import React from "react";
import { AbsoluteFill, random } from "remotion";
import { fontFamily } from "../film/theme";
import { C, Spark, Tube } from "../older/neon";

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

const Vignette: React.FC<{ id: string; w: number; h: number }> = ({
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
// as 98px, so it is one bold idea: Pip, with a footnote asterisk.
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
          keepOut={(x, y) => Math.hypot(x - 380, y - 430) < 290}
        />
        <g filter="url(#bglow)">
          <Spark
            id="pp"
            x={372}
            y={438}
            r={180}
            angle={-0.42}
            trail={260}
            wave={70}
            amp={18}
            phase={30}
            brow={0.02}
            mouth={0.85}
            lookX={0.35}
            lookY={-0.35}
            halo={0.9}
          />
          <Asterisk x={588} y={210} r={58} w={9} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Banner: 2560x1440. Every device shows the centre strip, 1546x423
// (x 507-2053, y 508-931): the name and Pip live there. Desktop shows the full
// width of that strip, so the Sun (left) and the Moon (right) frame the journey.
// TVs show the whole canvas: stars fill it.
// ---------------------------------------------------------------------------
export const BANNER_SAFE = { x: 507, y: 508, w: 1546, h: 423 };

export const Banner: React.FC<{ showSafeArea?: boolean }> = ({
  showSafeArea = false,
}) => {
  const W = 2560;
  const H = 1440;
  const cy = 720;
  const titleX = 1450;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={W} height={H}>
        <defs>
          <BrandGlow w={W} h={H} />
          <radialGradient id="bn-sun" cx="0%" cy="50%" r="60%">
            <stop offset="0%" stopColor={C.amber} stopOpacity={0.55} />
            <stop offset="45%" stopColor={C.amber} stopOpacity={0.12} />
            <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="bn-moon">
            <stop offset="0%" stopColor={C.moon} stopOpacity={0.25} />
            <stop offset="100%" stopColor={C.moon} stopOpacity={0} />
          </radialGradient>
        </defs>
        <StarField
          w={W}
          h={H}
          n={420}
          seed="bn"
          keepOut={(x, y) => x > 600 && x < 2000 && y > 560 && y < 880}
        />
        {/* Sun glow, far left */}
        <rect x={0} y={0} width={900} height={H} fill="url(#bn-sun)" />
        <circle cx={2330} cy={cy - 20} r={300} fill="url(#bn-moon)" />
        <g filter="url(#bglow)">
          {/* The Sun's limb */}
          <Tube c={C.amber} w={7}>
            <circle cx={-620} cy={cy} r={900} />
          </Tube>
          {[-1, 0, 1].map((k) => {
            const yy = cy + k * 170;
            const xx = Math.sqrt(900 * 900 - (yy - cy) ** 2) - 620;
            return (
              <Tube key={k} c={C.amber} w={4}>
                <path
                  d={`M ${xx - 10} ${yy - 40} Q ${xx + 70} ${yy} ${xx - 10} ${yy + 40}`}
                />
              </Tube>
            );
          })}
          {/* The Moon */}
          <Tube c={C.moon} w={6} fill={C.bg}>
            <circle cx={2330} cy={cy - 20} r={120} />
          </Tube>
          <Tube c={C.moon} w={3.5} o={0.75}>
            <circle cx={2290} cy={cy - 60} r={24} />
            <circle cx={2370} cy={cy + 10} r={16} />
            <circle cx={2310} cy={cy + 40} r={11} />
          </Tube>
          {/* Pip, mid-journey, trailing light all the way back to the Sun */}
          <Spark
            id="bn"
            x={700}
            y={cy - 10}
            r={78}
            angle={0}
            trail={620}
            wave={74}
            amp={16}
            phase={10}
            brow={0.02}
            mouth={0.9}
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
