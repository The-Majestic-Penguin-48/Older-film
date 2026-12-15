import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { CHANNEL_LOOK, LookContext } from "../film/looks";
import { Letterbox } from "../film/Overlays";
import { clamp } from "./neon";
import {
  BIRTH_DUR,
  BIRTH_SFX,
  CONV_DUR,
  CONV_SFX,
  CoreBirth,
  Convection,
  ESC_DUR,
  ESC_SFX,
  Escape,
  Montage,
  MONTAGE_DUR,
  MONTAGE_EVENTS,
  MONTAGE_WALK,
  TRAP_DUR,
  TRAP_LAUNCH,
  TRAP_SHADOW,
  TRAP_WALK,
  Trapped,
} from "./scenes/Core";
import {
  REWIND_DUR,
  REWIND_SFX,
  Rewind,
  SUN_DUR,
  SUN_SFX,
  SunIntro,
} from "./scenes/Intro";
import {
  HOME_CUT1,
  HOME_CUT2,
  HOME_DUR,
  HOME_ENTER,
  Homecoming,
  Hook,
  HOOK_DUR,
  HOOK_SFX,
} from "./scenes/Night";
import {
  MOON_ARRIVE,
  MOON_BOUNCE,
  MOON_DUR,
  MOON_HIT,
  MOON_RAIN,
  MoonBounce,
  Space,
  SPACE_DUR,
  SPACE_PASS,
  SPACE_TICKS,
  TITLE_DUR,
  TITLE_LETTERS,
  TITLE_OFF,
  TitleCard,
} from "./scenes/Space";

// ----------------------------------------------------------------------------
// Timeline (30 fps). Hard cuts between scenes.
// ----------------------------------------------------------------------------
export const T = {
  hook: 0,
  rewind: HOOK_DUR,
  sun: HOOK_DUR + REWIND_DUR,
  birth: HOOK_DUR + REWIND_DUR + SUN_DUR,
  trap: 0,
  mont: 0,
  conv: 0,
  esc: 0,
  space: 0,
  moon: 0,
  home: 0,
  title: 0,
  end: 0,
};
T.trap = T.birth + BIRTH_DUR;
T.mont = T.trap + TRAP_DUR;
T.conv = T.mont + MONTAGE_DUR;
T.esc = T.conv + CONV_DUR;
T.space = T.esc + ESC_DUR;
T.moon = T.space + SPACE_DUR;
T.home = T.moon + MOON_DUR;
T.title = T.home + HOME_DUR;
T.end = T.title + TITLE_DUR;

export const OLDER_DURATION = T.end;

// ----------------------------------------------------------------------------
// Sound helpers (every sound is generated in code: scripts/make-sfx.mjs)
// ----------------------------------------------------------------------------
const BedInner: React.FC<{
  src: string;
  dur: number;
  vol: number;
  fadeIn: number;
  fadeOut: number;
}> = ({ src, dur, vol, fadeIn, fadeOut }) => {
  const frame = useCurrentFrame();
  return (
    <Audio
      src={staticFile(`sfx/${src}.wav`)}
      loop
      volume={
        vol *
        interpolate(frame, [0, fadeIn, dur - fadeOut, dur], [0, 1, 1, 0], clamp)
      }
    />
  );
};

const Bed: React.FC<{
  src: string;
  from: number;
  to: number;
  vol: number;
  fadeIn?: number;
  fadeOut?: number;
}> = ({ src, from, to, vol, fadeIn = 20, fadeOut = 20 }) => (
  <Sequence
    from={from}
    durationInFrames={to - from}
    layout="none"
    name={`bed: ${src}`}
  >
    <BedInner
      src={src}
      dur={to - from}
      vol={vol}
      fadeIn={fadeIn}
      fadeOut={fadeOut}
    />
  </Sequence>
);

const Sfx: React.FC<{ src: string; at: number; vol?: number }> = ({
  src,
  at,
  vol = 1,
}) => (
  <Sequence from={Math.round(at)} layout="none" name={`sfx: ${src}`}>
    <Audio src={staticFile(`sfx/${src}.wav`)} volume={vol} />
  </Sequence>
);

const tinks = (
  walk: { f: number }[],
  offset: number,
  every: number,
  vol: number,
  until: number,
) =>
  walk
    .slice(1)
    .filter((v, i) => i % every === 0 && v.f < until)
    .map((v, i) => (
      <Sfx
        key={`t${offset}-${i}`}
        src={`tink${(i % 3) + 1}`}
        at={offset + v.f}
        vol={vol}
      />
    ));

export const Older: React.FC = () => {
  return (
    <LookContext.Provider value={CHANNEL_LOOK}>
      <AbsoluteFill style={{ background: "#000" }}>
        <Sequence from={T.hook} durationInFrames={HOOK_DUR} name="1 Hook">
          <Hook />
        </Sequence>
        <Sequence from={T.rewind} durationInFrames={REWIND_DUR} name="2 Rewind">
          <Rewind />
        </Sequence>
        <Sequence
          from={T.sun}
          durationInFrames={SUN_DUR}
          name="3 Inside the Sun"
        >
          <SunIntro />
        </Sequence>
        <Sequence from={T.birth} durationInFrames={BIRTH_DUR} name="4 Birth">
          <CoreBirth />
        </Sequence>
        <Sequence from={T.trap} durationInFrames={TRAP_DUR} name="5 Trapped">
          <Trapped />
        </Sequence>
        <Sequence
          from={T.mont}
          durationInFrames={MONTAGE_DUR}
          name="6 Meanwhile on Earth"
        >
          <Montage />
        </Sequence>
        <Sequence
          from={T.conv}
          durationInFrames={CONV_DUR}
          name="7 The Sun boils"
        >
          <Convection />
        </Sequence>
        <Sequence from={T.esc} durationInFrames={ESC_DUR} name="8 Escape">
          <Escape />
        </Sequence>
        <Sequence from={T.space} durationInFrames={SPACE_DUR} name="9 Space">
          <Space />
        </Sequence>
        <Sequence from={T.moon} durationInFrames={MOON_DUR} name="10 The Moon">
          <MoonBounce />
        </Sequence>
        <Sequence
          from={T.home}
          durationInFrames={HOME_DUR}
          name="11 Homecoming"
        >
          <Homecoming />
        </Sequence>
        <Sequence
          from={T.title}
          durationInFrames={TITLE_DUR}
          name="12 Title card"
        >
          <TitleCard />
        </Sequence>

        <Letterbox />

        {/* ---------------- Beds ---------------- */}
        <Bed
          src="neonhum"
          from={0}
          to={T.end - 30}
          vol={0.1}
          fadeIn={30}
          fadeOut={40}
        />
        <Bed
          src="night"
          from={T.hook}
          to={T.hook + HOOK_SFX.off + 20}
          vol={0.55}
          fadeIn={30}
          fadeOut={20}
        />
        <Bed
          src="corebed"
          from={T.birth}
          to={T.esc + ESC_SFX.burst}
          vol={0.6}
          fadeIn={25}
          fadeOut={4}
        />
        <Bed
          src="spacebed"
          from={T.esc + ESC_SFX.burst}
          to={T.home + 20}
          vol={0.5}
          fadeIn={40}
          fadeOut={30}
        />
        <Bed
          src="night"
          from={T.home}
          to={T.title}
          vol={0.55}
          fadeIn={20}
          fadeOut={30}
        />
        <Bed
          src="neonhum"
          from={T.title}
          to={T.end - 20}
          vol={0.3}
          fadeIn={10}
          fadeOut={30}
        />

        {/* ---------------- 1 Hook ---------------- */}
        {HOOK_SFX.on.map((f, i) => (
          <Sfx key={`h${i}`} src="buzzon" at={T.hook + f} vol={0.45} />
        ))}
        <Sfx src="whoosh" at={T.hook + HOOK_SFX.spark - 6} vol={0.3} />
        <Sfx src="sparkle" at={T.hook + HOOK_SFX.arrive} vol={0.7} />
        <Sfx src="fizz" at={T.hook + HOOK_SFX.off} vol={0.5} />
        <Sfx src="fizz" at={T.hook + HOOK_SFX.off + 6} vol={0.35} />

        {/* ---------------- 2 Rewind ---------------- */}
        <Sfx src="rewind" at={T.rewind + REWIND_SFX.start} vol={0.6} />
        <Sfx src="buzzon" at={T.rewind + REWIND_SFX.land} vol={0.7} />
        <Sfx src="blip" at={T.rewind + 110} vol={0.6} />

        {/* ---------------- 3 Inside the Sun ---------------- */}
        {[SUN_SFX.surface, SUN_SFX.conv, SUN_SFX.rad, SUN_SFX.core].map(
          (f, i) => (
            <Sfx key={`s${i}`} src="buzzon" at={T.sun + f} vol={0.5} />
          ),
        )}
        <Sfx src="whoosh" at={T.sun + SUN_SFX.dive} vol={0.8} />
        <Sfx src="riser" at={T.sun + SUN_DUR - 80} vol={0.35} />

        {/* ---------------- 4 Birth ---------------- */}
        <Sfx src="fuse" at={T.birth + BIRTH_SFX.fuse} vol={0.6} />
        <Sfx src="birth" at={T.birth + BIRTH_SFX.born} vol={0.7} />
        <Sfx src="blip" at={T.birth + BIRTH_SFX.open} vol={0.5} />
        <Sfx src="pop2" at={T.birth + BIRTH_SFX.smile} vol={0.5} />
        <Sfx src="buzzon" at={T.birth + BIRTH_SFX.tag} vol={0.45} />

        {/* ---------------- 5 Trapped ---------------- */}
        <Sfx src="buzzon" at={T.trap + 10} vol={0.5} />
        <Sfx src="whoosh" at={T.trap + TRAP_LAUNCH - 8} vol={0.35} />
        {tinks(TRAP_WALK, T.trap, 1, 0.32, TRAP_DUR)}
        <Sfx src="buzzon" at={T.trap + 70} vol={0.4} />
        <Sfx src="drone" at={T.trap + TRAP_SHADOW} vol={0.6} />
        <Sfx src="blip" at={T.trap + 380} vol={0.5} />

        {/* ---------------- 6 Meanwhile on Earth ---------------- */}
        <Sfx src="buzzon" at={T.mont + 22} vol={0.45} />
        {MONTAGE_EVENTS.map((f, i) => (
          <Sfx key={`m${i}`} src="buzzon" at={T.mont + f} vol={0.5} />
        ))}
        {tinks(MONTAGE_WALK, T.mont, 2, 0.18, MONTAGE_DUR)}
        <Sfx src="tick" at={T.mont + MONTAGE_EVENTS[4] + 40} vol={0.9} />
        <Sfx src="pop1" at={T.mont + MONTAGE_EVENTS[4] + 41} vol={0.4} />
        <Sfx src="drone" at={T.mont + 570} vol={0.6} />

        {/* ---------------- 7 The Sun boils ---------------- */}
        <Sfx src="whoosh" at={T.conv + CONV_SFX.bubble} vol={0.4} />
        <Sfx src="plop" at={T.conv + CONV_SFX.catch} vol={0.7} />
        {CONV_SFX.plops.map((f, i) => (
          <Sfx key={`p${i}`} src="plop" at={T.conv + f} vol={0.35} />
        ))}
        <Sfx src="fizz" at={T.conv + 200} vol={0.25} />
        <Sfx src="fizz" at={T.conv + 280} vol={0.3} />
        <Sfx src="riser" at={T.conv + CONV_SFX.riser} vol={0.4} />

        {/* ---------------- 8 Escape ---------------- */}
        <Sfx src="plop" at={T.esc + ESC_SFX.pop} vol={0.5} />
        <Sfx src="boom" at={T.esc + ESC_SFX.burst} vol={0.65} />
        <Sfx src="fizz" at={T.esc + ESC_SFX.fizz} vol={0.7} />
        <Sfx src="blip" at={T.esc + ESC_SFX.type} vol={0.5} />
        <Sfx src="chime" at={T.esc + ESC_SFX.pop2} vol={0.6} />
        <Sfx src="whoosh" at={T.esc + ESC_SFX.away} vol={0.6} />

        {/* ---------------- 9 Space ---------------- */}
        <Sfx src="buzzon" at={T.space + 8} vol={0.4} />
        {SPACE_TICKS.map((f, i) => (
          <Sfx key={`k${i}`} src="tick" at={T.space + f} vol={0.7} />
        ))}
        <Sfx src="whoosh" at={T.space + SPACE_PASS.mercury - 22} vol={0.3} />
        <Sfx src="whoosh" at={T.space + SPACE_PASS.venus - 22} vol={0.35} />
        <Sfx src="whoosh" at={T.space + SPACE_PASS.earth - 22} vol={0.5} />
        <Sfx src="blip" at={T.space + SPACE_PASS.earth} vol={0.5} />

        {/* ---------------- 10 The Moon ---------------- */}
        <Sfx src="buzzon" at={T.moon + 14} vol={0.4} />
        {MOON_RAIN.map((p, i) => (
          <Sfx
            key={`r${i}`}
            src={p.bounce ? "tink2" : "tick"}
            at={T.moon + p.hit}
            vol={p.bounce ? 0.3 : 0.35}
          />
        ))}
        <Sfx src="whoosh" at={T.moon + 140} vol={0.4} />
        <Sfx src="plop" at={T.moon + MOON_HIT} vol={0.7} />
        <Sfx src="ding" at={T.moon + MOON_BOUNCE} vol={0.7} />
        <Sfx src="sparkle" at={T.moon + MOON_BOUNCE + 2} vol={0.5} />
        <Sfx src="blip" at={T.moon + MOON_ARRIVE} vol={0.6} />

        {/* ---------------- 11 Homecoming ---------------- */}
        <Sfx src="whoosh" at={T.home + 4} vol={0.25} />
        <Sfx src="swell" at={T.home + HOME_ENTER - 72} vol={0.55} />
        <Sfx src="sparkle" at={T.home + HOME_ENTER} vol={0.8} />
        <Sfx src="chime" at={T.home + HOME_CUT2 + 8} vol={0.5} />
        <Sfx src="whoosh" at={T.home + HOME_CUT1 - 6} vol={0.2} />
        <Sfx src="fizz" at={T.home + HOME_DUR - 26} vol={0.45} />

        {/* ---------------- 12 Title card ---------------- */}
        {TITLE_LETTERS.map((f, i) => (
          <Sfx key={`l${i}`} src="buzzon" at={T.title + f} vol={0.6} />
        ))}
        <Sfx src="sparkle" at={T.title + 120} vol={0.35} />
        <Sfx src="blip" at={T.title + 176} vol={0.45} />
        <Sfx src="blip" at={T.title + 218} vol={0.45} />
        <Sfx src="fizz" at={T.title + TITLE_OFF} vol={0.6} />
      </AbsoluteFill>
    </LookContext.Provider>
  );
};
