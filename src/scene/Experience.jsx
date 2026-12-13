import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { Moon } from './Moon';
import { Coins } from './Coins';
import { OrbitRing } from './OrbitRing';
import { Lights } from './Lights';
import { CameraRig } from './CameraRig';

const isSmallScreen = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches;

export default function Experience() {
  const [small] = useState(isSmallScreen);
  const [dpr, setDpr] = useState(small ? 1.25 : 1.75);

  return (
    <Canvas
      className="scene-canvas"
      shadows="percentage"
      eventSource={document.getElementById('root')}
      eventPrefix="client"
      dpr={dpr}
      camera={{ fov: 35, near: 0.1, far: 200, position: [0, 3, 24] }}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      onCreated={({ gl }) => gl.setClearColor('#05040a')}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(small ? 1.5 : 2)} />
      <AdaptiveDpr pixelated={false} />
      <fog attach="fog" args={['#05040a', 14, 40]} />

      <Suspense fallback={null}>
        <Lights shadowSize={small ? 1024 : 2048} />
        <Moon detail={small ? 96 : 160} />
        <Coins />
        <OrbitRing count={small ? 1400 : 2600} />
        <Stars radius={60} depth={40} count={small ? 2500 : 5000} factor={3.2} saturation={0.4} fade speed={0.4} />
        <Sparkles count={small ? 40 : 80} scale={[12, 7, 8]} size={2.2} speed={0.25} color="#cfc6ff" opacity={0.6} />
      </Suspense>

      <CameraRig />
    </Canvas>
  );
}
