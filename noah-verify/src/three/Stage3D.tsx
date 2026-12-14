import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useVideoConfig } from "remotion";
import { useTextures } from "./useTextures";

// Transparent 3D layer with soft key, fill and colored rim lights; 2D backdrops sit behind it.
export const Stage3D: React.FC<{
  children: React.ReactNode;
  camera?: [number, number, number];
  target?: [number, number, number];
  fov?: number;
  rimLeft?: string;
  rimRight?: string;
}> = ({ children, camera = [0, 1.6, 10.5], target = [0, 1.45, 0], fov = 30, rimLeft = "#FF6B1A", rimRight = "#9B3BFF" }) => {
  const { width, height } = useVideoConfig();
  // load clothing textures before the 3D canvas mounts, so the first rendered frame is complete
  const tex = useTextures();
  if (!tex) return null;
  return (
    <ThreeCanvas
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0 }}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: camera, fov, near: 0.1, far: 100 }}
      onCreated={({ camera: cam }) => cam.lookAt(...target)}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 6, 8]} intensity={1.6} />
      <directionalLight position={[-8, 3, -4]} intensity={2.5} color={rimLeft} />
      <directionalLight position={[8, 3, -4]} intensity={2.5} color={rimRight} />
      {children}
    </ThreeCanvas>
  );
};
