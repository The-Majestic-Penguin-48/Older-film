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
import { Letterbox } from "../film/Overlays";
import { Tag } from "../older/neon";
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
  PipSays,
  Presence,
  Scripture,
  TitleSounds,
  TITLE_DUR,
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
    <PipSays text={text} />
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

// Thorns and thistles (Genesis 3:18): bramble clumps that grow up from the
// ground between the trees, never under anyone's feet.
const THORN_XS = [30, 205, 420, 630, 1610, 1765, 1905];
const Bramble: React.FC<{ x: number; k: number; seed: string; c?: string }> = ({
  x,
  k,
  seed,
  c = G.skin,
}) => {
  if (k <= 0.001) return null;
  const stems = 4;
  const lines: string[] = [];
  const buds: { x: number; y: number }[] = [];
  for (let j = 0; j < stems; j++) {
    const a = -0.85 + (j / (stems - 1)) * 1.7 + (random(`${seed}a${j}`) - 0.5) * 0.3;
    const h = (52 + random(`${seed}h${j}`) * 46) * k;
    const ex = Math.sin(a) * h * 0.9;
    const ey = -Math.cos(a) * h;
    const cx = ex * 0.15;
    const cy = ey * 0.75;
    lines.push(`M 0 0 Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
    // Thorns: short spikes on alternating sides along the stem.
    for (const [n, tt] of [0.32, 0.55, 0.78].entries()) {
      const px = 2 * (1 - tt) * tt * cx + tt * tt * ex;
      const py = 2 * (1 - tt) * tt * cy + tt * tt * ey;
      const dx = 2 * (1 - tt) * cx + 2 * tt * (ex - cx);
      const dy = 2 * (1 - tt) * cy + 2 * tt * (ey - cy);
      const m = Math.hypot(dx, dy) || 1;
      const side = (n + j) % 2 ? 1 : -1;
      const sx = (-dy / m) * side * 11 + (dx / m) * 6;
      const sy = (dx / m) * side * 11 + (dy / m) * 6;
      lines.push(`M ${px.toFixed(1)} ${py.toFixed(1)} l ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    if (j === 1 || j === 2) buds.push({ x: ex, y: ey });
  }
  return (
    <g transform={`translate(${x} ${GROUND})`}>
      <Tube c={c} w={4}>
        {lines.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </Tube>
      {/* Thistle heads */}
      <Tube c={G.pink} w={3} o={0.8 * Math.max(0, k * 2 - 1)}>
        {buds.map((q, i) => (
          <path
            key={i}
            d={`M ${q.x - 7} ${q.y - 10} L ${q.x} ${q.y} L ${q.x + 7} ${q.y - 10} M ${q.x} ${q.y} L ${q.x} ${q.y - 13}`}
          />
        ))}
      </Tube>
    </g>
  );
};
const Thorns: React.FC<{ k: number; xs?: number[]; c?: string }> = ({
  k,
  xs = THORN_XS,
  c,
}) => (
  <g>
    {xs.map((x, i) => (
      <Bramble
        key={x}
        x={x}
        // They come up one after another, not all at once.
        k={Math.min(1, Math.max(0, k * 1.6 - (i / xs.length) * 0.6))}
        seed={`br${i}`}
        c={c}
      />
    ))}
  </g>
);

const Garden: React.FC<{
  dark?: Dark;
  thorns?: number;
  groundC?: string;
  fruitGlow?: number;
  showFruit?: boolean;
  /** Birds fly in a narrow band below the verses and above the trees. */
  birds?: boolean;
  birdY?: number;
  children?: React.ReactNode; // drawn behind the bush layer, in front of trees
  front?: React.ReactNode;
  /** Drawn behind the tree of knowledge (inside its crown). */
  behind?: React.ReactNode;
  thornXs?: number[];
}> = ({
  dark = {},
  thorns = 0,
  groundC = G.green,
  fruitGlow = 0,
  showFruit = true,
  birds = true,
  birdY = 430,
  children,
  front,
  behind,
  thornXs,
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
      <g opacity={birds ? die(frame, dark.birds, "birds") : 0}>
        {[0, 1, 2].map((i) => (
          <Bird
            key={i}
            x={
              ((random(`wb${i}`) * 1900 + frame * (1.6 + i * 0.3)) % 2200) - 140
            }
            y={birdY - i * 28}
            s={0.42}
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
      {behind}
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
      <g opacity={gO}>
        <Tube c={groundC} w={5}>
          <path d={`M -40 ${GROUND} L 1960 ${GROUND}`} />
        </Tube>
        <rect x={-40} y={GROUND + 3} width={2000} height={300} fill={G.bg} />
        <Thorns k={thorns} xs={thornXs} />
      </g>
      {children}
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
  const sway = Math.sin(frame / 30);
  return (
    <Stage
      vig="v1"
      under={
        <>
          <Sky id="s1" o={1} />
          <Presence id="p1" o={0.3} />
        </>
      }
      over={<N from={40} dur={230} text="Eden. God gave them everything good." />}
    >
      <Garden>
        <Adam
          x={760}
          p={{
            arms: 0.18 + 0.05 * sway,
            mouth: 1,
            lookX: 0.8,
            lookY: -0.1,
            brow: -0.2,
          }}
        />
        <Eve
          x={1000}
          p={{
            arms: 0.18 - 0.05 * sway,
            mouth: 1,
            lookX: -0.8,
            lookY: -0.1,
            brow: -0.2,
          }}
        />
      </Garden>
    </Stage>
  );
};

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
        <Garden birdY={760 + (430 - 760) / z}>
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
const BRANCH_Y = 712;
const Serp: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, SERP.emerge, [0, 1], ease);
  // It slides out of the crown along the branch; only the neck sways.
  const hx = 1290 - (1290 - 1035) * k;
  const hy = BRANCH_Y - 40 * 1.1 + Math.sin(frame / 14) * 3;
  const tongue =
    frame > SERP.emerge[1]
      ? Math.max(0, Math.sin(frame / 4)) * (Math.sin(frame / 37) > 0.2 ? 1 : 0)
      : 0;
  const glow = interpolate(frame, SERP.glow, [0, 1], clamp);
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
          <N from={8} dur={110} text="Then a voice twisted God’s words." />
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
            <rect x={0} y={0} width={1240} height={1080} />
          </clipPath>
        </defs>
        <Garden
          fruitGlow={glow}
          birds={false}
          behind={
            <>
              {/* A low branch of the tree; the serpent lies along it, its
                  tail hidden in the crown. */}
              <Tube c={G.skin} w={6}>
                <path d={`M 1300 ${BRANCH_Y + 4} C 1180 ${BRANCH_Y + 6} 1070 ${BRANCH_Y + 5} 975 ${BRANCH_Y + 1}`} />
                <path d={`M 1050 ${BRANCH_Y + 5} Q 1030 ${BRANCH_Y + 22} 1022 ${BRANCH_Y + 40}`} />
              </Tube>
              <g clipPath="url(#serpClip)">
                <Serpent
                  x={hx}
                  y={hy}
                  s={1.1}
                  len={300}
                  t={frame}
                  flip
                  ground={40 + Math.sin(frame / 14) * -3 / 1.1}
                  tongue={tongue}
                />
              </g>
            </>
          }
        >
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
          <N from={BITE.die1 + 8} dur={84} text="And for the first time, light went out." />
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
          birdY={(430 - 540) / lerp(1.45, 1, pull) + lerp(632, 540, pull)}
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
          birdY={480}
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
const SERP_G = { x: 1150, y: GROUND - 44 * 1.3 };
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
          <N from={COST.dark[0] - 30} dur={170} text="Sin didn’t stay small. It spread to everything." />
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
            ground={44}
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
        
      </Cam>
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 7 The promise: one new light in the dark.
// ----------------------------------------------------------------------------
export const PROM = {
  v: 30,
  /** Her descendants light up one after another... */
  gens: [250, 272, 294, 316, 338],
  /** ...until one child of hers shines: the promised Rescuer. */
  child: 376,
  recoil: 388,
  n: 410,
  tag: 440,
};
const EVE_X = 820;
const LINE = [
  { x: 935, s: 0.3, c: G.adam },
  { x: 1015, s: 0.28, c: G.eve },
  { x: 1090, s: 0.3, c: G.adam },
  { x: 1160, s: 0.27, c: G.eve },
  { x: 1228, s: 0.29, c: G.adam },
];
const CHILD = { x: 1320, s: 0.34 };
const headTop = (s: number) => GROUND - 345 * s;
const Promise_: React.FC = () => {
  const frame = useCurrentFrame();
  const childOn = flickerOn(frame, PROM.child, "child");
  const pulse = 0.85 + 0.15 * Math.sin((frame - PROM.child) / 9);
  const recoil = interpolate(
    frame,
    [PROM.recoil, PROM.recoil + 8, PROM.recoil + 40],
    [0, 1, 0.75],
    clamp,
  );
  const looking = frame >= PROM.gens[0] + 10;
  const arcs = [
    { x: EVE_X, y: headTop(0.62) },
    ...LINE.map((g) => ({ x: g.x, y: headTop(g.s) })),
    { x: CHILD.x, y: headTop(CHILD.s) },
  ];
  const arcAt = [...PROM.gens, PROM.child];
  return (
    <Stage
      vig="v7"
      under={
        <>
          <Presence
            id="p7"
            o={interpolate(
              frame,
              [0, 60, 240, PROM.child, PROM.child + 30],
              [0, 0.25, 0.25, 0.25, 0.42],
              clamp,
            )}
            rays={false}
          />
          {childOn > 0 ? (
            <g opacity={childOn}>
              <defs>
                <radialGradient id="childGlow">
                  <stop
                    offset="0%"
                    stopColor={G.gold}
                    stopOpacity={0.55 * pulse}
                  />
                  <stop offset="100%" stopColor={G.glory} stopOpacity={0} />
                </radialGradient>
              </defs>
              <circle
                cx={CHILD.x}
                cy={GROUND - 110}
                r={300}
                fill="url(#childGlow)"
              />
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
          <N from={PROM.n} dur={170} text="Her child would one day crush the serpent." />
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
        thornXs={[30, 205, 420, 1900]}
        groundC={G.skin}
        showFruit={false}
      >
        <Serpent
          x={1490 + recoil * 80}
          y={GROUND - 44 * 1.3}
          s={1.3}
          len={200}
          ground={44}
          t={frame}
          flip
          tongue={recoil > 0.2 ? 0 : Math.max(0, Math.sin(frame / 4))}
          o={interpolate(
            frame,
            [PROM.recoil, PROM.recoil + 40],
            [1, 0.45],
            clamp,
          )}
        />
        <Adam
          x={EVE_X - 120}
          clothes="leaves"
          p={{
            slump: 0.5,
            brow: looking ? -0.2 : -0.6,
            mouth: looking ? 0 : -0.2,
            lookX: looking ? 1 : 0.3,
            lookY: looking ? 0.1 : -0.5,
          }}
          o={0.7}
        />
        <Eve
          x={EVE_X}
          clothes="leaves"
          p={{
            slump: looking ? 0.3 : 0.5,
            brow: looking ? -0.2 : -0.6,
            mouth: looking ? 0.1 : -0.2,
            lookX: looking ? 1 : 0.3,
            lookY: looking ? 0.2 : -0.5,
          }}
          o={0.75}
        />
        {/* Her descendants: dashed, because they are not born yet. */}
        {LINE.map((g, i) => {
          const on = flickerOn(frame, PROM.gens[i], `gen${i}`);
          return (
            <Person
              key={i}
              x={g.x}
              y={GROUND}
              s={g.s}
              c={g.c}
              w={7}
              dash="14 12"
              seed={`gen${i}`}
              p={{ lookX: 1, mouth: 0.2 }}
              o={on * 0.6}
            />
          );
        })}
        <Person
          x={CHILD.x}
          y={GROUND}
          s={CHILD.s}
          c={G.gold}
          w={20}
          seed="child"
          p={{ lookX: 1, mouth: 0.4, brow: 0.3, arms: 0.1 }}
          o={childOn * 0.45}
        />
        <Person
          x={CHILD.x}
          y={GROUND}
          s={CHILD.s}
          c="#fffbe8"
          w={8}
          seed="child"
          p={{ lookX: 1, mouth: 0.4, brow: 0.3, arms: 0.1 }}
          o={childOn}
        />
      </Garden>
      {/* A gold thread from Eve through each generation to the child. */}
      <Tube c={G.gold} w={3} o={0.55}>
        {arcs.slice(1).map((to, i) => {
          const from = arcs[i];
          const k = interpolate(
            frame,
            [arcAt[i] - 14, arcAt[i]],
            [0, 1],
            clamp,
          );
          if (k <= 0) return null;
          const len = 200;
          return (
            <path
              key={i}
              d={`M ${from.x} ${from.y - 16} Q ${(from.x + to.x) / 2} ${Math.min(from.y, to.y) - 60} ${to.x} ${to.y - 16}`}
              pathLength={len}
              strokeDasharray={`${len * k} ${len}`}
            />
          );
        })}
      </Tube>
      <Tag
        x={CHILD.x}
        y={headTop(CHILD.s) - 20}
        dx={110}
        dy={-110}
        text="THE RESCUER"
        sub="her child · Genesis 3:15"
        c={G.gold}
        size={28}
        o={interpolate(
          frame,
          [PROM.tag, PROM.tag + 14, 580, 596],
          [0, 1, 1, 0],
          clamp,
        )}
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
        </>
      }
      over={
        <>
          <V
            from={GRACE.v}
            dur={250}
            text="Unto Adam also and to his wife did the LORD God make coats of skins, and clothed them."
            r="GENESIS 3:21"
          />
          <N from={GRACE.v + 262} dur={136} text="God covered their shame Himself." />
        </>
      }
    >
      <Tube c={G.skin} w={5}>
        <path d={`M -40 ${GROUND} L 1960 ${GROUND}`} />
      </Tube>
      <Thorns k={1} xs={[90, 330, 560, 1380, 1620, 1850]} />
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
      
    </Stage>
  );
};

// ----------------------------------------------------------------------------
// 9 East of Eden: the cherub and the turning sword.
// ----------------------------------------------------------------------------
export const EAST = {
  v: 20,
  walk: [40, 470] as [number, number],
  pause: [190, 260] as [number, number],
  follow: 270,
};
const CHERUB = { x: 1470, y: GROUND, s: 0.95 };
// The cherub: the same build as the people, but taller, in a long robe, with
// two layers of feathered wings. Calm, steady, watchful.
const Cherub: React.FC = () => {
  const frame = useCurrentFrame();
  const { x, y, s } = CHERUB;
  const lift = Math.sin(frame / 18) * 5; // slow, even wingbeat
  const W = "#ffffff";
  const sh = { x: 0, y: -232 * s }; // between the shoulders
  // A wing: a strong upper arm from the shoulder to a raised tip, small
  // covert feathers along it, and long primary feathers hanging from it.
  const wing = (side: number) => {
    const ox = x + side * 34;
    const oy = y + sh.y + 6;
    const T = { x: ox + side * 170, y: oy - 250 - lift };
    const C = { x: ox + side * 30, y: oy - 170 - lift * 0.5 };
    const at = (u: number) => ({
      x: (1 - u) * (1 - u) * ox + 2 * (1 - u) * u * C.x + u * u * T.x,
      y: (1 - u) * (1 - u) * oy + 2 * (1 - u) * u * C.y + u * u * T.y,
    });
    const arm = `M ${ox} ${oy} Q ${C.x} ${C.y} ${T.x} ${T.y}`;
    const primaries: string[] = [];
    const shafts: string[] = [];
    const n = 8;
    for (let i = n - 1; i >= 0; i--) {
      const u = 0.16 + (i / (n - 1)) * 0.84;
      const A = at(u);
      const ang = ((i * 3.2) * Math.PI) / 180; // inner ones hang straight down
      const d = { x: side * Math.sin(ang), y: Math.cos(ang) };
      const nn = { x: d.y, y: -d.x };
      const len = 135 + i * 22 + Math.sin(frame / 18 + i) * 3;
      const w = 34;
      const f = (q: { x: number; y: number }) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
      const P = (along: number, across: number) => ({
        x: A.x + d.x * len * along + nn.x * w * across,
        y: A.y + d.y * len * along + nn.y * w * across,
      });
      // A long, slightly curved feather with a pointed tip.
      primaries.push(
        `M ${f(P(0, 0.5))} C ${f(P(0.5, 0.62))} ${f(P(0.85, 0.5))} ${f(P(1, 0))} C ${f(P(0.85, -0.5))} ${f(P(0.5, -0.62))} ${f(P(0, -0.5))}`,
      );
      shafts.push(`M ${f(P(0.08, 0))} L ${f(P(0.88, 0))}`);
    }
    // Coverts: a row of small rounded scallops just under the arm.
    const coverts: string[] = [];
    for (let i = 0; i < 6; i++) {
      const a0 = at(0.12 + i * 0.14);
      const a1 = at(0.12 + (i + 1) * 0.14);
      coverts.push(
        `M ${a0.x.toFixed(1)} ${(a0.y + 10).toFixed(1)} Q ${((a0.x + a1.x) / 2).toFixed(1)} ${((a0.y + a1.y) / 2 + 40).toFixed(1)} ${a1.x.toFixed(1)} ${(a1.y + 10).toFixed(1)}`,
      );
    }
    return { arm, primaries, shafts, coverts };
  };
  const wings = [-1, 1].map(wing);
  const hipY = y - 150 * s;
  return (
    <g>
      <circle cx={x} cy={y - 260} r={300} fill={G.gold} opacity={0.05} />
      {/* Wings behind the body */}
      {wings.map((w, i) => (
        <g key={i}>
          {w.primaries.map((f, j) => (
            <g key={j}>
              <Tube c={G.gold} w={4} fill={G.bg}>
                <path d={f} />
              </Tube>
              <Tube c={W} w={2} o={0.55}>
                <path d={w.shafts[j]} />
              </Tube>
            </g>
          ))}
          <Tube c={W} w={3} o={0.85} fill={G.bg}>
            {w.coverts.map((c, j) => (
              <path key={j} d={c} />
            ))}
          </Tube>
          <Tube c={W} w={6}>
            <path d={w.arm} />
          </Tube>
        </g>
      ))}
      <Person
        x={x}
        y={y}
        s={s}
        c={W}
        hair="short"
        seed="cherub"
        w={6}
        p={{ brow: 0.15, mouth: 0, lookX: -0.7, lookY: 0, arms: 0.3 }}
      />
      {/* Long robe from the waist to the ankles, with a gold sash. */}
      <Tube c={W} w={5} fill={G.bg}>
        <path
          d={`M ${x - 46} ${hipY - 6} L ${x - 72} ${y - 8} Q ${x} ${y + 4} ${x + 72} ${y - 8} L ${x + 46} ${hipY - 6} Z`}
        />
      </Tube>
      <Tube c={W} w={2.5} o={0.6}>
        <path d={`M ${x - 18} ${hipY + 10} L ${x - 26} ${y - 14}`} />
        <path d={`M ${x + 16} ${hipY + 10} L ${x + 26} ${y - 14}`} />
      </Tube>
      <Tube c={G.gold} w={4}>
        <path d={`M ${x - 48} ${hipY - 6} Q ${x} ${hipY + 6} ${x + 48} ${hipY - 6}`} />
        <path d={`M ${x + 8} ${hipY} q 6 30 -4 56`} />
      </Tube>
      {/* A thin gold circlet instead of a halo */}
      <Tube c={G.gold} w={3}>
        <path
          d={`M ${x - 76 * s} ${y - 340 * s} Q ${x} ${y - 360 * s} ${x + 76 * s} ${y - 340 * s}`}
        />
      </Tube>
    </g>
  );
};
// The flaming sword "which turned every way": it turns in the air beside the
// cherub's hand.
const SWORD = { x: CHERUB.x - 270, y: GROUND - 190 };
const Sword: React.FC = () => {
  const frame = useCurrentFrame();
  const a = frame / 11;
  const { x: cx, y: cy } = SWORD;
  const L = 120;
  const dir = (b: number) => ({ c: Math.cos(b), s: Math.sin(b) });
  const d = dir(a);
  // Blade from the hilt (back end) to the point.
  const hx = cx - d.c * L * 0.45;
  const hy = cy - d.s * L * 0.45;
  const px = cx + d.c * L;
  const py = cy + d.s * L;
  const flame: string[] = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    const bx = hx + (px - hx) * u;
    const by = hy + (py - hy) * u;
    const f = Math.sin(u * 14 + frame / 2.2) * 9 * Math.sin(u * Math.PI);
    flame.push(`${i ? "L" : "M"} ${(bx - d.s * f).toFixed(1)} ${(by + d.c * f).toFixed(1)}`);
  }
  return (
    <g>
      <circle cx={cx} cy={cy} r={L + 40} fill={G.amber} opacity={0.08} />
      {[1, 2, 3].map((i) => {
        const b = dir(a - i * 0.14);
        return (
          <Tube key={i} c={G.pink} w={3} o={0.55 - i * 0.14}>
            <line
              x1={cx - b.c * L * 0.45}
              y1={cy - b.s * L * 0.45}
              x2={cx + b.c * L}
              y2={cy + b.s * L}
            />
          </Tube>
        );
      })}
      <Tube c={G.amber} w={4} o={0.9}>
        <path d={flame.join(" ")} />
      </Tube>
      <Tube c="#fff" w={4}>
        <line x1={hx} y1={hy} x2={px} y2={py} />
      </Tube>
      {/* Crossguard and grip */}
      <Tube c={G.gold} w={5}>
        <line
          x1={hx - d.s * 22}
          y1={hy + d.c * 22}
          x2={hx + d.s * 22}
          y2={hy - d.c * 22}
        />
        <line x1={hx} y1={hy} x2={hx - d.c * 34} y2={hy - d.s * 34} />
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
        <>
          <V
            from={EAST.v}
            dur={280}
            text="he placed at the east of the garden of Eden Cherubims, and a flaming sword which turned every way, to keep the way of the tree of life."
            r="GENESIS 3:24"
          />
          <N from={EAST.v + 296} dur={180} text="They had to leave. But God wasn’t finished." />
        </>
      }
    >
      <Tube c={G.skin} w={5}>
        <path d={`M -40 ${GROUND} L 1960 ${GROUND}`} />
      </Tube>
      <Thorns k={0.8} xs={[60, 470, 1010, 1250]} />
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
        to={T.promise + PROM.child}
        vol={0.14}
        fadeIn={30}
        fadeOut={30}
      />
      <Bed
        src="holy"
        from={T.promise + PROM.child - 10}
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

      {/* God's word: a shimmer only for gift and promise, not on every verse */}
      <Sfx src="shimmer1" at={T.rule + RULE.v} vol={0.28} />
      <Sfx src="shimmer3" at={T.promise + PROM.v} vol={0.28} />
      <Sfx src="shimmer4" at={T.grace + GRACE.v} vol={0.28} />

      {/* 1 Bright */}
      <Sfx src="chirp" at={20} vol={0.35} />
      <Sfx src="wings" at={110} vol={0.35} />
      {/* 2 Rule: one clear note as the ring closes round the tree */}
      <Sfx src="bell4" at={T.rule + 40} vol={0.3} />
      {/* 3 Serpent */}
      <Sfx src="hiss" at={T.serpent + SERP.emerge[0] + 30} vol={0.5} />
      <Sfx src="hiss" at={T.serpent + SERP.v1 + 6} vol={0.35} />
      <Sfx src="tension" at={T.serpent + SERP.glow[1] - 100} vol={0.3} />
      {/* 4 Bite: then silence, then the first lights ever to die (a falling line) */}
      <Sfx src="bite" at={T.bite + BITE.eat} vol={0.9} />
      <Sfx src="bite" at={T.bite + BITE.adamEat} vol={0.7} />
      <Sfx src="heart" at={T.bite + BITE.adamEat + 20} vol={0.55} />
      <Sfx src="dim1" at={T.bite + BITE.die1} vol={0.55} />
      <Sfx src="dim2" at={T.bite + BITE.die2} vol={0.5} />
      <Sfx src="dim3" at={T.bite + BITE.die3} vol={0.5} />
      <Sfx src="sorrow" at={T.bite + BITE.v2 + 20} vol={0.45} />
      <Sfx src="grow" at={T.bite + BITE.leaves} vol={0.2} />
      {/* 5 Where art thou? */}
      <Sfx src="rustle" at={T.where + WHERE.hide[0]} vol={0.5} />
      <Sfx src="steps" at={T.where + WHERE.walk[0] + 20} vol={0.45} />
      <Sfx src="steps" at={T.where + WHERE.walk[0] + 150} vol={0.4} />
      <Sfx src="heart" at={T.where + 300} vol={0.4} />
      <Sfx src="light" at={T.where + WHERE.big} vol={0.5} />
      <Sfx src="dawn" at={T.where + WHERE.rise[0]} vol={0.35} />
      {/* 6 Cost: blame, then one light after another goes dark, stepping down */}
      <Sfx src="whoosh" at={T.cost + COST.blame1} vol={0.3} />
      <Sfx src="thud" at={T.cost + COST.blame2 + 10} vol={0.35} />
      {COST.dark.map((f, i) => (
        <Sfx key={`d${i}`} src={`dim${1 + Math.floor((i * 4) / COST.dark.length)}`} at={T.cost + f} vol={0.42} />
      ))}
      <Sfx src="boom" at={T.cost + COST.dark[5]} vol={0.35} />
      <Sfx src="thorns" at={T.cost + COST.thorns[0]} vol={0.5} />
      {/* 7 Promise */}
      <Sfx src="hiss" at={T.promise + PROM.recoil} vol={0.35} />
      {PROM.gens.map((g, i) => (
        <Sfx key={g} src={`pluck${i + 1}`} at={T.promise + g} vol={0.3} />
      ))}
      <Sfx src="chime" at={T.promise + PROM.child} vol={0.5} />
      <Sfx src="bloom" at={T.promise + PROM.child + 24} vol={0.4} />
      {/* 8 Grace */}
      <Sfx src="cloth" at={T.grace + GRACE.coat - 8} vol={0.5} />
      <Sfx src="bell5" at={T.grace + GRACE.coat + 30} vol={0.22} />
      {/* 9 East */}
      <Sfx src="bigwings" at={T.east + 8} vol={0.4} />
      <Sfx src="swell" at={T.title - 70} vol={0.3} />

      {/* Title */}
      <TitleSounds word="WHERE ARE YOU?" at={T.title} />
    </AbsoluteFill>
  </LookContext.Provider>
);
