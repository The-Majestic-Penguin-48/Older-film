import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Comic Neue (SIL Open Font License), bundled locally in public/fonts.
export const fontFamily = "Comic Neue";
loadFont({
  family: fontFamily,
  url: staticFile("fonts/comic-neue-latin-400-normal.woff2"),
  weight: "400",
});
loadFont({
  family: fontFamily,
  url: staticFile("fonts/comic-neue-latin-700-normal.woff2"),
  weight: "700",
});

// Extra fonts used by style tests (both SIL Open Font License).
export const pixelFont = "Press Start 2P";
loadFont({
  family: pixelFont,
  url: staticFile("fonts/press-start-2p-latin-400-normal.woff2"),
  weight: "400",
});
export const monoFont = "Space Mono";
loadFont({
  family: monoFont,
  url: staticFile("fonts/space-mono-latin-400-normal.woff2"),
  weight: "400",
});
loadFont({
  family: monoFont,
  url: staticFile("fonts/space-mono-latin-700-normal.woff2"),
  weight: "700",
});

export const COLORS = {
  bg: "#0b0b10",
  floor: "#5a5a62",
  propFill: "#16161d",
  propLine: "#8b8b95",
  pip: "#5EC4B0",
  pipLine: "#0f2a25",
  accent: "#B06BFF",
  text: "#ffffff",
};

export const FLOOR_Y = 880;
export const BAR = 70;
