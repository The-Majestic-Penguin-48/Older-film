import React from "react";

export type Pose = {
  squat: number; // 0 standing -> 1 deep squat
  brow: number; // -1 sad/worried, 0 neutral, 1 determined
  mouth: number; // -1 frown, 0 flat, 1 smile
  arms: number; // 0 hanging down -> 1 straight out to the sides
  slump: number; // 0 upright -> 1 slouched
  blink: number; // 0 open -> 1 closed
  breathe: number; // small idle offset in px
  lookX?: number; // -1 left .. 1 right (eye direction)
  lookY?: number; // -1 up .. 1 down
  raiseR?: number; // 0 -> 1: the right arm lifts high over the head
};

// Where the head centre sits relative to the feet, for a given pose.
export const headOffset = (pose: Pose) => {
  const hipY = -150 * (1 - 0.42 * pose.squat);
  const bodyY = hipY - 55 + pose.slump * 8 + pose.breathe * 0.5;
  return {
    x: pose.slump * 12,
    y: bodyY - 122 + pose.slump * 22 + pose.breathe,
  };
};

type Props = {
  pose: Pose;
  fill: string;
  line: string;
  feature: string;
  eyes?: "dot" | "slit";
  filter?: string;
  lineWidth?: number; // outline thickness (0 = no outline)
  outlineOnly?: boolean; // draw limbs as single lines (neon, chalk, blueprint)
  dash?: string; // stroke-dasharray for the outline
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Drawn with the feet at (0, 0). Positive y is down.
export const Character: React.FC<Props> = ({
  pose,
  fill,
  line,
  feature,
  eyes = "dot",
  filter,
  lineWidth = 4,
  outlineOnly = false,
  dash,
}) => {
  const { squat, brow, mouth, arms, slump, blink, breathe } = pose;
  const ex = (pose.lookX ?? 0) * 9;
  const ey = (pose.lookY ?? 0) * 9;
  const legLen = 150;
  const hipY = -legLen * (1 - 0.42 * squat);
  const bodyY = hipY - 55 + slump * 8 + breathe * 0.5;
  const headX = slump * 12;
  const headY = bodyY - 122 + slump * 22 + breathe;

  const limb = (d: string, key: string) =>
    outlineOnly ? (
      <path
        key={key}
        d={d}
        stroke={line}
        strokeWidth={lineWidth + 2}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={dash}
      />
    ) : (
      <g key={key}>
        {lineWidth > 0 ? (
          <path
            d={d}
            stroke={line}
            strokeWidth={14 + lineWidth * 2}
            fill="none"
            strokeLinecap="round"
          />
        ) : null}
        <path
          d={d}
          stroke={fill}
          strokeWidth={14}
          fill="none"
          strokeLinecap="round"
        />
      </g>
    );

  const legs = [-1, 1].map((s) =>
    limb(
      `M ${s * 18} ${hipY} Q ${s * (22 + 70 * squat)} ${hipY / 2} ${s * 36} 0 L ${s * 54} 0`,
      `leg${s}`,
    ),
  );

  const armsPaths = [-1, 1].map((s) => {
    const sx = s * 40;
    const sy = bodyY - 32;
    const r = s > 0 ? (pose.raiseR ?? 0) : 0;
    const hx = lerp(lerp(s * 66, s * 150, arms), 150, r);
    const hy = lerp(lerp(bodyY + 62, bodyY - 30, arms), headY - 120, r);
    const cx = lerp(lerp(s * 74, s * 98, arms), 175, r);
    const cy = lerp(lerp(bodyY + 10, bodyY - 62, arms), bodyY - 96, r);
    return limb(`M ${sx} ${sy} Q ${cx} ${cy} ${hx} ${hy}`, `arm${s}`);
  });

  const eyeEls = [-1, 1].map((s) =>
    eyes === "dot" ? (
      <ellipse
        key={`e${s}`}
        cx={headX + s * 30 + ex}
        cy={headY + 8 + ey}
        rx={9}
        ry={Math.max(1.5, 10 * (1 - blink))}
        fill={feature}
      />
    ) : (
      <path
        key={`e${s}`}
        d={`M ${headX + s * 52} ${headY - 4} Q ${headX + s * 32} ${headY + 14} ${headX + s * 12} ${headY + 12} Q ${headX + s * 32} ${headY + 4} ${headX + s * 52} ${headY - 4} Z`}
        fill={feature}
      />
    ),
  );

  const brows = [-1, 1].map((s) => (
    <line
      key={`b${s}`}
      x1={headX + s * 54}
      y1={headY - 30 - 7 * brow}
      x2={headX + s * 12}
      y2={headY - 30 + 13 * brow}
      stroke={feature}
      strokeWidth={7}
      strokeLinecap="round"
    />
  ));

  return (
    <g filter={filter}>
      {legs}
      {armsPaths}
      <ellipse
        cx={0}
        cy={bodyY}
        rx={52}
        ry={68}
        fill={fill}
        stroke={line}
        strokeWidth={lineWidth}
        strokeDasharray={dash}
      />
      <circle
        cx={headX}
        cy={headY}
        r={92}
        fill={fill}
        stroke={line}
        strokeWidth={lineWidth}
        strokeDasharray={dash}
      />
      {eyeEls}
      {brows}
      <path
        d={`M ${headX - 26} ${headY + 48} Q ${headX} ${headY + 48 + mouth * 18} ${headX + 26} ${headY + 48}`}
        stroke={feature}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
};
