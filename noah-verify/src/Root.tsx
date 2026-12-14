import React from "react";
import { Composition } from "remotion";
import { FPS, H, W } from "./theme";
import { Video } from "./Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="NoahVerify" component={Video} durationInFrames={330} fps={FPS} width={W} height={H} />
);
