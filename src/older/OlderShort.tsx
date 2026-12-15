import React, { useState } from "react";
import { createPortal } from "react-dom";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { CHANNEL_LOOK, LookContext } from "../film/looks";
import { ShortsContext, ShortsSlots } from "../film/shorts";
import { fontFamily } from "../film/theme";
import { C, clamp } from "./neon";
import { T } from "./Older";
import { Convection, CoreBirth, Escape, Montage, Trapped } from "./scenes/Core";
import { Rewind, SunIntro } from "./scenes/Intro";
import { Homecoming, Hook } from "./scenes/Night";
import { MoonBounce, Space, TitleCard } from "./scenes/Space";

// ----------------------------------------------------------------------------
// OLDER. as a YouTube Short (1080x1920). The film's own scenes, re-cut and
// re-framed: each shot is a slice of a scene, cropped to a 939px-wide window
// that follows the action. Narration, character lines and counters move to the
// band above the picture, clear of YouTube's buttons. The sound is the film's
// final mix, cut with the picture, so every hit stays in sync.
// ----------------------------------------------------------------------------
const SW = 1080;
const SCALE = 1.15;
const WIN_Y = 440; // top of the picture
const WIN_H = 1080 * SCALE; // 1242
const WIN_W = SW / SCALE; // 939 px of the original frame

type Shot = {
  name: string;
  scene: React.FC;
  sceneStart: number; // the scene's first frame in the film
  a: number; // scene-local first frame
  b: number; // scene-local end frame (exclusive)
  cx: [number, number][]; // scene-local frame -> centre x of the crop
  mute?: boolean;
  hook?: boolean;
};

const SHOTS: Shot[] = [
  {
    name: "Hook",
    scene: Hook,
    sceneStart: T.hook,
    a: 150,
    b: 236,
    cx: [
      [150, 1250],
      [186, 930],
    ],
    mute: true,
    hook: true,
  },
  {
    name: "Rewind",
    scene: Rewind,
    sceneStart: T.rewind,
    a: 20,
    b: 140,
    cx: [[0, 960]],
  },
  {
    name: "Sun",
    scene: SunIntro,
    sceneStart: T.sun,
    a: 20,
    b: 210,
    cx: [
      [96, 1230],
      [134, 960],
    ],
  },
  {
    name: "Birth",
    scene: CoreBirth,
    sceneStart: T.birth,
    a: 108,
    b: 336,
    cx: [[0, 1050]],
  },
  {
    name: "Trapped",
    scene: Trapped,
    sceneStart: T.trap,
    a: 70,
    b: 200,
    cx: [[0, 1100]],
  },
  {
    name: "Shadow",
    scene: Trapped,
    sceneStart: T.trap,
    a: 320,
    b: 442,
    cx: [[0, 1170]],
  },
  {
    name: "Pyramid",
    scene: Montage,
    sceneStart: T.mont,
    a: 385,
    b: 460,
    cx: [[0, 560]],
  },
  {
    name: "Photo",
    scene: Montage,
    sceneStart: T.mont,
    a: 510,
    b: 656,
    cx: [
      [570, 560],
      [604, 1150],
    ],
  },
  {
    name: "Boil",
    scene: Convection,
    sceneStart: T.conv,
    a: 170,
    b: 300,
    cx: [[0, 1150]],
  },
  {
    name: "Escape",
    scene: Escape,
    sceneStart: T.esc,
    a: 24,
    b: 190,
    cx: [[0, 960]],
  },
  {
    name: "Space",
    scene: Space,
    sceneStart: T.space,
    a: 40,
    b: 130,
    cx: [[0, 800]],
  },
  {
    name: "Earth",
    scene: Space,
    sceneStart: T.space,
    a: 470,
    b: 590,
    cx: [[0, 900]],
  },
  {
    name: "Moon",
    scene: MoonBounce,
    sceneStart: T.moon,
    a: 185,
    b: 380,
    cx: [
      [217, 960],
      [256, 720],
    ],
  },
  {
    name: "Home",
    scene: Homecoming,
    sceneStart: T.home,
    a: 100,
    b: 300,
    cx: [
      [100, 1200],
      [165, 960],
      [195, 960],
      [196, 1010],
    ],
  },
  {
    name: "Title",
    scene: TitleCard,
    sceneStart: T.title,
    a: 14,
    b: 345,
    cx: [[0, 960]],
  },
];

const starts: number[] = [];
SHOTS.reduce((acc, s) => {
  starts.push(acc);
  return acc + (s.b - s.a);
}, 0);
export const OLDER_SHORT_DURATION = SHOTS.reduce((n, s) => n + s.b - s.a, 0);

const cropX = (shot: Shot, f: number) => {
  const k = shot.cx;
  if (k.length === 1) return k[0][1];
  const c = interpolate(
    f,
    k.map((p) => p[0]),
    k.map((p) => p[1]),
    { ...clamp, easing: Easing.inOut(Easing.cubic) },
  );
  return Math.min(1920 - WIN_W / 2, Math.max(WIN_W / 2, c));
};

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame(); // 0 .. length
  const f = shot.a + frame; // scene-local
  const left = -(cropX(shot, f) - WIN_W / 2) * SCALE;
  const Scene = shot.scene;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: WIN_Y,
        width: 1920,
        height: 1080,
        scale: `${SCALE}`,
        transformOrigin: "0 0",
      }}
    >
      <Sequence from={-shot.a} layout="none">
        <Scene />
      </Sequence>
    </div>
  );
};

const ShotAudio: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const len = shot.b - shot.a;
  return (
    <Audio
      src={staticFile("audio/older-film.wav")}
      trimBefore={shot.sceneStart + shot.a}
      volume={interpolate(frame, [0, 3, len - 3, len], [0, 1, 1, 0], clamp)}
    />
  );
};

// The Short's opening line: says the payoff up front, then the film explains it.
const HookCaption: React.FC = () => {
  const frame = useCurrentFrame();
  const o1 = interpolate(frame, [0, 6], [0, 1], clamp);
  const o2 = interpolate(frame, [22, 30], [0, 1], clamp);
  const pop =
    1 + 0.08 * Math.sin(Math.PI * interpolate(frame, [22, 36], [0, 1], clamp));
  return (
    <div
      style={{
        gridArea: "1 / 1",
        textAlign: "center",
        fontFamily,
        fontWeight: 700,
      }}
    >
      <div
        style={{
          fontSize: 62,
          color: "#fff",
          opacity: o1,
          textShadow: "0 0 3px #000, 0 0 14px #fff6",
        }}
      >
        This moonlight is
      </div>
      <div
        style={{
          fontSize: 88,
          lineHeight: 1.05,
          color: C.amber,
          opacity: o2,
          scale: `${pop}`,
          textShadow: `0 0 4px #000, 0 0 20px ${C.amber}`,
        }}
      >
        ~170,000 years old
      </div>
    </div>
  );
};

const Edge: React.FC<{ top: number; h: number; down: boolean }> = ({
  top,
  h,
  down,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top,
      height: h,
      background: `linear-gradient(${down ? "180deg" : "0deg"}, ${C.bg}, ${C.bg}00)`,
    }}
  />
);

export const OlderShort: React.FC = () => {
  const [caption, setCaption] = useState<HTMLElement | null>(null);
  const [hud, setHud] = useState<HTMLElement | null>(null);
  const [note, setNote] = useState<HTMLElement | null>(null);
  const band: React.CSSProperties = {
    position: "absolute",
    left: 60,
    right: 60,
    display: "grid",
    justifyItems: "center",
  };
  return (
    <LookContext.Provider value={CHANNEL_LOOK}>
      <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
        {SHOTS.map((shot, i) => {
          const slots: ShortsSlots = { caption, hud, note, mute: !!shot.mute };
          return (
            <Sequence
              key={shot.name}
              from={starts[i]}
              durationInFrames={shot.b - shot.a}
              name={`${i + 1} ${shot.name}`}
            >
              <ShortsContext.Provider value={slots}>
                <ShotView shot={shot} />
              </ShortsContext.Provider>
              <ShotAudio shot={shot} />
            </Sequence>
          );
        })}
        {/* Soft edges where the picture meets the bands */}
        <Edge top={WIN_Y - 2} h={70} down />
        <Edge top={WIN_Y + WIN_H - 110} h={112} down={false} />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: WIN_Y,
            background: C.bg,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: WIN_Y + WIN_H,
            bottom: 0,
            background: C.bg,
          }}
        />
        {/* Bands: captions and counters above the picture, footnotes on its lower edge */}
        <div
          ref={setCaption}
          style={{ ...band, top: 170, height: 170, alignItems: "end" }}
        />
        <div
          ref={setHud}
          style={{ ...band, top: 350, height: 86, alignItems: "center" }}
        />
        <div
          ref={setNote}
          style={{
            ...band,
            top: WIN_Y + WIN_H - 120,
            height: 90,
            alignItems: "center",
          }}
        />
        <Sequence durationInFrames={SHOTS[0].b - SHOTS[0].a} layout="none">
          {caption ? createPortal(<HookCaption />, caption) : null}
        </Sequence>
      </AbsoluteFill>
    </LookContext.Provider>
  );
};
