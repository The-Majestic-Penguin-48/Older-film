import React from "react";
import { C, Tube } from "../older/neon";

// Small neon icons for the channel's subjects, each drawn about 100px across,
// centred on (0, 0). They hint that the channel covers any kind of true story.
export type IconName =
  | "atom"
  | "drop"
  | "heart"
  | "pyramid"
  | "planet"
  | "dna"
  | "leaf"
  | "bolt"
  | "hourglass"
  | "envelope"
  | "crescent"
  | "gear"
  | "tree"
  | "eye"
  | "flask"
  | "bone";

export const ICON_COLOR: Record<IconName, string> = {
  atom: C.cyan,
  drop: C.cyan,
  heart: C.pink,
  pyramid: C.amber,
  planet: C.violet,
  dna: C.mint,
  leaf: C.mint,
  bolt: C.amber,
  hourglass: C.amber,
  envelope: C.cyan,
  crescent: C.moon,
  gear: C.violet,
  tree: C.mint,
  eye: C.amber,
  flask: C.pink,
  bone: C.moon,
};

const shapes: Record<IconName, () => React.ReactNode> = {
  atom: () => (
    <>
      {[0, 60, 120].map((a) => (
        <ellipse
          key={a}
          cx={0}
          cy={0}
          rx={50}
          ry={18}
          transform={`rotate(${a})`}
        />
      ))}
      <circle cx={0} cy={0} r={8} />
    </>
  ),
  drop: () => (
    <>
      <path d="M 0 -52 C 18 -24 38 -4 38 18 A 38 38 0 0 1 -38 18 C -38 -4 -18 -24 0 -52 Z" />
      <path d="M -18 16 A 18 18 0 0 0 -4 34" />
    </>
  ),
  heart: () => (
    <>
      <path d="M 0 44 C -30 20 -50 4 -50 -16 C -50 -36 -34 -46 -20 -46 C -10 -46 -2 -40 0 -30 C 2 -40 10 -46 20 -46 C 34 -46 50 -36 50 -16 C 50 4 30 20 0 44 Z" />
      <path d="M -34 -6 L -14 -6 L -6 -22 L 4 10 L 12 -6 L 32 -6" />
    </>
  ),
  pyramid: () => (
    <>
      <path d="M -56 40 L 0 -46 L 56 40 Z" />
      <path d="M 0 -46 L 14 40" />
      <path d="M -30 0 L 33 0 M -45 22 L 45 22" />
    </>
  ),
  planet: () => (
    <>
      <circle cx={0} cy={0} r={30} />
      <ellipse cx={0} cy={0} rx={56} ry={14} transform="rotate(-18)" />
    </>
  ),
  dna: () => {
    const strand = (sgn: number) =>
      new Array(25)
        .fill(0)
        .map((_, k) => {
          const y = -54 + (108 * k) / 24;
          const x = sgn * 26 * Math.sin((k / 24) * Math.PI * 2);
          return `${k === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join(" ");
    return (
      <>
        <path d={strand(1)} />
        <path d={strand(-1)} />
        {[2.5, 5, 7, 9.5, 14.5, 17, 19, 21.5].map((k) => {
          const y = -54 + (108 * k) / 24;
          const x = 26 * Math.sin((k / 24) * Math.PI * 2);
          return <line key={k} x1={-x} y1={y} x2={x} y2={y} />;
        })}
      </>
    );
  },
  leaf: () => (
    <>
      <path d="M -42 42 C -46 -10 -10 -46 46 -46 C 46 10 10 46 -42 42 Z" />
      <path d="M -42 42 L 30 -30 M -10 10 L -12 -14 M 8 -8 L 30 -6" />
    </>
  ),
  bolt: () => <path d="M 10 -54 L -30 8 L -2 8 L -12 54 L 30 -10 L 2 -10 Z" />,
  hourglass: () => (
    <>
      <path d="M -34 -52 L 34 -52 M -34 52 L 34 52" />
      <path d="M -26 -52 C -26 -20 -5 -10 -5 0 C -5 10 -26 20 -26 52" />
      <path d="M 26 -52 C 26 -20 5 -10 5 0 C 5 10 26 20 26 52" />
      <path d="M -18 46 Q 0 26 18 46 Z" />
      <path d="M -14 -30 L 14 -30" />
    </>
  ),
  envelope: () => (
    <>
      <rect x={-52} y={-34} width={104} height={68} rx={6} />
      <path d="M -52 -30 L 0 8 L 52 -30" />
    </>
  ),
  crescent: () => (
    <path d="M 18 -46 A 48 48 0 1 0 18 46 A 38 38 0 1 1 18 -46 Z" />
  ),
  gear: () => (
    <>
      <circle cx={0} cy={0} r={16} />
      <path
        d={
          new Array(8)
            .fill(0)
            .map((_, i) => {
              const pts: string[] = [];
              for (const [da, rr] of [
                [-0.22, 34],
                [-0.14, 48],
                [0.14, 48],
                [0.22, 34],
              ] as const) {
                const a = (i / 8) * Math.PI * 2 + da;
                pts.push(
                  `${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`,
                );
              }
              return (i === 0 ? "M " : "L ") + pts.join(" L ");
            })
            .join(" ") + " Z"
        }
      />
    </>
  ),
  tree: () => (
    <>
      <path d="M -6 52 L -6 14 M 6 52 L 6 14 M -30 52 L 30 52" />
      <path d="M -6 14 C -50 14 -52 -26 -24 -30 C -24 -56 24 -56 24 -30 C 52 -26 50 14 6 14" />
    </>
  ),
  eye: () => (
    <>
      <path d="M -56 0 Q 0 -46 56 0 Q 0 46 -56 0 Z" />
      <circle cx={0} cy={0} r={18} />
      <circle cx={0} cy={0} r={6} />
    </>
  ),
  flask: () => (
    <>
      <path d="M -14 -52 L 14 -52 M -10 -52 L -10 -14 L -42 44 L 42 44 L 10 -14 L 10 -52" />
      <path d="M -28 18 L 28 18" />
      <circle cx={-6} cy={30} r={4} />
      <circle cx={12} cy={-2} r={3} />
    </>
  ),
  bone: () => (
    <path d="M -34 -12 L 34 -12 A 14 14 0 1 1 46 4 A 14 14 0 1 1 34 12 L -34 12 A 14 14 0 1 1 -46 -4 A 14 14 0 1 1 -34 -12 Z" />
  ),
};

export const Icon: React.FC<{
  name: IconName;
  x: number;
  y: number;
  size?: number; // 1 = about 100px across
  rot?: number;
  o?: number;
  w?: number;
}> = ({ name, x, y, size = 1, rot = 0, o = 1, w = 4.5 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${size})`}>
    <Tube c={ICON_COLOR[name]} w={w / size} o={o}>
      {shapes[name]()}
    </Tube>
  </g>
);
