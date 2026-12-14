import React from "react";

// Wild "hype" price line. progress 0..1 draws it from left to right.
export const HypeChart: React.FC<{ progress: number; color: string; opacity?: number }> = ({ progress, color, opacity = 0.55 }) => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 60; i++) {
    const x = 80 + i * 29;
    const t = i / 60;
    const y = 820 - t * t * 560 + Math.sin(i * 1.7) * 38 + Math.sin(i * 0.6) * 22;
    pts.push([x, y]);
  }
  const n = Math.max(2, Math.floor(pts.length * Math.min(1, Math.max(0, progress))));
  const d = pts.slice(0, n).map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  const last = pts[n - 1];
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <path d={d} stroke={color} strokeWidth={6} fill="none" strokeLinejoin="round" opacity={opacity} style={{ filter: `drop-shadow(0 0 12px ${color})` }} />
      <circle cx={last[0]} cy={last[1]} r={12} fill={color} opacity={Math.min(1, opacity * 1.8)} style={{ filter: `drop-shadow(0 0 16px ${color})` }} />
    </svg>
  );
};
