import React, { useMemo } from "react";
import * as THREE from "three";

// 3-step cel shading ramp, shared by every toon material.
let ramp: THREE.DataTexture | null = null;
export const getRamp = () => {
  if (ramp) return ramp;
  const data = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
  ramp = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  ramp.minFilter = THREE.NearestFilter;
  ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;
  return ramp;
};

// Inverted-hull outline: vertices pushed along their normals, back faces only.
const outlineCache = new Map<string, THREE.ShaderMaterial>();
export const getOutline = (thickness: number, color = "#0a0a10") => {
  const key = `${thickness}-${color}`;
  const hit = outlineCache.get(key);
  if (hit) return hit;
  const m = new THREE.ShaderMaterial({
    uniforms: { t: { value: thickness }, c: { value: new THREE.Color(color) } },
    vertexShader: `uniform float t; void main(){ vec3 p = position + normal * t; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0); }`,
    fragmentShader: `uniform vec3 c; void main(){ gl_FragColor = vec4(c,1.0); }`,
    side: THREE.BackSide,
  });
  outlineCache.set(key, m);
  return m;
};

type V3 = [number, number, number];

export type PartProps = {
  geo: THREE.BufferGeometry;
  color?: string;
  map?: THREE.Texture | null;
  position?: V3;
  rotation?: V3;
  scale?: V3 | number;
  outline?: number; // 0 = none
  glossy?: boolean; // standard material with shine instead of toon
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
};

// One toon-shaded mesh with an optional outline shell.
export const Part: React.FC<PartProps> = ({
  geo,
  color = "#ffffff",
  map,
  position,
  rotation,
  scale,
  outline = 0.018,
  glossy,
  emissive,
  emissiveIntensity = 1,
  transparent,
  opacity = 1,
}) => {
  const mat = useMemo(() => {
    if (glossy) {
      return new THREE.MeshStandardMaterial({ color, map: map ?? null, roughness: 0.15, metalness: 0.1, emissive: emissive ?? "#000", emissiveIntensity, transparent, opacity });
    }
    return new THREE.MeshToonMaterial({ color, map: map ?? null, gradientMap: getRamp(), emissive: emissive ?? "#000", emissiveIntensity, transparent, opacity });
  }, [color, map, glossy, emissive, emissiveIntensity, transparent, opacity]);
  const s = typeof scale === "number" ? ([scale, scale, scale] as V3) : scale;
  return (
    <group position={position} rotation={rotation} scale={s}>
      <mesh geometry={geo} material={mat} />
      {outline > 0 && <mesh geometry={geo} material={getOutline(outline)} />}
    </group>
  );
};
