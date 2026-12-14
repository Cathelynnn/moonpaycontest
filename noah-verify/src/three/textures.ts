import * as THREE from "three";

// Canvas-drawn textures (logos and prints on the clothes).
const make = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d")!;
  draw(ctx);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const crown = (c: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) => {
  c.save();
  c.strokeStyle = color;
  c.lineWidth = s * 0.14;
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(x - s, y + s * 0.5);
  c.lineTo(x - s, y - s * 0.4);
  c.lineTo(x - s * 0.5, y + s * 0.05);
  c.lineTo(x, y - s * 0.55);
  c.lineTo(x + s * 0.5, y + s * 0.05);
  c.lineTo(x + s, y - s * 0.4);
  c.lineTo(x + s, y + s * 0.5);
  c.closePath();
  c.stroke();
  c.restore();
};

export const makeTextures = (font: string) => ({
  // Orange cap band with DONNYSZN, centered at u = 0.5
  capBand: make(2048, 160, (c) => {
    c.fillStyle = "#FF7A1F";
    c.fillRect(0, 0, 2048, 160);
    c.fillStyle = "#1a120c";
    c.font = `700 96px ${font}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("DONNYSZN", 1000, 84);
    crown(c, 1290, 82, 26, "#1a120c");
    c.fillStyle = "rgba(0,0,0,0.18)";
    c.fillRect(0, 0, 2048, 10);
    c.fillRect(0, 150, 2048, 10);
  }),
  // White tank top with "Always On Motion", centered at u = 0.5
  tank: make(1024, 512, (c) => {
    c.fillStyle = "#F4F4F2";
    c.fillRect(0, 0, 1024, 512);
    crown(c, 512, 120, 16, "#FF7A1F");
    c.fillStyle = "#151515";
    c.textAlign = "center";
    c.font = `italic 700 62px ${font}`;
    c.save();
    c.translate(512, 270);
    c.rotate(-0.12);
    c.fillText("Always", 0, -60);
    c.fillText("On", 0, 0);
    c.fillText("Motion", 0, 60);
    c.restore();
    c.strokeStyle = "#FF7A1F";
    c.lineWidth = 12;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(430, 368);
    c.quadraticCurveTo(520, 350, 610, 318);
    c.stroke();
  }),
  // NOAH hoodie front: black with green chevron, centered at u = 0.5
  hoodie: make(1024, 512, (c) => {
    c.fillStyle = "#16141c";
    c.fillRect(0, 0, 1024, 512);
    c.strokeStyle = "#7CFF2E";
    c.lineWidth = 34;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(380, 360);
    c.lineTo(512, 440);
    c.lineTo(644, 360);
    c.stroke();
    c.strokeStyle = "#9B3BFF";
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(512, 120);
    c.lineTo(512, 400);
    c.stroke();
    c.fillStyle = "#7CFF2E";
    c.fillRect(0, 480, 1024, 32);
  }),
  // NOAH pants: black with purple side panels at u = 0.25 / 0.75
  pants: make(512, 256, (c) => {
    c.fillStyle = "#16141c";
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = "#7B2FE0";
    c.fillRect(100, 0, 56, 256);
    c.fillRect(356, 0, 56, 256);
  }),
  // N badge (purple star + dark disc + white N)
  badge: make(512, 512, (c) => {
    c.translate(256, 256);
    c.fillStyle = "#B04BFF";
    c.beginPath();
    for (let i = 0; i < 16; i++) {
      const r = i % 2 === 0 ? 240 : 170;
      const a = (i / 16) * Math.PI * 2;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
    c.fillStyle = "#2a2333";
    c.beginPath();
    c.arc(0, 0, 135, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#E9E2F2";
    c.lineWidth = 14;
    c.stroke();
    c.fillStyle = "#FFFFFF";
    c.font = `700 170px ${font}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("N", 0, 8);
  }),
});

export type Textures = ReturnType<typeof makeTextures>;
