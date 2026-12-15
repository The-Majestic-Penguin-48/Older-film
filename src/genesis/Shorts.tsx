import React from "react";
import { cutDuration, Shot, VerticalCut } from "../film/VerticalCut";
import { G } from "./kit";
import { LTB_SCENES as L, LTB_T as LT } from "./LetThereBe";
import { WAY_SCENES as W, WAY_T as WT } from "./WhereAreYou";
import { KEEP_SCENES as K, KEEP_T as KT } from "./Keeper";

// ----------------------------------------------------------------------------
// The three Genesis Shorts. Each is cut from its film (picture and final mix)
// and ends on a card pointing to the full story on the channel.
// ----------------------------------------------------------------------------

// LET THERE BE.: everything began with "Let there be light."
const LTB_SHOTS: Shot[] = [
  {
    name: "Hook",
    scene: L.deep,
    sceneStart: LT.deep,
    a: 330,
    b: 420,
    cx: [[0, 960]],
    mute: true,
  },
  {
    name: "Light",
    scene: L.light,
    sceneStart: LT.light,
    a: 16,
    b: 300,
    cx: [[0, 960]],
  },
  {
    name: "Day 2",
    scene: L.day2,
    sceneStart: LT.day2,
    a: 100,
    b: 210,
    cx: [[0, 960]],
  },
  {
    name: "Day 3",
    scene: L.day3,
    sceneStart: LT.day3,
    a: 130,
    b: 300,
    cx: [
      [130, 760],
      [300, 960],
    ],
  },
  {
    name: "Day 4",
    scene: L.day4,
    sceneStart: LT.day4,
    a: 20,
    b: 330,
    cx: [
      [90, 1150],
      [112, 760],
      [150, 760],
      [190, 1050],
    ],
  },
  {
    name: "Adam",
    scene: L.adam,
    sceneStart: LT.adam,
    a: 300,
    b: 540,
    cx: [[0, 960]],
  },
  {
    name: "Very good",
    scene: L.eden,
    sceneStart: LT.eden,
    a: 196,
    b: 400,
    cx: [[0, 900]],
  },
  {
    name: "Title",
    scene: L.title,
    sceneStart: LT.title,
    a: 14,
    b: 250,
    cx: [[0, 960]],
  },
];
export const LTB_SHORT_DURATION = cutDuration(LTB_SHOTS);
export const LetThereBeShort: React.FC = () => (
  <VerticalCut
    shots={LTB_SHOTS}
    audio="let-there-be"
    hook={{
      small: "Everything you have ever seen",
      big: "began with four words.",
      c: G.gold,
    }}
    title="LET THERE BE."
    refText="GENESIS 1–2"
  />
);

// WHERE ARE YOU?: God's first question.
const WAY_SHOTS: Shot[] = [
  {
    name: "Hook",
    scene: W.bright,
    sceneStart: WT.bright,
    a: 60,
    b: 150,
    cx: [[0, 880]],
    mute: true,
  },
  {
    name: "Hath God said",
    scene: W.serpent,
    sceneStart: WT.serpent,
    a: 110,
    b: 350,
    cx: [[0, 1000]],
  },
  {
    name: "Not surely die",
    scene: W.serpent,
    sceneStart: WT.serpent,
    a: 400,
    b: 520,
    cx: [[0, 1000]],
  },
  {
    name: "The bite",
    scene: W.bite,
    sceneStart: WT.bite,
    a: 60,
    b: 420,
    cx: [
      [270, 960],
      [290, 1300],
      [318, 1300],
      [334, 470],
      [355, 470],
      [385, 960],
    ],
  },
  {
    name: "Where art thou",
    scene: W.where,
    sceneStart: WT.where,
    a: 380,
    b: 700,
    cx: [[0, 1000]],
  },
  {
    name: "The seed",
    scene: W.promise,
    sceneStart: WT.promise,
    a: 250,
    b: 470,
    cx: [[0, 1060]],
  },
  {
    name: "Title",
    scene: W.title,
    sceneStart: WT.title,
    a: 14,
    b: 250,
    cx: [[0, 960]],
  },
];
export const WAY_SHORT_DURATION = cutDuration(WAY_SHOTS);
export const WhereAreYouShort: React.FC = () => (
  <VerticalCut
    shots={WAY_SHOTS}
    audio="where-are-you"
    hook={{
      small: "The first question God asks",
      big: "isn't for Him.",
      c: G.gold,
    }}
    title="WHERE ARE YOU?"
    refText="GENESIS 3"
  />
);

// KEEPER.: the first brothers.
const KEEP_SHOTS: Shot[] = [
  {
    name: "Hook",
    scene: K.door,
    sceneStart: KT.door,
    a: 600,
    b: 690,
    cx: [[0, 960]],
    mute: true,
  },
  {
    name: "Offerings",
    scene: K.offerings,
    sceneStart: KT.offerings,
    a: 320,
    b: 560,
    cx: [
      [320, 1250],
      [470, 1250],
      [500, 640],
    ],
  },
  {
    name: "The door",
    scene: K.door,
    sceneStart: KT.door,
    a: 200,
    b: 420,
    cx: [[0, 930]],
  },
  {
    name: "The field",
    scene: K.field,
    sceneStart: KT.field,
    a: 120,
    b: 370,
    cx: [[0, 960]],
  },
  {
    name: "Keeper?",
    scene: K.question,
    sceneStart: KT.question,
    a: 20,
    b: 330,
    cx: [[0, 1020]],
  },
  {
    name: "The mark",
    scene: K.mercy,
    sceneStart: KT.mercy,
    a: 170,
    b: 470,
    cx: [[0, 990]],
  },
  {
    name: "Title",
    scene: K.title,
    sceneStart: KT.title,
    a: 14,
    b: 250,
    cx: [[0, 960]],
  },
];
export const KEEP_SHORT_DURATION = cutDuration(KEEP_SHOTS);
export const KeeperShort: React.FC = () => (
  <VerticalCut
    shots={KEEP_SHOTS}
    audio="keeper"
    hook={{
      small: "God warned him first:",
      big: "sin is crouching at the door.",
      c: "#e2c2ff",
    }}
    title="KEEPER."
    refText="GENESIS 4"
  />
);
