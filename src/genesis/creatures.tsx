import React from "react";
import { G, Tube } from "./kit";

// Neon creatures, drawn as tubes with feet (or belly) at (0, 0), facing right.
// `t` is a time value (frames) for idle motion; `o` is opacity.

type C = { x: number; y: number; s?: number; c?: string; o?: number; t?: number; flip?: boolean };

const wrap = (
  { x, y, s = 1, o = 1, flip = false }: C,
  children: React.ReactNode,
) =>
  o <= 0.001 ? null : (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {children}
    </g>
  );

const Eye: React.FC<{ x: number; y: number; c: string; r?: number }> = ({ x, y, c, r = 5 }) => (
  <circle cx={x} cy={y} r={r} fill={c} />
);

export const Fish: React.FC<C> = (p) => {
  const c = p.c ?? G.cyan;
  const t = p.t ?? 0;
  const tail = Math.sin(t / 4) * 8;
  return wrap(
    p,
    <>
      <Tube c={c} w={4}>
        <path d="M -40 0 Q 0 -30 40 0 Q 0 30 -40 0 Z" />
        <path d={`M -40 0 L -66 ${-18 + tail} L -60 0 L -66 ${18 + tail} Z`} />
      </Tube>
      <Eye x={22} y={-4} c={c} r={4} />
    </>,
  );
};

export const Bird: React.FC<C> = (p) => {
  const c = p.c ?? G.gold;
  const t = p.t ?? 0;
  const f = Math.sin(t / 4) * 22;
  return wrap(
    p,
    <Tube c={c} w={4}>
      <path d={`M -44 ${-f} Q -22 ${-f - 18} 0 0 Q 22 ${-f - 18} 44 ${-f}`} />
      <circle cx={6} cy={4} r={5} />
    </Tube>,
  );
};

export const Sheep: React.FC<C> = (p) => {
  const c = p.c ?? "#ffffff";
  const t = p.t ?? 0;
  const step = Math.sin(t / 5) * 4;
  return wrap(
    p,
    <>
      <Tube c={c} w={4} fill={G.bg}>
        <path d="M -50 -40 C -70 -60 -50 -90 -26 -84 C -16 -104 14 -104 22 -86 C 44 -96 64 -74 52 -54 C 66 -38 50 -16 30 -22 C 18 -6 -14 -6 -24 -20 C -50 -12 -66 -30 -50 -40 Z" />
        <ellipse cx={66} cy={-62} rx={18} ry={22} />
      </Tube>
      <Tube c={c} w={4}>
        <path d={`M -30 -18 L ${-32 + step} 0 M -10 -14 L ${-10 - step} 0 M 14 -14 L ${14 + step} 0 M 32 -20 L ${34 - step} 0`} />
        <path d="M 54 -78 L 44 -88 M 78 -78 L 88 -86" />
      </Tube>
      <Eye x={72} y={-64} c={c} r={3.5} />
    </>,
  );
};

export const Elephant: React.FC<C> = (p) => {
  const c = p.c ?? G.seth;
  const t = p.t ?? 0;
  const trunk = Math.sin(t / 12) * 10;
  return wrap(
    p,
    <>
      <Tube c={c} w={5} fill={G.bg}>
        <path d="M -110 -40 C -120 -150 60 -170 80 -90 L 80 -40 Z" />
        <path d="M -100 -40 L -100 0 L -70 0 L -70 -40 M 30 -40 L 30 0 L 60 0 L 60 -40" />
        <circle cx={100} cy={-120} r={48} />
        <path d="M 84 -158 C 20 -176 10 -76 74 -80 C 90 -82 92 -120 84 -158 Z" />
        <path d={`M 138 -104 C 166 -70 ${146 + trunk} -24 ${160 + trunk} -6 C ${168 + trunk} 4 ${182 + trunk} -2 ${178 + trunk} -14`} />
        <path d="M -110 -100 Q -130 -80 -126 -60" />
      </Tube>
      <Eye x={112} y={-132} c={c} r={5} />
    </>,
  );
};

export const Giraffe: React.FC<C> = (p) => {
  const c = p.c ?? G.amber;
  const t = p.t ?? 0;
  const neck = Math.sin(t / 18) * 6;
  return wrap(
    p,
    <>
      <Tube c={c} w={4} fill={G.bg}>
        <path d="M -60 -110 C -70 -150 40 -160 50 -120 C 56 -100 40 -90 -40 -92 C -60 -92 -62 -100 -60 -110 Z" />
        <path d={`M 40 -130 L ${70 + neck} -300 M 52 -120 L ${84 + neck} -296`} />
        <path d={`M ${66 + neck} -298 C ${70 + neck} -330 ${120 + neck} -330 ${124 + neck} -308 C ${124 + neck} -296 ${96 + neck} -290 ${80 + neck} -294`} />
        <path d={`M ${80 + neck} -326 L ${76 + neck} -344 M ${94 + neck} -326 L ${96 + neck} -344`} />
        <path d="M -50 -96 L -54 0 M -30 -94 L -28 0 M 24 -96 L 22 0 M 42 -100 L 46 0" />
        <path d="M -62 -110 Q -84 -90 -76 -60" />
      </Tube>
      {[
        [-30, -120],
        [0, -134],
        [24, -118],
        [62 + neck * 0.4, -200],
        [70 + neck * 0.6, -250],
      ].map(([sx, sy], i) => (
        <circle key={i} cx={sx} cy={sy} r={6} fill={c} opacity={0.8} />
      ))}
      <Eye x={104 + neck} y={-312} c={c} r={4} />
    </>,
  );
};

export const Rabbit: React.FC<C> = (p) => {
  const c = p.c ?? G.eve;
  const t = p.t ?? 0;
  const hop = Math.max(0, Math.sin(t / 7)) * 14;
  return wrap(
    { ...p, y: p.y - hop * (p.s ?? 1) },
    <>
      <Tube c={c} w={4} fill={G.bg}>
        <ellipse cx={0} cy={-26} rx={34} ry={26} />
        <circle cx={34} cy={-50} r={18} />
        <path d="M 30 -66 C 22 -110 36 -112 38 -68 M 42 -66 C 46 -108 60 -106 50 -64" />
        <circle cx={-36} cy={-30} r={7} />
      </Tube>
      <Eye x={40} y={-52} c={c} r={3} />
    </>,
  );
};

export const Lion: React.FC<C> = (p) => {
  const c = p.c ?? G.amber;
  const t = p.t ?? 0;
  const tail = Math.sin(t / 10) * 10;
  const mane: string[] = [];
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = i % 2 ? 52 : 40;
    mane.push(`${i ? "L" : "M"} ${70 + Math.cos(a) * r} ${-96 + Math.sin(a) * r}`);
  }
  return wrap(
    p,
    <>
      <Tube c={c} w={5} fill={G.bg}>
        <path d="M -80 -40 C -90 -110 40 -120 60 -70 L 60 -40 Z" />
        <path d="M -70 -40 L -72 0 M -44 -40 L -42 0 M 20 -40 L 18 0 M 44 -44 L 48 0" />
        <path d={`M -82 -80 Q -120 ${-90 + tail} -112 ${-130 + tail}`} />
        <path d={mane.join(" ") + " Z"} />
        <circle cx={70} cy={-96} r={28} />
      </Tube>
      <Eye x={62} y={-102} c={c} r={4} />
      <Eye x={82} y={-102} c={c} r={4} />
    </>,
  );
};

// The serpent (Genesis 3): solid black with a violet outline, like the Shadow.
// The serpent: a real snake, not a squiggle. A thick body that tapers to a
// fine tail, diamond scales down its back, a pale belly line, and a narrow
// wedge-shaped head with an amber slit eye. Head at (0, 0) facing +x; the
// body trails off to -x in slow S-curves.
export const Serpent: React.FC<
  C & {
    len?: number;
    head?: { x: number; y: number };
    tongue?: number;
    /** Lying on a surface this far below the head (local units): the body
     * rests on it with its belly, and only the neck lifts. */
    ground?: number;
  }
> = (p) => {
  const t = p.t ?? 0;
  const len = p.len ?? 360;
  const N = 64;
  const width = (u: number) => 3 + 23 * Math.pow(Math.min(1, u / 0.85), 0.7) * (u > 0.9 ? 1 - (u - 0.9) * 1.6 : 1);
  const pt = (u: number) => {
    // u: 0 tail .. 1 neck. Curves calm down near the neck so the head is steady.
    if (p.ground !== undefined) {
      const r = Math.min(1, Math.max(0, (u - 0.58) / 0.42));
      const rise = r * r * (3 - 2 * r);
      const bump = Math.max(0, Math.sin(u * 11 + t / 9)) * 3.5 * (1 - rise);
      return {
        x: -len * (1 - u) - 4,
        y: (p.ground - width(u) / 2 - bump) * (1 - rise),
      };
    }
    const calm = 1 - Math.pow(u, 6);
    const x = -len * (1 - u) - 4;
    const y = Math.sin(u * 7.5 + t / 11) * 17 * calm * (0.55 + 0.45 * (1 - u));
    return { x, y };
  };
  const L: string[] = [];
  const R: string[] = [];
  const belly: string[] = [];
  const frames: { x: number; y: number; nx: number; ny: number; tx: number; ty: number; w: number }[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const a = pt(Math.max(0, u - 0.004));
    const b = pt(Math.min(1, u + 0.004));
    const c = pt(u);
    let tx = b.x - a.x;
    let ty = b.y - a.y;
    const m = Math.hypot(tx, ty) || 1;
    tx /= m;
    ty /= m;
    const nx = -ty;
    const ny = tx;
    const w = width(u) / 2;
    frames.push({ x: c.x, y: c.y, nx, ny, tx, ty, w });
    L.push(`${(c.x + nx * w).toFixed(1)} ${(c.y + ny * w).toFixed(1)}`);
    R.push(`${(c.x - nx * w).toFixed(1)} ${(c.y - ny * w).toFixed(1)}`);
    belly.push(`${i ? "L" : "M"} ${(c.x - nx * w * 0.5).toFixed(1)} ${(c.y - ny * w * 0.5).toFixed(1)}`);
  }
  const body = `M ${L.join(" L ")} L ${R.reverse().join(" L ")} Z`;
  const diamonds: React.ReactNode[] = [];
  for (let i = 8; i <= 56; i += 4) {
    const f = frames[i];
    const d = f.w * 0.62;
    const pts = [
      [f.x + f.tx * d * 1.2, f.y + f.ty * d * 1.2],
      [f.x + f.nx * d * 0.7, f.y + f.ny * d * 0.7],
      [f.x - f.tx * d * 1.2, f.y - f.ty * d * 1.2],
      [f.x - f.nx * d * 0.7, f.y - f.ny * d * 0.7],
    ];
    diamonds.push(
      <path key={i} d={`M ${pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L ")} Z`} />,
    );
  }
  const tongue = p.tongue ?? 0;
  return wrap(
    p,
    <>
      <Tube c={G.violet} w={4} fill="#07040c">
        <path d={body} />
      </Tube>
      <Tube c="#e2c2ff" w={2} o={0.45}>
        <path d={belly.join(" ")} />
      </Tube>
      <Tube c={G.pink} w={2} o={0.8}>
        {diamonds}
      </Tube>
      {/* Head: a narrow wedge, a little wider than the neck at the jaw. */}
      <Tube c={G.violet} w={4} fill="#07040c">
        <path d="M -10 -11 C 6 -17 22 -18 34 -14 C 46 -10 56 -5 57 0 C 56 6 46 10 34 12 C 22 14 6 14 -10 11" />
      </Tube>
      <Tube c={G.violet} w={2} o={0.8}>
        <path d="M 56 2 Q 42 7 26 6" />
        <path d="M 16 -13 L 34 -11" />
      </Tube>
      <ellipse cx={27} cy={-5} rx={5.5} ry={3.8} fill={G.amber} />
      <rect x={26.2} y={-8.4} width={1.8} height={6.8} rx={0.9} fill="#000" />
      <circle cx={49} cy={-4} r={1.4} fill={G.violet} />
      {tongue > 0 ? (
        <Tube c={G.pink} w={2.5}>
          <path d={`M 56 3 L ${56 + 24 * tongue} 4 L ${64 + 30 * tongue} -3 M ${56 + 24 * tongue} 4 L ${64 + 30 * tongue} 11`} />
        </Tube>
      ) : null}
    </>,
  );
};
