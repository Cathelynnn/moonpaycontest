import React from "react";
import { AbsoluteFill, interpolate, spring } from "remotion";
import { ApeButton } from "../components/ApeButton";
import { Backdrop } from "../components/Backdrop";
import { Flash, Label, Scanlines } from "../components/Fx";
import { Headline } from "../components/Headline";
import { HypeChart } from "../components/HypeChart";
import { Donny } from "../three/Donny";
import { POSES, alive, full, mix } from "../three/pose";
import { Stage3D } from "../three/Stage3D";
import { C, FPS } from "../theme";

export const FREEZE = 22;
export const BUTTON = { x: 905, y: 470 };

// The hook as a pure function of `t`, so the rewind scene can play it backwards.
export const HookView: React.FC<{ t: number; showText?: boolean }> = ({ t, showText = true }) => {
  // showText=false is the rewind pass: no text and no flash
  const live = Math.min(t, FREEZE);
  const frozen = t >= FREEZE;
  const reach = interpolate(live, [4, FREEZE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pose = alive(mix(full(POSES.hype), full(POSES.press), reach), live);
  const press = interpolate(t, [FREEZE - 3, FREEZE], [1, 0.88], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shake = frozen ? interpolate(t, [FREEZE, FREEZE + 8], [14, 0], { extrapolateRight: "clamp" }) * Math.sin(t * 3) : 0;
  const push = interpolate(live, [0, FREEZE], [10.5, 9.6]);
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <AbsoluteFill style={{ filter: frozen ? "saturate(0.45) brightness(0.8)" : undefined }}>
        <Backdrop base="#120B07" glows={[{ x: 560, y: 520, color: C.orange, size: 1100, opacity: 0.32 }]} dust={!frozen} />
        <HypeChart progress={interpolate(live, [0, FREEZE], [0.55, 1])} color={C.orange} />
        <Stage3D camera={[-0.4, 1.7, push]} target={[-0.4, 1.5, 0]}>
          <Donny pose={pose} position={[-2.1, 0, 0]} />
        </Stage3D>
        <ApeButton x={BUTTON.x} y={BUTTON.y} scale={press * spring({ frame: live, fps: FPS, config: { damping: 12 } })} />
      </AbsoluteFill>
      {frozen && (
        <>
          <AbsoluteFill style={{ background: C.red, opacity: 0.28, mixBlendMode: "multiply" }} />
          <Scanlines opacity={0.6} />
          {showText && <Label text="PAUSED · 00:00:03" color={C.red} icon="pause" />}
          {showText && (
            <Headline text="This is where most people *lose money.*" accent={C.red} size={118} delay={FREEZE + 6} style={{ position: "absolute", left: 1080, top: 560, width: 760 }} />
          )}
        </>
      )}
      {showText && <Flash frame={t} at={FREEZE} />}
    </AbsoluteFill>
  );
};
