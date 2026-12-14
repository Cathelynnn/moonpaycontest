import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";

type Props = {
  who: "donny" | "noah";
  x: number; // center x
  floorY?: number; // where feet touch
  height: number;
  rim: string; // rim light color
  float?: boolean;
  enter?: number; // 0..1 entrance progress (scale/translate)
  flip?: boolean;
  style?: React.CSSProperties;
};

const ASPECT = { donny: 614 / 882, noah: 479 / 698 };

export const Mascot: React.FC<Props> = ({ who, x, floorY = 900, height, rim, float, enter = 1, flip, style }) => {
  const frame = useCurrentFrame();
  const w = height * ASPECT[who];
  const breathe = 1 + Math.sin(frame / 14) * 0.008;
  const hover = float ? Math.sin(frame / 18) * 14 - 18 : 0;
  const lift = (1 - enter) * 120;
  return (
    <>
      {/* floor shadow / glow */}
      <div
        style={{
          position: "absolute",
          left: x - w * 0.45,
          top: floorY - 30,
          width: w * 0.9,
          height: 60,
          borderRadius: "50%",
          background: `radial-gradient(ellipse, ${rim}55 0%, rgba(0,0,0,0.55) 40%, transparent 70%)`,
          opacity: enter * (float ? 0.7 + Math.sin(frame / 18) * 0.15 : 1),
        }}
      />
      <Img
        src={staticFile(`char/${who}.png`)}
        style={{
          position: "absolute",
          left: x - w / 2,
          top: floorY - height + hover + lift,
          width: w,
          height,
          transformOrigin: "50% 100%",
          transform: `scale(${(flip ? -1 : 1) * breathe * (0.85 + 0.15 * enter)}, ${breathe * (0.85 + 0.15 * enter)})`,
          opacity: Math.min(1, enter * 1.5),
          filter: `drop-shadow(0 0 2px ${rim}) drop-shadow(0 0 24px ${rim}66)`,
          ...style,
        }}
      />
    </>
  );
};
