import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Character, Pose } from "./film/Character";
import { LOOKS, LookContext, useLook } from "./film/looks";
import {
  DayCounter,
  Flash,
  Letterbox,
  NarratorLine,
  RepPop,
  ShadowLine,
  SpeedLines,
  StyleTag,
} from "./film/Overlays";
import { FLOOR_Y } from "./film/theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const PIP_X = 1100;
const SHADOW_X = 1390;
const REP_STARTS = [150, 190, 230];
const HIT = 266;
const BEEPS = [6, 18, 30, 42];
const LAMP_ON = 50;

const squatAt = (f: number) =>
  Math.max(
    ...REP_STARTS.map((s) =>
      interpolate(f, [s, s + 16, s + 21, s + 36], [0, 1, 1, 0], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      }),
    ),
  );

const GLOW_STOPS = {
  soft: [
    [0, 0.75],
    [0.35, 0.25],
    [1, 0],
  ],
  // hard steps, like a limited palette
  bands: [
    [0, 0.6],
    [0.18, 0.6],
    [0.18, 0.34],
    [0.38, 0.34],
    [0.38, 0.17],
    [0.62, 0.17],
    [0.62, 0.06],
    [0.9, 0.06],
    [0.9, 0],
  ],
} as const;

const Glow: React.FC<{
  cx: number;
  cy: number;
  r: number;
  color: string;
  opacity: number;
  id: string;
}> = ({ cx, cy, r, color, opacity, id }) => {
  const look = useLook();
  if (look.glowMode === "rings") {
    return (
      <g
        opacity={opacity * look.glowStrength}
        filter={look.ringStroke ? undefined : "url(#propFx)"}
      >
        {[1, 0.72, 0.48, 0.26].map((k) => (
          <circle
            key={k}
            cx={cx}
            cy={cy}
            r={r * 0.75 * k}
            fill={color}
            fillOpacity={look.ringStroke ? 0.04 : 0.14}
            stroke={look.ringStroke ? color : "none"}
            strokeOpacity={0.6}
            strokeDasharray={look.ringStroke ? "10 10" : undefined}
            strokeWidth={2}
          />
        ))}
      </g>
    );
  }
  return (
    <>
      <radialGradient id={id}>
        {GLOW_STOPS[look.glowMode].map(([o, a], i) => (
          <stop key={i} offset={o} stopColor={color} stopOpacity={a} />
        ))}
      </radialGradient>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={`url(#${id})`}
        opacity={opacity * look.glowStrength}
        style={{ mixBlendMode: "screen" }}
      />
    </>
  );
};

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const look = useLook();

  // Light sources
  const buzz = Math.max(
    ...BEEPS.map((b) =>
      interpolate(frame, [b, b + 2, b + 8], [0, 1, 0], clamp),
    ),
  );
  const lamp = interpolate(
    frame,
    [LAMP_ON, LAMP_ON + 4, LAMP_ON + 7, LAMP_ON + 16],
    [0, 0.85, 0.45, 1],
    clamp,
  );
  const flicker =
    1 + Math.sin(frame * 0.7) * 0.015 + Math.sin(frame * 1.9) * 0.01;
  const darkness = look.darkness * (0.86 - 0.6 * lamp);

  // Pip's pose over time
  const squat = squatAt(frame);
  const vel = squat - squatAt(frame - 1);
  const stretch = Math.max(0, -vel) * 1.6; // stretch tall while rising
  const sy = 1 - 0.06 * squat + stretch;
  const determined = interpolate(frame, [140, 146], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(3)),
  });
  const win = interpolate(frame, [HIT, HIT + 10], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(2)),
  });
  const scared = interpolate(frame, [96, 110], [0, 1], clamp);
  const pose: Pose = {
    squat,
    brow:
      interpolate(determined, [0, 1], [-0.5 - 0.5 * scared, 1]) * (1 - win) +
      0.5 * win,
    mouth: interpolate(determined, [0, 1], [-0.4, 0]) * (1 - win) + 0.9 * win,
    arms: Math.max(squat, 0.65 * win),
    slump: interpolate(frame, [138, 150], [1, 0], clamp),
    blink: Math.max(
      interpolate(frame, [36, 39, 43], [0, 1, 0], clamp),
      interpolate(frame, [74, 76, 79], [0, 1, 0], clamp),
      interpolate(frame, [0, 30], [0.55, 0], clamp) * (frame < 30 ? 1 : 0),
    ),
    breathe: Math.sin(frame / 11) * 3,
  };

  // The shadow rises, then shrinks with every rep, then pops away on the big hit.
  const rise = interpolate(frame, [90, 124], [720, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const shadowScale =
    interpolate(
      frame,
      [180, 192, 220, 232, 260, 268],
      [1.35, 1.2, 1.2, 1.08, 1.08, 0.95],
      clamp,
    ) *
    interpolate(frame, [HIT, HIT + 8], [1, 0], {
      ...clamp,
      easing: Easing.in(Easing.back(2)),
    });
  const shadowPose: Pose = {
    squat: 0,
    brow: 1,
    mouth: -0.2 + 0.4 * Math.sin(frame / 9),
    arms: 0.15 + 0.1 * Math.sin(frame / 13),
    slump: 0,
    blink: 0,
    breathe: Math.sin(frame / 9 + 1) * 4,
  };

  const phoneShake = buzz * Math.sin(frame * 3.1) * 4;

  const pipHeight =
    (150 * (1 - 0.42 * squat) + 55 + 122 + 92 - pose.slump * 30) * sy;

  return (
    <AbsoluteFill
      style={{
        background: look.bg,
        scale: interpolate(
          frame,
          [140, 262, HIT, HIT + 3, HIT + 14],
          [1, 1.1, 1.1, 1.16, 1.12],
          {
            ...clamp,
            easing: Easing.inOut(Easing.sin),
          },
        ),
        transformOrigin: `${PIP_X}px 600px`,
      }}
    >
      <svg width={1920} height={1080}>
        <defs>
          {look.defs(frame)}
          <clipPath id="aboveFloor">
            <rect x={0} y={0} width={1920} height={FLOOR_Y + 2} />
          </clipPath>
        </defs>

        <g filter={look.sceneFilter ? "url(#sceneFx)" : undefined}>
          <rect x={0} y={0} width={1920} height={1080} fill={look.bg} />
          {look.background?.(frame)}

          {/* Props */}
          <g
            filter="url(#propFx)"
            stroke={look.prop.line}
            strokeWidth={look.prop.width}
            fill={look.prop.fill}
            strokeLinejoin="round"
          >
            <rect x={210} y={672} width={30} height={208} rx={6} />
            <rect x={230} y={792} width={560} height={88} rx={8} />
            <rect x={236} y={758} width={548} height={40} rx={14} />
            <ellipse cx={310} cy={746} rx={64} ry={22} />
            <path d="M 420 760 Q 520 728 610 752 Q 700 732 784 760 L 784 800 L 420 800 Z" />
            <rect x={830} y={792} width={130} height={88} rx={6} />
            <rect x={862 + phoneShake} y={778} width={64} height={13} rx={4} />
            <ellipse cx={1660} cy={878} rx={54} ry={8} />
            <line
              x1={1660}
              y1={876}
              x2={1660}
              y2={660}
              strokeWidth={Math.max(look.prop.width, 6)}
              stroke={look.prop.width ? look.prop.line : look.prop.fill}
            />
            <path d="M 1598 662 L 1722 662 L 1696 596 L 1624 596 Z" />
          </g>

          {/* Pip, with squash and stretch */}
          <g
            transform={`translate(${PIP_X} ${FLOOR_Y}) scale(${1 / sy} ${sy})`}
          >
            <Character
              pose={pose}
              fill={look.pip.fill}
              line={look.pip.line}
              feature={look.pip.feature}
              lineWidth={look.pip.width}
              outlineOnly={look.pip.outlineOnly}
              filter="url(#pipFx)"
            />
          </g>

          {look.extras?.({ frame, pipHeight, pipX: PIP_X, shadowX: SHADOW_X })}

          {/* Darkness: only the lamp and phone light the room */}
          {look.darkness > 0 ? (
            <rect
              x={0}
              y={0}
              width={1920}
              height={1080}
              fill={look.darkColor}
              opacity={darkness}
            />
          ) : null}

          {/* Light sources */}
          <Glow
            id="phoneGlow"
            cx={894}
            cy={760}
            r={260 + 90 * buzz}
            color={look.phoneGlow}
            opacity={0.35 + 0.65 * buzz}
          />
          <Glow
            id="lampGlow"
            cx={1660}
            cy={650}
            r={820 * flicker}
            color={look.lampGlow}
            opacity={lamp}
          />
          <rect
            x={866 + phoneShake}
            y={779}
            width={56}
            height={6}
            rx={3}
            fill={look.phoneGlow}
            opacity={0.3 + 0.7 * buzz}
          />
          <ellipse
            cx={1660}
            cy={664}
            rx={34}
            ry={10}
            fill={look.lampGlow}
            opacity={lamp}
          />

          {/* The shadow (inner voice): pure black, so drawn on top of the light */}
          <g clipPath="url(#aboveFloor)">
            <g
              transform={`translate(${SHADOW_X} ${FLOOR_Y + rise}) scale(${shadowScale})`}
            >
              <Character
                pose={shadowPose}
                fill={look.shadow.fill}
                line={look.shadow.line}
                feature={look.shadow.feature}
                lineWidth={look.shadow.width}
                outlineOnly={look.shadow.outlineOnly}
                dash={look.shadow.dash}
                eyes="slit"
                filter="url(#shadowFx)"
              />
            </g>
          </g>

          {/* Floor line */}
          {look.floor.width > 0 ? (
            <line
              x1={0}
              y1={FLOOR_Y}
              x2={1920}
              y2={FLOOR_Y}
              stroke={look.floor.color}
              strokeWidth={look.floor.width}
              filter="url(#propFx)"
            />
          ) : null}
        </g>

        {look.overlay?.(frame)}
      </svg>
    </AbsoluteFill>
  );
};

export const TestFilm: React.FC<{ look: string }> = ({ look }) => {
  const { fps } = useVideoConfig();
  return (
    <LookContext.Provider value={LOOKS[look] ?? LOOKS.original}>
      <AbsoluteFill style={{ background: "#000" }}>
        <Scene />

        {/* Game-feel overlays */}
        <Sequence from={REP_STARTS[0] + 36} durationInFrames={40} layout="none">
          <RepPop n={1} x={PIP_X} y={150} />
        </Sequence>
        <Sequence from={REP_STARTS[1] + 36} durationInFrames={40} layout="none">
          <RepPop n={2} x={PIP_X} y={150} />
        </Sequence>
        <Sequence from={HIT} durationInFrames={34} layout="none">
          <RepPop n={3} x={PIP_X} y={130} big />
        </Sequence>
        <Sequence from={HIT} durationInFrames={24}>
          <SpeedLines cx={PIP_X} cy={620} />
        </Sequence>
        <Sequence from={HIT} durationInFrames={12}>
          <Flash />
        </Sequence>

        {/* Text */}
        <Sequence from={8} durationInFrames={2.4 * fps} layout="none">
          <NarratorLine text="5:00 AM. The phone buzzes." />
        </Sequence>
        <Sequence from={108} durationInFrames={1.9 * fps} layout="none">
          <ShadowLine text="Just five more minutes..." x={1250} y={225} />
        </Sequence>
        <Sequence from={HIT + 4} durationInFrames={300 - HIT - 4} layout="none">
          <NarratorLine text="Day one. Done." />
        </Sequence>

        <Letterbox />
        <DayCounter day={1} />
        {look !== "original" ? <StyleTag /> : null}

        {/* Sound, all generated in code (scripts/make-sfx.mjs) */}
        <Audio src={staticFile("sfx/hum.wav")} volume={0.5} />
        {BEEPS.map((b) => (
          <Sequence key={b} from={b} layout="none">
            <Audio src={staticFile("sfx/beep.wav")} volume={0.6} />
          </Sequence>
        ))}
        <Sequence from={LAMP_ON} layout="none">
          <Audio src={staticFile("sfx/click.wav")} />
        </Sequence>
        <Sequence from={88} layout="none">
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.8} />
        </Sequence>
        <Sequence from={REP_STARTS[0] + 36} layout="none">
          <Audio src={staticFile("sfx/pop1.wav")} />
        </Sequence>
        <Sequence from={REP_STARTS[1] + 36} layout="none">
          <Audio src={staticFile("sfx/pop2.wav")} />
        </Sequence>
        <Sequence from={HIT} layout="none">
          <Audio src={staticFile("sfx/pop3.wav")} />
        </Sequence>
        <Sequence from={HIT} layout="none">
          <Audio src={staticFile("sfx/boom.wav")} />
        </Sequence>
        <Sequence from={HIT + 6} layout="none">
          <Audio src={staticFile("sfx/chime.wav")} volume={0.6} />
        </Sequence>
      </AbsoluteFill>
    </LookContext.Provider>
  );
};
