import React, { useMemo } from "react";
import * as THREE from "three";
import { G } from "./geo";
import { Pose } from "./pose";
import { Part } from "./toon";
import { useTextures } from "./useTextures";

const GREEN = "#55E312";
const PURPLE = "#9B3BFF";
const DEEP = "#6A22C9";
const BLACK = "#17151d";
const WHITE = "#F2F0F6";

export const Noah: React.FC<{ pose: Pose; position?: [number, number, number]; scale?: number; badgeGlow?: number }> = ({
  pose,
  position = [0, 0, 0],
  scale = 1,
  badgeGlow = 0,
}) => {
  const tex = useTextures();
  const upperArm = useMemo(() => G.capsule(0.09, 0.3), []);
  const foreArm = useMemo(() => G.capsule(0.085, 0.26), []);
  const thigh = useMemo(() => G.taper(0.17, 0.18, 0.5), []);
  const shin = useMemo(() => G.taper(0.18, 0.2, 0.5), []);
  const torso = useMemo(() => G.taper(0.33, 0.38, 0.72), []);
  const antenna = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.12, 0.25, 0),
      new THREE.Vector3(0.05, 0.5, 0.02),
      new THREE.Vector3(-0.12, 0.62, 0.04),
    ]);
    return new THREE.TubeGeometry(c, 32, 0.045, 12, false);
  }, []);
  if (!tex) return null;

  const arm = (side: 1 | -1) => {
    const out = side === 1 ? pose.lOut : pose.rOut;
    const fwd = side === 1 ? pose.lFwd : pose.rFwd;
    const elbow = side === 1 ? pose.lElbow : pose.rElbow;
    return (
      <group position={[side * 0.37, 0.68, 0]} rotation={[-fwd, 0, side * out]}>
        <Part geo={upperArm} color={BLACK} position={[0, -0.2, 0]} />
        <Part geo={G.torus} color={GREEN} position={[0, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.1, 0.1, 0.5]} outline={0.008} />
        <group position={[0, -0.4, 0]} rotation={[-elbow, 0, 0]}>
          <Part geo={foreArm} color={BLACK} position={[0, -0.16, 0]} />
          <Part geo={G.torus} color={GREEN} position={[0, -0.24, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.095, 0.095, 0.6]} outline={0.008} />
          <Part geo={G.sphere} color={GREEN} position={[0, -0.38, 0.01]} scale={[0.11, 0.12, 0.09]} />
        </group>
      </group>
    );
  };

  const leg = (side: 1 | -1) => {
    const hip = side === 1 ? pose.lHip : pose.rHip;
    const knee = side === 1 ? pose.lKnee : pose.rKnee;
    return (
      <group position={[side * 0.19, 0, 0]} rotation={[-hip, 0, side * 0.03]}>
        <Part geo={thigh} map={tex.pants} color="#ffffff" position={[0, -0.25, 0]} rotation={[0, side === 1 ? 0 : Math.PI, 0]} />
        <group position={[0, -0.5, 0]} rotation={[knee, 0, 0]}>
          <Part geo={G.torus} color={GREEN} rotation={[Math.PI / 2, 0, 0]} scale={[0.19, 0.19, 0.7]} />
          <Part geo={shin} color={BLACK} position={[0, -0.26, 0]} />
          <Part geo={G.torus} color={GREEN} position={[0, -0.42, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.21, 0.21, 0.8]} />
          <group position={[0, -0.6, 0.07]}>
            <Part geo={G.box} color={DEEP} position={[0, 0.07, 0]} scale={[0.3, 0.2, 0.48]} />
            <Part geo={G.box} color="#D24BFF" position={[0, 0.1, 0.12]} scale={[0.26, 0.1, 0.2]} outline={0} />
            <Part geo={G.box} color={BLACK} position={[0, 0.0, 0]} scale={[0.31, 0.07, 0.5]} outline={0} />
            <Part geo={G.box} color={WHITE} position={[0, -0.06, 0.01]} scale={[0.32, 0.07, 0.52]} />
          </group>
        </group>
      </group>
    );
  };

  const eye = (side: 1 | -1) => (
    <group position={[side * 0.24, -0.04, 0.5]} rotation={[0, side * 0.35, side * -0.22]} scale={[1, Math.max(0.08, 1 - pose.blink), 1]}>
      <Part geo={G.sphere} color={PURPLE} glossy scale={[0.155, 0.17, 0.07]} outline={0.012} />
      <Part geo={G.sphere} color="#14051f" glossy position={[side * -0.01, -0.01, 0.03]} scale={[0.085, 0.1, 0.05]} outline={0} />
      <Part geo={G.sphere} color="#ffffff" position={[-0.05, 0.06, 0.065]} scale={[0.035, 0.035, 0.01]} outline={0} />
    </group>
  );

  const ear = (side: 1 | -1) => (
    <group position={[side * 0.58, 0.22, -0.08]} rotation={[0, side * -0.45, side * -0.95]}>
      <Part geo={G.sphere} color={GREEN} scale={[0.26, 0.5, 0.12]} />
      <Part geo={G.sphere} color={DEEP} position={[side * -0.02, -0.04, 0.07]} scale={[0.14, 0.3, 0.06]} outline={0} />
      {[0.25, 0.05, -0.15, -0.33].map((y, i) => (
        <Part key={i} geo={G.cone} color={GREEN} position={[side * 0.22, y, 0]} rotation={[0, 0, side * -1.7]} scale={[0.07, 0.18, 0.05]} outline={0.01} />
      ))}
      <Part geo={G.sphere} color="#10100f" position={[side * 0.12, 0.3, 0.08]} scale={[0.045, 0.06, 0.02]} outline={0} />
      {/* antenna */}
      <group position={[side * 0.04, 0.36, 0]} scale={[side, 1, 1]} rotation={[0, 0, 0.15]}>
        <mesh geometry={antenna}>
          <meshToonMaterial color={GREEN} />
        </mesh>
        <Part geo={G.sphere} color={PURPLE} glossy position={[-0.14, 0.66, 0.04]} scale={0.12} emissive={PURPLE} emissiveIntensity={0.25} />
      </group>
    </group>
  );

  return (
    <group position={position} scale={scale} rotation={[0, pose.turn, 0]}>
      <group position={[0, 1.12 + pose.bob, 0]}>
        <Part geo={G.cyl} color={BLACK} scale={[0.38, 0.22, 0.3]} />
        {leg(1)}
        {leg(-1)}
        <group position={[0, 0.06, 0]} rotation={[pose.lean, 0, pose.tilt]}>
          <Part geo={torso} map={tex.hoodie} color="#ffffff" position={[0, 0.38, 0]} rotation={[0, Math.PI, 0]} scale={[1, 1, 0.85]} />
          {/* chest badge */}
          <Part geo={G.plane} map={tex.badge} color="#ffffff" position={[0, 0.56, 0.33]} rotation={[-0.08, 0, 0]} scale={0.24} outline={0} transparent emissive={GREEN} emissiveIntensity={badgeGlow * 0.6} />
          {/* hood */}
          <Part geo={G.torus} color={PURPLE} position={[0, 0.76, -0.02]} rotation={[Math.PI / 2 - 0.15, 0, 0]} scale={[0.3, 0.26, 0.9]} />
          {arm(1)}
          {arm(-1)}
          {/* head */}
          <group position={[0, 1.36, 0]} rotation={[pose.headX, pose.headY, pose.headZ]}>
            <Part geo={G.sphere} color={GREEN} scale={[0.6, 0.56, 0.55]} />
            {/* cheek tufts */}
            {[-1, 1].map((s) => (
              <Part key={s} geo={G.cone} color={GREEN} position={[s * 0.5, -0.22, 0.12]} rotation={[0, 0, s * -2.2]} scale={[0.1, 0.22, 0.08]} outline={0.01} />
            ))}
            {/* top tuft */}
            {[-0.1, 0, 0.1].map((x, i) => (
              <Part key={i} geo={G.cone} color={GREEN} position={[x, 0.55, 0.1]} rotation={[0.4, 0, x * -3]} scale={[0.06, 0.18, 0.05]} outline={0.01} />
            ))}
            {ear(1)}
            {ear(-1)}
            {eye(1)}
            {eye(-1)}
            {/* forehead badge */}
            <Part geo={G.plane} map={tex.badge} color="#ffffff" position={[0, 0.3, 0.49]} rotation={[-0.55, 0, 0]} scale={0.2} outline={0} transparent emissive={GREEN} emissiveIntensity={badgeGlow * 0.6} />
            {/* mouth */}
            <Part geo={G.box} color="#1d3a0c" position={[0, -0.3, 0.49]} rotation={[-0.4, 0, 0]} scale={[0.07, 0.015 + pose.mouth * 0.06, 0.02]} outline={0} />
          </group>
        </group>
      </group>
    </group>
  );
};
