import React from "react";
import { Composition } from "remotion";
import { FPS, H, W } from "./theme";
import { Video } from "./Video";
import { TurnTest } from "./scenes/TurnTest";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="NoahVerify" component={Video} durationInFrames={330} fps={FPS} width={W} height={H} />
    <Composition id="TurnTest" component={TurnTest} durationInFrames={260} fps={FPS} width={W} height={H} />
  </>
);
