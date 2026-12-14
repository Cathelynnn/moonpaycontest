import React from "react";
import { interpolate } from "remotion";
import { C, grotesk, mono } from "../theme";
import { CUES, dur } from "../v2/timeline";

// Bottom subtitle for whichever line is playing at global frame g.
export const Subtitle: React.FC<{ g: number }> = ({ g }) => {
  const c = CUES.find((q) => g >= q.at && g < q.at + dur(q.id) + 6);
  if (!c) return null;
  const k = g - c.at;
  const o = interpolate(k, [0, 4, dur(c.id), dur(c.id) + 6], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const col = c.who === "donny" ? C.orange : C.green;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ maxWidth: 1500, padding: "16px 34px", borderRadius: 20, background: "rgba(0,0,0,0.55)", textAlign: "center" }}>
        <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 26, color: col, letterSpacing: "0.15em", marginRight: 18 }}>
          {c.who === "donny" ? "DONNY" : "NOAH"}
        </span>
        <span style={{ fontFamily: grotesk, fontWeight: 600, fontSize: 52, color: "white" }}>{c.text}</span>
      </div>
    </div>
  );
};
