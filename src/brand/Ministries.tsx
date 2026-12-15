import React from "react";
import { AbsoluteFill, random } from "remotion";
import { fontFamily } from "../film/theme";
import { C, Spark, Tube } from "../older/neon";
import { BrandGlow, StarField, Vignette } from "./Brand";

// ============================================================================
// NEON MINISTRIES: tiny stories told in true light.
// The channel's profile picture and banner. Pip (the first light of Genesis
// 1:3) in a soft glow of warm light from above, and neon icons from across the
// Bible, from the ark to the empty tomb.
// ============================================================================
export const MINISTRY_NAME = "Neon Ministries";
export const MINISTRY_TAGLINE = "tiny stories told in true light";

const GOLD = "#fff0c2";
const GLORY = "#ffd98a";

// ---------------------------------------------------------------------------
// Bible icons, each about 100px across, centred on (0, 0).
// ---------------------------------------------------------------------------
export type BibleIconName =
  | "ark"
  | "dove"
  | "rainbow"
  | "tablets"
  | "star"
  | "tomb"
  | "fish"
  | "lamp"
  | "bush"
  | "cross"
  | "crown"
  | "sling";

const ICON_C: Record<BibleIconName, string> = {
  ark: C.amber,
  dove: "#ffffff",
  rainbow: C.cyan,
  tablets: GOLD,
  star: GOLD,
  tomb: C.mint,
  fish: C.cyan,
  lamp: C.amber,
  bush: C.pink,
  cross: GOLD,
  crown: C.amber,
  sling: C.violet,
};

const shapes: Record<BibleIconName, () => React.ReactNode> = {
  ark: () => (
    <>
      <path d="M -58 6 L 58 6 L 42 34 L -42 34 Z" />
      <path d="M -30 6 L -30 -20 L 30 -20 L 30 6" />
      <path d="M -38 -20 L 0 -42 L 38 -20" />
      <rect x={-8} y={-12} width={16} height={12} rx={2} />
      <path d="M -70 44 Q -52 36 -35 44 Q -18 52 0 44 Q 18 36 35 44 Q 52 52 70 44" />
    </>
  ),
  dove: () => (
    <>
      <path d="M -52 8 Q -24 -6 6 2 Q 26 -14 42 -10 L 56 -4 L 42 2 Q 30 22 0 20 Q -26 18 -52 8 Z" />
      <path d="M -6 4 Q -2 -36 28 -46 Q 16 -18 14 0" />
      <path d="M 56 -4 Q 66 4 72 16" />
      <ellipse cx={66} cy={8} rx={7} ry={3.5} transform="rotate(40 66 8)" />
      <ellipse cx={72} cy={18} rx={7} ry={3.5} transform="rotate(70 72 18)" />
      <circle cx={38} cy={-6} r={2.5} />
    </>
  ),
  rainbow: () => (
    <>
      <path d="M -56 30 A 56 56 0 0 1 56 30" />
      <path d="M -42 30 A 42 42 0 0 1 42 30" />
      <path d="M -28 30 A 28 28 0 0 1 28 30" />
      <path d="M -70 30 L -48 30 M 48 30 L 70 30" />
    </>
  ),
  tablets: () => (
    <>
      <path d="M -50 44 L -50 -18 A 23 23 0 0 1 -4 -18 L -4 44 Z" />
      <path d="M 4 44 L 4 -18 A 23 23 0 0 1 50 -18 L 50 44 Z" />
      {[-8, 8, 24].map((y) => (
        <path key={y} d={`M -40 ${y} L -14 ${y} M 14 ${y} L 40 ${y}`} />
      ))}
      <path d="M -36 -22 L -18 -22 M 18 -22 L 36 -22" />
    </>
  ),
  star: () => (
    <>
      <path d="M 0 -56 L 10 -10 L 52 0 L 10 10 L 0 70 L -10 10 L -52 0 L -10 -10 Z" />
      <path d="M -26 -26 L -8 -8 M 26 -26 L 8 -8 M -26 26 L -8 8 M 26 26 L 8 8" />
    </>
  ),
  tomb: () => (
    <>
      <path d="M -62 40 Q -56 -40 -4 -44 Q 46 -40 52 40" />
      <path d="M -26 40 L -26 6 A 18 18 0 0 1 10 6 L 10 40" />
      <circle cx={46} cy={18} r={22} />
      <path d="M -74 40 L 74 40" />
      <path d="M -8 -8 L -8 -22 M -20 -2 L -30 -10 M 4 -2 L 14 -10" />
    </>
  ),
  fish: () => (
    <>
      <path d="M 52 -24 Q 4 34 -50 0 Q 4 -34 52 24" />
      <circle cx={-28} cy={-3} r={3} />
    </>
  ),
  lamp: () => (
    <>
      <path d="M -50 14 Q -40 36 0 36 Q 40 36 50 14 Q 20 4 -20 8 Q -40 10 -50 14 Z" />
      <path d="M 50 14 L 66 4" />
      <path d="M -50 18 Q -66 18 -64 4 Q -62 -6 -50 2" />
      <path d="M 66 -2 Q 58 -18 66 -36 Q 76 -18 66 -2 Z" />
    </>
  ),
  bush: () => (
    <>
      <path d="M -40 44 Q -50 10 -30 -8 Q -26 14 -14 20 Q -18 -18 0 -46 Q 18 -18 14 20 Q 26 14 30 -8 Q 50 10 40 44" />
      <path d="M -40 44 L 40 44 M -20 44 L -10 24 M 20 44 L 10 24 M 0 44 L 0 18" />
    </>
  ),
  cross: () => (
    <>
      <path d="M 0 -58 L 0 58 M -32 -24 L 32 -24" />
      <path d="M -46 -56 L -36 -46 M 46 -56 L 36 -46 M -54 -24 L -44 -24 M 54 -24 L 44 -24" />
    </>
  ),
  crown: () => (
    <>
      <path d="M -50 30 L -54 -24 L -26 4 L 0 -38 L 26 4 L 54 -24 L 50 30 Z" />
      <path d="M -50 42 L 50 42" />
      <circle cx={0} cy={14} r={6} />
    </>
  ),
  sling: () => (
    <>
      <path d="M -54 -40 Q -10 30 0 30 Q 10 30 54 -40" />
      <ellipse cx={0} cy={30} rx={16} ry={9} />
      <circle cx={-54} cy={-44} r={5} />
      <circle cx={26} cy={-44} r={11} />
    </>
  ),
};

export const BibleIcon: React.FC<{
  name: BibleIconName;
  x: number;
  y: number;
  size?: number;
  rot?: number;
  o?: number;
  w?: number;
}> = ({ name, x, y, size = 1, rot = 0, o = 1, w = 4.5 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${size})`}>
    {name === "rainbow" ? (
      // The rainbow keeps its colours.
      <>
        {[
          ["M -56 30 A 56 56 0 0 1 56 30", C.pink],
          ["M -42 30 A 42 42 0 0 1 42 30", C.amber],
          ["M -28 30 A 28 28 0 0 1 28 30", C.cyan],
        ].map(([d, c]) => (
          <Tube key={d} c={c} w={w / size} o={o}>
            <path d={d} />
          </Tube>
        ))}
      </>
    ) : (
      <Tube c={ICON_C[name]} w={w / size} o={o}>
        {shapes[name]()}
      </Tube>
    )}
  </g>
);

// Warm light from above: the same "Presence" look as the films.
const FirstLight: React.FC<{ id: string; x: number; y: number; r: number; rays: number; o?: number }> = ({
  id,
  x,
  y,
  r,
  rays,
  o = 1,
}) => (
  <g opacity={o}>
    <defs>
      <radialGradient id={`${id}-g`} cx={x} cy={y} r={r} gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" stopOpacity={0.55} />
        <stop offset="30%" stopColor={GLORY} stopOpacity={0.36} />
        <stop offset="65%" stopColor={GLORY} stopOpacity={0.1} />
        <stop offset="100%" stopColor={GLORY} stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${id}-ray`} cx={x} cy={y} r={r} gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fff6dc" stopOpacity={0.5} />
        <stop offset="50%" stopColor={GLORY} stopOpacity={0.2} />
        <stop offset="100%" stopColor={GLORY} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id}-g)`} />
    {new Array(rays).fill(0).map((_, i) => {
      const a = (i / rays) * Math.PI * 2 + 0.2;
      const w = 0.018 + 0.022 * random(`${id}rw${i}`);
      const len = r * (0.8 + 0.3 * random(`${id}rl${i}`));
      const p = (ang: number) => `${x + Math.cos(ang) * len} ${y + Math.sin(ang) * len}`;
      return <polygon key={i} points={`${x} ${y} ${p(a - w)} ${p(a + w)}`} fill={`url(#${id}-ray)`} />;
    })}
  </g>
);

// ---------------------------------------------------------------------------
// Profile picture: 800x800. One bold idea at 98px: Pip, glowing in first light.
// ---------------------------------------------------------------------------
export const MinistriesPic: React.FC = () => {
  const S = 800;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={S} height={S}>
        <defs>
          <BrandGlow w={S} h={S} near={5} far={20} />
          <radialGradient id="mp-bg" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#1e1708" />
            <stop offset="100%" stopColor={C.bg} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={S} height={S} fill="url(#mp-bg)" />
        <StarField w={S} h={S} n={50} seed="mp" keepOut={(x, y) => Math.hypot(x - 400, y - 420) < 300} />
        <FirstLight id="mp" x={400} y={420} r={420} rays={18} />
        <g filter="url(#bglow)">
          <Spark id="mpPip" x={400} y={420} r={196} brow={-0.15} mouth={1.1} lookX={0} lookY={-0.45} halo={0} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Banner: 2560x1440. The centre strip (1546x423) is on every device: Pip and
// the name live there. Desktop shows the wings, TVs the whole canvas: both get
// icons from across the Bible.
// ---------------------------------------------------------------------------
export const MINISTRY_SAFE = { x: 507, y: 508, w: 1546, h: 423 };
type Placed = [BibleIconName, number, number, number, number];
const WING: Placed[] = [
  ["ark", 170, 640, 1.05, -4],
  ["dove", 400, 560, 0.8, -10],
  ["rainbow", 285, 840, 1.0, 0],
  ["tablets", 2150, 610, 0.85, 6],
  ["star", 2370, 700, 0.85, 0],
  ["tomb", 2170, 850, 0.9, 0],
  ["lamp", 2470, 880, 0.7, -8],
  ["fish", 450, 760, 0.7, 8],
];
const TV: Placed[] = [
  ["bush", 240, 290, 0.85, 0],
  ["crown", 720, 200, 0.8, -8],
  ["sling", 1200, 320, 0.75, 6],
  ["cross", 1660, 200, 0.85, 0],
  ["fish", 2080, 330, 0.8, -10],
  ["dove", 2440, 220, 0.75, 8],
  ["lamp", 330, 1150, 0.8, 0],
  ["star", 820, 1250, 0.7, 12],
  ["tablets", 1290, 1110, 0.7, -6],
  ["ark", 1760, 1240, 0.75, 4],
  ["crown", 2260, 1120, 0.7, 10],
];

export const MinistriesBanner: React.FC<{ showSafeArea?: boolean }> = ({ showSafeArea = false }) => {
  const W = 2560;
  const H = 1440;
  const cy = 720;
  const titleX = 1470;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={W} height={H}>
        <defs>
          <BrandGlow w={W} h={H} />
        </defs>
        <StarField w={W} h={H} n={340} seed="mb" keepOut={(x, y) => x > 600 && x < 2020 && y > 560 && y < 880} />
        <FirstLight id="mb" x={740} y={cy - 4} r={330} rays={18} o={0.9} />
        <g filter="url(#bglow)">
          {TV.map(([n, x, y, sz, r], i) => (
            <BibleIcon key={`t${i}`} name={n} x={x} y={y} size={sz} rot={r} o={0.55} />
          ))}
          {WING.map(([n, x, y, sz, r], i) => (
            <BibleIcon key={`w${i}`} name={n} x={x} y={y} size={sz} rot={r} />
          ))}
          <Spark id="mbPip" x={740} y={cy - 4} r={96} brow={-0.1} mouth={1.1} lookX={0.6} lookY={-0.2} halo={0} />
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
            {MINISTRY_NAME}
          </text>
          <Tube c={GLORY} w={5}>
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
            fontSize={52}
            letterSpacing={2}
            fill={GOLD}
          >
            {MINISTRY_TAGLINE}
          </text>
        </g>
        {showSafeArea ? (
          <rect
            x={MINISTRY_SAFE.x}
            y={MINISTRY_SAFE.y}
            width={MINISTRY_SAFE.w}
            height={MINISTRY_SAFE.h}
            fill="none"
            stroke="#ff4fb8"
            strokeWidth={3}
            strokeDasharray="14 10"
          />
        ) : null}
        <Vignette id="mb-vig" w={W} h={H} />
      </svg>
    </AbsoluteFill>
  );
};
