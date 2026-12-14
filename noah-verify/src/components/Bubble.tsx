import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { grotesk } from "../theme";

// Speech bubble with a tail pointing down-left or down-right.
export const Bubble: React.FC<{ text: string; x: number; y: number; delay?: number; tail?: "left" | "right"; accent: string }> = ({
  text, x, y, delay = 0, tail = "left", accent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 12, mass: 0.5 } });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${p})`,
        transformOrigin: tail === "left" ? "10% 120%" : "90% 120%",
        opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
      }}
    >
      <div
        style={{
          background: "white",
          color: "#111",
          fontFamily: grotesk,
          fontWeight: 700,
          fontSize: 64,
          padding: "26px 44px",
          borderRadius: 40,
          boxShadow: `0 0 0 5px ${accent}, 0 20px 60px rgba(0,0,0,0.5)`,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
      <div
        style={{
          position: "absolute",
          [tail]: 70,
          bottom: -26,
          width: 0,
          height: 0,
          borderLeft: "22px solid transparent",
          borderRight: "22px solid transparent",
          borderTop: "30px solid white",
        }}
      />
    </div>
  );
};
