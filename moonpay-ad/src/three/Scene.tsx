import { useThree } from '@react-three/fiber';
import { interpolate, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { s } from '../timeline';
import { Atmosphere } from './Atmosphere';
import { FOV, shotAt } from './keys';
import { Phone } from './Phone';
import { Studio } from './Studio';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera, gl } = useThree();
  const shot = shotAt(frame);
  const cam = camera as THREE.PerspectiveCamera;
  if (cam.fov !== FOV) {
    cam.fov = FOV;
    cam.updateProjectionMatrix();
  }
  // Barely-there drift so locked shots still breathe (deterministic, no shake)
  const drift = Math.sin(frame / 50) * 0.03;
  cam.position.set(shot.cam[0] + drift, shot.cam[1] + drift * 0.5, shot.cam[2]);
  cam.lookAt(...shot.look);
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = interpolate(frame, [0, s(2.6), s(3.2), s(25.5), s(27)], [0.5, 0.8, 1.05, 1.05, 0.55], clamp);
  return null;
};

export const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = shotAt(frame);
  // key light swells in on the reveal
  const key = interpolate(frame, [s(2.4), s(4.5)], [0.2, 1], clamp);
  return (
    <>
      <color attach="background" args={['#000000']} />
      <fog attach="fog" args={['#000000', 18, 34]} />
      <Studio />
      <CameraRig />
      <ambientLight intensity={0.04} />
      <spotLight position={[-4, 7, 6]} angle={0.45} penumbra={1} intensity={60 * key} color="#fff3e2" />
      <spotLight position={[5, 2, -4]} angle={0.5} penumbra={1} intensity={45} color="#dcdcff" />
      <pointLight position={[0, -4, -3]} intensity={10} color="#6a1fe0" distance={12} />
      <Phone position={shot.pos} rotation={shot.rot} />
      <Atmosphere />
    </>
  );
};
