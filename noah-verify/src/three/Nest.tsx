import React, { useMemo } from "react";
import * as THREE from "three";
import { G } from "./geo";
import { Part } from "./toon";
import { grotesk } from "../theme";

const label = (text: string, color: string) => {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 128;
  const c = cv.getContext("2d")!;
  c.font = `700 84px ${grotesk}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.shadowColor = color;
  c.shadowBlur = 24;
  c.fillStyle = color;
  c.fillText(text, 256, 68);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// A floating rock island: flat top with a glowing rim, rocky underside, crystals.
const Isle: React.FC<{ r: number; rim: string; seed?: number; crystals?: number }> = ({ r, rim, seed = 1, crystals = 8 }) => {
  const under = useMemo(() => new THREE.ConeGeometry(r, r * 0.9, 9, 1), [r]);
  return (
    <group>
      <Part geo={G.cyl} color="#1d1629" position={[0, -0.15, 0]} scale={[r, 0.3, r]} outline={0.02} />
      <mesh position={[0, -0.0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[r, r, 1]}>
        <torusGeometry args={[1, 0.012, 8, 96]} />
        <meshBasicMaterial color={rim} toneMapped={false} />
      </mesh>
      <mesh geometry={under} position={[0, -0.3 - r * 0.45, 0]} rotation={[Math.PI, seed, 0]}>
        <meshToonMaterial color="#120e1a" />
      </mesh>
      {new Array(crystals).fill(0).map((_, i) => {
        const a = (i / crystals) * Math.PI * 2 + seed;
        const rr = r * (0.82 + ((i * 37) % 10) / 60);
        const h = 0.3 + ((i * 53) % 7) / 10;
        return (
          <Part
            key={i}
            geo={G.cone}
            color={i % 2 ? rim : "#9B3BFF"}
            position={[Math.cos(a) * rr, h / 2, Math.sin(a) * rr]}
            rotation={[0.2 * Math.sin(i), a, 0.2 * Math.cos(i)]}
            scale={[0.14, h, 0.14]}
            emissive={i % 2 ? rim : "#9B3BFF"}
            emissiveIntensity={0.6}
            outline={0.01}
          />
        );
      })}
    </group>
  );
};

// The Nest: main island the characters stand on, plus distant islands for Scout, Games and Gallery.
export const Nest: React.FC<{ frame: number; labels?: number }> = ({ frame, labels = 1 }) => {
  const tex = useMemo(() => ({ scout: label("SCOUT", "#7CFF2E"), games: label("GAMES", "#B04BFF"), gallery: label("GALLERY", "#FF8A3D") }), []);
  const bob = (k: number) => Math.sin(frame / 40 + k) * 0.25;
  const far: { key: keyof typeof tex; pos: [number, number, number]; rim: string }[] = [
    { key: "scout", pos: [-10, 1.5, -16], rim: "#7CFF2E" },
    { key: "games", pos: [0.5, 4.2, -26], rim: "#B04BFF" },
    { key: "gallery", pos: [11, 1.0, -17], rim: "#FF8A3D" },
  ];
  return (
    <group>
      <Isle r={5.5} rim="#7CFF2E" />
      {far.map((f, i) => (
        <group key={f.key} position={[f.pos[0], f.pos[1] + bob(i * 2), f.pos[2]]}>
          <Isle r={2.4} rim={f.rim} seed={i + 2} crystals={6} />
          {/* landmark */}
          {f.key === "scout" && <Part geo={G.torus} color={f.rim} position={[0, 1.4, 0]} scale={[0.8, 0.8, 1.6]} emissive={f.rim} emissiveIntensity={0.8} />}
          {f.key === "games" && <Part geo={G.box} color={f.rim} position={[0, 1.0, 0]} rotation={[0.6, frame / 50, 0.6]} scale={1.1} emissive={f.rim} emissiveIntensity={0.6} />}
          {f.key === "gallery" && <Part geo={G.box} color="#2a2030" position={[0, 1.1, 0]} scale={[1.6, 1.2, 0.12]} />}
          {f.key === "gallery" && <Part geo={G.box} color={f.rim} position={[0, 1.1, 0.07]} scale={[1.3, 0.9, 0.02]} emissive={f.rim} emissiveIntensity={0.5} outline={0} />}
          <mesh position={[0, 2.9, 0]}>
            <planeGeometry args={[4, 1]} />
            <meshBasicMaterial map={tex[f.key]} transparent opacity={labels} toneMapped={false} depthWrite={false} />
          </mesh>
          <pointLight position={[0, 1.5, 1.5]} color={f.rim} intensity={3} distance={6} />
        </group>
      ))}
      <pointLight position={[0, 4, 3]} color="#9B3BFF" intensity={3} distance={12} />
    </group>
  );
};

// Data tunnel: alternating neon rings and streaks; the camera flies along -z.
export const Tunnel: React.FC = () => {
  const streaks = useMemo(
    () =>
      new Array(80).fill(0).map((_, i) => {
        const a = (i * 2.399) % (Math.PI * 2);
        const r = 2.2 + ((i * 17) % 10) / 10;
        return { x: Math.cos(a) * r, y: Math.sin(a) * r, z: -((i * 7.3) % 90), c: i % 3 === 0 ? "#7CFF2E" : i % 3 === 1 ? "#9B3BFF" : "#ffffff" };
      }),
    [],
  );
  return (
    <group>
      {new Array(40).fill(0).map((_, i) => (
        <mesh key={i} position={[0, 0, -i * 2.4]} rotation={[0, 0, i * 0.3]}>
          <torusGeometry args={[3.2, 0.04, 8, 6]} />
          <meshBasicMaterial color={i % 2 ? "#7CFF2E" : "#9B3BFF"} toneMapped={false} />
        </mesh>
      ))}
      {streaks.map((s, i) => (
        <mesh key={i} position={[s.x, s.y, s.z]}>
          <boxGeometry args={[0.03, 0.03, 1.6]} />
          <meshBasicMaterial color={s.c} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};
