import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { grotesk } from "../theme";

// Words animate in one by one. Wrap a word in *asterisks* to color it with `accent`.
export const Headline: React.FC<{
  text: string;
  accent: string;
  size?: number;
  delay?: number;
  align?: "left" | "center";
  style?: React.CSSProperties;
}> = ({ text, accent, size = 120, delay = 0, align = "left", style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  return (
    <div
      style={{
        fontFamily: grotesk,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.05,
        letterSpacing: "-0.03em",
        color: "white",
        textAlign: align,
        ...style,
      }}
    >
      {words.map((w, i) => {
        const hot = w.startsWith("*");
        const clean = w.replace(/\*/g, "");
        const p = spring({ frame: frame - delay - i * 3, fps, config: { damping: 200 } });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginRight: "0.25em",
              color: hot ? accent : "white",
              opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`,
              textShadow: hot ? `0 0 40px ${accent}88` : undefined,
            }}
          >
            {clean}
          </span>
        );
      })}
    </div>
  );
};
