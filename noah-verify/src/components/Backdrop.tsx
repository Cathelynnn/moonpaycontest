import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C } from "../theme";

type Glow = { x: number; y: number; color: string; size?: number; opacity?: number };

// Dark stage: tinted gradient + soft glows behind the mascots + floor + grain + vignette + dust.
export const Backdrop: React.FC<{ base?: string; glows: Glow[]; dust?: boolean; floor?: boolean; shift?: number }> = ({
  base = C.bg,
  glows,
  dust = true,
  floor = false,
  shift = 0,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: base, overflow: "hidden" }}>
      {glows.map((g, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: g.x + shift - (g.size ?? 900) / 2,
            top: g.y - (g.size ?? 900) / 2,
            width: g.size ?? 900,
            height: g.size ?? 900,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${g.color} 0%, transparent 65%)`,
            opacity: g.opacity ?? 0.35,
          }}
        />
      ))}
      {/* floor (only for scenes without a 3D floor) */}
      {floor && <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 845,
          bottom: 0,
          background: "linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0) 60%)",
          borderTop: "1px solid rgba(255,255,255,0.07)",
        }}
      />}
      {dust &&
        new Array(40).fill(0).map((_, i) => {
          const x = random(`x${i}`) * 1920;
          const y0 = random(`y${i}`) * 1080;
          const speed = 0.2 + random(`s${i}`) * 0.5;
          const y = (y0 - frame * speed + 1080) % 1080;
          const r = 1 + random(`r${i}`) * 2.2;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x + Math.sin((frame + i * 20) / 40) * 10,
                top: y,
                width: r,
                height: r,
                borderRadius: "50%",
                background: "white",
                opacity: 0.08 + random(`o${i}`) * 0.18,
              }}
            />
          );
        })}
      {/* grain */}
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: 0.09, mixBlendMode: "overlay" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 8} />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.75) 100%)" }} />
    </AbsoluteFill>
  );
};
