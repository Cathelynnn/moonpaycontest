import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { C, mono } from "../theme";

// Horizontal glitch slices + RGB tint for `frames` frames after `at`.
export const Glitch: React.FC<{ frame: number; at: number; frames?: number }> = ({ frame, at, frames = 10 }) => {
  const k = frame - at;
  if (k < 0 || k > frames) return null;
  const s = 1 - k / frames;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(9).fill(0).map((_, i) => {
        const y = random(`gy${i}-${frame}`) * 1080;
        const h = 6 + random(`gh${i}-${frame}`) * 60;
        const col = i % 3 === 0 ? C.green : i % 3 === 1 ? C.purple : "white";
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (random(`gx${i}-${frame}`) - 0.5) * 200,
              top: y,
              width: 1920,
              height: h,
              background: col,
              opacity: 0.35 * s,
              mixBlendMode: "screen",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const Flash: React.FC<{ frame: number; at: number; color?: string }> = ({ frame, at, color = "white" }) => (
  <AbsoluteFill
    style={{
      background: color,
      pointerEvents: "none",
      opacity: interpolate(frame, [at, at + 2, at + 9], [0, 0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    }}
  />
);

export const Scanlines: React.FC<{ opacity?: number }> = ({ opacity = 0.5 }) => (
  <AbsoluteFill
    style={{
      backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 2px, transparent 2px, transparent 5px)",
      opacity,
      pointerEvents: "none",
    }}
  />
);

export const Label: React.FC<{ text: string; color: string; x?: number; y?: number; icon?: "pause" | "rew" }> = ({ text, color, x = 100, y = 90, icon }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 16, fontFamily: mono, fontSize: 30, color, letterSpacing: "0.2em" }}>
    {icon === "pause" && (
      <div style={{ display: "flex", gap: 8 }}>
        <div style={{ width: 10, height: 34, background: color }} />
        <div style={{ width: 10, height: 34, background: color }} />
      </div>
    )}
    {icon === "rew" && (
      <svg width={56} height={34} viewBox="0 0 56 34">
        <path d="M28 0 L0 17 L28 34 Z M56 0 L28 17 L56 34 Z" fill={color} />
      </svg>
    )}
    {text}
  </div>
);
