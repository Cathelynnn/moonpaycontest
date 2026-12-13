import { Easing } from 'remotion';
import { s } from '../timeline';

type V3 = [number, number, number];
export type Shot = {
  f: number;
  cam: V3; // camera position
  look: V3; // look-at target
  fov: number;
  rot: V3; // phone rotation (rad)
  pos: V3; // phone position
};

// Keyframes for one continuous camera move. Between keys we ease, so every
// cut is really a seamless dolly / orbit.
export const SHOTS: Shot[] = [
  { f: 0, cam: [0, 0.2, 9.5], look: [0, 0, 0], fov: 30, rot: [0.1, Math.PI * 1.15, 0.05], pos: [0, -0.15, -2.5] },
  { f: s(3), cam: [0.9, 0.35, 6.6], look: [0, 0, 0], fov: 30, rot: [0.08, Math.PI * 0.95, 0.04], pos: [0, 0, -0.6] },
  { f: s(5.4), cam: [0.5, 0.25, 5.9], look: [0, 0, 0], fov: 30, rot: [0.04, Math.PI * 0.28, -0.02], pos: [0, 0, 0] },
  { f: s(7.6), cam: [0.25, 0.05, 5.2], look: [0, 0.02, 0], fov: 30, rot: [0.02, -0.1, 0], pos: [0, 0, 0] },
  // Macro on the amount + keypad
  { f: s(9.2), cam: [0.12, -0.05, 2.35], look: [0, 0.08, 0], fov: 30, rot: [0, -0.06, 0], pos: [0, 0, 0] },
  { f: s(12.6), cam: [-0.08, -0.18, 2.05], look: [0, -0.12, 0], fov: 30, rot: [0, 0.04, 0], pos: [0, 0, 0] },
  // Tracking shot along the titanium edge
  { f: s(14.4), cam: [1.15, 0.45, 1.15], look: [0.3, 0.2, 0], fov: 30, rot: [0, -0.55, 0], pos: [0, 0, 0] },
  { f: s(16.0), cam: [0.75, -0.1, 3.4], look: [0.05, 0, 0], fov: 30, rot: [0, -0.22, 0], pos: [0, 0, 0] },
  { f: s(18.6), cam: [0.2, -0.05, 3.9], look: [0, 0, 0], fov: 30, rot: [0, -0.08, 0], pos: [0, 0, 0] },
  // Orbit for Send / MoonTags
  { f: s(20.4), cam: [-1.3, 0.35, 4.7], look: [0.15, 0.05, 0], fov: 30, rot: [0.02, 0.32, 0], pos: [-0.1, 0, 0] },
  { f: s(24.2), cam: [-0.7, 0.15, 5.4], look: [0.25, 0, 0], fov: 30, rot: [0.02, 0.22, 0], pos: [-0.1, 0, 0] },
  // Pull back, phone turns edge-on and recedes for the logo
  { f: s(26.4), cam: [0, 0.1, 8.5], look: [0, 0, 0], fov: 30, rot: [0, Math.PI * 0.5, 0], pos: [0, 0.1, -2.2] },
  { f: s(30), cam: [0, 0.1, 10], look: [0, 0, 0], fov: 30, rot: [0, Math.PI * 0.62, 0], pos: [0, 0.2, -5] },
];

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function shotAt(frame: number): Omit<Shot, 'f'> {
  const k = SHOTS;
  if (frame <= k[0].f) return k[0];
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i];
    const b = k[i + 1];
    if (frame <= b.f) {
      const t = ease((frame - a.f) / (b.f - a.f));
      return {
        cam: lerp3(a.cam, b.cam, t),
        look: lerp3(a.look, b.look, t),
        fov: lerp(a.fov, b.fov, t),
        rot: lerp3(a.rot, b.rot, t),
        pos: lerp3(a.pos, b.pos, t),
      };
    }
  }
  return k[k.length - 1];
}
