import React, { useMemo } from "react";
import * as THREE from "three";

const radial = (stops: [number, string][]) => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const c = cv.getContext("2d")!;
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// A soft stage floor that fades into the backdrop, with contact shadows and colored pools of light.
export const Floor: React.FC<{ spots?: { x: number; z?: number; color: string; size?: number }[] }> = ({ spots = [] }) => {
  const floorTex = useMemo(() => radial([[0, "rgba(255,255,255,0.10)"], [0.5, "rgba(255,255,255,0.04)"], [1, "rgba(255,255,255,0)"]]), []);
  const shadowTex = useMemo(() => radial([[0, "rgba(0,0,0,0.75)"], [0.6, "rgba(0,0,0,0.3)"], [1, "rgba(0,0,0,0)"]]), []);
  const glowTex = useMemo(() => radial([[0, "rgba(255,255,255,0.5)"], [1, "rgba(255,255,255,0)"]]), []);
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <mesh position={[0, 0, -0.002]}>
        <circleGeometry args={[16, 64]} />
        <meshBasicMaterial map={floorTex} transparent depthWrite={false} />
      </mesh>
      {spots.map((s, i) => (
        <group key={i} position={[s.x, -(s.z ?? 0), 0]}>
          <mesh position={[0, 0, 0.001]}>
            <circleGeometry args={[(s.size ?? 1) * 1.6, 48]} />
            <meshBasicMaterial map={glowTex} color={s.color} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.002]}>
            <circleGeometry args={[(s.size ?? 1) * 0.75, 48]} />
            <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
