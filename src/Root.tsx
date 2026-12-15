import { Composition, Folder } from "remotion";
import { TestFilm } from "./TestFilm";
import { Older, OLDER_DURATION } from "./older/Older";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Films">
        <Composition id="Older" component={Older} durationInFrames={OLDER_DURATION} fps={30} width={1920} height={1080} />
      </Folder>
      <Composition
        id="TestFilm"
        component={TestFilm}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ look: "original" }}
      />
      <Folder name="StyleTests">
        <Composition
          id="Style-PixelArt"
          component={TestFilm}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ look: "pixel" }}
        />
        <Composition
          id="Style-PaperCutout"
          component={TestFilm}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ look: "paper" }}
        />
        <Composition
          id="Style-Chalkboard"
          component={TestFilm}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ look: "chalk" }}
        />
        <Composition
          id="Style-NeonLine"
          component={TestFilm}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ look: "neon" }}
        />
        <Composition
          id="Style-Blueprint"
          component={TestFilm}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ look: "blueprint" }}
        />
      </Folder>
    </>
  );
};
