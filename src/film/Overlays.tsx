import React from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BAR } from "./theme";
import { useLook } from "./looks";
import { InShorts } from "./shorts";

export const Letterbox: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: BAR,
        background: "#000",
      }}
    />
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: BAR,
        background: "#000",
      }}
    />
  </AbsoluteFill>
);

export const DayCounter: React.FC<{ day: number }> = ({ day }) => {
  const look = useLook();
  return (
    <div
      style={{
        position: "absolute",
        top: BAR + 28,
        left: 48,
        fontFamily: `"${look.font}"`,
        fontWeight: 700,
        fontSize: 38 * look.textScale,
        letterSpacing: 4,
        color: look.text,
        opacity: 0.88,
        border: `2px solid ${look.text}`,
        borderRadius: 10,
        padding: "4px 16px",
        textShadow: look.textGlow ? `0 0 12px ${look.text}` : undefined,
      }}
    >
      DAY {day}
    </div>
  );
};

export const StyleTag: React.FC = () => {
  const look = useLook();
  return (
    <div
      style={{
        position: "absolute",
        bottom: 18,
        right: 40,
        fontFamily: `"${look.font}"`,
        fontSize: 26 * look.textScale,
        color: "rgba(255,255,255,0.6)",
        letterSpacing: 2,
      }}
    >
      STYLE: {look.name.toUpperCase()}
    </div>
  );
};

// Fades in and out over its own Sequence's duration.
export const NarratorLine: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const look = useLook();
  const opacity = interpolate(
    frame,
    [0, 10, durationInFrames - 10, durationInFrames],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const glow = look.textGlow
    ? `0 0 3px #000, 0 0 8px #000, 0 0 14px ${look.text}`
    : "0 0 3px #000, 0 0 8px #000";
  return (
    <InShorts
      slot="caption"
      normal={
        <div
          style={{
            position: "absolute",
            top: BAR + 34,
            width: "100%",
            textAlign: "center",
            fontFamily: `"${look.font}"`,
            fontSize: 40 * look.textScale,
            color: look.text,
            textShadow: glow,
            opacity,
          }}
        >
          {text}
        </div>
      }
      short={
        <div
          style={{
            gridArea: "1 / 1",
            textAlign: "center",
            fontFamily: `"${look.font}"`,
            fontWeight: 700,
            fontSize: 58,
            lineHeight: 1.12,
            textWrap: "balance",
            color: look.text,
            textShadow: glow,
            opacity,
          }}
        >
          {text}
        </div>
      }
    />
  );
};

export const ShadowLine: React.FC<{ text: string; x: number; y: number }> = ({
  text,
  x,
  y,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const look = useLook();
  const style: React.CSSProperties = {
    fontFamily: `"${look.font}"`,
    fontWeight: 700,
    color: look.accent,
    textShadow: `0 0 3px #000, 0 0 8px #000, 0 0 18px ${look.accent}`,
    opacity: interpolate(
      frame,
      [0, 8, durationInFrames - 8, durationInFrames],
      [0, 1, 1, 0],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      },
    ),
    translate: `${Math.sin(frame / 3) * 2}px 0px`,
  };
  return (
    <InShorts
      slot="caption"
      normal={
        <div
          style={{
            ...style,
            position: "absolute",
            left: x,
            top: y,
            fontSize: 46 * look.textScale,
            whiteSpace: "nowrap",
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
            textAlign: "center",
            fontSize: 58,
            lineHeight: 1.12,
            textWrap: "balance",
          }}
        >
          {text}
        </div>
      }
    />
  );
};

export const RepPop: React.FC<{
  n: number;
  x: number;
  y: number;
  big?: boolean;
}> = ({ n, x, y, big }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 9, stiffness: 180 } });
  const look = useLook();
  return (
    <div
      style={{
        position: "absolute",
        left: x - 150,
        top: y,
        width: 300,
        textAlign: "center",
        fontFamily: `"${look.font}"`,
        fontWeight: 700,
        fontSize: (big ? 150 : 110) * look.textScale,
        color: look.text,
        textShadow: `0 0 24px rgba(255,255,255,0.5)`,
        scale: `${s} ${s}`,
        rotate: `${(1 - s) * -20 + (big ? -6 : 0)}deg`,
        opacity: interpolate(frame, [20, 34], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      {n}
    </div>
  );
};

export const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: "#fff",
        opacity: interpolate(frame, [0, 1, 10], [0, 0.9, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    />
  );
};

export const SpeedLines: React.FC<{ cx: number; cy: number }> = ({
  cx,
  cy,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const fade = interpolate(
    frame,
    [0, 3, durationInFrames - 6, durationInFrames],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ opacity: fade }}>
        {new Array(44).fill(0).map((_, i) => {
          const a =
            (i / 44) * Math.PI * 2 +
            random(`a${i}-${Math.floor(frame / 2)}`) * 0.08;
          const r1 = 330 + random(`r${i}-${Math.floor(frame / 2)}`) * 160;
          const r2 = r1 + 260 + random(`l${i}`) * 300;
          return (
            <line
              key={i}
              x1={cx + Math.cos(a) * r1}
              y1={cy + Math.sin(a) * r1}
              x2={cx + Math.cos(a) * r2}
              y2={cy + Math.sin(a) * r2}
              stroke="#fff"
              strokeOpacity={0.75}
              strokeWidth={3 + random(`w${i}`) * 5}
              strokeLinecap="round"
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
