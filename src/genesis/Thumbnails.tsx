import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { fontFamily } from "../film/theme";

// YouTube thumbnails (1920x1080) and Shorts covers (1080x1920).
// Each is a crisp still of the film (public/thumbs, rendered with
// `npx remotion still <Film> --frame=N`), zoomed on the one moment that tells
// the story, with the title in big neon letters. They must read at phone size,
// so: one picture, one title, nothing else. YouTube's duration badge sits
// bottom-right, so that corner holds no words.

type Thumb = {
  src: string;
  // The point of the film frame (1920x1080 coords) to centre on, and the zoom.
  focus: [number, number];
  zoom: number;
  // Where that point lands on a wide / tall canvas.
  wideAt: [number, number];
  tallAt: [number, number];
  tallZoom: number;
  tallFocus?: [number, number];
  // Everything in the frame above this y (the verse on screen) is hidden.
  cutY: number;
  lines: string[];
  glow: string;
  sub: string;
};

export const THUMBS = {
  ltb: {
    src: "thumbs/ltb.png",
    focus: [840, 690],
    zoom: 1.3,
    tallFocus: [650, 690],
    wideAt: [1330, 640],
    tallAt: [560, 1330],
    tallZoom: 1.75,
    cutY: 335,
    lines: ["LET", "THERE", "BE."],
    glow: "#ffd98a",
    sub: "GENESIS 1–2",
  },
  way: {
    src: "thumbs/way.png",
    focus: [820, 660],
    zoom: 1.7,
    wideAt: [1330, 620],
    tallAt: [540, 1420],
    tallZoom: 2.3,
    cutY: 385,
    lines: ["WHERE", "ARE", "YOU?"],
    glow: "#ff9ec7",
    sub: "GENESIS 3",
  },
  keeper: {
    src: "thumbs/keeper.png",
    focus: [1098, 600],
    zoom: 1.75,
    wideAt: [1340, 610],
    tallAt: [560, 1400],
    tallZoom: 2.2,
    cutY: 340,
    lines: ["KEEPER."],
    glow: "#c79bff",
    sub: "GENESIS 4",
  },
} satisfies Record<string, Thumb>;

export const Thumbnail: React.FC<{ which: keyof typeof THUMBS }> = ({ which }) => {
  const t: Thumb = THUMBS[which];
  const { width, height } = useVideoConfig();
  const tall = height > width;
  const z = tall ? t.tallZoom : t.zoom;
  const [ax, ay] = tall ? t.tallAt : t.wideAt;
  const [fx, fy] = tall && t.tallFocus ? t.tallFocus : t.focus;
  const left = ax - fx * z;
  const top = ay - fy * z;
  const cut = top + t.cutY * z;
  const big = t.lines.length > 1 ? (tall ? 200 : 190) : 230;
  const glowText = (c: string, s: number) =>
    `0 0 ${s * 0.04}px #fff, 0 0 ${s * 0.1}px ${c}, 0 0 ${s * 0.22}px ${c}, 0 0 ${s * 0.4}px ${c}`;

  return (
    <AbsoluteFill style={{ background: "#05060c", overflow: "hidden" }}>
      <Img
        src={staticFile(t.src)}
        style={{
          position: "absolute",
          left,
          top,
          width: 1920 * z,
          height: 1080 * z,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          width,
          top: 0,
          height: Math.max(0, cut + 90),
          background: "linear-gradient(to bottom, #05060c 0%, #05060c calc(100% - 90px), #05060c00 100%)",
        }}
      />
      {/* Fade the edges to night so the title sits on darkness. */}
      <AbsoluteFill
        style={{
          background: tall
            ? "linear-gradient(to bottom, #05060c00 60%, #05060c00 82%, #05060c 100%)"
            : "linear-gradient(to right, #05060c 0%, #05060cf2 34%, #05060c00 56%), linear-gradient(to bottom, #05060c 0%, #05060c00 22%, #05060c00 85%, #05060c 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: tall ? 0 : 90,
          width: tall ? width : 760,
          top: tall ? 110 : 0,
          height: tall ? 820 : height,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: tall ? "center" : "flex-start",
          fontFamily,
          fontWeight: 700,
          color: "#fff",
        }}
      >
        {t.lines.map((l) => (
          <div
            key={l}
            style={{
              fontSize: big,
              lineHeight: 0.98,
              letterSpacing: 4,
              textShadow: glowText(t.glow, big),
              whiteSpace: "nowrap",
            }}
          >
            {l}
          </div>
        ))}
        <div
          style={{
            marginTop: 34,
            fontSize: tall ? 54 : 50,
            letterSpacing: 10,
            color: t.glow,
            textShadow: `0 0 14px ${t.glow}`,
          }}
        >
          {t.sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};
