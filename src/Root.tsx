import { Composition, Folder, Still } from "remotion";
import { Banner, ProfilePic } from "./brand/Brand";
import { MinistriesBanner, MinistriesPic } from "./brand/Ministries";
import { OlderThumbnail } from "./older/Thumbnail";
import { TestFilm } from "./TestFilm";
import { Thumbnail } from "./genesis/Thumbnails";
import { Older, OLDER_DURATION } from "./older/Older";
import { OlderShort, OLDER_SHORT_DURATION } from "./older/OlderShort";
import { GenesisLab } from "./genesis/Lab";
import { LetThereBe, LET_THERE_BE_DURATION } from "./genesis/LetThereBe";
import { WhereAreYou, WHERE_ARE_YOU_DURATION } from "./genesis/WhereAreYou";
import { Keeper, KEEPER_DURATION } from "./genesis/Keeper";
import {
  KeeperShort,
  KEEP_SHORT_DURATION,
  LetThereBeShort,
  LTB_SHORT_DURATION,
  WAY_SHORT_DURATION,
  WhereAreYouShort,
} from "./genesis/Shorts";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Films">
        <Composition
          id="Older"
          component={Older}
          durationInFrames={OLDER_DURATION}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="Older-Short"
          component={OlderShort}
          durationInFrames={OLDER_SHORT_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Lab">
        <Composition
          id="LetThereBe"
          component={LetThereBe}
          durationInFrames={LET_THERE_BE_DURATION}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="WhereAreYou"
          component={WhereAreYou}
          durationInFrames={WHERE_ARE_YOU_DURATION}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="Keeper"
          component={Keeper}
          durationInFrames={KEEPER_DURATION}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="LetThereBe-Short"
          component={LetThereBeShort}
          durationInFrames={LTB_SHORT_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="WhereAreYou-Short"
          component={WhereAreYouShort}
          durationInFrames={WAY_SHORT_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Keeper-Short"
          component={KeeperShort}
          durationInFrames={KEEP_SHORT_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="GenesisLab"
          component={GenesisLab}
          durationInFrames={60}
          fps={30}
          width={1920}
          height={1080}
        />
      </Folder>
      <Folder name="Thumbnails">
        <Still id="LetThereBe-Thumb" component={Thumbnail} width={1920} height={1080} defaultProps={{ which: "ltb" as const }} />
        <Still id="LetThereBe-Short-Thumb" component={Thumbnail} width={1080} height={1920} defaultProps={{ which: "ltb" as const }} />
        <Still id="WhereAreYou-Thumb" component={Thumbnail} width={1920} height={1080} defaultProps={{ which: "way" as const }} />
        <Still id="WhereAreYou-Short-Thumb" component={Thumbnail} width={1080} height={1920} defaultProps={{ which: "way" as const }} />
        <Still id="Keeper-Thumb" component={Thumbnail} width={1920} height={1080} defaultProps={{ which: "keeper" as const }} />
        <Still id="Keeper-Short-Thumb" component={Thumbnail} width={1080} height={1920} defaultProps={{ which: "keeper" as const }} />
      </Folder>
      <Folder name="Brand">
        <Still
          id="Older-Thumbnail"
          component={OlderThumbnail}
          width={1280}
          height={720}
        />
        <Still
          id="Footnotes-ProfilePic"
          component={ProfilePic}
          width={800}
          height={800}
        />
        <Still id="Footnotes-Banner" component={Banner} width={2560} height={1440} />
        <Still
          id="Footnotes-Banner-SafeArea"
          component={Banner}
          width={2560}
          height={1440}
          defaultProps={{ showSafeArea: true }}
        />
        <Still id="ProfilePic" component={MinistriesPic} width={800} height={800} />
        <Still id="Banner" component={MinistriesBanner} width={2560} height={1440} />
        <Still
          id="Banner-SafeArea"
          component={MinistriesBanner}
          width={2560}
          height={1440}
          defaultProps={{ showSafeArea: true }}
        />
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
