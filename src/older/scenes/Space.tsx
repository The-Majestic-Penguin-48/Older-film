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
import {
  C,
  clamp,
  fizzOff,
  Glow,
  Hud,
  neon,
  Spark,
  Stars,
  Tag,
  Tube,
} from "../neon";

// ----------------------------------------------------------------------------
// Scene 9: 8 minutes 20 seconds through space (20 s)
// 1 frame = 1 simulated second, from frame 20 to 520 (500 s = 8:20).
// ----------------------------------------------------------------------------
export const SPACE_DUR = 600;
export const SPACE_T0 = 20;
export const SPACE_PASS = {
  mercury: SPACE_T0 + 193,
  venus: SPACE_T0 + 361,
  earth: SPACE_T0 + 500,
};
export const SPACE_TICKS = [1, 2, 3, 4, 5, 6, 7, 8].map(
  (m) => SPACE_T0 + m * 60,
);
const PIP = { x: 760, y: 540 };
const PX = 9; // px per frame the world slides by

const clock = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
};

const Orbit: React.FC<{
  x: number;
  planetY: number;
  r: number;
  name: string;
  time: string;
  frame: number;
}> = ({ x, planetY, r, name, time, frame }) => {
  if (x < -300 || x > 2300) return null;
  const R = 2400;
  const cx = x - R;
  const a0 = Math.asin((BAR - 540) / R);
  const a1 = Math.asin((1080 - BAR - 540) / R);
  const p0 = { x: cx + Math.cos(a0) * R, y: 540 + Math.sin(a0) * R };
  const p1 = { x: cx + Math.cos(a1) * R, y: 540 + Math.sin(a1) * R };
  const ang = Math.asin((planetY - 540) / R);
  const px = cx + Math.cos(ang) * R;
  return (
    <g>
      <Tube c={C.cyan} w={2} o={0.45} dash="10 14">
        <path d={`M ${p0.x} ${p0.y} A ${R} ${R} 0 0 1 ${p1.x} ${p1.y}`} />
      </Tube>
      <Tube c={C.cyan} w={4} fill={C.bg}>
        <circle cx={px} cy={planetY} r={r} />
      </Tube>
      <Tube c={C.cyan} w={2} o={0.7}>
        <path
          d={`M ${px - r * 0.7} ${planetY - r * 0.25} Q ${px} ${planetY - r * 0.45 + Math.sin(frame / 20) * 3} ${px + r * 0.7} ${planetY - r * 0.2}`}
        />
        <path
          d={`M ${px - r * 0.6} ${planetY + r * 0.3} Q ${px} ${planetY + r * 0.1} ${px + r * 0.5} ${planetY + r * 0.35}`}
        />
      </Tube>
      <Tag
        x={px + r * 0.7}
        y={planetY + (planetY < 540 ? -r * 0.7 : r * 0.7)}
        dx={70}
        dy={planetY < 540 ? -60 : 60}
        text={name}
        sub={time}
        c={C.cyan}
      />
    </g>
  );
};

export const Earth: React.FC<{
  x: number;
  y: number;
  r: number;
  frame: number;
  litFromLeft?: boolean;
  dark?: boolean;
}> = ({ x, y, r, frame, dark = false }) => {
  const id = `earth${Math.round(r)}`;
  const spin = frame * 0.6;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-clip`}>
          <circle cx={x} cy={y} r={r - 3} />
        </clipPath>
        <radialGradient id={`${id}-air`}>
          <stop offset="80%" stopColor={C.cyan} stopOpacity={0} />
          <stop offset="92%" stopColor={C.cyan} stopOpacity={0.35} />
          <stop offset="100%" stopColor={C.cyan} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r * 1.12} fill={`url(#${id}-air)`} />
      <Tube c={C.cyan} w={Math.max(3, r * 0.025)} fill={C.bg}>
        <circle cx={x} cy={y} r={r} />
      </Tube>
      <g clipPath={`url(#${id}-clip)`}>
        <Tube c={C.mint} w={Math.max(2, r * 0.025)} o={dark ? 1 : 0.8}>
          {[0, 1, 2].map((k) => {
            const cx0 =
              x -
              r +
              ((((k * r * 0.9 + spin) % (2.6 * r)) + 2.6 * r) % (2.6 * r)) -
              0.3 * r;
            const cy0 = y + (k - 1) * r * 0.42;
            return (
              <path
                key={k}
                d={`M ${cx0} ${cy0} c ${r * 0.18} ${-r * 0.2} ${r * 0.42} ${-r * 0.16} ${r * 0.5} ${r * 0.02} c ${r * 0.06} ${r * 0.16} ${-r * 0.16} ${r * 0.3} ${-r * 0.34} ${r * 0.2} c ${-r * 0.14} ${-r * 0.06} ${-r * 0.2} ${-r * 0.14} ${-r * 0.16} ${-r * 0.22} Z`}
              />
            );
          })}
        </Tube>

        {/* Night side, with city lights */}
        <rect
          x={dark ? x - r : x + r * 0.05}
          y={y - r}
          width={dark ? 2 * r : r}
          height={2 * r}
          fill="#000"
          opacity={0.78}
        />
        {new Array(dark ? 34 : 18).fill(0).map((_, i) => {
          const a = random(`city${i}`) * Math.PI * 2;
          const d = Math.sqrt(random(`cityd${i}`)) * r * 0.85;
          const cx =
            x +
            Math.abs(Math.cos(a)) *
              d *
              (dark ? Math.sign(Math.cos(a) + 0.0001) : 1) +
            (dark ? 0 : r * 0.08);
          const cy = y + Math.sin(a) * d;
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={Math.max(1.2, r * 0.012)}
              fill={C.amber}
              opacity={0.55 + 0.45 * Math.sin(frame / 9 + i)}
            />
          );
        })}
        {!dark ? (
          <Tube c={C.cyan} w={2} o={0.5} dash="6 8">
            <path
              d={`M ${x + r * 0.05} ${y - r} Q ${x - r * 0.12} ${y} ${x + r * 0.05} ${y + r}`}
            />
          </Tube>
        ) : null}
      </g>
    </g>
  );
};

export const MoonBall: React.FC<{ x: number; y: number; r: number }> = ({
  x,
  y,
  r,
}) => (
  <g>
    <Tube c={C.moon} w={Math.max(3, r * 0.06)} fill={C.bg}>
      <circle cx={x} cy={y} r={r} />
    </Tube>
    <Tube c={C.moon} w={Math.max(2, r * 0.035)} o={0.7}>
      <circle cx={x - r * 0.3} cy={y - r * 0.22} r={r * 0.18} />
      <circle cx={x + r * 0.32} cy={y + r * 0.28} r={r * 0.12} />
      <circle cx={x + r * 0.15} cy={y - r * 0.45} r={r * 0.08} />
    </Tube>
  </g>
);

export const Space: React.FC = () => {
  const frame = useCurrentFrame();
  const sim = interpolate(frame, [SPACE_T0, SPACE_PASS.earth], [0, 500], clamp);
  const sunX = interpolate(frame, [0, SPACE_DUR], [-120, -520], clamp);
  const sunR = interpolate(frame, [0, SPACE_DUR], [560, 300], clamp);
  const earthX = PIP.x + (SPACE_PASS.earth - frame) * PX;
  const moonX = PIP.x + (SPACE_PASS.earth + 91 - frame) * PX;
  const bob = Math.sin(frame / 16) * 7;
  const lookBack = interpolate(
    frame,
    [
      SPACE_PASS.earth - 40,
      SPACE_PASS.earth - 10,
      SPACE_PASS.earth + 30,
      SPACE_PASS.earth + 50,
    ],
    [0, 1, 1, 0],
    clamp,
  );
  const worried = interpolate(
    frame,
    [SPACE_PASS.earth + 10, SPACE_PASS.earth + 30],
    [0, 1],
    clamp,
  );
  const pipY = PIP.y + bob;

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={1920} height={1080}>
        <defs>
          <Glow />
          <radialGradient id="spaceSun">
            <stop offset="0%" stopColor={C.amber} stopOpacity={0.45} />
            <stop offset="50%" stopColor={C.amber} stopOpacity={0.1} />
            <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
          </radialGradient>
        </defs>
        <g filter="url(#glow)">
          <Stars n={220} seed="space" scroll={frame * 7} />
          {/* fast streaks */}
          {new Array(16).fill(0).map((_, i) => {
            const y = BAR + 20 + random(`sk${i}`) * (1080 - BAR * 2 - 40);
            const len = 80 + random(`sl${i}`) * 160;
            const x =
              ((((random(`sx${i}`) * 2400 -
                frame * (26 + random(`sv${i}`) * 20)) %
                2400) +
                2400) %
                2400) -
              240;
            return (
              <line
                key={i}
                x1={x}
                y1={y}
                x2={x + len}
                y2={y}
                stroke="#fff"
                strokeOpacity={0.22}
                strokeWidth={2}
              />
            );
          })}
          {/* The Sun, falling behind */}
          <circle cx={sunX} cy={540} r={sunR * 2.2} fill="url(#spaceSun)" />
          <Tube c={C.amber} w={8}>
            <circle cx={sunX} cy={540} r={sunR} />
          </Tube>
          <Orbit
            x={PIP.x + (SPACE_PASS.mercury - frame) * PX}
            planetY={300}
            r={30}
            name="MERCURY'S ORBIT"
            time="3 MIN 13 S"
            frame={frame}
          />
          <Orbit
            x={PIP.x + (SPACE_PASS.venus - frame) * PX}
            planetY={800}
            r={48}
            name="VENUS'S ORBIT"
            time="6 MIN 1 S"
            frame={frame}
          />
          {earthX < 2400 ? (
            <Earth x={earthX} y={850} r={230} frame={frame} />
          ) : null}
          {earthX < 2400 ? (
            <Tag
              x={earthX - 160}
              y={700}
              dx={-80}
              dy={-110}
              text="EARTH"
              sub="8 MIN 20 S"
              c={C.cyan}
              o={
                neon(frame, SPACE_PASS.earth - 60, null, 4) *
                interpolate(earthX, [380, 560], [0, 1], clamp)
              }
            />
          ) : null}
          {moonX < 2300 ? <MoonBall x={moonX} y={548} r={70} /> : null}
          <Spark
            id="space"
            x={PIP.x}
            y={pipY}
            r={40}
            angle={0}
            trail={480}
            wave={60}
            amp={14}
            phase={-frame * 0.55}
            brow={interpolate(worried, [0, 1], [-0.6, 0.4])}
            mouth={interpolate(worried, [0, 1], [0.95, -0.2])}
            lookX={
              interpolate(lookBack, [0, 1], [0.6, -0.4]) * (1 - worried) +
              worried * 1
            }
            lookY={lookBack * 0.9 * (1 - worried)}
          />
        </g>
      </svg>
      <Hud
        o={neon(frame, 8, null, 3)}
        rows={[
          { label: "TIME TO EARTH", value: clock(sim) },
          { label: "SPEED", value: "299,792 KM/S", c: C.mint },
        ]}
      />
      <Sequence from={40} durationInFrames={120} layout="none">
        <NarratorLine text="Now nothing can slow him down." />
      </Sequence>
      <Sequence
        from={SPACE_PASS.earth - 10}
        durationInFrames={78}
        layout="none"
      >
        <NarratorLine text="He flies right past Earth..." />
      </Sequence>
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------------------
// Scene 10: the Moon bounce (13 s)
// ----------------------------------------------------------------------------
export const MOON_DUR = 390;
export const MOON_HIT = 205;
export const MOON_BOUNCE = 217;
export const MOON_ARRIVE = MOON_BOUNCE + 39; // 1.3 s, in real time
const SURF = { cx: 960, cy: 1900, r: 1180 };
const surfY = (x: number) =>
  SURF.cy - Math.sqrt(SURF.r * SURF.r - (x - SURF.cx) ** 2);
const EARTH_SKY = { x: 400, y: 340, r: 80 };

// Other sunlight hitting the Moon: 3 of 26 bounce (~12%).
export const MOON_RAIN = new Array(26).fill(0).map((_, i) => {
  const start = 4 + Math.round(i * 7.2 + random(`mr${i}`) * 5);
  const tx = 160 + random(`mx${i}`) * 1600;
  return {
    start,
    tx,
    ty: surfY(tx),
    hit: start + 26,
    bounce: i === 5 || i === 13 || i === 21,
  };
});

export const MoonBounce: React.FC = () => {
  const frame = useCurrentFrame();
  const impact = { x: 1000, y: surfY(1000) - 36 };
  const start = { x: 120, y: 60 };
  const tIn = interpolate(frame, [140, 186, MOON_HIT], [0, 0.82, 1], clamp);
  const inX = interpolate(tIn, [0, 1], [start.x, impact.x]);
  const inY = interpolate(tIn, [0, 1], [start.y, impact.y]);
  const out = interpolate(frame, [MOON_BOUNCE, MOON_ARRIVE], [0, 1], clamp);
  const outX = interpolate(out, [0, 1], [impact.x, EARTH_SKY.x + 10]);
  const outY = interpolate(out, [0, 1], [impact.y, EARTH_SKY.y + 10]);
  const onSurface = frame >= MOON_HIT && frame < MOON_BOUNCE;
  const squash = onSurface
    ? 0.5
    : frame >= MOON_BOUNCE
      ? interpolate(frame, [MOON_BOUNCE, MOON_BOUNCE + 12], [-0.4, 0], clamp)
      : 0;
  const pipR = frame >= MOON_BOUNCE ? interpolate(out, [0, 1], [36, 9]) : 36;
  const arrived = frame >= MOON_ARRIVE;
  const ping = interpolate(
    frame,
    [MOON_ARRIVE, MOON_ARRIVE + 24],
    [0, 1],
    clamp,
  );
  const inAngle = Math.atan2(impact.y - start.y, impact.x - start.x);
  const outAngle = Math.atan2(EARTH_SKY.y - impact.y, EARTH_SKY.x - impact.x);
  const happy = frame >= MOON_BOUNCE;
  const moonSecs = interpolate(
    frame,
    [MOON_BOUNCE, MOON_ARRIVE],
    [0, 1.3],
    clamp,
  );

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={1920} height={1080}>
        <defs>
          <Glow />
          <radialGradient id="moonSurfGlow" cx="50%" cy="100%" r="90%">
            <stop offset="0%" stopColor={C.moon} stopOpacity={0.22} />
            <stop offset="100%" stopColor={C.moon} stopOpacity={0} />
          </radialGradient>
        </defs>
        <g filter="url(#glow)">
          <Stars n={160} seed="moonsky" maxY={700} />
          <Earth
            x={EARTH_SKY.x}
            y={EARTH_SKY.y}
            r={EARTH_SKY.r}
            frame={frame}
            dark
          />
          <Tag
            x={EARTH_SKY.x + 62}
            y={EARTH_SKY.y - 52}
            dx={80}
            dy={-56}
            text="EARTH"
            sub="night side"
            c={C.cyan}
            size={24}
            o={neon(frame, 20, null, 6)}
          />
          <rect
            x={0}
            y={600}
            width={1920}
            height={480}
            fill="url(#moonSurfGlow)"
          />
          <Tube c={C.moon} w={7} fill={C.bg}>
            <circle cx={SURF.cx} cy={SURF.cy} r={SURF.r} />
          </Tube>
          <Tube c={C.moon} w={3} o={0.7}>
            {[
              [420, 70, 16],
              [760, 46, 11],
              [1330, 92, 20],
              [1640, 56, 13],
              [260, 40, 9],
              [1120, 36, 8],
            ].map(([x, rx, ry], i) => (
              <ellipse
                key={i}
                cx={x}
                cy={surfY(x) + 70 + (i % 3) * 60}
                rx={rx}
                ry={ry}
              />
            ))}
          </Tube>
          {/* Other sunlight: most is absorbed */}
          {MOON_RAIN.map((p, i) => {
            const t = interpolate(frame, [p.start, p.hit], [0, 1], clamp);
            if (frame < p.start) return null;
            const sx = p.tx - 520;
            const sy = -40;
            const a = Math.atan2(p.ty - sy, p.tx - sx);
            if (frame < p.hit) {
              return (
                <Spark
                  key={i}
                  id={`rain${i}`}
                  x={sx + (p.tx - sx) * t}
                  y={sy + (p.ty - sy) * t}
                  r={5}
                  angle={a}
                  trail={110}
                  wave={18}
                  amp={3}
                  phase={-frame}
                  face={false}
                  halo={0.6}
                />
              );
            }
            if (p.bounce) {
              const u = (frame - p.hit) / 30;
              if (u > 1) return null;
              return (
                <Spark
                  key={i}
                  id={`rain${i}`}
                  x={p.tx - u * 520}
                  y={p.ty - u * 620}
                  r={5}
                  angle={a + Math.PI}
                  trail={110}
                  wave={18}
                  amp={3}
                  phase={-frame}
                  face={false}
                  halo={0.6}
                />
              );
            }
            const fz = fizzOff(frame, p.hit, i);
            return fz > 0 ? (
              <circle
                key={i}
                cx={p.tx}
                cy={p.ty - 3}
                r={7}
                fill={C.mint}
                opacity={fz * 0.8}
              />
            ) : null;
          })}
          {/* Pip */}
          {!arrived ? (
            <Spark
              id="moonpip"
              x={frame < MOON_BOUNCE ? inX : outX}
              y={frame < MOON_BOUNCE ? inY : outY}
              r={pipR}
              angle={frame < MOON_BOUNCE ? inAngle : outAngle}
              trail={
                frame < 140
                  ? 0
                  : 260 * (frame >= MOON_BOUNCE ? 1 - out * 0.5 : 1)
              }
              wave={50}
              amp={12}
              phase={-frame * 0.6}
              brow={
                happy ? -0.7 : interpolate(frame, [150, 175], [0, -1], clamp)
              }
              mouth={
                happy ? 1 : interpolate(frame, [150, 175], [0.4, -0.5], clamp)
              }
              blink={onSurface ? 1 : 0}
              lookY={happy ? -0.6 : 0.9}
              lookX={happy ? -0.7 : 0.4}
              squash={squash}
              o={frame < 140 ? 0 : 1}
            />
          ) : null}
          {arrived ? (
            <circle
              cx={EARTH_SKY.x + 10}
              cy={EARTH_SKY.y + 10}
              r={4}
              fill={C.mint}
              opacity={0.6 + 0.4 * Math.sin(frame / 5)}
            />
          ) : null}
          {ping > 0 && ping < 1 ? (
            <Tube c={C.mint} w={3} o={1 - ping}>
              <circle
                cx={EARTH_SKY.x + 10}
                cy={EARTH_SKY.y + 10}
                r={10 + ping * 70}
              />
            </Tube>
          ) : null}
          {frame >= MOON_HIT ? (
            <Tube
              c={C.moon}
              w={3}
              o={interpolate(frame, [MOON_HIT, MOON_HIT + 20], [1, 0], clamp)}
            >
              <ellipse
                cx={impact.x}
                cy={surfY(impact.x)}
                rx={20 + (frame - MOON_HIT) * 5}
                ry={6 + (frame - MOON_HIT) * 1.2}
              />
            </Tube>
          ) : null}
        </g>
      </svg>
      <Hud
        o={neon(frame, 14, null, 5)}
        rows={
          frame < MOON_BOUNCE
            ? [
                {
                  label: "THE MOON REFLECTS",
                  value: "~12% OF SUNLIGHT",
                  c: C.cyan,
                },
              ]
            : [
                {
                  label: "MOON → EARTH",
                  value: `${moonSecs.toFixed(1)} S`,
                  c: C.mint,
                },
              ]
        }
      />
      <Sequence from={24} durationInFrames={110} layout="none">
        <NarratorLine text="Most light that hits the Moon is absorbed." />
      </Sequence>
      <Sequence from={MOON_BOUNCE + 6} durationInFrames={60} layout="none">
        <NarratorLine text="Not him." />
      </Sequence>
      <Sequence from={MOON_ARRIVE + 32} durationInFrames={96} layout="none">
        <NarratorLine text="Moonlight is sunlight, bounced." />
      </Sequence>
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------------------
// Scene 12: title card (last 12 s)
// ----------------------------------------------------------------------------
export const TITLE_DUR = 360;
export const TITLE_WORD = "OLDER.";
export const TITLE_LETTERS = TITLE_WORD.split("").map((_, i) => 24 + i * 15);
export const TITLE_OFF = 316;

export const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const under = interpolate(frame, [118, 156], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const offAll = (seed: number) => fizzOff(frame, TITLE_OFF + seed * 2, seed);
  const line1 = interpolate(frame, [176, 192], [0, 1], clamp) * offAll(7);
  const line2 = interpolate(frame, [218, 234], [0, 1], clamp) * offAll(8);
  const wavePts: string[] = [];
  for (let x = 0; x <= 760; x += 6) {
    wavePts.push(
      `${x ? "L" : "M"} ${580 + x} ${612 + Math.sin(x / 34 + frame * 0.12) * 9}`,
    );
  }
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1920} height={1080}>
        <defs>
          <Glow />
          <clipPath id="underClip">
            <rect x={570} y={560} width={780 * under} height={110} />
          </clipPath>
        </defs>
        <g filter="url(#glow)">
          <g clipPath="url(#underClip)">
            <Tube c={C.violet} w={6} o={offAll(6) * (under > 0 ? 1 : 0)}>
              <path d={wavePts.join(" ")} />
            </Tube>
          </g>
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          top: 330,
          width: "100%",
          textAlign: "center",
          fontFamily,
          fontWeight: 700,
          fontSize: 250,
          lineHeight: 1,
          letterSpacing: 18,
        }}
      >
        {TITLE_WORD.split("").map((ch, i) => {
          const o = neon(frame, TITLE_LETTERS[i], TITLE_OFF + i * 2, i);
          return (
            <span
              key={i}
              style={{
                color: "#fff",
                opacity: Math.max(o, frame >= TITLE_LETTERS[i] ? 0.05 : 0),
                textShadow:
                  o > 0.5
                    ? `0 0 8px #fff, 0 0 22px #fff8, 0 0 48px ${C.violet}aa`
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
          top: 700,
          width: "100%",
          textAlign: "center",
          fontFamily,
          fontSize: 54,
          color: "#fff",
          opacity: line1,
          textShadow: "0 0 12px #fff8",
        }}
      >
        Look up tonight.
      </div>
      <div
        style={{
          position: "absolute",
          top: 784,
          width: "100%",
          textAlign: "center",
          fontFamily,
          fontWeight: 700,
          fontSize: 40,
          color: C.violet,
          opacity: line2,
          textShadow: `0 0 14px ${C.violet}`,
        }}
      >
        That light is ~170,000 years old.
      </div>
    </AbsoluteFill>
  );
};
