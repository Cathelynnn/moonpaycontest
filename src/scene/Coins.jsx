import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, useCursor } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';
import { createCoinFace } from './textures';

// Generic glyphs only (no third-party logos).
const COINS = [
  { glyph: '₿', from: '#b8731f', to: '#ffd48a', edge: '#d9952e', pos: [2.75, 1.45, 1.7], rot: [0.25, -0.5, 0.1], s: 0.62 },
  { glyph: 'Ξ', from: '#5c6577', to: '#e9edf7', edge: '#a9b2c6', pos: [3.45, 0.05, 0.9], rot: [-0.2, -0.75, -0.15], s: 0.5 },
  { glyph: '$', from: '#1f4fb8', to: '#9cc3ff', edge: '#4d82e0', pos: [2.45, -1.3, 2.0], rot: [0.3, -0.35, 0.2], s: 0.55 },
  { glyph: '◎', from: '#5a2ea6', to: '#7ef0d0', edge: '#8a5ae0', pos: [-2.95, 0.95, 1.3], rot: [-0.15, 0.6, -0.1], s: 0.52 },
  { glyph: '€', from: '#2a7a63', to: '#b7f5df', edge: '#4cae8e', pos: [-2.55, -1.15, 1.9], rot: [0.25, 0.45, 0.15], s: 0.46 },
  { glyph: '@', from: '#7a4bd6', to: '#efe8ff', edge: '#a58bf0', pos: [-1.1, 2.35, 1.4], rot: [0.6, 0.1, 0.05], s: 0.4 },
];

function Coin({ glyph, from, to, edge, pos, rot, s, index }) {
  const ref = useRef();
  const inner = useRef();
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  const materials = useMemo(() => {
    const face = createCoinFace({ glyph, from, to });
    const side = new THREE.MeshStandardMaterial({ color: edge, metalness: 0.9, roughness: 0.25 });
    const cap = new THREE.MeshStandardMaterial({ map: face, metalness: 0.55, roughness: 0.3, emissive: new THREE.Color(edge), emissiveIntensity: 0 });
    return [side, cap, cap];
  }, [glyph, from, to, edge]);

  // Hover glow + scale
  useFrame((_, delta) => {
    if (!inner.current) return;
    const target = hovered ? 1.18 : 1;
    const sc = THREE.MathUtils.damp(inner.current.scale.x, target, 8, delta);
    inner.current.scale.setScalar(sc);
    materials[1].emissiveIntensity = THREE.MathUtils.damp(materials[1].emissiveIntensity, hovered ? 0.35 : 0, 8, delta);
  });

  const flip = (e) => {
    e.stopPropagation();
    gsap.to(inner.current.rotation, {
      y: inner.current.rotation.y + Math.PI * 2,
      duration: 1.1,
      ease: 'power3.out',
    });
  };

  return (
    <Float speed={1.2 + index * 0.15} rotationIntensity={0.35} floatIntensity={0.6} floatingRange={[-0.12, 0.12]}>
      <group ref={ref} position={pos} rotation={rot} scale={s}>
        <group ref={inner}>
          <mesh
            castShadow
            receiveShadow
            rotation={[Math.PI / 2, 0, 0]}
            material={materials}
            onPointerOver={(e) => (e.stopPropagation(), setHovered(true))}
            onPointerOut={() => setHovered(false)}
            onClick={flip}
          >
            <cylinderGeometry args={[1, 1, 0.14, 72, 1]} />
          </mesh>
          {/* Milled rim */}
          <mesh castShadow rotation={[0, 0, 0]}>
            <torusGeometry args={[1, 0.07, 16, 72]} />
            <meshStandardMaterial color={edge} metalness={1} roughness={0.2} />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

export function Coins() {
  return (
    <group>
      {COINS.map((c, i) => (
        <Coin key={c.glyph} index={i} {...c} />
      ))}
    </group>
  );
}
