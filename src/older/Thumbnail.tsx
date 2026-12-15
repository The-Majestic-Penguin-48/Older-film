import React from "react";
import { AbsoluteFill } from "remotion";
import { BrandGlow, StarField } from "../brand/Brand";
import { fontFamily } from "../film/theme";
import { C, Spark, Tube } from "./neon";

// YouTube thumbnail for OLDER. (1280x720). It must read at phone size
// (about 170px wide): one eye, one spark of light, one big number.
// The bottom-right corner is kept clear for YouTube's duration badge.
const TW = 1280;
const TH = 720;

const EYE = { x: 345, y: 385, half: 315, lid: 200 };
const MOON = { x: 1150, y: 112, r: 66 };
const PIP = { x: 700, y: 236, r: 58 };

export const OlderThumbnail: React.FC = () => {
  const { x: ex, y: ey, half, lid } = EYE;
  const eyePath = `M ${ex - half} ${ey} Q ${ex} ${ey - lid * 2} ${ex + half} ${ey} Q ${ex} ${ey + lid * 1.7} ${ex - half} ${ey} Z`;
  const iris = 122;
  const pupil = 56;
  // Pip flies from the Moon towards the eye.
  const angle = Math.atan2(ey - PIP.y, ex - PIP.x);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={TW} height={TH}>
        <defs>
          <BrandGlow w={TW} h={TH} near={3.5} far={14} />
          <clipPath id="th-eye">
            <path d={eyePath} />
          </clipPath>
          <radialGradient id="th-moon">
            <stop offset="0%" stopColor={C.moon} stopOpacity={0.3} />
            <stop offset="100%" stopColor={C.moon} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="th-warm" cx="27%" cy="54%" r="45%">
            <stop offset="0%" stopColor={C.amber} stopOpacity={0.13} />
            <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={TW} height={TH} fill="url(#th-warm)" />
        <StarField
          w={TW}
          h={TH}
          n={150}
          seed="th"
          keepOut={(x, y) =>
            Math.abs(x - ex) < half + 20 && Math.abs(y - ey) < lid + 40
              ? true
              : x > 640 && y > 380
          }
        />
        <circle cx={MOON.x} cy={MOON.y} r={MOON.r * 3} fill="url(#th-moon)" />
        <g filter="url(#bglow)">
          {/* The Moon, where the light last bounced */}
          <Tube c={C.moon} w={5} fill={C.bg}>
            <circle cx={MOON.x} cy={MOON.y} r={MOON.r} />
          </Tube>
          <Tube c={C.moon} w={3} o={0.75}>
            <circle cx={MOON.x - 22} cy={MOON.y - 18} r={14} />
            <circle cx={MOON.x + 24} cy={MOON.y + 10} r={10} />
            <circle cx={MOON.x - 4} cy={MOON.y + 30} r={7} />
          </Tube>

          {/* The eye */}
          <g clipPath="url(#th-eye)">
            <Tube c={C.cyan} w={5}>
              <circle cx={ex} cy={ey} r={iris} />
            </Tube>
            <Tube c={C.cyan} w={2.5} o={0.8}>
              {new Array(28).fill(0).map((_, i) => {
                const a = (i / 28) * Math.PI * 2;
                const r1 = pupil + 8;
                const r2 = i % 2 ? iris - 18 : iris - 38;
                return (
                  <line
                    key={i}
                    x1={ex + Math.cos(a) * r1}
                    y1={ey + Math.sin(a) * r1}
                    x2={ex + Math.cos(a) * r2}
                    y2={ey + Math.sin(a) * r2}
                  />
                );
              })}
            </Tube>
            <circle cx={ex} cy={ey} r={pupil} fill="#000" />
            <Tube c={C.cyan} w={3}>
              <circle cx={ex} cy={ey} r={pupil} />
            </Tube>
            {/* the Moon, reflected */}
            <Tube c={C.moon} w={2.5} o={0.9}>
              <circle cx={ex + 62} cy={ey - 52} r={14} />
            </Tube>
            <circle
              cx={ex - 30}
              cy={ey - 30}
              r={8}
              fill="#ffffff"
              opacity={0.9}
            />
          </g>
          <Tube c={C.amber} w={6}>
            <path d={eyePath} />
          </Tube>
          <Tube c={C.amber} w={4}>
            {[0.2, 0.32, 0.44, 0.56, 0.68, 0.8].map((k, i) => {
              const x = ex - half + 2 * half * k;
              const yTop = ey - lid * 2 * 2 * k * (1 - k);
              return (
                <line
                  key={i}
                  x1={x}
                  y1={yTop}
                  x2={x + (k - 0.5) * 40}
                  y2={yTop - 34 - 10 * Math.sin(k * Math.PI)}
                />
              );
            })}
          </Tube>

          {/* Pip, about to land */}
          <Spark
            id="th-pip"
            x={PIP.x}
            y={PIP.y}
            r={PIP.r}
            angle={angle}
            trail={430}
            wave={62}
            amp={13}
            phase={8}
            brow={-0.5}
            mouth={1}
            lookX={-0.7}
            lookY={0.45}
          />

          {/* The hook */}
          <text
            x={1236}
            y={492}
            textAnchor="end"
            fontFamily={fontFamily}
            fontWeight={700}
            fontSize={150}
            letterSpacing={1}
            fill="#fff7dc"
            stroke={C.amber}
            strokeWidth={5}
            paintOrder="stroke"
          >
            170,000
          </text>
          <text
            x={1236}
            y={600}
            textAnchor="end"
            fontFamily={fontFamily}
            fontWeight={700}
            fontSize={84}
            letterSpacing={2}
            fill="#ffffff"
            stroke={C.mint}
            strokeWidth={3}
            paintOrder="stroke"
          >
            YEARS OLD
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
