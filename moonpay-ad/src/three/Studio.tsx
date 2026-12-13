import { useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';
import * as THREE from 'three';

// Builds a studio reflection environment (soft boxes and strip lights) in code
// and prefilters it, so titanium and glass have something beautiful to
// reflect. No HDR files are downloaded.
export const Studio: React.FC = () => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const env = new THREE.Scene();
    env.background = new THREE.Color('#000000');
    const panel = (w: number, h: number, color: [number, number, number], pos: [number, number, number], look: [number, number, number] = [0, 0, 0]) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(...color), side: THREE.DoubleSide }),
      );
      m.position.set(...pos);
      m.lookAt(...look);
      env.add(m);
    };
    panel(9, 2.2, [3.2, 3.1, 2.9], [0, 7, 1]); // top soft box
    panel(1.2, 12, [4.2, 3.6, 2.7], [-6, 0.5, 2]); // warm champagne strip, left
    panel(0.8, 12, [2.8, 3.0, 3.4], [6, 0.5, 1]); // cool strip, right
    panel(0.5, 10, [3.0, 2.8, 2.4], [3.5, 0, -6]);
    panel(0.5, 10, [2.4, 2.2, 2.0], [-3.5, 0, -6]); // back rim strip
    panel(6, 4, [0.35, 0.08, 0.8], [0, -3, -7]); // deep MoonPay violet bounce, low behind
    panel(12, 6, [0.12, 0.12, 0.13], [0, 0, 9]); // faint front fill
    const pmrem = new THREE.PMREMGenerator(gl);
    const rt = pmrem.fromScene(env, 0.03);
    scene.environment = rt.texture;
    return () => {
      rt.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
};
