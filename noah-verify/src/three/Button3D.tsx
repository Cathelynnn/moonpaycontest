import React, { useMemo } from "react";
import * as THREE from "three";
import { G } from "./geo";
import { Part } from "./toon";
import { grotesk } from "../theme";

// The orange "APE IN" button as a real 3D object, so it stays at Donny's hand while the camera moves.
export const Button3D: React.FC<{ position: [number, number, number]; press?: number; dim?: number; scale?: number }> = ({
  position,
  press = 0,
  dim = 0,
  scale = 1,
}) => {
  const label = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 200;
    const c = cv.getContext("2d")!;
    c.fillStyle = "#160A02";
    c.font = `700 110px ${grotesk}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("APE IN", 256, 108);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const col = new THREE.Color("#FF6B1A").lerp(new THREE.Color("#3a3a40"), dim).getStyle();
  return (
    <group position={position} scale={scale}>
      {/* base */}
      <Part geo={G.box} color="#1d1d22" position={[0, 0, -0.06]} scale={[0.86, 0.38, 0.1]} />
      {/* cap: pushes in when pressed */}
      <group position={[0, 0, 0.03 - press * 0.07]}>
        <Part geo={G.box} color={col} scale={[0.78, 0.3, 0.12]} emissive={col} emissiveIntensity={0.35 * (1 - dim)} />
        <mesh position={[0, 0, 0.062]}>
          <planeGeometry args={[0.66, 0.26]} />
          <meshBasicMaterial map={label} transparent opacity={1 - dim * 0.6} />
        </mesh>
      </group>
      {dim < 1 && <pointLight color="#FF6B1A" intensity={(1 - dim) * 3} distance={2.5} position={[0, 0, 0.5]} />}
    </group>
  );
};
