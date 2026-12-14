import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// Shared, cached geometries (created once per bundle).
export const G = {
  sphere: new THREE.SphereGeometry(1, 48, 32),
  hemi: new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 40, 1),
  cylOpen: new THREE.CylinderGeometry(1, 1, 1, 64, 1, true),
  cone: new THREE.ConeGeometry(1, 1, 20),
  torus: new THREE.TorusGeometry(1, 0.12, 16, 48),
  thinTorus: new THREE.TorusGeometry(1, 0.035, 10, 64),
  box: new RoundedBoxGeometry(1, 1, 1, 4, 0.18),
  capsule: (r: number, len: number) => new THREE.CapsuleGeometry(r, len, 8, 20),
  taper: (top: number, bottom: number, h: number) => new THREE.CylinderGeometry(top, bottom, h, 40, 1),
  disc: new THREE.CircleGeometry(1, 48),
  plane: new THREE.PlaneGeometry(1, 1),
};
