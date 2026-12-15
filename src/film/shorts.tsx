import React, { createContext, useContext } from "react";
import { createPortal } from "react-dom";

// Vertical (Shorts) cuts reuse the film's scenes unchanged. Inside a Short the
// scene is cropped, so on-screen text would be cut off: instead, narration,
// character lines, footnotes and counters are sent ("portaled") to bands that
// the Short draws above the picture, keeping their exact timing and fades.
export type ShortsSlots = {
  caption: HTMLElement | null;
  hud: HTMLElement | null;
  note: HTMLElement | null;
  narr?: HTMLElement | null; // the narrator (Pip), below the picture
  mute: boolean; // hide the scene's own text (when the Short shows its own)
};

export const ShortsContext = createContext<ShortsSlots | null>(null);

export const useShorts = () => useContext(ShortsContext);

// Renders `short` into a Shorts band when inside a Short, `normal` otherwise.
export const InShorts: React.FC<{
  slot: "caption" | "hud" | "note" | "narr";
  normal: React.ReactNode;
  short: React.ReactNode;
}> = ({ slot, normal, short }) => {
  const ctx = useShorts();
  if (!ctx) return <>{normal}</>;
  if (ctx.mute) return null;
  const target = ctx[slot];
  return target ? createPortal(short, target) : null;
};
