import React, { useLayoutEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useVideoConfig } from "remotion";
import { useTextures } from "./useTextures";

type V3 = [number, number, number];

// Moves the camera every frame from props (no useFrame: Remotion drives time).
const Cam: React.FC<{ position: V3; target: V3; fov: number; roll: number }> = ({ position, target, fov, roll }) => {
  const camera = useThree((s) => s.camera) as import("three").PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.lookAt(...target);
    camera.rotateZ(roll);
  });
  return null;
};

// Transparent 3D layer with soft key, fill and colored rim lights; 2D backdrops sit behind it.
export const Stage3D: React.FC<{
  children: React.ReactNode;
  camera?: V3;
  target?: V3;
  fov?: number;
  rimLeft?: string;
  rimRight?: string;
  roll?: number;
  shot?: import("./camera").Shot;
}> = ({ children, camera = [0, 1.6, 10.5], target = [0, 1.45, 0], fov = 30, rimLeft = "#FF6B1A", rimRight = "#9B3BFF", roll = 0, shot }) => {
  if (shot) {
    camera = shot.pos;
    target = shot.target;
    fov = shot.fov;
    roll = shot.roll;
  }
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
    >
      <Cam position={camera} target={target} fov={fov} roll={roll} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 6, 8]} intensity={1.6} />
      <directionalLight position={[-8, 3, -4]} intensity={2.5} color={rimLeft} />
      <directionalLight position={[8, 3, -4]} intensity={2.5} color={rimRight} />
      {children}
    </ThreeCanvas>
  );
};
