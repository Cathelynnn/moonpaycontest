import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** A tilted ring of glowing particles orbiting the moon. */
export function OrbitRing({ count = 2600, inner = 3.1, outer = 4.6 }) {
  const ref = useRef();
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const a = new THREE.Color('#b9aefc');
    const b = new THREE.Color('#5ee7c8');
    for (let i = 0; i < count; i++) {
      const t = Math.random() * Math.PI * 2;
      const r = inner + Math.pow(Math.random(), 1.8) * (outer - inner);
      pos[i * 3] = Math.cos(t) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.08;
      pos[i * 3 + 2] = Math.sin(t) * r;
      const c = a.clone().lerp(b, Math.random() * 0.5);
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, [count, inner, outer]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.04;
  });

  return (
    <group rotation={[0.42, 0, -0.22]}>
      <points ref={ref} geometry={geometry}>
        <pointsMaterial
          size={0.022}
          vertexColors
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
