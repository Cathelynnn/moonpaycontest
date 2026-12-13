import { Audio } from '@remotion/media';
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, staticFile } from 'remotion';
import { Copy } from './overlay/Copy';
import { Grade } from './overlay/Grade';
import { Logo } from './overlay/Logo';
import { MoonTag } from './overlay/MoonTag';
import { Scene } from './three/Scene';
import { HEIGHT, WIDTH } from './timeline';

export const MoonPayAd: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ filter: 'contrast(1.05) saturate(0.96)' }}>
        <ThreeCanvas width={WIDTH} height={HEIGHT} camera={{ fov: 22, near: 0.1, far: 80, position: [0, 0, 20] }} gl={{ antialias: true }}>
          <Scene />
        </ThreeCanvas>
      </AbsoluteFill>
      <MoonTag />
      <Copy />
      <Logo />
      <Grade />
      <Audio src={staticFile('audio/score.wav')} />
    </AbsoluteFill>
  );
};
