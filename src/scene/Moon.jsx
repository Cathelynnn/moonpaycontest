import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createMoonTextures } from './textures';
import { rig } from './rig';

const atmosphereShader = {
  uniforms: {
    uColor: { value: new THREE.Color('#8b7cf6') },
    uPower: { value: 4.0 },
  },
  vertexShader: /* glsl */ `
    varying vec3 vNormal;
    varying vec3 vView;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vNormal = normalize(normalMatrix * normal);
      vView = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uColor;
    uniform float uPower;
    varying vec3 vNormal;
    varying vec3 vView;
    void main() {
      float rim = 1.0 - max(dot(vNormal, vView), 0.0);
      float a = pow(rim, uPower);
      gl_FragColor = vec4(uColor * a * 1.4, a);
    }
  `,
};

export function Moon({ radius = 2.2, detail = 128 }) {
  const group = useRef();
  const { map, bumpMap } = useMemo(() => createMoonTextures(1024), []);

  useFrame((_, delta) => {
    if (!group.current) return;
    // Scroll-driven rotation plus a slow idle spin
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      rig.moon + performance.now() * 0.00002,
      2.5,
      delta,
    );
  });

  return (
    <group>
      <group ref={group} rotation={[0.18, 0, -0.08]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[radius, detail, detail]} />
          <meshStandardMaterial map={map} bumpMap={bumpMap} bumpScale={1.1} roughness={0.96} metalness={0} />
        </mesh>
      </group>
      {/* Fresnel atmosphere glow */}
      <mesh scale={1.025}>
        <sphereGeometry args={[radius, 64, 64]} />
        <shaderMaterial
          args={[atmosphereShader]}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.FrontSide}
        />
      </mesh>
    </group>
  );
}
