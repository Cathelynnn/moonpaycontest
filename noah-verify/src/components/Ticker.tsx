import React from "react";
import { C, grotesk, mono } from "../theme";

// Fake coin price card (always labeled as a fictional example).
export const Ticker: React.FC<{ x: number; y: number; pct: number; opacity?: number }> = ({ x, y, pct, opacity = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      padding: "24px 34px",
      borderRadius: 26,
      background: "rgba(255,255,255,0.06)",
      border: `1.5px solid ${C.orange}66`,
      opacity,
    }}
  >
    <div style={{ fontFamily: mono, fontSize: 22, color: C.dim, letterSpacing: "0.15em" }}>FICTIONAL EXAMPLE</div>
    <div style={{ display: "flex", alignItems: "baseline", gap: 22, marginTop: 6 }}>
      <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 64, color: "white" }}>$MOONRUG</div>
      <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 52, color: C.orange }}>+{Math.round(pct).toLocaleString("en-US")}%</div>
    </div>
  </div>
);
