import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, grotesk, mono } from "../theme";
import { Check, Flag, Search, Warn } from "./Icons";

export type Row = { label: string; value: string; status: "ok" | "flag" | "warn" };

// Glass "hologram" panel for NOAH Scout. Query types in, then rows reveal one by one.
export const ScoutPanel: React.FC<{
  query: string;
  tag?: string;
  rows: Row[];
  accent: string;
  x: number;
  y: number;
  width: number;
  typeStart?: number;
  rowStart?: number;
  rowGap?: number;
  rowTimes?: number[];
  hide?: number;
}> = ({ query, tag, rows, accent, x, y, width, typeStart = 0, rowStart = 30, rowGap = 12, rowTimes, hide = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const open = spring({ frame, fps, config: { damping: 200 } });
  const chars = Math.floor(interpolate(frame, [typeStart, typeStart + query.length * 2], [0, query.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const scan = (frame * 6) % 700;
  const statusColor = (s: Row["status"]) => (s === "ok" ? C.green : s === "flag" ? C.red : "#FFC233");
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        padding: 44,
        borderRadius: 32,
        background: "linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))",
        border: `1.5px solid ${accent}55`,
        boxShadow: `0 0 60px ${accent}22, inset 0 0 40px rgba(255,255,255,0.03)`,
        backdropFilter: "blur(8px)",
        opacity: open * (1 - hide),
        transform: `perspective(1600px) rotateY(${interpolate(open, [0, 1], [18, 6])}deg) scale(${interpolate(open, [0, 1], [0.92, 1])})`,
        overflow: "hidden",
      }}
    >
      {/* scan line */}
      <div style={{ position: "absolute", left: 0, right: 0, top: scan - 100, height: 2, background: `linear-gradient(90deg, transparent, ${accent}88, transparent)` }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
        <div style={{ fontFamily: mono, fontSize: 26, letterSpacing: "0.2em", color: accent }}>NOAH SCOUT</div>
        {tag && <div style={{ fontFamily: mono, fontSize: 22, color: C.dim, border: `1px solid ${C.faint}`, borderRadius: 999, padding: "6px 16px" }}>{tag}</div>}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          padding: "20px 26px",
          borderRadius: 18,
          background: "rgba(0,0,0,0.35)",
          border: `1px solid ${C.faint}`,
          fontFamily: mono,
          fontSize: 44,
          color: "white",
          marginBottom: 30,
        }}
      >
        <Search color={C.dim} />
        <span>{query.slice(0, chars)}</span>
        <span style={{ width: 3, height: 44, background: accent, opacity: frame % 30 < 15 ? 1 : 0 }} />
      </div>
      {rows.map((r, i) => {
        const p = spring({ frame: frame - (rowTimes ? rowTimes[i] : rowStart + i * rowGap), fps, config: { damping: 200 } });
        const col = statusColor(r.status);
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 22,
              padding: "20px 4px",
              borderTop: i === 0 ? "none" : `1px solid ${C.faint}`,
              opacity: p,
              transform: `translateX(${interpolate(p, [0, 1], [40, 0])}px)`,
            }}
          >
            {r.status === "ok" ? <Check color={col} /> : r.status === "flag" ? <Flag color={col} /> : <Warn color={col} />}
            <div style={{ fontFamily: grotesk, fontWeight: 500, fontSize: 40, color: "white", flex: 1 }}>{r.label}</div>
            <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 38, color: col }}>{r.value}</div>
          </div>
        );
      })}
    </div>
  );
};
