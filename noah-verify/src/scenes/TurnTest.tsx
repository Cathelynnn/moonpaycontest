import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Donny } from "../three/Donny";
import { Noah } from "../three/Noah";
import { alive, track } from "../three/pose";
import { Stage3D } from "../three/Stage3D";
import { C } from "../theme";

// Model check: both characters cycle through poses and turn around.
export const TurnTest: React.FC = () => {
  const frame = useCurrentFrame();
  const dPose = alive(
    track(frame, [
      { f: 0, pose: "rest" },
      { f: 40, pose: "press" },
      { f: 80, pose: "shock" },
      { f: 120, pose: "think" },
      { f: 160, pose: "thumbsUp" },
      { f: 200, pose: { turn: Math.PI } },
      { f: 240, pose: "rest" },
    ]),
    frame,
  );
  const nPose = alive(
    track(frame, [
      { f: 0, pose: "rest" },
      { f: 40, pose: "stop" },
      { f: 80, pose: "pointLeft" },
      { f: 120, pose: "wave" },
      { f: 160, pose: "hype" },
      { f: 200, pose: { turn: Math.PI } },
      { f: 240, pose: "rest" },
    ]),
    frame,
    30,
  );
  return (
    <AbsoluteFill>
      <Backdrop glows={[{ x: 620, y: 560, color: C.orange, opacity: 0.3 }, { x: 1300, y: 560, color: C.purple, opacity: 0.38 }]} />
      <Stage3D>
        <Donny pose={dPose} position={[-2.1, 0, 0]} />
        <Noah pose={nPose} position={[2.1, 0, 0]} badgeGlow={frame > 140 ? 1 : 0} />
      </Stage3D>
    </AbsoluteFill>
  );
};
