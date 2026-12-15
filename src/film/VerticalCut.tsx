import React, { useState } from "react";
import { createPortal } from "react-dom";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Bed, Sfx } from "./audio";
import { CHANNEL_LOOK, LookContext } from "./looks";
import { ShortsContext, ShortsSlots } from "./shorts";
import { fontFamily } from "./theme";
import { C, clamp, flickerOn, Glow, Spark, Tube } from "../older/neon";

// ----------------------------------------------------------------------------
// A film re-cut as a YouTube Short (1080x1920). Each shot is a slice of one of
// the film's scenes, cropped to a 939px-wide window that can pan with the
// action. Captions, counters and notes move into bands above the picture,
// clear of YouTube's buttons. The sound is the film's own final mix, cut with
// the picture. Every Short ends on a card that points to the full film.
// ----------------------------------------------------------------------------
const SW = 1080;
const SCALE = 1.15;
const WIN_Y = 440; // top of the picture
const WIN_H = 1080 * SCALE; // 1242
const WIN_W = SW / SCALE; // 939 px of the original frame

export type Shot = {
  name: string;
  scene: React.FC;
  sceneStart: number; // the scene's first frame in the film
  a: number; // scene-local first frame
  b: number; // scene-local end frame (exclusive)
  cx: [number, number][]; // scene-local frame -> centre x of the crop
  mute?: boolean; // hide the film's own captions during this shot
};

export const END_CARD = 165;
export const cutDuration = (shots: Shot[]) =>
  shots.reduce((n, s) => n + s.b - s.a, 0) + END_CARD;

const cropX = (shot: Shot, f: number) => {
  const k = shot.cx;
  const c =
    k.length === 1
      ? k[0][1]
      : interpolate(
          f,
          k.map((p) => p[0]),
          k.map((p) => p[1]),
          { ...clamp, easing: Easing.inOut(Easing.cubic) },
        );
  return Math.min(1920 - WIN_W / 2, Math.max(WIN_W / 2, c));
};

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const f = shot.a + frame;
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

const ShotAudio: React.FC<{ shot: Shot; audio: string }> = ({
  shot,
  audio,
}) => {
  const frame = useCurrentFrame();
  const len = shot.b - shot.a;
  return (
    <Audio
      src={staticFile(`audio/${audio}.wav`)}
      trimBefore={shot.sceneStart + shot.a}
      volume={interpolate(frame, [0, 4, len - 4, len], [0, 1, 1, 0], clamp)}
    />
  );
};

// The opening line of a Short: a small setup, then the payoff.
export const HookCaption: React.FC<{
  small: string;
  big: string;
  c: string;
}> = ({ small, big, c }) => {
  const frame = useCurrentFrame();
  const o1 = interpolate(frame, [0, 6], [0, 1], clamp);
  const o2 = interpolate(frame, [20, 28], [0, 1], clamp);
  const pop =
    1 + 0.08 * Math.sin(Math.PI * interpolate(frame, [20, 34], [0, 1], clamp));
  return (
    <div
      style={{
        gridArea: "1 / 1",
        textAlign: "center",
        fontFamily,
        fontWeight: 700,
        textWrap: "balance",
      }}
    >
      <div
        style={{
          fontSize: 56,
          color: "#fff",
          opacity: o1,
          textShadow: "0 0 3px #000, 0 0 14px #fff6",
        }}
      >
        {small}
      </div>
      <div
        style={{
          fontSize: 80,
          lineHeight: 1.05,
          color: c,
          opacity: o2,
          scale: `${pop}`,
          textShadow: `0 0 4px #000, 0 0 20px ${c}`,
        }}
      >
        {big}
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

// ----------------------------------------------------------------------------
// End card: the film's title, then "The full story is on Neon Ministries",
// with Pip pointing down to the channel name (where YouTube puts it).
// ----------------------------------------------------------------------------
const MINT = "#4dffd2";
const GOLD = "#fff0c2";
const GLORY = "#ffd98a";
const EndCard: React.FC<{ title: string; refText: string }> = ({
  title,
  refText,
}) => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 14], [0, 1], clamp);
  const t1 = flickerOn(frame, 8, "ec1");
  const t2 = flickerOn(frame, 34, "ec2");
  const t3 = flickerOn(frame, 52, "ec3");
  const arrow = interpolate(frame, [60, 90], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const nudge = Math.sin(frame / 6) * 8 * arrow;
  const pip = { x: 700, y: 1290 + Math.sin(frame / 14) * 10 };
  const text = (style: React.CSSProperties, children: React.ReactNode) => (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        textAlign: "center",
        fontFamily,
        fontWeight: 700,
        ...style,
      }}
    >
      {children}
    </div>
  );
  // A neon arrow from Pip down to the channel name at the bottom left.
  const ax0 = pip.x - 70;
  const ay0 = pip.y + 60;
  const ax1 = 210 + nudge * 0.6;
  const ay1 = 1560 + nudge;
  return (
    <AbsoluteFill style={{ background: C.bg, opacity: fade }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <Glow w={1080} h={1920} />
          <radialGradient id="ecGlow">
            <stop offset="0%" stopColor={GLORY} stopOpacity={0.22} />
            <stop offset="100%" stopColor={GLORY} stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={540} cy={-120} r={900} fill="url(#ecGlow)" />
        {new Array(60).fill(0).map((_, i) => (
          <circle
            key={i}
            cx={random(`ecx${i}`) * 1080}
            cy={random(`ecy${i}`) * 1500}
            r={0.8 + random(`ecr${i}`) * 1.8}
            fill="#fff"
            opacity={
              (0.3 + 0.5 * Math.abs(Math.sin(frame / 20 + i))) *
              flickerOn(frame, random(`ecs${i}`) * 40, `ec${i}`)
            }
          />
        ))}
        <g filter="url(#glow)">
          {arrow > 0 ? (
            <Tube c={MINT} w={7} o={arrow}>
              <path
                d={`M ${ax0} ${ay0} Q ${(ax0 + ax1) / 2 - 40} ${ay1 - 40} ${ax0 + (ax1 - ax0) * arrow} ${ay0 + (ay1 - ay0) * arrow}`}
              />
              {arrow > 0.95 ? (
                <path
                  d={`M ${ax1 + 46} ${ay1 - 6} L ${ax1} ${ay1} L ${ax1 + 22} ${ay1 - 42}`}
                />
              ) : null}
            </Tube>
          ) : null}
          <Spark
            id="pipEnd"
            x={pip.x}
            y={pip.y}
            r={84}
            brow={-0.3}
            mouth={1}
            lookX={-0.8}
            lookY={0.8}
            halo={1.2}
            o={flickerOn(frame, 20, "ecpip")}
          />
        </g>
      </svg>
      {text(
        {
          top: 470,
          fontSize: 96,
          color: "#fff",
          letterSpacing: 4,
          opacity: t1,
          textShadow: `0 0 4px #000, 0 0 16px #fff, 0 0 40px ${GLORY}`,
        },
        title,
      )}
      {text(
        {
          top: 600,
          fontSize: 40,
          color: GLORY,
          letterSpacing: 6,
          opacity: t1,
          textShadow: `0 0 10px ${GLORY}`,
        },
        refText,
      )}
      {text(
        {
          top: 760,
          fontSize: 64,
          color: "#fff",
          lineHeight: 1.15,
          opacity: t2,
          textShadow: "0 0 4px #000, 0 0 16px #fff8",
        },
        "The full story is on",
      )}
      {text(
        {
          top: 850,
          fontSize: 92,
          color: MINT,
          opacity: t3,
          textShadow: `0 0 4px #000, 0 0 22px ${MINT}`,
        },
        "Neon Ministries",
      )}
      {text(
        {
          top: 980,
          fontSize: 40,
          color: GOLD,
          opacity: t3,
          fontStyle: "italic",
          textShadow: `0 0 12px ${GLORY}`,
        },
        "tiny stories told in true light",
      )}
    </AbsoluteFill>
  );
};

export const VerticalCut: React.FC<{
  shots: Shot[];
  audio: string; // public/audio/<audio>.wav: the film's final mix
  hook: { small: string; big: string; c: string };
  title: string;
  refText: string;
}> = ({ shots, audio, hook, title, refText }) => {
  const [caption, setCaption] = useState<HTMLElement | null>(null);
  const [hud, setHud] = useState<HTMLElement | null>(null);
  const [note, setNote] = useState<HTMLElement | null>(null);
  const [narr, setNarr] = useState<HTMLElement | null>(null);
  const starts: number[] = [];
  shots.reduce((acc, s) => {
    starts.push(acc);
    return acc + (s.b - s.a);
  }, 0);
  const endAt = shots.reduce((n, s) => n + s.b - s.a, 0);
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
        {shots.map((shot, i) => {
          const slots: ShortsSlots = { caption, hud, note, narr, mute: !!shot.mute };
          return (
            <Sequence
              key={`${shot.name}${i}`}
              from={starts[i]}
              durationInFrames={shot.b - shot.a}
              name={`${i + 1} ${shot.name}`}
            >
              <ShortsContext.Provider value={slots}>
                <ShotView shot={shot} />
              </ShortsContext.Provider>
              <ShotAudio shot={shot} audio={audio} />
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
        {/* Bands: captions and counters above the picture, notes on its lower edge */}
        <div
          ref={setCaption}
          style={{ ...band, top: 96, height: 250, alignItems: "end" }}
        />
        <div
          ref={setHud}
          style={{ ...band, top: 352, height: 84, alignItems: "center" }}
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
        <div
          ref={setNarr}
          style={{
            ...band,
            top: WIN_Y + WIN_H + 14,
            height: 1920 - (WIN_Y + WIN_H) - 40,
            alignItems: "center",
          }}
        />
        <Sequence durationInFrames={shots[0].b - shots[0].a} layout="none">
          {caption ? createPortal(<HookCaption {...hook} />, caption) : null}
        </Sequence>
        <Sequence from={endAt} durationInFrames={END_CARD} name="End card">
          <EndCard title={title} refText={refText} />
          <Bed
            src="holy"
            from={0}
            to={END_CARD}
            vol={0.3}
            fadeIn={10}
            fadeOut={30}
          />
          <Sfx src="bell2" at={8} vol={0.3} />
          <Sfx src="bell5" at={34} vol={0.3} />
          <Sfx src="stars" at={50} vol={0.3} />
          <Sfx src="whoosh" at={60} vol={0.25} />
          <Sfx src="bloom" at={62} vol={0.35} />
        </Sequence>
      </AbsoluteFill>
    </LookContext.Provider>
  );
};
