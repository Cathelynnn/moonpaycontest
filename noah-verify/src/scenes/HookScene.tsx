import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Headline } from "../components/Headline";
import { Mascot } from "../components/Mascot";
import { C, grotesk, mono } from "../theme";

const FREEZE = 22; // frame the button gets pressed and the image freezes

// Wild orange "hype" chart line behind Donny.
const HypeChart: React.FC<{ progress: number; color: string }> = ({ progress, color }) => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 60; i++) {
    const x = 80 + i * 29;
    const t = i / 60;
    const y = 820 - t * t * 560 + Math.sin(i * 1.7) * 38 + Math.sin(i * 0.6) * 22;
    pts.push([x, y]);
  }
  const n = Math.max(2, Math.floor(pts.length * progress));
  const d = pts.slice(0, n).map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  const last = pts[n - 1];
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <path d={d} stroke={color} strokeWidth={6} fill="none" strokeLinejoin="round" opacity={0.55} style={{ filter: `drop-shadow(0 0 12px ${color})` }} />
      <circle cx={last[0]} cy={last[1]} r={12} fill={color} style={{ filter: `drop-shadow(0 0 16px ${color})` }} />
    </svg>
  );
};

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const live = Math.min(frame, FREEZE); // everything stops at the freeze
  const frozen = frame >= FREEZE;
  const enter = spring({ frame: live, fps, config: { damping: 14, mass: 0.6 } });
  const press = interpolate(frame, [FREEZE - 4, FREEZE], [1, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flash = interpolate(frame, [FREEZE, FREEZE + 3, FREEZE + 10], [0, 0.9, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shake = frozen ? interpolate(frame, [FREEZE, FREEZE + 8], [14, 0], { extrapolateRight: "clamp" }) * Math.sin(frame * 3) : 0;
  const redTint = frozen ? 0.28 : 0;

  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <AbsoluteFill style={{ filter: frozen ? "saturate(0.45) brightness(0.8)" : undefined }}>
        <Backdrop base="#120B07" glows={[{ x: 560, y: 520, color: C.orange, size: 1100, opacity: 0.32 }]} dust={!frozen} />
        <HypeChart progress={interpolate(live, [0, FREEZE], [0.55, 1])} color={C.orange} />
        <Mascot who="donny" x={560} height={760} rim={C.orange} enter={enter} />
        {/* APE IN button at Donny's hand */}
        <div
          style={{
            position: "absolute",
            left: 800,
            top: 392,
            padding: "22px 46px",
            borderRadius: 999,
            background: C.orange,
            color: "#160A02",
            fontFamily: grotesk,
            fontWeight: 700,
            fontSize: 54,
            letterSpacing: "0.02em",
            transform: `scale(${press * enter})`,
            boxShadow: `0 0 50px ${C.orange}AA`,
          }}
        >
          APE IN
        </div>
      </AbsoluteFill>

      {/* freeze treatment */}
      {frozen && (
        <>
          <AbsoluteFill style={{ background: C.red, opacity: redTint, mixBlendMode: "multiply" }} />
          <AbsoluteFill
            style={{
              backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0px, rgba(0,0,0,0.25) 2px, transparent 2px, transparent 5px)",
              opacity: 0.6,
            }}
          />
          <div style={{ position: "absolute", left: 100, top: 90, display: "flex", alignItems: "center", gap: 16, fontFamily: mono, fontSize: 30, color: C.red, letterSpacing: "0.2em" }}>
            <div style={{ display: "flex", gap: 8 }}>
              <div style={{ width: 10, height: 34, background: C.red }} />
              <div style={{ width: 10, height: 34, background: C.red }} />
            </div>
            PAUSED · 00:00:03
          </div>
          <Headline
            text="This is where most people *lose money.*"
            accent={C.red}
            size={118}
            delay={FREEZE + 6}
            style={{ position: "absolute", left: 1060, top: 600, width: 780 }}
          />
        </>
      )}
      <AbsoluteFill style={{ background: "white", opacity: flash }} />
    </AbsoluteFill>
  );
};
