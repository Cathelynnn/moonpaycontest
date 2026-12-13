import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { rig } from './rig';

/**
 * Cinematic three-point lighting:
 * - warm key "sun" that casts soft shadows and sweeps with scroll
 * - cool violet rim light from behind
 * - faint teal fill
 * plus a procedural studio environment (no HDR download) for metal reflections.
 */
export function Lights({ shadowSize = 2048 }) {
  const sun = useRef();
  const angle = useRef(rig.sun);

  useFrame((_, delta) => {
    angle.current = THREE.MathUtils.damp(angle.current, rig.sun, 2, delta);
    const a = angle.current;
    sun.current?.position.set(Math.cos(a) * 8, 3.6, Math.sin(a) * 8);
  });

  return (
    <>
      <ambientLight intensity={0.06} />
      <directionalLight
        ref={sun}
        position={[6, 3.6, 5]}
        intensity={3.4}
        color="#fff1dc"
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <pointLight position={[-6, 2.5, -5]} intensity={90} color="#8b7cf6" distance={20} decay={2} />
      <pointLight position={[4, -4, 3]} intensity={18} color="#5ee7c8" distance={14} decay={2} />

      <Environment resolution={256} frames={1} environmentIntensity={1}>
        <Lightformer form="rect" intensity={4} color="#fff3e0" position={[5, 3, 4]} scale={[6, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.5} color="#8b7cf6" position={[-6, 1, -3]} scale={[4, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.5} color="#5ee7c8" position={[0, -5, 2]} scale={3} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1} color="#ffffff" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
      </Environment>
    </>
  );
}
