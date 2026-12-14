import * as THREE from "three";
import { grotesk, mono } from "../theme";

export type ScreenMode = "chart" | "glitch" | "scout" | "outro";

const W = 1024;
const H = 600;

const chartPts = () => {
  const p: [number, number][] = [];
  for (let i = 0; i <= 50; i++) {
    const t = i / 50;
    p.push([60 + i * 13.5, 520 - t * t * 300 + Math.sin(i * 1.7) * 22 + Math.sin(i * 0.6) * 14]);
  }
  return p;
};
const PTS = chartPts();

// Draws the monitor contents for one frame. `p` is a 0..1 progress within the current mode.
export const drawScreen = (c: CanvasRenderingContext2D, mode: ScreenMode, p: number, frame: number) => {
  c.save();
  c.fillStyle = mode === "chart" || mode === "glitch" ? "#140b06" : "#0e0918";
  c.fillRect(0, 0, W, H);
  // browser bar
  c.fillStyle = "#24202c";
  c.fillRect(0, 0, W, 46);
  c.fillStyle = mode === "scout" || mode === "outro" ? "#3a2c55" : "#3b2a1c";
  c.fillRect(16, 8, 230, 38);
  c.fillStyle = "white";
  c.font = `500 22px ${grotesk}`;
  c.textBaseline = "middle";
  c.fillText(mode === "scout" ? "NOAH Scout" : mode === "outro" ? "noahthenest.com" : "$MOONRUG · APE IN", 32, 28);

  if (mode === "chart" || mode === "glitch") {
    c.fillStyle = "rgba(255,255,255,0.5)";
    c.font = `500 18px ${mono}`;
    c.fillText("FICTIONAL EXAMPLE", 60, 84);
    c.fillStyle = "white";
    c.font = `700 56px ${grotesk}`;
    c.fillText("$MOONRUG", 60, 130);
    c.fillStyle = "#FF6B1A";
    c.font = `700 46px ${mono}`;
    c.fillText(`+${Math.round(400 + p * 3800).toLocaleString("en-US")}%`, 380, 132);
    const n = Math.max(2, Math.floor(PTS.length * (0.5 + p * 0.5)));
    c.strokeStyle = "#FF6B1A";
    c.lineWidth = 6;
    c.shadowColor = "#FF6B1A";
    c.shadowBlur = 16;
    c.beginPath();
    PTS.slice(0, n).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
    c.shadowBlur = 0;
    // APE IN button
    c.fillStyle = "#FF6B1A";
    c.beginPath();
    c.roundRect(740, 450, 230, 92, 46);
    c.fill();
    c.fillStyle = "#160A02";
    c.font = `700 44px ${grotesk}`;
    c.textAlign = "center";
    c.fillText("APE IN", 855, 498);
    c.textAlign = "left";
    // cursor
    const cx = 640 + p * 220;
    const cy = 330 + p * 160;
    c.fillStyle = "white";
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx, cy + 40);
    c.lineTo(cx + 11, cy + 30);
    c.lineTo(cx + 28, cy + 30);
    c.closePath();
    c.fill();
  }

  if (mode === "glitch") {
    // RGB slices, green static, then NOAH's eyes open in the screen
    for (let i = 0; i < 14; i++) {
      const y = ((Math.sin(frame * 13.1 + i * 7.7) + 1) / 2) * H;
      c.fillStyle = i % 2 ? "rgba(124,255,46,0.35)" : "rgba(155,59,255,0.35)";
      c.fillRect(0, y, W, 6 + (i % 4) * 8);
    }
    c.fillStyle = `rgba(10,4,20,${Math.min(1, p * 1.6)})`;
    c.fillRect(0, 0, W, H);
    const open = Math.max(0, Math.min(1, (p - 0.35) / 0.3));
    for (const s of [-1, 1]) {
      c.save();
      c.translate(W / 2 + s * 150, H / 2 + 10);
      c.rotate(s * -0.25);
      c.scale(1, Math.max(0.05, open));
      c.fillStyle = "#9B3BFF";
      c.shadowColor = "#9B3BFF";
      c.shadowBlur = 40;
      c.beginPath();
      c.ellipse(0, 0, 95, 110, 0, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
      c.fillStyle = "#14051f";
      c.beginPath();
      c.ellipse(-s * 8, 6, 52, 66, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "white";
      c.beginPath();
      c.ellipse(-30, -40, 18, 18, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  }

  if (mode === "scout") {
    c.fillStyle = "#7CFF2E";
    c.font = `500 20px ${mono}`;
    c.fillText("N O A H   S C O U T", 60, 90);
    c.fillStyle = "white";
    c.font = `700 44px ${mono}`;
    c.fillText("$MOONRUG", 60, 145);
    const rows = [["Mint authority", "ACTIVE"], ["Top wallet holds", "62%"], ["Liquidity lock", "NONE"]];
    rows.forEach(([a, b], i) => {
      const y = 230 + i * 80;
      c.fillStyle = "#FF2E4D";
      c.beginPath();
      c.arc(78, y, 14, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "white";
      c.font = `500 34px ${grotesk}`;
      c.fillText(a, 110, y);
      c.fillStyle = "#FF2E4D";
      c.font = `700 32px ${mono}`;
      c.textAlign = "right";
      c.fillText(b, 960, y);
      c.textAlign = "left";
    });
    // the APE IN tab gets closed
    const close = Math.min(1, p * 1.5);
    c.globalAlpha = 1 - close;
    c.fillStyle = "#3b2a1c";
    c.fillRect(260, 8, 230, 38);
    c.fillStyle = "white";
    c.font = `500 22px ${grotesk}`;
    c.fillText("$MOONRUG · APE IN  ✕", 276, 28);
    c.globalAlpha = 1;
  }

  if (mode === "outro") {
    c.textAlign = "center";
    c.fillStyle = "#7CFF2E";
    c.shadowColor = "#7CFF2E";
    c.shadowBlur = 30;
    c.font = `700 120px ${grotesk}`;
    c.fillText("NOAH", W / 2, 260);
    c.shadowBlur = 0;
    c.fillStyle = "white";
    c.font = `500 40px ${grotesk}`;
    c.fillText("Research before you decide.", W / 2, 360);
    c.fillStyle = "rgba(255,255,255,0.55)";
    c.font = `500 26px ${mono}`;
    c.fillText("noahthenest.com", W / 2, 430);
    c.textAlign = "left";
  }
  // scanlines
  c.fillStyle = "rgba(0,0,0,0.12)";
  for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1);
  c.restore();
};

export const makeScreenTexture = () => {
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { cv, tex, ctx: cv.getContext("2d")! };
};
