import React, { createContext, useContext } from "react";
import { COLORS, FLOOR_Y, fontFamily, monoFont, pixelFont } from "./theme";

// A "look" is a full art style. The story, timing and sound stay the same;
// only how everything is drawn changes.
export type Look = {
  id: string;
  name: string;
  // text
  font: string;
  textScale: number;
  text: string;
  accent: string;
  textGlow: boolean;
  // scene colours
  bg: string;
  floor: { color: string; width: number; dash?: string };
  prop: { fill: string; line: string; width: number };
  pip: {
    fill: string;
    line: string;
    feature: string;
    width: number;
    outlineOnly?: boolean;
  };
  shadow: {
    fill: string;
    line: string;
    feature: string;
    width: number;
    outlineOnly?: boolean;
    dash?: string;
  };
  // lighting
  darkness: number; // 0 = no darkness, 1 = full original darkness
  darkColor: string;
  glowMode: "soft" | "bands" | "rings";
  lampGlow: string;
  phoneGlow: string;
  glowStrength: number;
  // SVG filter defs. Must define ids: propFx, pipFx, shadowFx (and sceneFx if sceneFilter is set)
  defs: (frame: number) => React.ReactNode;
  sceneFilter?: boolean;
  ringStroke?: boolean; // "rings" glows drawn as dashed outlines
  background?: (frame: number) => React.ReactNode; // drawn first, inside the SVG
  extras?: (info: {
    frame: number;
    pipHeight: number;
    pipX: number;
    shadowX: number;
  }) => React.ReactNode;
  overlay?: (frame: number) => React.ReactNode; // drawn last, inside the SVG
};

const BIG = {
  filterUnits: "userSpaceOnUse",
  x: -2000,
  y: -2000,
  width: 6000,
  height: 6000,
} as const;

const wobble = (id: string, seed: number, scale = 5, freq = 0.025) => (
  <filter id={id} {...BIG}>
    <feTurbulence
      type="fractalNoise"
      baseFrequency={freq}
      numOctaves={2}
      seed={seed}
    />
    <feDisplacementMap in="SourceGraphic" scale={scale} />
  </filter>
);

const glow = (id: string, near: number, far: number, seed?: number) => (
  <filter id={id} {...BIG}>
    {seed !== undefined ? (
      <>
        <feTurbulence
          type="fractalNoise"
          baseFrequency={0.02}
          numOctaves={2}
          seed={seed}
          result="n"
        />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={6} result="src" />
      </>
    ) : (
      <feOffset in="SourceGraphic" dx={0} dy={0} result="src" />
    )}
    <feGaussianBlur in="src" stdDeviation={near} result="b1" />
    <feGaussianBlur in="src" stdDeviation={far} result="b2" />
    <feMerge>
      <feMergeNode in="b2" />
      <feMergeNode in="b1" />
      <feMergeNode in="src" />
    </feMerge>
  </filter>
);

const grainOverlay = (
  opacity: number,
  freq: number,
  seed: number,
  blend: string,
) => (
  <>
    <filter
      id="grainFx"
      filterUnits="userSpaceOnUse"
      x={0}
      y={0}
      width={1920}
      height={1080}
    >
      <feTurbulence
        type="fractalNoise"
        baseFrequency={freq}
        numOctaves={3}
        seed={seed}
      />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect
      x={0}
      y={0}
      width={1920}
      height={1080}
      filter="url(#grainFx)"
      opacity={opacity}
      style={{ mixBlendMode: blend as never }}
    />
  </>
);

// ---------------------------------------------------------------- Original
export const ORIGINAL: Look = {
  id: "original",
  name: "Original",
  font: fontFamily,
  textScale: 1,
  text: COLORS.text,
  accent: COLORS.accent,
  textGlow: false,
  bg: COLORS.bg,
  floor: { color: COLORS.floor, width: 2 },
  prop: { fill: COLORS.propFill, line: COLORS.propLine, width: 3 },
  pip: { fill: COLORS.pip, line: COLORS.pipLine, feature: "#0d1f1b", width: 4 },
  shadow: {
    fill: "#000",
    line: COLORS.accent,
    feature: COLORS.accent,
    width: 4,
  },
  darkness: 1,
  darkColor: "#000",
  glowMode: "soft",
  lampGlow: "#ffc27a",
  phoneGlow: "#8cc8ff",
  glowStrength: 1,
  defs: (frame) => {
    const seed = Math.floor(frame / 4);
    return (
      <>
        {wobble("propFx", seed)}
        {wobble("pipFx", seed)}
        {glow("shadowFx", 16, 16, seed + 7)}
      </>
    );
  },
};

// ---------------------------------------------------------------- Pixel art
const PIXEL = 12;
export const PIXEL_ART: Look = {
  id: "pixel",
  name: "Pixel art",
  font: pixelFont,
  textScale: 0.55,
  text: "#f4f4e8",
  accent: "#c56bff",
  textGlow: false,
  bg: "#120d1f",
  floor: { color: "#6b6a8a", width: 10 },
  prop: { fill: "#2a2747", line: "#8a87b5", width: 10 },
  pip: { fill: "#3fd0b4", line: "#0e3b33", feature: "#0e2621", width: 8 },
  shadow: { fill: "#000", line: "#c56bff", feature: "#e9b8ff", width: 10 },
  darkness: 0.95,
  darkColor: "#05030a",
  glowMode: "bands",
  lampGlow: "#ffcf6a",
  phoneGlow: "#7ad0ff",
  glowStrength: 1,
  sceneFilter: true,
  defs: () => (
    <>
      <filter id="propFx" {...BIG}>
        <feOffset dx={0} dy={0} />
      </filter>
      <filter id="pipFx" {...BIG}>
        <feOffset dx={0} dy={0} />
      </filter>
      <filter id="shadowFx" {...BIG}>
        <feMorphology
          in="SourceGraphic"
          operator="dilate"
          radius={10}
          result="d"
        />
        <feFlood floodColor="#c56bff" floodOpacity={0.45} />
        <feComposite in2="d" operator="in" result="halo" />
        <feMerge>
          <feMergeNode in="halo" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      {/* Turn the whole frame into chunky pixels */}
      <filter
        id="sceneFx"
        filterUnits="userSpaceOnUse"
        primitiveUnits="userSpaceOnUse"
        x={0}
        y={0}
        width={1920}
        height={1080}
      >
        <feFlood x={PIXEL / 2 - 1} y={PIXEL / 2 - 1} width={2} height={2} />
        <feComposite width={PIXEL} height={PIXEL} />
        <feTile result="grid" />
        <feComposite in="SourceGraphic" in2="grid" operator="in" />
        <feMorphology operator="dilate" radius={PIXEL / 2} />
      </filter>
    </>
  ),
  overlay: () => (
    <>
      <pattern
        id="scan"
        width={4}
        height={PIXEL / 2}
        patternUnits="userSpaceOnUse"
      >
        <rect width={4} height={2} fill="#000" />
      </pattern>
      <rect
        x={0}
        y={0}
        width={1920}
        height={1080}
        fill="url(#scan)"
        opacity={0.25}
      />
    </>
  ),
};

// ---------------------------------------------------------------- Paper cut-out
export const PAPER: Look = {
  id: "paper",
  name: "Paper cut-out",
  font: fontFamily,
  textScale: 1.05,
  text: "#f6eedc",
  accent: "#c08cff",
  textGlow: false,
  bg: "#1c2140",
  floor: { color: "#2e2a3c", width: 0 },
  prop: { fill: "#5a63a8", line: "#5a63a8", width: 0 },
  pip: { fill: "#5EC4B0", line: "#4aa995", feature: "#16302b", width: 0 },
  shadow: { fill: "#0c0c14", line: "#b27cff", feature: "#d9b8ff", width: 6 },
  darkness: 0.6,
  darkColor: "#0a0a18",
  glowMode: "rings",
  lampGlow: "#ffd27a",
  phoneGlow: "#9fd4ff",
  glowStrength: 0.8,
  background: () => (
    <>
      {/* torn-paper floor strip */}
      <path
        d={`M 0 ${FLOOR_Y - 4} ${new Array(25)
          .fill(0)
          .map(
            (_, i) =>
              `L ${i * 80 + 40} ${FLOOR_Y - 4 + ((i * 37) % 9) - 4} L ${i * 80 + 80} ${FLOOR_Y - 4 + ((i * 53) % 7) - 3}`,
          )
          .join(" ")} L 1920 1080 L 0 1080 Z`}
        fill="#3a3158"
        filter="url(#propFx)"
      />
    </>
  ),
  defs: (frame) => {
    // Stop-motion feel: the paper edges re-cut every 6 frames.
    const seed = Math.floor(frame / 6);
    const paper = (id: string, s: number, shadowOpacity = 0.6) => (
      <filter id={id} {...BIG}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency={0.04}
          numOctaves={2}
          seed={s}
          result="n"
        />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={4} result="cut" />
        <feDropShadow
          in="cut"
          dx={7}
          dy={10}
          stdDeviation={3}
          floodColor="#000"
          floodOpacity={shadowOpacity}
        />
      </filter>
    );
    return (
      <>
        {paper("propFx", seed)}
        {paper("pipFx", seed + 3)}
        <filter id="shadowFx" {...BIG}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency={0.04}
            numOctaves={2}
            seed={seed + 5}
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale={4}
            result="cut"
          />
          <feDropShadow
            in="cut"
            dx={0}
            dy={0}
            stdDeviation={14}
            floodColor="#b27cff"
            floodOpacity={0.9}
            result="g"
          />
          <feDropShadow
            in="g"
            dx={7}
            dy={10}
            stdDeviation={3}
            floodColor="#000"
            floodOpacity={0.6}
          />
        </filter>
      </>
    );
  },
  overlay: () => grainOverlay(0.16, 0.9, 4, "overlay"),
};

// ---------------------------------------------------------------- Chalk on a blackboard
const CHALK = "#efeee4";
export const CHALKBOARD: Look = {
  id: "chalk",
  name: "Chalk on a blackboard",
  font: fontFamily,
  textScale: 1.05,
  text: CHALK,
  accent: "#c9a2ff",
  textGlow: false,
  bg: "#1d2a24",
  floor: { color: CHALK, width: 5 },
  prop: { fill: "rgba(239,238,228,0.06)", line: CHALK, width: 5 },
  pip: {
    fill: "rgba(127,224,204,0.32)",
    line: "#8fe8d4",
    feature: "#d8fff6",
    width: 6,
    outlineOnly: true,
  },
  shadow: {
    fill: "#0b100d",
    line: "#c9a2ff",
    feature: "#e6d4ff",
    width: 7,
    outlineOnly: true,
  },
  darkness: 0.35,
  darkColor: "#0a100d",
  glowMode: "soft",
  lampGlow: "#fff1b0",
  phoneGlow: "#cfeaff",
  glowStrength: 0.55,
  background: () => (
    <>
      {/* old eraser smudges */}
      <filter
        id="smudge"
        filterUnits="userSpaceOnUse"
        x={0}
        y={0}
        width={1920}
        height={1080}
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency={0.006}
          numOctaves={3}
          seed={9}
        />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0.9  0 0 0 0 0.95  0 0 0 0 0.9  1.4 0 0 0 -0.55"
        />
      </filter>
      <rect
        x={0}
        y={0}
        width={1920}
        height={1080}
        filter="url(#smudge)"
        opacity={0.12}
      />
    </>
  ),
  defs: (frame) => {
    const seed = Math.floor(frame / 4);
    const chalk = (id: string, s: number) => (
      <filter id={id} {...BIG}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency={0.9}
          numOctaves={2}
          seed={s}
          result="grain"
        />
        <feColorMatrix
          in="grain"
          type="matrix"
          values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  3.2 0 0 0 -1.05"
          result="mask"
        />
        <feComposite
          in="SourceGraphic"
          in2="mask"
          operator="in"
          result="grainy"
        />
        <feTurbulence
          type="fractalNoise"
          baseFrequency={0.035}
          numOctaves={2}
          seed={s + 11}
          result="w"
        />
        <feDisplacementMap in="grainy" in2="w" scale={4} />
      </filter>
    );
    return (
      <>
        {chalk("propFx", seed)}
        {chalk("pipFx", seed + 1)}
        {chalk("shadowFx", seed + 2)}
      </>
    );
  },
  overlay: (frame) => grainOverlay(0.07, 0.5, Math.floor(frame / 3), "screen"),
};

// ---------------------------------------------------------------- Neon line art
export const NEON: Look = {
  id: "neon",
  name: "Neon line art",
  font: fontFamily,
  textScale: 1,
  text: "#ffffff",
  accent: "#c16bff",
  textGlow: true,
  bg: "#050409",
  floor: { color: "#ff4fb8", width: 3 },
  prop: { fill: "none", line: "#3de0ff", width: 4 },
  pip: {
    fill: "none",
    line: "#4dffd2",
    feature: "#4dffd2",
    width: 5,
    outlineOnly: true,
  },
  shadow: {
    fill: "#000",
    line: "#c16bff",
    feature: "#c16bff",
    width: 5,
    outlineOnly: true,
  },
  darkness: 0,
  darkColor: "#000",
  glowMode: "soft",
  lampGlow: "#ffd36b",
  phoneGlow: "#5ab8ff",
  glowStrength: 0.45,
  defs: (frame) => {
    const hum = 0.92 + 0.08 * Math.sin(frame * 2.3) * Math.sin(frame * 0.37);
    return (
      <>
        {glow("propFx", 5 * hum, 16)}
        {glow("pipFx", 5, 18)}
        {glow("shadowFx", 6, 22)}
      </>
    );
  },
  overlay: () => (
    <>
      <radialGradient id="vig" cx="50%" cy="50%" r="75%">
        <stop offset="60%" stopColor="#000" stopOpacity={0} />
        <stop offset="100%" stopColor="#000" stopOpacity={0.8} />
      </radialGradient>
      <rect x={0} y={0} width={1920} height={1080} fill="url(#vig)" />
    </>
  ),
};

// ---------------------------------------------------------------- Blueprint
const BP_LINE = "#e6f0ff";
export const BLUEPRINT: Look = {
  id: "blueprint",
  name: "Blueprint",
  font: monoFont,
  textScale: 0.9,
  text: BP_LINE,
  accent: "#d2b4ff",
  textGlow: false,
  bg: "#0d3a6b",
  floor: { color: BP_LINE, width: 3 },
  prop: { fill: "rgba(230,240,255,0.05)", line: BP_LINE, width: 2.5 },
  pip: {
    fill: "rgba(127,245,223,0.12)",
    line: "#8ff5e0",
    feature: "#8ff5e0",
    width: 3,
    outlineOnly: true,
  },
  shadow: {
    fill: "#072746",
    line: "#d2b4ff",
    feature: "#d2b4ff",
    width: 3,
    outlineOnly: true,
    dash: "14 9",
  },
  darkness: 0,
  darkColor: "#000",
  glowMode: "rings",
  lampGlow: "#ffffff",
  phoneGlow: "#ffffff",
  glowStrength: 0.35,
  ringStroke: true,
  background: () => (
    <>
      <pattern
        id="gridMinor"
        width={40}
        height={40}
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M 40 0 L 0 0 0 40"
          fill="none"
          stroke={BP_LINE}
          strokeOpacity={0.1}
          strokeWidth={1}
        />
      </pattern>
      <pattern
        id="gridMajor"
        width={200}
        height={200}
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M 200 0 L 0 0 0 200"
          fill="none"
          stroke={BP_LINE}
          strokeOpacity={0.22}
          strokeWidth={1.5}
        />
      </pattern>
      <rect x={0} y={0} width={1920} height={1080} fill="url(#gridMinor)" />
      <rect x={0} y={0} width={1920} height={1080} fill="url(#gridMajor)" />
    </>
  ),
  defs: (frame) => {
    const seed = Math.floor(frame / 6);
    return (
      <>
        {wobble("propFx", seed, 1.5, 0.02)}
        {wobble("pipFx", seed, 1.5, 0.02)}
        {wobble("shadowFx", seed, 1.5, 0.02)}
      </>
    );
  },
  extras: ({ frame, pipHeight, pipX }) => {
    const x = pipX - 190;
    const top = FLOOR_Y - pipHeight;
    const t = { fontFamily: monoFont, fill: BP_LINE, fontSize: 22 } as const;
    return (
      <g stroke={BP_LINE} strokeWidth={1.5} fill="none">
        <line x1={x} y1={FLOOR_Y} x2={x} y2={top} />
        <line x1={x - 14} y1={FLOOR_Y} x2={x + 14} y2={FLOOR_Y} />
        <line x1={x - 14} y1={top} x2={x + 14} y2={top} />
        <line
          x1={x + 14}
          y1={top}
          x2={pipX - 20}
          y2={top}
          strokeDasharray="6 6"
          strokeOpacity={0.6}
        />
        <text
          x={x - 20}
          y={(FLOOR_Y + top) / 2}
          textAnchor="end"
          stroke="none"
          {...t}
        >
          H {Math.round(pipHeight)}
        </text>
        <text
          x={pipX}
          y={FLOOR_Y + 44}
          textAnchor="middle"
          stroke="none"
          {...t}
        >
          FIG. 1 PIP
        </text>
        <text
          x={1660}
          y={FLOOR_Y + 44}
          textAnchor="middle"
          stroke="none"
          {...t}
        >
          FIG. 2 LAMP
        </text>
        <text x={510} y={FLOOR_Y + 44} textAnchor="middle" stroke="none" {...t}>
          FIG. 3 BED
        </text>
        <text
          x={1810}
          y={FLOOR_Y + 120}
          textAnchor="end"
          stroke="none"
          {...t}
          fontSize={18}
          opacity={0.7}
        >
          SHEET 01 / REV{" "}
          {String.fromCharCode(65 + (Math.floor(frame / 30) % 10))}
        </text>
      </g>
    );
  },
};

export const LOOKS: Record<string, Look> = {
  original: ORIGINAL,
  pixel: PIXEL_ART,
  paper: PAPER,
  chalk: CHALKBOARD,
  neon: NEON,
  blueprint: BLUEPRINT,
};

export const LookContext = createContext<Look>(ORIGINAL);
export const useLook = () => useContext(LookContext);

// The channel's style. New films use this.
export const CHANNEL_LOOK = NEON;
