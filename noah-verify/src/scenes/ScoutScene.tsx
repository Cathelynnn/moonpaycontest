import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Headline } from "../components/Headline";
import { Mascot } from "../components/Mascot";
import { ScoutPanel } from "../components/ScoutPanel";
import { C } from "../theme";

export const ScoutScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14, mass: 0.6 } });
  return (
    <AbsoluteFill>
      <Backdrop
        base="#0C0814"
        glows={[
          { x: 1480, y: 540, color: C.purple, size: 1100, opacity: 0.4 },
          { x: 1480, y: 700, color: C.green, size: 700, opacity: 0.16 },
        ]}
      />
      <Headline text="Check the *receipts.*" accent={C.green} size={120} style={{ position: "absolute", left: 110, top: 100, width: 1200 }} />
      <ScoutPanel
        x={110}
        y={300}
        width={1000}
        accent={C.green}
        query="$MOONRUG"
        tag="Fictional example"
        typeStart={6}
        rowStart={28}
        rows={[
          { label: "Mint authority", value: "ACTIVE", status: "flag" },
          { label: "Top wallet holds", value: "62%", status: "flag" },
          { label: "Liquidity lock", value: "NONE", status: "flag" },
        ]}
      />
      <Mascot who="noah" x={1480} height={720} rim={C.green} float enter={enter} />
    </AbsoluteFill>
  );
};
