import React from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { headOffset } from "../film/Character";
import { Bed, Sfx } from "../film/audio";
import { CHANNEL_LOOK, LookContext } from "../film/looks";
import { Letterbox, NarratorLine } from "../film/Overlays";
import { Spark, Tag } from "../older/neon";
import { Bird, Rabbit, Serpent, Sheep } from "./creatures";
import {
  clamp,
  ease,
  fizzOff,
  flickerOn,
  G,
  Glow,
  NeonTitle,
  pose,
  Person,
  Presence,
  Scripture,
  titleLetters,
  TITLE_DUR,
  TITLE_OFF,
  Tree,
  Tube,
  Vignette,
} from "./kit";

// ============================================================================
// WHERE ARE YOU? (Genesis 3)
// God's first question in the Bible. He wasn't asking because He didn't know.
// ============================================================================

const D = {
  bright: 300,
  rule: 330,
  serpent: 780,
  bite: 600,
  where: 720,
  cost: 640,
  promise: 600,
  grace: 420,
  east: 510,
  title: TITLE_DUR,
};
type Key = keyof typeof D;
const ORDER: Key[] = [
  "bright",
  "rule",
  "serpent",
  "bite",
  "where",
  "cost",
  "promise",
  "grace",
  "east",
  "title",
];
export const WAY_T = {} as Record<Key, number>;
{
  let t = 0;
  for (const k of ORDER) {
    WAY_T[k] = t;
    t += D[k];
  }
}
export const WHERE_ARE_YOU_DURATION = ORDER.reduce((n, k) => n + D[k], 0);

const V: React.FC<{
  from: number;
  dur: number;
  text: string;
  r: string;
  rate?: number;
  big?: boolean;
  top?: number;
  c?: string;
  halo?: string;
}> = ({ from, dur, text, r, rate = 5, big, top, c, halo }) => (
  <Sequence from={from} durationInFrames={dur} layout="none">
    <Scripture
      text={text}
      refText={r}
      rate={rate}
      big={big}
      top={top}
      seed={r + from}
      c={c}
      halo={halo}
    />
  </Sequence>
);
// The serpent's words: violet, never gold.
const SV: React.FC<{
  from: number;
  dur: number;
  text: string;
  r: string;
  rate?: number;
}> = (p) => <V {...p} c="#e2c2ff" halo={G.violet} />;
const N: React.FC<{ from: number; dur: number; text: string }> = ({
  from,
  dur,
  text,
}) => (
  <Sequence from={from} durationInFrames={dur} layout="none">
    <NarratorLine text={text} />
  </Sequence>
);

const Stage: React.FC<{
  under?: React.ReactNode;
  children: React.ReactNode;
  over?: React.ReactNode;
  vig: string;
}> = ({ under, children, over, vig }) => (
  <AbsoluteFill style={{ background: G.bg }}>
    <svg width={1920} height={1080}>
      <defs>
        <Glow />
      </defs>
      {under}
      <g filter="url(#glow)">{children}</g>
      <Vignette id={vig} />
    </svg>
    {over}
  </AbsoluteFill>
);

const Sky: React.FC<{ id: string; o: number }> = ({ id, o }) =>
  o <= 0.001 ? null : (
    <g opacity={o}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0d2547" />
          <stop offset="100%" stopColor="#081428" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1920} height={1080} fill={`url(#${id})`} />
    </g>
  );

// ----------------------------------------------------------------------------
// The garden. Each light in it can die on its own frame.
// ----------------------------------------------------------------------------
const GROUND = 860;
const LIFE_X = 560;
const KNOW_X = 1220;
const BACK_TREES = [
  { x: 110, s: 0.6, f: G.amber },
  { x: 290, s: 0.75, f: G.eve },
  { x: 1500, s: 0.7, f: G.amber },
  { x: 1680, s: 0.82, f: G.eve },
  { x: 1850, s: 0.58, f: G.amber },
];
// The forbidden fruit: hanging under the left of the crown, near the serpent.
const FRUIT = { x: 1110, y: 768 };
const headY = (y: number, s = 0.62, squat = 0, slump = 0) =>
  y + headOffset(pose({ squat, slump })).y * s;

type Dark = {
  back?: (number | null)[]; // frame each background tree dies (local), or null
  know?: number | null;
  life?: number | null;
  ground?: number | null;
  river?: number | null;
  animals?: number | null;
  birds?: number | null;
};
const OUT = -100; // a light that is already out
const die = (frame: number, at: number | null | undefined, seed: string) =>
  at === null || at === undefined ? 1 : fizzOff(frame, at, seed);

const thornsPath = (k: number) => {
  const pts: string[] = [];
  for (let x = -40, i = 0; x <= 1960; x += 18, i++) {
    const spike = i % 2 ? -(18 + random(`th${i}`) * 34) * k : 0;
    pts.push(`${x === -40 ? "M" : "L"} ${x} ${GROUND + spike}`);
  }
  return pts.join(" ");
};

const Garden: React.FC<{
  dark?: Dark;
  thorns?: number;
  groundC?: string;
  fruitGlow?: number;
  showFruit?: boolean;
  children?: React.ReactNode; // drawn behind the bush layer, in front of trees
  front?: React.ReactNode;
}> = ({
  dark = {},
  thorns = 0,
  groundC = G.green,
  fruitGlow = 0,
  showFruit = true,
  children,
  front,
}) => {
  const frame = useCurrentFrame();
  const river: string[] = [];
  for (let x = -40; x <= 1960; x += 16)
    river.push(
      `${x === -40 ? "M" : "L"} ${x} ${(960 + Math.sin(x / 110 + frame / 20) * 8).toFixed(1)}`,
    );
  const gO = die(frame, dark.ground, "ground");
  const fr = 11 + fruitGlow * 5;
  return (
    <g>
      <g opacity={die(frame, dark.birds, "birds")}>
        {[0, 1, 2].map((i) => (
          <Bird
            key={i}
            x={
              ((random(`wb${i}`) * 1900 + frame * (1.6 + i * 0.3)) % 2200) - 140
            }
            y={230 + i * 80}
            s={0.5}
            c={i % 2 ? G.gold : "#fff"}
            t={frame + i * 9}
          />
        ))}
      </g>
      {BACK_TREES.map((t, i) => (
        <Tree
          key={i}
          x={t.x}
          y={GROUND + 4}
          s={t.s}
          fruit={t.f}
          seed={`w${i}`}
          o={die(frame, dark.back?.[i], `bt${i}`)}
        />
      ))}
      <Tree
        x={LIFE_X}
        y={GROUND + 4}
        s={1.05}
        c={G.mint}
        fruit={G.mint}
        seed="life"
        o={die(frame, dark.life, "life")}
      />
      <Tree
        x={KNOW_X}
        y={GROUND + 4}
        s={1.05}
        c={G.green}
        fruit={G.violet}
        seed="know"
        o={die(frame, dark.know, "know")}
      />
      {showFruit ? (
        <g opacity={die(frame, dark.know, "know")}>
          <Tube c={G.green} w={3}>
            <path
              d={`M ${FRUIT.x + 6} 726 Q ${FRUIT.x + 2} 744 ${FRUIT.x} ${FRUIT.y - fr}`}
            />
          </Tube>
          {fruitGlow > 0 ? (
            <circle
              cx={FRUIT.x}
              cy={FRUIT.y}
              r={fr * 3.2}
              fill={G.violet}
              opacity={0.18 * fruitGlow}
            />
          ) : null}
          <Tube c={G.violet} w={4} fill="#1a0b26">
            <circle cx={FRUIT.x} cy={FRUIT.y} r={fr} />
          </Tube>
        </g>
      ) : null}
      <g opacity={die(frame, dark.animals, "animals")}>
        <Sheep x={1420} y={GROUND} s={0.7} t={frame} />
        <Rabbit x={1340} y={GROUND} s={0.8} t={frame} />
      </g>
      {children}
      <g opacity={gO}>
        <Tube c={groundC} w={5}>
          <path
            d={
              thorns > 0
                ? thornsPath(thorns)
                : `M -40 ${GROUND} L 1960 ${GROUND}`
            }
          />
        </Tube>
        <rect x={-40} y={GROUND + 3} width={2000} height={300} fill={G.bg} />
      </g>
      <g opacity={die(frame, dark.river, "river")}>
        <Tube c={G.cyan} w={4} o={0.8}>
          <path d={river.join(" ")} />
        </Tube>
      </g>
      {front}
    </g>
  );
};

// Adam and Eve, with sensible defaults.
const Adam: React.FC<{
  x: number;
  y?: number;
  p?: Parameters<typeof pose>[0];
  clothes?: "none" | "leaves" | "skins";
  o?: number;
}> = ({ x, y = GROUND, p, clothes, o }) => (
  <Person
    x={x}
    y={y}
    c={G.adam}
    hair="short"
    beard
    seed="adam"
    p={p}
    clothes={clothes}
    o={o}
  />
);
const Eve: React.FC<{
  x: number;
  y?: number;
  p?: Parameters<typeof pose>[0];
  clothes?: "none" | "leaves" | "skins";
  o?: number;
}> = ({ x, y = GROUND, p, clothes, o }) => (
  <Person
    x={x}
    y={y}
    c={G.eve}
    hair="long"
    seed="eve"
    p={p}
    clothes={clothes}
    o={o}
  />
);

// A simple camera: frame the point (fx, fy) at the centre, scaled by s.
const Cam: React.FC<{
  s: number;
  fx: number;
  fy: number;
  children: React.ReactNode;
}> = ({ s, fx, fy, children }) => (
  <g transform={`translate(960 540) scale(${s}) translate(${-fx} ${-fy})`}>
    {children}
  </g>
);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// A walking bob for people (they have no legs animation; this sells the step).
const step = (frame: number, moving: boolean) =>
  moving ? -Math.abs(Math.sin(frame / 5)) * 8 : 0;

// ----------------------------------------------------------------------------
// 1 Eden at its brightest
// ----------------------------------------------------------------------------
const Bright: React.FC = () => {
  const frame = useCurrentFrame();
  // Pip loops between Adam and Eve, who reach up to it.
  const a = frame / 34;
  const px = 880 + Math.cos(a) * 170;
  const py = 560 + Math.sin(a * 2) * 70;
  const lift = (x: number) => clamp01(1 - Math.abs(px - x) / 220);
  return (
    <Stage
      vig="v1"
      under={
        <>
          <Sky id="s1" o={1} />
          <Presence id="p1" o={0.3} />
        </>
      }
    >
      <Garden>
        <Adam
          x={760}
          p={{
            arms: 0.15 + 0.5 * lift(760),
            mouth: 1,
            lookX: px > 760 ? 0.7 : -0.7,
            lookY: -0.6,
            brow: -0.2,
          }}
        />
        <Eve
          x={1000}
          p={{
            arms: 0.15 + 0.5 * lift(1000),
            mouth: 1,
            lookX: px > 1000 ? 0.7 : -0.7,
            lookY: -0.6,
            brow: -0.2,
          }}
        />
      </Garden>
      <Spark
        id="pipB"
        x={px}
        y={py}
        r={30}
        angle={Math.atan2(Math.cos(a * 2) * 140, -Math.sin(a) * 170)}
        trail={120}
        wave={30}
        amp={6}
        phase={-frame * 0.8}
        brow={-0.3}
        mouth={1}
      />
    </Stage>
  );
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ----------------------------------------------------------------------------
// 2 The rule
// ----------------------------------------------------------------------------
export const RULE = { v: 20, n: 200 };
const Rule: React.FC = () => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, 330], [1, 1.18], ease);
  const ring = interpolate(frame, [40, 70], [0, 1], clamp);
  return (
    <Stage
      vig="v2"
      under={
        <>
          <Sky id="s2" o={1} />
          <Presence id="p2" o={0.35} />
        </>
      }
      over={
        <>
          <V
            from={RULE.v}
            dur={170}
            text="But of the tree of the knowledge of good and evil, thou shalt not eat of it:"
            r="GENESIS 2:17"
          />
          <N
            from={RULE.n}
            dur={130}
            text="Everything was theirs. Except one."
          />
        </>
      }
    >
      <g
        transform={`translate(${KNOW_X} 760) scale(${z}) translate(${-KNOW_X} -760)`}
      >
        <Garden>
          <Adam x={820} p={{ mouth: 0.6, lookX: 0.9, lookY: -0.3 }} />
          <Eve x={950} p={{ mouth: 0.6, lookX: 0.9, lookY: -0.3 }} />
        </Garden>
        <Tube c={G.violet} w={3} o={ring * 0.7}>
          <circle
            cx={KNOW_X + 10}
            cy={630}
            r={200 + Math.sin(frame / 10) * 6}
            strokeDasharray="14 16"
          />
        </Tube>
        <Spark
          id="pipR"
          x={1000}
          y={520 + Math.sin(frame / 15) * 8}
          r={28}
          brow={-0.4}
          mouth={0.2}
          lookX={1}
          lookY={0.2}
        />
      </g>
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 3 The serpent
// ----------------------------------------------------------------------------
export const SERP = {
  emerge: [30, 110] as [number, number],
  v1: 120,
  v2: 380,
  glow: [400, 700] as [number, number],
  shake: [180, 330] as [number, number],
};
const EVE_S = 880; // where Eve stands, listening
const Serp: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, SERP.emerge, [0, 1], ease);
  const hx = 1290 - (1290 - 1025) * k;
  const hy = 620 + 40 * k + Math.sin(frame / 14) * 6;
  const tongue =
    frame > SERP.emerge[1]
      ? Math.max(0, Math.sin(frame / 4)) * (Math.sin(frame / 37) > 0.2 ? 1 : 0)
      : 0;
  const glow = interpolate(frame, SERP.glow, [0, 1], clamp);
  const shaking = frame >= SERP.shake[0] && frame < SERP.shake[1];
  const lean = interpolate(frame, [SERP.glow[0], SERP.glow[1]], [0, 1], clamp);
  const evePull = interpolate(frame, [520, 760], [0, 60], ease);
  return (
    <Stage
      vig="v3"
      under={
        <>
          <Sky id="s3" o={interpolate(frame, [0, 780], [1, 0.55])} />
          {glow > 0 ? (
            <g>
              <defs>
                <radialGradient id="fruitPull">
                  <stop
                    offset="0%"
                    stopColor={G.violet}
                    stopOpacity={0.35 * glow}
                  />
                  <stop offset="100%" stopColor={G.violet} stopOpacity={0} />
                </radialGradient>
              </defs>
              <circle
                cx={FRUIT.x}
                cy={FRUIT.y}
                r={420}
                fill="url(#fruitPull)"
              />
            </g>
          ) : null}
        </>
      }
      over={
        <>
          <SV
            from={SERP.v1}
            dur={220}
            text="Yea, hath God said, Ye shall not eat of every tree of the garden?"
            r="GENESIS 3:1"
          />
          <SV
            from={SERP.v2}
            dur={330}
            text="Ye shall not surely die: ... your eyes shall be opened, and ye shall be as gods,"
            r="GENESIS 3:4–5"
          />
        </>
      }
    >
      <Cam s={1.45} fx={1000} fy={632}>
        <defs>
          <clipPath id="serpClip">
            <rect x={0} y={0} width={1350} height={1080} />
          </clipPath>
        </defs>
        <Garden fruitGlow={glow}>
          {/* The serpent lies along a branch, half inside the crown. */}
          <g clipPath="url(#serpClip)">
            <Serpent
              x={hx}
              y={hy}
              s={1.1}
              len={300}
              t={frame}
              flip
              tongue={tongue}
            />
          </g>
          <Adam x={750} p={{ mouth: 0.3, lookX: 0.8, brow: -0.2 }} />
          <Eve
            x={EVE_S + evePull}
            p={{
              mouth: interpolate(
                frame,
                [130, 200, 420, 520],
                [0.4, 0, 0, 0.5],
                clamp,
              ),
              lookX: 0.9,
              lookY: interpolate(
                frame,
                [0, 380, 520],
                [-0.4, -0.4, 0.1],
                clamp,
              ),
              brow: interpolate(
                frame,
                [130, 200, 420, 520],
                [0, -0.5, -0.5, 0.2],
                clamp,
              ),
              arms: interpolate(frame, [600, 760], [0, 0.35], clamp) * lean,
            }}
          />
        </Garden>
        {/* Re-draw the knowledge tree's crown over the serpent's body. */}
        <Tree
          x={KNOW_X}
          y={GROUND + 4}
          s={1.05}
          c={G.green}
          fruit={G.violet}
          seed="know"
        />
        <Spark
          id="pipS"
          x={815 + (shaking ? Math.sin(frame / 2.2) * 6 : 0)}
          y={590 + Math.sin(frame / 16) * 6}
          r={28}
          brow={frame > SERP.v1 + 20 ? -0.9 : -0.3}
          mouth={frame > SERP.v1 + 20 ? -0.6 : 0.4}
          lookX={shaking ? Math.sin(frame / 2.2) : frame > SERP.v1 ? 0.8 : 0.4}
        />
      </Cam>
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 4 The bite. Silence. Then, for the first time, a light goes out.
// ----------------------------------------------------------------------------
export const BITE = {
  v: 10,
  take: [70, 120] as [number, number],
  eat: 140,
  give: [160, 210] as [number, number],
  adamEat: 226,
  die1: 290,
  die2: 330,
  die3: 362,
  v2: 380,
  leaves: 460,
};
const A_X = 760;
const E_X = 890;
const Bite: React.FC = () => {
  const frame = useCurrentFrame();
  const eH = headY(GROUND);
  const aH = headY(GROUND);
  const t1 = interpolate(frame, BITE.take, [0, 1], ease);
  const t2 = interpolate(frame, BITE.give, [0, 1], ease);
  const fx =
    frame < BITE.give[0]
      ? FRUIT.x + (E_X + 30 - FRUIT.x) * t1
      : E_X + 30 + (A_X + 30 - (E_X + 30)) * t2;
  const fy =
    frame < BITE.give[0]
      ? FRUIT.y + (eH + 40 - FRUIT.y) * t1 - Math.sin(t1 * Math.PI) * 40
      : eH + 40 + (aH + 40 - (eH + 40)) * t2 - Math.sin(t2 * Math.PI) * 30;
  const bites = (frame >= BITE.eat ? 1 : 0) + (frame >= BITE.adamEat ? 1 : 0);
  const fruitO = interpolate(
    frame,
    [BITE.adamEat + 20, BITE.adamEat + 34],
    [1, 0],
    clamp,
  );
  const opened = frame >= BITE.leaves;
  const leavesOn = opened && flickerOn(frame, BITE.leaves, "lv") > 0.5;
  const shame = interpolate(frame, [BITE.v2, BITE.leaves], [0, 1], clamp);
  const pull = interpolate(
    frame,
    [BITE.die1 - 6, BITE.die3 + 30],
    [0, 1],
    ease,
  );
  const fruitR = 14;
  return (
    <Stage
      vig="v4"
      under={
        <Sky
          id="s4"
          o={interpolate(
            frame,
            [BITE.die1, BITE.die3 + 40],
            [0.55, 0.25],
            clamp,
          )}
        />
      }
      over={
        <>
          <V
            from={BITE.v}
            dur={170}
            text="she took of the fruit thereof, and did eat, and gave also unto her husband"
            r="GENESIS 3:6"
          />
          <V
            from={BITE.v2}
            dur={170}
            text="And the eyes of them both were opened, and they knew that they were naked;"
            r="GENESIS 3:7"
          />
        </>
      }
    >
      <Cam
        s={lerp(1.45, 1, pull)}
        fx={lerp(1000, 960, pull)}
        fy={lerp(632, 540, pull)}
      >
        <Garden
          dark={{ back: [null, BITE.die2, BITE.die1, null, BITE.die3] }}
          showFruit={false}
        >
          <Adam
            x={A_X}
            clothes={leavesOn ? "leaves" : "none"}
            p={{
              mouth: frame < BITE.adamEat ? 0.2 : -0.4,
              lookX:
                frame < BITE.give[0]
                  ? 0.8
                  : frame < BITE.die1
                    ? 0.6
                    : interpolate(
                        frame,
                        [BITE.die1, BITE.die1 + 10],
                        [0.6, 1],
                        clamp,
                      ),
              lookY: opened ? 0.8 : 0,
              brow: frame < BITE.die1 ? 0 : -0.8,
              arms: interpolate(
                frame,
                [
                  BITE.give[0],
                  BITE.give[1],
                  BITE.adamEat + 10,
                  BITE.adamEat + 30,
                ],
                [0, 0.3, 0.3, 0],
                clamp,
              ),
              slump: shame,
            }}
          />
          <Eve
            x={E_X}
            clothes={leavesOn ? "leaves" : "none"}
            p={{
              mouth: frame < BITE.eat ? 0.4 : -0.4,
              lookX:
                frame < BITE.give[0]
                  ? -0.2
                  : frame < BITE.die1
                    ? -0.8
                    : interpolate(
                        frame,
                        [BITE.die1, BITE.die1 + 10],
                        [-0.8, 1],
                        clamp,
                      ),
              lookY: opened ? 0.8 : 0,
              brow: frame < BITE.die1 ? 0 : -0.8,
              arms: interpolate(
                frame,
                [BITE.take[0], BITE.take[1], BITE.give[1], BITE.give[1] + 20],
                [0, 0.3, 0.3, 0],
                clamp,
              ),
              slump: shame,
            }}
          />
        </Garden>
        {fruitO > 0 ? (
          <g opacity={fruitO}>
            <Tube c={G.violet} w={4} fill="#1a0b26">
              <circle cx={fx} cy={fy} r={fruitR} />
            </Tube>
            {bites > 0 ? (
              <circle cx={fx + 12} cy={fy - 8} r={8} fill={G.bg} />
            ) : null}
            {bites > 1 ? (
              <circle cx={fx - 12} cy={fy - 8} r={8} fill={G.bg} />
            ) : null}
          </g>
        ) : null}
        <Spark
          id="pipBite"
          x={810}
          y={560 + Math.sin(frame / 16) * 5}
          r={28}
          brow={-1}
          mouth={-0.8}
          lookX={
            frame < BITE.die1
              ? 0
              : interpolate(
                  frame,
                  [BITE.die1, BITE.die1 + 8, BITE.die2, BITE.die2 + 8],
                  [0, 1, 1, -1],
                  clamp,
                )
          }
          lookY={frame < BITE.die1 ? 0.6 : -0.3}
          squash={frame >= BITE.eat && frame < BITE.eat + 10 ? 0.2 : 0}
        />
      </Cam>
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 5 Where art thou?
// ----------------------------------------------------------------------------
export const WHERE = {
  hide: [10, 80] as [number, number],
  v1: 70,
  walk: [60, 420] as [number, number],
  v2: 270,
  big: 390,
  n1: 520,
  n2: 610,
  rise: [560, 660] as [number, number],
};
const BUSH = { x0: 700, x1: 980 };
const bushPath = () => {
  const pts: string[] = [`M ${BUSH.x0} ${GROUND}`];
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = BUSH.x0 + ((BUSH.x1 - BUSH.x0) * i) / n;
    const b = BUSH.x0 + ((BUSH.x1 - BUSH.x0) * (i + 1)) / n;
    const h = 105 + (i % 2 ? 18 : 0) + (i === 0 || i === n - 1 ? -50 : 0);
    pts.push(
      `Q ${(a + b) / 2} ${GROUND - h - 30} ${b} ${GROUND - (i === n - 1 ? 0 : h - 10)}`,
    );
  }
  return pts.join(" ") + " Z";
};
const Where: React.FC = () => {
  const frame = useCurrentFrame();
  const hk = interpolate(frame, WHERE.hide, [0, 1], ease);
  const rk = interpolate(frame, WHERE.rise, [0, 1], ease);
  const squat = 0.5 * hk * (1 - rk);
  const ax = 1060 + (770 - 1060) * hk;
  const ex = 1180 + (880 - 1180) * hk;
  const ax2 = ax + 130 * rk;
  const ex2 = ex + 130 * rk;
  const moving =
    (frame > WHERE.hide[0] && frame < WHERE.hide[1]) ||
    (frame > WHERE.rise[0] && frame < WHERE.rise[1]);
  const presX = interpolate(frame, WHERE.walk, [1700, 1180], ease);
  const presO = interpolate(frame, [30, 120], [0, 0.6], clamp);
  const looking = frame > WHERE.walk[0] + 20 && frame < WHERE.big;
  const pipLook = looking
    ? Math.sin(frame / 9) * (Math.sin(frame / 23) > 0 ? 1 : -1)
    : frame >= WHERE.big
      ? -0.8
      : 0;
  return (
    <Stage
      vig="v5"
      under={
        <>
          <Sky id="s5" o={0.25} />
          <Presence id="p5" o={presO} x={presX} />
        </>
      }
      over={
        <>
          <V
            from={WHERE.v1}
            dur={190}
            text="And they heard the voice of the LORD God walking in the garden in the cool of the day:"
            r="GENESIS 3:8"
          />
          <V
            from={WHERE.v2}
            dur={110}
            text="And the LORD God called unto Adam, and said unto him,"
            r="GENESIS 3:9"
          />
          <V
            from={WHERE.big}
            dur={130}
            text="Where art thou?"
            r="GENESIS 3:9"
            big
            top={170}
            rate={10}
            c="#ffffff"
          />
          <N from={WHERE.n1} dur={90} text="He already knew." />
          <N from={WHERE.n2} dur={110} text="He wanted them to come out." />
        </>
      }
    >
      <Cam s={1.25} fx={960} fy={600}>
        <Garden
          dark={{ back: [OUT, OUT, OUT, OUT, OUT], animals: OUT, birds: OUT }}
          showFruit={false}
          front={
            <Tube c={G.green} w={5} fill={G.bg}>
              <path d={bushPath()} />
            </Tube>
          }
        >
          <Adam
            x={ax2}
            y={GROUND + step(frame, moving)}
            clothes="leaves"
            p={{
              squat,
              slump: 0.6,
              brow: -0.9,
              mouth: -0.5,
              lookX: frame < WHERE.rise[0] ? 0.8 : 0.9,
              lookY: frame < WHERE.rise[0] ? -0.2 : 0.6,
            }}
          />
          <Eve
            x={ex2}
            y={GROUND + step(frame + 3, moving)}
            clothes="leaves"
            p={{
              squat,
              slump: 0.6,
              brow: -0.9,
              mouth: -0.5,
              lookX: 0.8,
              lookY: frame < WHERE.rise[0] ? -0.2 : 0.6,
            }}
          />
        </Garden>
        <Spark
          id="pipW"
          x={interpolate(frame, [0, 120], [1040, 1150], clamp)}
          y={470 + Math.sin(frame / 15) * 6}
          r={28}
          brow={-0.9}
          mouth={-0.4}
          lookX={pipLook}
          lookY={looking ? -0.4 : 0.3}
        />
      </Cam>
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 6 The cost: blame, then the garden goes dark.
// ----------------------------------------------------------------------------
export const COST = {
  v1: 10,
  blame1: 70,
  v2: 150,
  blame2: 200,
  dark: [330, 348, 366, 384, 402, 426, 450] as number[],
  thorns: [460, 530] as [number, number],
  v3: 460,
};
const CA = 740;
const CE = 920;
const SERP_G = { x: 1150, y: GROUND - 6 };
const Blame: React.FC<{
  x1: number;
  x2: number;
  y: number;
  at: number;
  until: number;
}> = ({ x1, x2, y, at, until }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [at, at + 18], [0, 1], ease);
  const o = interpolate(
    frame,
    [at, at + 4, until, until + 12],
    [0, 1, 1, 0],
    clamp,
  );
  if (o <= 0) return null;
  const xe = x1 + (x2 - x1) * k;
  const dir = Math.sign(x2 - x1);
  const yy = y - Math.sin(k * Math.PI) * 0;
  return (
    <Tube c={G.violet} w={3} o={o}>
      <path
        d={`M ${x1} ${yy} Q ${(x1 + xe) / 2} ${yy - 90} ${xe} ${yy}`}
        strokeDasharray="10 10"
      />
      {k > 0.95 ? (
        <path
          d={`M ${xe - dir * 18} ${yy - 14} L ${xe} ${yy} L ${xe - dir * 20} ${yy + 10}`}
        />
      ) : null}
    </Tube>
  );
};
const Cost: React.FC = () => {
  const frame = useCurrentFrame();
  const d = COST.dark;
  const thorns = interpolate(frame, COST.thorns, [0, 1], ease);
  const groundC = frame < COST.thorns[0] ? G.green : G.skin;
  const aH = headY(GROUND, 0.62, 0, 0.6);
  const pull = interpolate(frame, [280, 330], [0, 1], ease);
  return (
    <Stage
      vig="v6"
      under={
        <Sky
          id="s6"
          o={interpolate(frame, [d[0], d[d.length - 1]], [0.25, 0], clamp)}
        />
      }
      over={
        <>
          <V
            from={COST.v1}
            dur={130}
            text="The woman whom thou gavest to be with me, she gave me of the tree,"
            r="GENESIS 3:12"
          />
          <V
            from={COST.v2}
            dur={130}
            text="The serpent beguiled me, and I did eat."
            r="GENESIS 3:13"
            rate={6}
          />
          <V
            from={COST.v3}
            dur={170}
            text="Thorns also and thistles shall it bring forth to thee;"
            r="GENESIS 3:18"
          />
        </>
      }
    >
      <Cam
        s={lerp(1.4, 1, pull)}
        fx={lerp(950, 960, pull)}
        fy={lerp(640, 540, pull)}
      >
        <Garden
          dark={{
            back: [d[1], d[3], d[0], d[4], d[2]],
            know: d[5],
            animals: OUT,
            birds: OUT,
            river: d[6],
          }}
          thorns={thorns}
          groundC={groundC}
          showFruit={false}
        >
          <Serpent
            x={SERP_G.x}
            y={SERP_G.y}
            s={1.3}
            len={200}
            t={frame}
            flip
            tongue={Math.max(0, Math.sin(frame / 4))}
            o={frame < d[5] ? 1 : 0.85}
          />
          <Adam
            x={CA}
            clothes="leaves"
            p={{
              slump: 0.6,
              brow: frame < COST.blame1 + 20 ? -0.2 : -0.9,
              mouth: -0.5,
              lookX: frame < COST.v2 ? 1 : 0.6,
              lookY: 0.4,
            }}
          />
          <Eve
            x={CE}
            clothes="leaves"
            p={{
              slump: 0.6,
              brow: -0.9,
              mouth: -0.5,
              lookX: frame < COST.blame2 - 10 ? -0.8 : 1,
              lookY: 0.4,
            }}
          />
        </Garden>
        <Blame
          x1={CA + 10}
          x2={CE - 10}
          y={aH - 70}
          at={COST.blame1}
          until={COST.v2 + 100}
        />
        <Blame
          x1={CE + 50}
          x2={SERP_G.x - 40}
          y={aH - 70}
          at={COST.blame2}
          until={COST.v2 + 130}
        />
        <Spark
          id="pipC"
          x={650}
          y={440 + Math.sin(frame / 16) * 5}
          r={28}
          brow={-1}
          mouth={-0.8}
          lookX={frame < d[0] ? 0 : Math.sin(frame / 11) * 0.9}
          lookY={frame < d[0] ? 0.6 : 0}
        />
      </Cam>
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 7 The promise: one new light in the dark.
// ----------------------------------------------------------------------------
export const PROM = {
  v: 30,
  fall: [250, 330] as [number, number],
  recoil: 150,
  n: 380,
  tag: 420,
};
const SEED = { x: 1080, y: GROUND - 6 };
const Promise_: React.FC = () => {
  const frame = useCurrentFrame();
  const fk = interpolate(frame, PROM.fall, [0, 1], {
    ...clamp,
    easing: (t) => t * t,
  });
  const landed = frame >= PROM.fall[1];
  const sy = -40 + (SEED.y - -40) * fk;
  const pulse = landed ? 0.75 + 0.25 * Math.sin((frame - PROM.fall[1]) / 9) : 1;
  const bloom = landed
    ? interpolate(frame, [PROM.fall[1], PROM.fall[1] + 30], [1, 0], clamp)
    : 0;
  const recoil = interpolate(
    frame,
    [PROM.recoil, PROM.recoil + 8, PROM.recoil + 40],
    [0, 1, 0.6],
    clamp,
  );
  const pipY = landed
    ? interpolate(
        frame,
        [PROM.fall[1] + 10, PROM.fall[1] + 70],
        [430, 700],
        ease,
      )
    : 430;
  const seedLight = landed ? 1 : 0;
  return (
    <Stage
      vig="v7"
      under={
        <>
          <Presence
            id="p7"
            o={interpolate(
              frame,
              [0, 60, 240, 300],
              [0, 0.25, 0.25, 0.4],
              clamp,
            )}
            rays={false}
          />
          {seedLight ? (
            <g>
              <defs>
                <radialGradient id="seedGlow">
                  <stop
                    offset="0%"
                    stopColor={G.gold}
                    stopOpacity={0.5 * pulse}
                  />
                  <stop offset="100%" stopColor={G.glory} stopOpacity={0} />
                </radialGradient>
              </defs>
              <circle cx={SEED.x} cy={SEED.y} r={320} fill="url(#seedGlow)" />
            </g>
          ) : null}
        </>
      }
      over={
        <>
          <V
            from={PROM.v}
            dur={210}
            text="and between thy seed and her seed; it shall bruise thy head, and thou shalt bruise his heel."
            r="GENESIS 3:15"
          />
          <N from={PROM.n} dur={200} text="The first promise of a Rescuer." />
        </>
      }
    >
      <Garden
        dark={{
          back: [OUT, OUT, OUT, OUT, OUT],
          know: OUT,
          animals: OUT,
          birds: OUT,
          river: OUT,
        }}
        thorns={1}
        groundC={G.skin}
        showFruit={false}
      >
        <Serpent
          x={1450 + recoil * 60}
          y={GROUND - 6}
          s={1.3}
          len={200}
          t={frame}
          flip
          tongue={recoil > 0.2 ? 0 : Math.max(0, Math.sin(frame / 4))}
          o={interpolate(
            frame,
            [PROM.fall[1], PROM.fall[1] + 60],
            [1, 0.4],
            clamp,
          )}
        />
        <Adam
          x={760}
          clothes="leaves"
          p={{
            slump: 0.5,
            brow: -0.6,
            mouth: -0.2,
            lookX: landed ? 1 : 0.3,
            lookY: landed ? 0.4 : -0.5,
          }}
          o={0.7}
        />
        <Eve
          x={880}
          clothes="leaves"
          p={{
            slump: 0.5,
            brow: -0.6,
            mouth: -0.2,
            lookX: landed ? 1 : 0.3,
            lookY: landed ? 0.4 : -0.5,
          }}
          o={0.7}
        />
      </Garden>
      {/* The seed falls, lands, and keeps glowing. */}
      {frame >= PROM.fall[0] ? (
        <g>
          {!landed ? (
            <Tube c={G.gold} w={3} o={0.6}>
              <line x1={SEED.x} y1={sy - 120} x2={SEED.x} y2={sy - 10} />
            </Tube>
          ) : null}
          <circle
            cx={SEED.x}
            cy={sy}
            r={9 * pulse + bloom * 14}
            fill="#fffbe8"
          />
          <circle
            cx={SEED.x}
            cy={sy}
            r={20 + bloom * 50}
            fill={G.gold}
            opacity={0.35 * pulse}
          />
        </g>
      ) : null}
      <Tag
        x={SEED.x}
        y={SEED.y - 16}
        dx={120}
        dy={-140}
        text="A SEED"
        sub="Genesis 3:15"
        c={G.gold}
        size={28}
        o={interpolate(
          frame,
          [PROM.tag, PROM.tag + 14, 580, 596],
          [0, 1, 1, 0],
          clamp,
        )}
      />
      <Spark
        id="pipP"
        x={interpolate(
          frame,
          [PROM.fall[1] + 10, PROM.fall[1] + 70],
          [960, 1010],
          ease,
        )}
        y={pipY + Math.sin(frame / 16) * 5}
        r={28}
        brow={landed ? -0.3 : -0.9}
        mouth={
          landed
            ? interpolate(
                frame,
                [PROM.fall[1] + 40, PROM.fall[1] + 70],
                [-0.2, 0.7],
                clamp,
              )
            : -0.6
        }
        lookX={landed ? 0.7 : 0}
        lookY={landed ? 0.8 : -0.8}
      />
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 8 Grace: coats of skins
// ----------------------------------------------------------------------------
export const GRACE = { v: 20, coat: 150 };
const Grace: React.FC = () => {
  const frame = useCurrentFrame();
  const on = frame >= GRACE.coat && flickerOn(frame, GRACE.coat, "coat") > 0.5;
  const look = interpolate(
    frame,
    [GRACE.coat + 40, GRACE.coat + 60],
    [0, 1],
    clamp,
  );
  const pres = interpolate(
    frame,
    [0, 90, GRACE.coat, GRACE.coat + 30],
    [0.1, 0.45, 0.6, 0.45],
    clamp,
  );
  return (
    <Stage
      vig="v8"
      under={
        <>
          <Presence id="p8" o={pres} />
          <g>
            <defs>
              <radialGradient id="seedGlow8">
                <stop offset="0%" stopColor={G.gold} stopOpacity={0.4} />
                <stop offset="100%" stopColor={G.glory} stopOpacity={0} />
              </radialGradient>
            </defs>
            <circle cx={1500} cy={GROUND} r={200} fill="url(#seedGlow8)" />
          </g>
        </>
      }
      over={
        <V
          from={GRACE.v}
          dur={250}
          text="Unto Adam also and to his wife did the LORD God make coats of skins, and clothed them."
          r="GENESIS 3:21"
        />
      }
    >
      <Tube c={G.skin} w={5}>
        <path d={thornsPath(1)} />
      </Tube>
      <circle
        cx={1500}
        cy={GROUND - 6}
        r={8 + Math.sin(frame / 9) * 2}
        fill="#fffbe8"
      />
      <Person
        x={860}
        y={GROUND}
        s={0.8}
        c={G.adam}
        hair="short"
        beard
        seed="adam"
        clothes={on ? "skins" : "leaves"}
        p={{
          slump: 0.5 * (1 - look),
          brow: -0.6 + 0.4 * look,
          mouth: -0.2 + 0.5 * look,
          lookX: 0.9 * look,
          lookY: -0.5 * (1 - look),
        }}
      />
      <Person
        x={1060}
        y={GROUND}
        s={0.8}
        c={G.eve}
        hair="long"
        seed="eve"
        clothes={on ? "skins" : "leaves"}
        p={{
          slump: 0.5 * (1 - look),
          brow: -0.6 + 0.4 * look,
          mouth: -0.2 + 0.5 * look,
          lookX: -0.9 * look,
          lookY: -0.5 * (1 - look),
        }}
      />
      <Spark
        id="pipG"
        x={1240}
        y={520 + Math.sin(frame / 15) * 6}
        r={28}
        brow={-0.4}
        mouth={frame > GRACE.coat + 40 ? 0.9 : 0.2}
        lookX={-0.8}
        lookY={0.4}
      />
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 9 East of Eden: the cherub and the turning sword. Pip leaves with them.
// ----------------------------------------------------------------------------
export const EAST = {
  v: 20,
  walk: [40, 470] as [number, number],
  pause: [190, 260] as [number, number],
  follow: 270,
};
const CHERUB = { x: 1460, y: GROUND };
const Cherub: React.FC = () => {
  const frame = useCurrentFrame();
  const { x, y } = CHERUB;
  const flap = Math.sin(frame / 14) * 6;
  return (
    <g>
      <Tube c={G.gold} w={5}>
        {[-1, 1].map((s) => (
          <path
            key={s}
            d={`M ${x + s * 20} ${y - 260} C ${x + s * 140} ${y - 420 - flap} ${x + s * 230} ${y - 300 - flap} ${x + s * 190} ${y - 150} C ${x + s * 150} ${y - 210} ${x + s * 100} ${y - 230} ${x + s * 30} ${y - 220}`}
          />
        ))}
      </Tube>
      <Tube c="#ffffff" w={5} fill={G.bg}>
        <path
          d={`M ${x - 40} ${y} L ${x - 24} ${y - 250} Q ${x} ${y - 290} ${x + 24} ${y - 250} L ${x + 40} ${y} Z`}
        />
        <circle cx={x} cy={y - 300} r={30} />
      </Tube>
      <Tube c={G.gold} w={4}>
        <ellipse cx={x} cy={y - 350} rx={34} ry={9} />
      </Tube>
    </g>
  );
};
const Sword: React.FC = () => {
  const frame = useCurrentFrame();
  const a = frame / 9;
  const cx = CHERUB.x - 170;
  const cy = GROUND - 220;
  const L = 130;
  const x1 = cx + Math.cos(a) * L;
  const y1 = cy + Math.sin(a) * L;
  const x2 = cx - Math.cos(a) * L;
  const y2 = cy - Math.sin(a) * L;
  return (
    <g>
      <circle cx={cx} cy={cy} r={L + 30} fill={G.amber} opacity={0.08} />
      {[0, 1, 2, 3].map((i) => {
        const b = a - i * 0.12;
        return (
          <Tube key={i} c={i ? G.pink : G.amber} w={i ? 3 : 6} o={1 - i * 0.25}>
            <line
              x1={cx + Math.cos(b) * L}
              y1={cy + Math.sin(b) * L}
              x2={cx - Math.cos(b) * L}
              y2={cy - Math.sin(b) * L}
            />
          </Tube>
        );
      })}
      <Tube c="#fff" w={3}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} />
      </Tube>
    </g>
  );
};
const East: React.FC = () => {
  const frame = useCurrentFrame();
  const wk = interpolate(frame, EAST.walk, [0, 1]);
  const ax = 860 - 680 * wk;
  const ex = ax + 130;
  const moving = frame > EAST.walk[0] && frame < EAST.walk[1];
  const paused = frame >= EAST.pause[0] && frame < EAST.follow;
  const pAt = (f: number) =>
    860 - 680 * interpolate(f, EAST.walk, [0, 1], clamp) + 260;
  const stopX = pAt(EAST.pause[0]) + 60;
  const px =
    frame < EAST.pause[0]
      ? ax + 260
      : frame < EAST.follow
        ? pAt(EAST.pause[0]) + interpolate(frame, EAST.pause, [0, 60], ease)
        : interpolate(
            frame,
            [EAST.follow, EAST.follow + 90],
            [stopX, ax + 70],
            { ...clamp, easing: (t) => 1 - (1 - t) ** 2 },
          );
  const lookBack = paused ? 1 : frame >= EAST.follow ? -1 : -0.6;
  return (
    <Stage
      vig="v9"
      under={
        <g>
          <defs>
            <radialGradient id="gateGlow">
              <stop offset="0%" stopColor={G.mint} stopOpacity={0.18} />
              <stop offset="100%" stopColor={G.mint} stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={1770} cy={680} r={420} fill="url(#gateGlow)" />
        </g>
      }
      over={
        <V
          from={EAST.v}
          dur={280}
          text="he placed at the east of the garden of Eden Cherubims, and a flaming sword which turned every way, to keep the way of the tree of life."
          r="GENESIS 3:24"
        />
      }
    >
      <Tube c={G.skin} w={5}>
        <path d={thornsPath(0.7)} />
      </Tube>
      <Tree
        x={1770}
        y={GROUND + 4}
        s={1.05}
        c={G.mint}
        fruit={G.mint}
        seed="life"
      />
      <Cherub />
      <Sword />
      {/* The seed is still glowing where they are going. */}
      <circle
        cx={260}
        cy={GROUND - 6}
        r={8 + Math.sin(frame / 9) * 2}
        fill="#fffbe8"
      />
      <circle cx={260} cy={GROUND - 6} r={60} fill={G.gold} opacity={0.12} />
      <Adam
        x={ax}
        y={GROUND + step(frame, moving)}
        clothes="skins"
        p={{ slump: 0.3, brow: -0.5, mouth: 0, lookX: -0.8 }}
      />
      <Eve
        x={ex}
        y={GROUND + step(frame + 3, moving)}
        clothes="skins"
        p={{
          slump: 0.3,
          brow: -0.5,
          mouth: 0,
          lookX: frame > 120 && frame < 170 ? 0.8 : -0.8,
        }}
      />
      <Spark
        id="pipE"
        x={px}
        y={520 + Math.sin(frame / 14) * 8}
        r={28}
        angle={frame >= EAST.follow && frame < EAST.follow + 90 ? Math.PI : 0}
        trail={frame >= EAST.follow && frame < EAST.follow + 90 ? 110 : 0}
        wave={30}
        amp={5}
        phase={-frame * 0.8}
        brow={paused ? -0.9 : -0.4}
        mouth={paused ? -0.4 : frame >= EAST.follow + 60 ? 0.6 : 0}
        lookX={lookBack}
      />
    </Stage>
  );
};

const Title: React.FC = () => (
  <NeonTitle
    word="WHERE ARE YOU?"
    line1="He's still asking. He's still looking."
    line2="Genesis 3"
  />
);

const SCENES: Record<Key, React.FC> = {
  bright: Bright,
  rule: Rule,
  serpent: Serp,
  bite: Bite,
  where: Where,
  cost: Cost,
  promise: Promise_,
  grace: Grace,
  east: East,
  title: Title,
};
export const WAY_SCENES = SCENES;
const T = WAY_T;

export const WhereAreYou: React.FC = () => (
  <LookContext.Provider value={CHANNEL_LOOK}>
    <AbsoluteFill style={{ background: "#000" }}>
      {ORDER.map((k, i) => {
        const S = SCENES[k];
        return (
          <Sequence
            key={k}
            from={T[k]}
            durationInFrames={D[k]}
            name={`${i + 1} ${k}`}
          >
            <S />
          </Sequence>
        );
      })}
      <Letterbox />

      {/* Beds */}
      <Bed
        src="garden"
        from={0}
        to={T.bite + BITE.eat}
        vol={0.4}
        fadeIn={20}
        fadeOut={6}
      />
      <Bed
        src="holy"
        from={0}
        to={T.serpent + 40}
        vol={0.28}
        fadeIn={30}
        fadeOut={60}
      />
      <Bed
        src="neonhum"
        from={0}
        to={T.title}
        vol={0.1}
        fadeIn={20}
        fadeOut={30}
      />
      <Bed
        src="drone"
        from={T.serpent + 20}
        to={T.bite + BITE.eat}
        vol={0.14}
        fadeIn={80}
        fadeOut={4}
      />
      <Bed
        src="night"
        from={T.bite + BITE.die1 - 10}
        to={T.where + 20}
        vol={0.35}
        fadeIn={40}
        fadeOut={30}
      />
      <Bed
        src="wind"
        from={T.where}
        to={T.where + WHERE.big}
        vol={0.45}
        fadeIn={40}
        fadeOut={30}
      />
      <Bed
        src="holy"
        from={T.where + WHERE.big - 10}
        to={T.where + 720}
        vol={0.3}
        fadeIn={20}
        fadeOut={40}
      />
      <Bed
        src="drone"
        from={T.cost}
        to={T.promise + PROM.fall[1]}
        vol={0.14}
        fadeIn={30}
        fadeOut={30}
      />
      <Bed
        src="holy"
        from={T.promise + PROM.fall[1] - 10}
        to={T.title + TITLE_DUR - 4}
        vol={0.36}
        fadeIn={30}
        fadeOut={90}
      />
      <Bed
        src="flame"
        from={T.east}
        to={T.title}
        vol={0.35}
        fadeIn={20}
        fadeOut={30}
      />

      {/* Verses */}
      {[
        T.rule + RULE.v,
        T.bite + BITE.v,
        T.bite + BITE.v2,
        T.where + WHERE.v1,
        T.where + WHERE.v2,
        T.cost + COST.v1,
        T.cost + COST.v2,
        T.cost + COST.v3,
        T.promise + PROM.v,
        T.grace + GRACE.v,
        T.east + EAST.v,
      ].map((f, i) => (
        <Sfx key={`v${i}`} src="verse" at={f} vol={0.28} />
      ))}

      {/* 1 Bright */}
      <Sfx src="chirp" at={20} vol={0.35} />
      <Sfx src="sparkle" at={60} vol={0.3} />
      <Sfx src="chirp" at={150} vol={0.3} />
      <Sfx src="pop2" at={210} vol={0.3} />
      {/* 2 Rule */}
      <Sfx src="buzzon" at={T.rule + 40} vol={0.3} />
      {/* 3 Serpent */}
      <Sfx src="hiss" at={T.serpent + SERP.emerge[0] + 30} vol={0.55} />
      <Sfx src="hiss" at={T.serpent + SERP.v1 + 6} vol={0.4} />
      <Sfx src="blip" at={T.serpent + SERP.shake[0]} vol={0.35} />
      <Sfx src="blip" at={T.serpent + SERP.shake[0] + 14} vol={0.3} />
      <Sfx src="hiss" at={T.serpent + SERP.v2 + 6} vol={0.45} />
      <Sfx src="riser" at={T.serpent + SERP.glow[1] - 90} vol={0.25} />
      {/* 4 Bite: then silence, then the first light ever to die */}
      <Sfx src="bite" at={T.bite + BITE.eat} vol={0.9} />
      <Sfx src="bite" at={T.bite + BITE.adamEat} vol={0.8} />
      <Sfx src="heart" at={T.bite + BITE.adamEat + 20} vol={0.55} />
      <Sfx src="fizz" at={T.bite + BITE.die1} vol={0.7} />
      <Sfx src="fizz" at={T.bite + BITE.die2} vol={0.6} />
      <Sfx src="fizz" at={T.bite + BITE.die3} vol={0.55} />
      <Sfx src="buzzon" at={T.bite + BITE.leaves} vol={0.35} />
      <Sfx src="sorrow" at={T.bite + BITE.v2 + 20} vol={0.45} />
      {/* 5 Where art thou? */}
      <Sfx src="whoosh" at={T.where + WHERE.hide[0]} vol={0.35} />
      <Sfx src="heart" at={T.where + 200} vol={0.4} />
      <Sfx src="heart" at={T.where + 300} vol={0.45} />
      <Sfx src="light" at={T.where + WHERE.big} vol={0.55} />
      <Sfx src="hope" at={T.where + WHERE.rise[0]} vol={0.35} />
      {/* 6 Cost */}
      <Sfx src="whoosh" at={T.cost + COST.blame1} vol={0.3} />
      <Sfx src="whoosh" at={T.cost + COST.blame2} vol={0.3} />
      {COST.dark.map((f, i) => (
        <Sfx key={`d${i}`} src="fizz" at={T.cost + f} vol={0.5} />
      ))}
      <Sfx src="boom" at={T.cost + COST.dark[5]} vol={0.4} />
      <Sfx src="rewind" at={T.cost + COST.thorns[0]} vol={0.2} />
      {/* 7 Promise */}
      <Sfx src="hiss" at={T.promise + PROM.recoil} vol={0.4} />
      <Sfx src="sparkle" at={T.promise + PROM.fall[0]} vol={0.4} />
      <Sfx src="chime" at={T.promise + PROM.fall[1]} vol={0.55} />
      <Sfx src="hope" at={T.promise + PROM.fall[1] + 30} vol={0.5} />
      {/* 8 Grace */}
      <Sfx src="buzzon" at={T.grace + GRACE.coat} vol={0.4} />
      <Sfx src="hope" at={T.grace + GRACE.coat + 40} vol={0.4} />
      {/* 9 East */}
      <Sfx src="whoosh" at={T.east + EAST.follow} vol={0.35} />
      <Sfx src="swell" at={T.title - 70} vol={0.3} />

      {/* Title */}
      {titleLetters("WHERE ARE YOU?").map((f, i) =>
        f >= 0 ? (
          <Sfx key={`l${i}`} src="buzzon" at={T.title + f} vol={0.5} />
        ) : null,
      )}
      <Sfx src="fizz" at={T.title + TITLE_OFF} vol={0.5} />
    </AbsoluteFill>
  </LookContext.Provider>
);
