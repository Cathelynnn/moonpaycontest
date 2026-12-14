import React, { useMemo } from "react";
import * as THREE from "three";
import { G } from "./geo";
import { Pose } from "./pose";
import { Part } from "./toon";
import { useTextures } from "./useTextures";

const SKIN = "#F3CDBD";
const HAIR = "#6C5A8F";
const OLIVE = "#4D5C24";
const ORANGE = "#FF7A1F";
const BLACK = "#1B1A20";
const WHITE = "#F4F4F2";

// Spiky lavender hair: cones radiating from the back and sides of the head.
const hairSpikes = (() => {
  const s: { p: [number, number, number]; r: [number, number, number]; len: number; w: number }[] = [];
  let k = 0;
  for (let row = 0; row < 3; row++) {
    const y = 0.18 - row * 0.2;
    const count = 9 + row * 2;
    const spread = 0.62 + row * 0.04; // fraction of PI each side of the back
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * spread + (i / (count - 1)) * Math.PI * spread * 2; // 0 = back of head
      const jitter = Math.sin(k * 12.9898) * 0.5 + 0.5;
      k++;
      const x = Math.sin(a) * 0.5;
      const z = -Math.cos(a) * 0.5;
      const out = new THREE.Vector3(x, -0.45 - row * 0.3, z).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), out);
      const e = new THREE.Euler().setFromQuaternion(q);
      s.push({ p: [x, y, z], r: [e.x, e.y, e.z], len: 0.38 + jitter * 0.18 + row * 0.06, w: 0.24 + jitter * 0.06 });
    }
  }
  return s;
})();

// short bangs above the sunglasses
const fringe = [-0.3, -0.15, 0.0, 0.15, 0.3].map((x, i) => ({
  x,
  len: 0.16 + ((i * 37) % 3) * 0.03,
  rz: x * 0.7,
}));

export const Donny: React.FC<{ pose: Pose; position?: [number, number, number]; scale?: number; lens?: string }> = ({ pose, position = [0, 0, 0], scale = 1, lens }) => {
  const tex = useTextures();
  const upperArm = useMemo(() => G.capsule(0.085, 0.32), []);
  const foreArm = useMemo(() => G.capsule(0.078, 0.28), []);
  const thigh = useMemo(() => G.taper(0.19, 0.2, 0.55), []);
  const shin = useMemo(() => G.taper(0.2, 0.23, 0.6), []);
  const torso = useMemo(() => G.taper(0.34, 0.4, 0.78), []);
  if (!tex) return null;

  const arm = (side: 1 | -1) => {
    const out = side === 1 ? pose.lOut : pose.rOut;
    const fwd = side === 1 ? pose.lFwd : pose.rFwd;
    const elbow = side === 1 ? pose.lElbow : pose.rElbow;
    return (
      <group position={[side * 0.39, 0.72, 0]} rotation={[-fwd, 0, side * out]}>
        <Part geo={upperArm} color={SKIN} position={[0, -0.2, 0]} />
        <group position={[0, -0.42, 0]} rotation={[-elbow, 0, 0]}>
          <Part geo={foreArm} color={SKIN} position={[0, -0.18, 0]} />
          <Part geo={G.sphere} color={SKIN} position={[0, -0.4, 0.01]} scale={[0.1, 0.12, 0.08]} />
        </group>
      </group>
    );
  };

  const leg = (side: 1 | -1) => {
    const hip = side === 1 ? pose.lHip : pose.rHip;
    const knee = side === 1 ? pose.lKnee : pose.rKnee;
    return (
      <group position={[side * 0.21, 0, 0]} rotation={[-hip, 0, side * 0.02]}>
        <Part geo={thigh} color={BLACK} position={[0, -0.27, 0]} />
        {/* cargo pocket */}
        <Part geo={G.box} color="#26252c" position={[side * 0.2, -0.36, 0.02]} scale={[0.07, 0.24, 0.22]} />
        {side === 1 && <Part geo={G.box} color={ORANGE} position={[0.24, -0.33, 0.02]} scale={[0.02, 0.05, 0.08]} outline={0} />}
        <group position={[0, -0.55, 0]} rotation={[knee, 0, 0]}>
          <Part geo={shin} color={BLACK} position={[0, -0.3, 0]} />
          {/* sneaker */}
          <group position={[0, -0.66, 0.08]}>
            <Part geo={G.box} color={BLACK} position={[0, 0.06, 0]} scale={[0.3, 0.18, 0.5]} />
            <Part geo={G.box} color={ORANGE} position={[0, 0.07, 0.05]} scale={[0.31, 0.12, 0.28]} outline={0} />
            <Part geo={G.box} color={WHITE} position={[0, -0.06, 0.01]} scale={[0.32, 0.08, 0.53]} />
          </group>
        </group>
      </group>
    );
  };

  return (
    <group position={position} scale={scale} rotation={[0, pose.turn, 0]}>
      {/* hips */}
      <group position={[0, 1.27 + pose.bob, 0]}>
        <Part geo={G.cyl} color={BLACK} scale={[0.42, 0.24, 0.32]} />
        {/* chain */}
        <Part geo={G.thinTorus} color={ORANGE} position={[0.33, -0.15, 0.15]} rotation={[0.2, 1.2, 0]} scale={0.13} outline={0} />
        {leg(1)}
        {leg(-1)}
        {/* spine */}
        <group position={[0, 0.08, 0]} rotation={[pose.lean, 0, pose.tilt]}>
          <Part geo={torso} map={tex.tank} color="#ffffff" position={[0, 0.42, 0]} rotation={[0, Math.PI, 0]} scale={[1, 1, 0.8]} />
          {arm(1)}
          {arm(-1)}
          <Part geo={G.cyl} color={SKIN} position={[0, 0.86, 0]} scale={[0.1, 0.16, 0.1]} />
          {/* head */}
          <group position={[0, 1.42, 0]} rotation={[pose.headX, pose.headY, pose.headZ]}>
            <Part geo={G.sphere} color={SKIN} scale={[0.58, 0.56, 0.54]} />
            {/* hair */}
            {hairSpikes.map((h, i) => (
              <Part key={i} geo={G.cone} color={HAIR} position={h.p} rotation={h.r} scale={[h.w, h.len, h.w * 0.7]} outline={0.012} />
            ))}
            <Part geo={G.sphere} color={HAIR} position={[0, 0.06, -0.1]} scale={[0.64, 0.58, 0.56]} />
            {fringe.map((f, i) => (
              <Part key={i} geo={G.cone} color={HAIR} position={[f.x, 0.25, 0.44]} rotation={[Math.PI + 0.5, 0, f.rz]} scale={[0.11, f.len, 0.05]} outline={0.01} />
            ))}
            {/* sunglasses */}
            {[-1, 1].map((s) => (
              <group key={s} position={[s * 0.2, -0.02, 0.57]} rotation={[0, s * 0.25, 0]}>
                <Part geo={G.torus} color={WHITE} scale={[0.16, 0.14, 0.4]} outline={0.008} />
                <Part geo={G.disc} color={lens ?? "#0c0c12"} glossy position={[0, 0, 0.0]} scale={[0.155, 0.135, 1]} outline={0} emissive={lens} emissiveIntensity={lens ? 0.8 : 0} />
                <Part geo={G.disc} color="#ffffff" position={[-0.05, 0.05, 0.01]} scale={[0.03, 0.025, 1]} outline={0} transparent opacity={0.6} />
              </group>
            ))}
            <Part geo={G.box} color={WHITE} position={[0, 0.01, 0.6]} scale={[0.1, 0.035, 0.04]} outline={0} />
            {/* mouth */}
            <Part geo={G.box} color="#2b1b1b" position={[0, -0.27, 0.5]} scale={[0.07, 0.02 + pose.mouth * 0.07, 0.03]} outline={0} />
            {/* cap */}
            <group position={[0, 0.27, -0.02]} rotation={[-0.12, 0, 0]}>
              <Part geo={G.hemi} color={OLIVE} position={[0, 0.06, 0]} scale={[0.66, 0.5, 0.65]} />
              <Part geo={G.thinTorus} color={ORANGE} position={[0, 0.06, 0]} rotation={[0, Math.PI / 2 + 0.5, 0]} scale={[0.66, 0.5, 0.66]} outline={0} />
              <Part geo={G.sphere} color={OLIVE} position={[0, 0.56, 0]} scale={0.07} />
              <Part geo={G.cylOpen} map={tex.capBand} color="#ffffff" rotation={[0, Math.PI, 0]} scale={[0.675, 0.17, 0.665]} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
