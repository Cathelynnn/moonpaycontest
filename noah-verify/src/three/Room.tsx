import React, { useMemo } from "react";
import * as THREE from "three";
import { G } from "./geo";
import { drawScreen, makeScreenTexture, ScreenMode } from "./screen";
import { Part } from "./toon";

export const SCREEN_POS: [number, number, number] = [0, 1.95, -1.45];

// Donny's room: desk, gaming chair, monitor (live canvas), keyboard, mouse, lamp, LED strip, posters.
export const Room: React.FC<{ mode: ScreenMode; p: number; frame: number; glow?: number; screenColor?: string }> = ({
  mode,
  p,
  frame,
  glow = 1,
  screenColor = "#FF6B1A",
}) => {
  const screen = useMemo(() => makeScreenTexture(), []);
  drawScreen(screen.ctx, mode, p, frame);
  screen.tex.needsUpdate = true;
  const wood = "#2a2028";
  return (
    <group>
      {/* floor + back wall */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]}>
        <planeGeometry args={[14, 10]} />
        <meshToonMaterial color="#141118" />
      </mesh>
      <mesh position={[0, 3, -2.6]}>
        <planeGeometry args={[14, 7]} />
        <meshToonMaterial color="#17131d" />
      </mesh>
      {/* LED strip on the wall */}
      <mesh position={[0, 3.35, -2.58]}>
        <boxGeometry args={[7, 0.04, 0.02]} />
        <meshBasicMaterial color="#9B3BFF" />
      </mesh>
      <pointLight position={[0, 3.2, -2.2]} color="#9B3BFF" intensity={2.5} distance={5} />
      {/* posters */}
      <Part geo={G.box} color="#1f1a26" position={[-2.6, 2.6, -2.55]} scale={[1.1, 1.5, 0.03]} outline={0} />
      <Part geo={G.box} color="#FF6B1A" position={[-2.6, 2.6, -2.52]} scale={[0.8, 0.08, 0.02]} outline={0} />
      <Part geo={G.box} color="#1f1a26" position={[2.7, 2.4, -2.55]} scale={[1.2, 0.9, 0.03]} outline={0} />
      <Part geo={G.sphere} color="#7CFF2E" position={[2.7, 2.4, -2.52]} scale={[0.18, 0.18, 0.01]} outline={0} />
      {/* desk */}
      <Part geo={G.box} color={wood} position={[0, 1.12, -1.1]} scale={[3.4, 0.09, 1.35]} />
      {[-1.55, 1.55].map((x) => (
        <Part key={x} geo={G.box} color="#1b171f" position={[x, 0.55, -1.1]} scale={[0.08, 1.1, 1.2]} outline={0.01} />
      ))}
      {/* monitor */}
      <Part geo={G.box} color="#1b1a1f" position={[0, 1.38, -1.5]} scale={[0.12, 0.45, 0.12]} />
      <Part geo={G.box} color="#1b1a1f" position={[0, 1.18, -1.5]} scale={[0.6, 0.04, 0.35]} />
      <Part geo={G.box} color="#121116" position={[SCREEN_POS[0], SCREEN_POS[1], SCREEN_POS[2] - 0.05]} scale={[2.05, 1.25, 0.08]} />
      <mesh position={SCREEN_POS}>
        <planeGeometry args={[1.92, 1.125]} />
        <meshBasicMaterial map={screen.tex} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 1.9, -0.9]} color={screenColor} intensity={4 * glow} distance={4.5} />
      {/* keyboard + mouse */}
      <Part geo={G.box} color="#1d1c22" position={[-0.15, 1.19, -0.75]} scale={[1.1, 0.05, 0.34]} />
      <mesh position={[-0.15, 1.22, -0.75]}>
        <boxGeometry args={[1.0, 0.01, 0.26]} />
        <meshBasicMaterial color="#FF6B1A" transparent opacity={0.25} />
      </mesh>
      <Part geo={G.sphere} color="#1d1c22" position={[0.75, 1.2, -0.72]} scale={[0.08, 0.05, 0.12]} />
      {/* lamp */}
      <Part geo={G.cyl} color="#1d1c22" position={[1.35, 1.2, -1.5]} scale={[0.15, 0.04, 0.15]} />
      <Part geo={G.cyl} color="#1d1c22" position={[1.35, 1.55, -1.5]} scale={[0.025, 0.7, 0.025]} outline={0} />
      <Part geo={G.cone} color="#FF6B1A" position={[1.35, 1.92, -1.42]} rotation={[0.5, 0, 0]} scale={[0.18, 0.22, 0.18]} emissive="#FF6B1A" emissiveIntensity={0.6} />
      <pointLight position={[1.3, 1.7, -1.2]} color="#FF8A3D" intensity={1.5} distance={3} />
      {/* gaming chair */}
      <group position={[0, 0, 0.25]}>
        <Part geo={G.box} color="#1c1b21" position={[0, 0.66, 0]} scale={[0.9, 0.12, 0.8]} />
        <Part geo={G.box} color="#1c1b21" position={[0, 1.45, 0.42]} rotation={[-0.12, 0, 0]} scale={[0.9, 1.5, 0.14]} />
        <Part geo={G.box} color="#FF6B1A" position={[0, 1.55, 0.34]} rotation={[-0.12, 0, 0]} scale={[0.14, 1.2, 0.02]} outline={0} />
        <Part geo={G.cyl} color="#121116" position={[0, 0.33, 0]} scale={[0.06, 0.6, 0.06]} outline={0} />
        <Part geo={G.cyl} color="#121116" position={[0, 0.05, 0]} scale={[0.45, 0.05, 0.45]} outline={0} />
      </group>
    </group>
  );
};

export const SIT = {
  bob: -0.52,
  lHip: 1.55,
  rHip: 1.55,
  lKnee: 1.55,
  rKnee: 1.55,
  lOut: 0.18,
  rOut: 0.18,
  lFwd: 1.15,
  rFwd: 1.15,
  lElbow: 0.45,
  rElbow: 0.45,
  headX: 0.08,
};

export const lerpColor = (a: string, b: string, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), t).getStyle();
