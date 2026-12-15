import React from "react";
import { Audio } from "@remotion/media";
import { interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// Every sound is generated in code by scripts/make-sfx.mjs (public/sfx/*.wav).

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
        interpolate(
          frame,
          [0, fadeIn, Math.max(fadeIn + 1, dur - fadeOut), dur],
          [0, 1, 1, 0],
          clamp,
        )
      }
    />
  );
};

// A looping ambient bed between two frames, with fades.
export const Bed: React.FC<{
  src: string;
  from: number;
  to: number;
  vol: number;
  fadeIn?: number;
  fadeOut?: number;
}> = ({ src, from, to, vol, fadeIn = 20, fadeOut = 20 }) => (
  <Sequence
    from={Math.round(from)}
    durationInFrames={Math.max(1, Math.round(to - from))}
    layout="none"
    name={`bed: ${src}`}
  >
    <BedInner
      src={src}
      dur={Math.round(to - from)}
      vol={vol}
      fadeIn={fadeIn}
      fadeOut={fadeOut}
    />
  </Sequence>
);

// A one-shot sound effect at a frame.
export const Sfx: React.FC<{ src: string; at: number; vol?: number }> = ({
  src,
  at,
  vol = 1,
}) => (
  <Sequence from={Math.round(at)} layout="none" name={`sfx: ${src}`}>
    <Audio src={staticFile(`sfx/${src}.wav`)} volume={vol} />
  </Sequence>
);
