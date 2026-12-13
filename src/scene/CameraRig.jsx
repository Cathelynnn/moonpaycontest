import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { rig } from './rig';

const desired = new THREE.Vector3();
const lookTarget = new THREE.Vector3();

/**
 * Eases the camera towards the GSAP-driven `rig` values every frame,
 * adds subtle pointer parallax, and frames the subject with a projection
 * offset so it sits beside the copy instead of underneath it.
 */
export function CameraRig() {
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3(rig.tx, rig.ty, rig.tz));
  const shift = useRef(rig.shift);
  const lift = useRef(0);

  useFrame((state, delta) => {
    const aspect = size.width / size.height;
    const portrait = aspect < 0.85;
    // Portrait: subject centred in the upper part of the screen, camera pulled back.
    const zScale = portrait ? THREE.MathUtils.clamp(2.3 - aspect, 1.35, 1.9) : 1;
    const parallax = portrait ? 0.15 : 0.5;
    const intro = rig.intro;

    desired.set(
      rig.px + state.pointer.x * parallax,
      rig.py + state.pointer.y * parallax * 0.5 + intro * 3,
      rig.pz * zScale + intro * 16,
    );
    lookTarget.set(rig.tx, rig.ty, rig.tz);

    const k = 1 - Math.exp(-3.2 * delta);
    camera.position.lerp(desired, k);
    look.current.lerp(lookTarget, k);
    camera.lookAt(look.current);

    // Screen-space framing
    shift.current = THREE.MathUtils.damp(shift.current, portrait ? 0 : rig.shift, 3.2, delta);
    lift.current = THREE.MathUtils.damp(lift.current, portrait ? 0.32 : 0, 3.2, delta);
    const w = size.width;
    const h = size.height;
    camera.setViewOffset(w, h, -shift.current * w, lift.current * h, w, h);
  });

  return null;
}
