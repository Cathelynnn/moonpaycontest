import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Flash, Label, Scanlines } from "../components/Fx";
import { Headline } from "../components/Headline";
import { HypeChart } from "../components/HypeChart";
import { Button3D } from "../three/Button3D";
import { handheld, shot } from "../three/camera";
import { Donny } from "../three/Donny";
import { Floor } from "../three/Floor";
import { POSES, alive, full, mix } from "../three/pose";
import { Stage3D } from "../three/Stage3D";
import { C } from "../theme";

export const FREEZE = 22;
export const DONNY_X = -2.1;
export const BUTTON_POS: [number, number, number] = [-1.05, 1.82, 0.9];

// Camera for the hook: wide high angle swooping into a low, tilted close-up as the button is pressed,
// then a slow creep while the image is frozen.
export const hookShot = (t: number) =>
  shot(t, [
    { f: 0, pos: [2.8, 3.1, 10.5], target: [-1.2, 1.8, 0], roll: 0.05 },
    { f: FREEZE, pos: [0.5, 1.3, 5.4], target: [-1.25, 1.9, 0.3], roll: -0.07, ease: Easing.out(Easing.cubic) },
    { f: 90, pos: [0.3, 1.35, 4.7], target: [-1.15, 1.9, 0.3], roll: -0.09, ease: (x) => x },
  ]);

// The hook as a pure function of `t`, so the rewind scene can play it backwards.
// showText=false is the rewind pass: no text, label or flash.
export const HookView: React.FC<{ t: number; showText?: boolean }> = ({ t, showText = true }) => {
  const live = Math.min(t, FREEZE);
  const frozen = t >= FREEZE;
  const reach = interpolate(live, [4, FREEZE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pose = alive(mix(full(POSES.hype), full(POSES.press), reach), live);
  const press = interpolate(t, [FREEZE - 3, FREEZE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cam = frozen ? hookShot(t) : handheld(hookShot(t), t, 1.2);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: frozen ? "saturate(0.45) brightness(0.8)" : undefined }}>
        <Backdrop base="#120B07" glows={[{ x: 700, y: 520, color: C.orange, size: 1300, opacity: 0.32 }]} dust={!frozen} />
        <HypeChart progress={interpolate(live, [0, FREEZE], [0.55, 1])} color={C.orange} opacity={0.35} />
        <Stage3D shot={cam}>
          <Floor spots={[{ x: DONNY_X, color: C.orange }]} />
          <Donny pose={pose} position={[DONNY_X, 0, 0]} />
          <Button3D position={BUTTON_POS} press={press} />
        </Stage3D>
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
