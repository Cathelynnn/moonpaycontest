import React from "react";
import { C, grotesk } from "../theme";

export const ApeButton: React.FC<{ x: number; y: number; scale?: number; dim?: number }> = ({ x, y, scale = 1, dim = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      padding: "22px 46px",
      borderRadius: 999,
      background: C.orange,
      color: "#160A02",
      fontFamily: grotesk,
      fontWeight: 700,
      fontSize: 54,
      transform: `translate(-50%, -50%) scale(${scale})`,
      boxShadow: `0 0 50px ${C.orange}AA`,
      filter: `grayscale(${dim}) brightness(${1 - dim * 0.5})`,
      whiteSpace: "nowrap",
    }}
  >
    APE IN
  </div>
);
