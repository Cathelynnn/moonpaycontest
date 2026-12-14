import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Headline } from "../components/Headline";
import { Mascot } from "../components/Mascot";
import { C, grotesk, mono } from "../theme";

export const EndScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame, fps, config: { damping: 14, mass: 0.6 } });
  const b = spring({ frame: frame - 6, fps, config: { damping: 14, mass: 0.6 } });
  const foot = interpolate(frame, [40, 55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Backdrop
        base="#0B0A10"
        glows={[
          { x: 560, y: 620, color: C.orange, size: 1000, opacity: 0.3 },
          { x: 1360, y: 620, color: C.purple, size: 1000, opacity: 0.38 },
          { x: 1360, y: 760, color: C.green, size: 600, opacity: 0.14 },
        ]}
      />
      <Headline text="Don't trust us. *Verify* us." accent={C.green} size={128} align="center" delay={10} style={{ position: "absolute", left: 100, right: 100, top: 90 }} />
      <Mascot who="donny" x={600} floorY={930} height={640} rim={C.orange} enter={a} />
      <Mascot who="noah" x={1320} floorY={930} height={600} rim={C.green} float enter={b} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 952, textAlign: "center", opacity: foot }}>
        <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 40, color: "white" }}>
          noahthenest.com <span style={{ color: C.dim }}>·</span> @NoahTheNest
        </div>
        <div style={{ fontFamily: mono, fontSize: 22, color: C.dim, marginTop: 10 }}>
          Not financial advice. Token value can fall to zero. Fan creation by DONNYSZN.
        </div>
      </div>
    </AbsoluteFill>
  );
};
