import React from "react";
import { Series } from "remotion";
import { EndScene } from "./scenes/EndScene";
import { HookScene } from "./scenes/HookScene";
import { ScoutScene } from "./scenes/ScoutScene";

// Work in progress: the three style-frame scenes. Full timeline comes after approval.
export const Video: React.FC = () => (
  <Series>
    <Series.Sequence durationInFrames={90}><HookScene /></Series.Sequence>
    <Series.Sequence durationInFrames={120}><ScoutScene /></Series.Sequence>
    <Series.Sequence durationInFrames={120}><EndScene /></Series.Sequence>
  </Series>
);
