import React from "react";
import { Audio } from "@remotion/media";
import {
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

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
  start: number;
}> = ({ src, dur, vol, fadeIn, fadeOut, start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Audio
      src={staticFile(`sfx/${src}.wav`)}
      loop
      trimBefore={start > 0 ? Math.round(start * fps) : undefined}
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

// A looping ambient bed between two frames, with fades. `start` (seconds)
// begins partway into the file, so a bed used twice in one film doesn't
// open the same way twice.
export const Bed: React.FC<{
  src: string;
  from: number;
  to: number;
  vol: number;
  fadeIn?: number;
  fadeOut?: number;
  start?: number;
}> = ({ src, from, to, vol, fadeIn = 20, fadeOut = 20, start = 0 }) => (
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
      start={start}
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
