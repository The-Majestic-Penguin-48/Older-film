import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { CHANNEL_LOOK, LookContext } from "../film/looks";
import { Spark } from "../older/neon";
import { Bird, Elephant, Fish, Giraffe, Lion, Rabbit, Serpent, Sheep } from "./creatures";
import { G, Glow, Hills, Person, Presence, Scripture, Tree } from "./kit";

// A test sheet for the Genesis kit (not part of any film).
export const GenesisLab: React.FC = () => (
  <LookContext.Provider value={CHANNEL_LOOK}>
    <AbsoluteFill style={{ background: G.bg }}>
      <svg width={1920} height={1080}>
        <defs>
          <Glow />
        </defs>
        <Presence id="lab" o={0.8} />
        <g filter="url(#glow)">
          <Hills d="M -40 900 C 400 820 800 860 1200 830 S 1700 880 1960 840" c={G.skin} />
          <Tree x={1700} y={870} s={0.9} fruit={G.violet} />
          <Tree x={1450} y={860} s={0.7} c={G.mint} fruit={G.mint} />
          <Person x={300} y={890} c={G.adam} hair="short" beard seed="a" />
          <Person x={520} y={890} c={G.eve} hair="long" clothes="leaves" seed="e" p={{ mouth: 1 }} />
          <Person x={720} y={890} c={G.adam} hair="short" beard clothes="skins" seed="a2" p={{ arms: 0.5 }} />
          <Sheep x={900} y={880} t={10} />
          <Elephant x={1100} y={860} s={0.8} t={10} />
          <Giraffe x={1260} y={850} s={0.9} t={10} />
          <Rabbit x={880} y={760} t={3} />
          <Lion x={1000} y={700} s={0.8} t={10} />
          <Fish x={200} y={1000} t={5} />
          <Bird x={300} y={420} t={5} />
          <Serpent x={1560} y={560} t={10} tongue={1} />
          <Spark id="labpip" x={760} y={420} r={44} brow={-0.2} mouth={0.9} />
        </g>
      </svg>
      <Sequence from={-60} durationInFrames={200}>
        <Scripture text="In the beginning God created the heaven and the earth." refText="GENESIS 1:1" />
      </Sequence>
    </AbsoluteFill>
  </LookContext.Provider>
);
