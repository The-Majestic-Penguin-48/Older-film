import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { NarratorLine } from "../../film/Overlays";
import { BAR, fontFamily } from "../../film/theme";
import { C, clamp, fmt, Glow, neon, Tag, Tube } from "../neon";

// ----------------------------------------------------------------------------
// Scene 2: rewind ~170,000 years (5 s)
// ----------------------------------------------------------------------------
export const REWIND_DUR = 150;
export const REWIND_SFX = { start: 10, land: 100 };

const rollValue = (f: number) =>
  interpolate(f, [REWIND_SFX.start, REWIND_SFX.land], [0, 170000], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

export const Rewind: React.FC = () => {
  const frame = useCurrentFrame();
  const v = rollValue(frame);
  const speed = Math.abs(rollValue(frame) - rollValue(frame - 1)) / 4000; // 0..~1
  const landed = frame >= REWIND_SFX.land;
  const o = landed ? neon(frame, REWIND_SFX.land, null, 7) : 1;
  const split = Math.min(14, speed * 14);
  const rolling = frame >= REWIND_SFX.start && !landed;
  const sub = interpolate(frame, [110, 122], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={1920} height={1080}>
        <defs>
          <Glow />
        </defs>
        <g filter="url(#glow)">
          {rolling
            ? new Array(7).fill(0).map((_, i) => {
                const y = BAR + random(`gy${frame}-${i}`) * (1080 - BAR * 2);
                const x = random(`gx${frame}-${i}`) * 1400;
                const w = 200 + random(`gw${frame}-${i}`) * 700;
                return (
                  <line
                    key={i}
                    x1={x}
                    y1={y}
                    x2={x + w}
                    y2={y}
                    stroke={i % 2 ? C.violet : C.cyan}
                    strokeWidth={2 + random(`gh${frame}-${i}`) * 3}
                    opacity={0.25 + 0.5 * speed}
                  />
                );
              })
            : null}
        </g>
      </svg>
      {/* REWIND tag */}
      <div
        style={{
          position: "absolute",
          top: BAR + 30,
          left: 50,
          fontFamily,
          fontWeight: 700,
          fontSize: 34,
          letterSpacing: 4,
          color: "#fff",
          textShadow: `0 0 10px ${C.cyan}, 0 0 24px ${C.cyan}`,
          opacity:
            rolling && Math.floor(frame / 8) % 2 === 0 ? 1 : rolling ? 0.35 : 0,
        }}
      >
        ◀◀ REWIND
      </div>
      {/* Counter */}
      <div
        style={{
          position: "absolute",
          top: 330,
          width: "100%",
          textAlign: "center",
          fontFamily,
          opacity: o,
        }}
      >
        <div
          style={{
            fontSize: 150,
            fontWeight: 700,
            color: "#fff",
            lineHeight: 1,
            translate: `0px ${speed * 6}px`,
            scale: `1 ${1 + speed * 0.08}`,
            textShadow: `${-split}px 0 0 ${C.cyan}cc, ${split}px 0 0 ${C.pink}cc, 0 0 18px #fff8, 0 0 44px ${C.violet}`,
          }}
        >
          {landed ? "~170,000" : fmt(v)}
        </div>
        <div
          style={{
            fontSize: 42,
            fontWeight: 700,
            letterSpacing: 10,
            color: C.violet,
            marginTop: 14,
            textShadow: `0 0 12px ${C.violet}`,
          }}
        >
          YEARS AGO
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 650,
          width: "100%",
          textAlign: "center",
          fontFamily,
          fontSize: 44,
          color: "#fff",
          opacity: sub,
          textShadow: "0 0 12px #fff6",
        }}
      >
        Earth is in an ice age.
      </div>
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------------------
// Scene 3: the Sun in cross-section, then dive into the core (7 s)
// ----------------------------------------------------------------------------
export const SUN_DUR = 210;
export const SUN_SFX = { surface: 8, conv: 34, rad: 56, core: 78, dive: 126 };
const CX = 900;
const CY = 560;
const R = 360;

const polar = (r: number, deg: number) => ({
  x: CX + r * Math.cos((deg * Math.PI) / 180),
  y: CY + r * Math.sin((deg * Math.PI) / 180),
});

export const SunIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const oSurf = neon(frame, SUN_SFX.surface, null, 1);
  const oConv = neon(frame, SUN_SFX.conv, null, 2);
  const oRad = neon(frame, SUN_SFX.rad, null, 3);
  const oCore = neon(frame, SUN_SFX.core, null, 4);
  const labels = interpolate(frame, [112, 124], [1, 0], clamp);
  const zoom = interpolate(frame, [SUN_SFX.dive, SUN_DUR], [1, 18], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const white = interpolate(frame, [192, SUN_DUR], [0, 1], clamp);

  // Convection cells in the outer 30%.
  const cells = new Array(20).fill(0).map((_, i) => {
    const a = (i / 20) * 360 + frame * 0.15;
    const p = polar(R * 0.85, a);
    return { ...p, a, dir: i % 2 ? 1 : -1 };
  });
  // Faint random-walk scribbles in the radiative zone.
  const scribbles = new Array(9).fill(0).map((_, i) => {
    let x = polar(
      R * (0.3 + random(`rw0${i}`) * 0.3),
      random(`rwa${i}`) * 360,
    ).x;
    let y = polar(
      R * (0.3 + random(`rw0${i}`) * 0.3),
      random(`rwa${i}`) * 360,
    ).y;
    const pts = [`M ${x} ${y}`];
    for (let k = 0; k < 9; k++) {
      x += (random(`rx${i}-${k}`) - 0.5) * 46;
      y += (random(`ry${i}-${k}`) - 0.5) * 46;
      pts.push(`L ${x} ${y}`);
    }
    return pts.join(" ");
  });

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={1920} height={1080}>
        <defs>
          <Glow />
          <radialGradient id="sunGlow">
            <stop offset="0%" stopColor={C.amber} stopOpacity={0.4} />
            <stop offset="45%" stopColor={C.amber} stopOpacity={0.12} />
            <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="coreFill">
            <stop offset="0%" stopColor="#fff6dc" stopOpacity={0.9} />
            <stop offset="60%" stopColor={C.amber} stopOpacity={0.35} />
            <stop offset="100%" stopColor={C.amber} stopOpacity={0.08} />
          </radialGradient>
        </defs>
        <g filter="url(#glow)">
          <g
            transform={`translate(${CX} ${CY}) scale(${zoom}) translate(${-CX} ${-CY})`}
          >
            <circle
              cx={CX}
              cy={CY}
              r={R * 2.4}
              fill="url(#sunGlow)"
              opacity={oSurf}
            />
            {/* Surface + prominences */}
            <Tube c={C.amber} w={8} o={oSurf} fill={C.bg}>
              <circle cx={CX} cy={CY} r={R} />
            </Tube>
            <Tube c={C.amber} w={4} o={oSurf * 0.85}>
              {new Array(12).fill(0).map((_, i) => {
                const a = i * 30 + 8 + Math.sin(frame / 30 + i) * 3;
                const h = 24 + 18 * Math.abs(Math.sin(frame / 18 + i * 1.7));
                const p1 = polar(R + 2, a - 4);
                const p2 = polar(R + 2, a + 4);
                const c = polar(R + h * 2.2, a);
                return (
                  <path
                    key={i}
                    d={`M ${p1.x} ${p1.y} Q ${c.x} ${c.y} ${p2.x} ${p2.y}`}
                  />
                );
              })}
            </Tube>
            {/* Convective zone */}
            <Tube c={C.amber} w={3} o={oConv * 0.9} dash="14 12">
              <circle cx={CX} cy={CY} r={R * 0.7} />
            </Tube>
            <Tube
              c={C.amber}
              w={2.5}
              o={oConv * 0.75}
              dash="18 10"
              dashOffset={-frame * 2}
            >
              {cells.map((c, i) => (
                <ellipse
                  key={i}
                  cx={c.x}
                  cy={c.y}
                  rx={R * 0.12}
                  ry={R * 0.065}
                  transform={`rotate(${c.a + 90} ${c.x} ${c.y})`}
                />
              ))}
            </Tube>
            {/* Radiative zone: light wandering */}
            <Tube c={C.mint} w={1.8} o={oRad * 0.55}>
              {scribbles.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </Tube>
            {/* Core */}
            <circle
              cx={CX}
              cy={CY}
              r={R * 0.25}
              fill="url(#coreFill)"
              opacity={oCore}
            />
            <Tube c="#fff3c4" w={5} o={oCore}>
              <circle cx={CX} cy={CY} r={R * 0.25} />
            </Tube>
            {new Array(26).fill(0).map((_, i) => {
              const a = random(`cd${i}`) * Math.PI * 2;
              const rr = Math.sqrt(random(`cr${i}`)) * R * 0.21;
              return (
                <circle
                  key={i}
                  cx={CX + Math.cos(a) * rr + Math.sin(frame * 0.9 + i) * 3}
                  cy={CY + Math.sin(a) * rr + Math.cos(frame * 1.1 + i * 2) * 3}
                  r={2.4}
                  fill="#fff3c4"
                  opacity={oCore}
                />
              );
            })}
          </g>
          {/* Labels (screen space) */}
          <g opacity={labels}>
            <Tag
              {...polar(R, -38)}
              dx={1450 - polar(R, -38).x}
              dy={250 - polar(R, -38).y}
              text="SURFACE"
              sub="~5,500 °C"
              c={C.amber}
              o={oSurf}
            />
            <Tag
              {...polar(R * 0.85, -8)}
              dx={1450 - polar(R * 0.85, -8).x}
              dy={430 - polar(R * 0.85, -8).y}
              text="CONVECTIVE ZONE"
              sub="hot plasma rises"
              c={C.amber}
              o={oConv}
            />
            <Tag
              {...polar(R * 0.47, 22)}
              dx={1450 - polar(R * 0.47, 22).x}
              dy={620 - polar(R * 0.47, 22).y}
              text="RADIATIVE ZONE"
              sub="light wanders"
              c={C.mint}
              o={oRad}
            />
            <Tag
              {...polar(R * 0.1, 40)}
              dx={1450 - polar(R * 0.1, 40).x}
              dy={810 - polar(R * 0.1, 40).y}
              text="CORE"
              sub="15 MILLION °C"
              c="#fff3c4"
              o={oCore}
            />
          </g>
        </g>
        <rect
          x={0}
          y={0}
          width={1920}
          height={1080}
          fill="#fff1cf"
          opacity={white}
        />
      </svg>
      <Sequence from={4} durationInFrames={100} layout="none">
        <NarratorLine text="Our Sun. Let's look inside." />
      </Sequence>
    </AbsoluteFill>
  );
};
