import { Easing } from 'remotion';
import { s } from '../timeline';

type V3 = [number, number, number];
export type Shot = {
  f: number;
  cam: V3; // camera position
  look: V3; // look-at target
  rot: V3; // phone rotation (rad)
  pos: V3; // phone position
};

// One continuous, slow camera move (telephoto, fov 22). Every "cut" is a
// dolly or an orbit between keys, eased so nothing ever jerks.
export const FOV = 22;
export const SHOTS: Shot[] = [
  // Prologue: phone far back, turned away, only its edge catching light
  { f: 0, cam: [0.9, 0.5, 21], look: [0, -0.2, 0], rot: [0.12, 2.55, 0.1], pos: [0, 0, -3] },
  { f: s(3), cam: [1.6, 0.7, 17.5], look: [0, -0.3, 0], rot: [0.08, 1.75, 0.05], pos: [0, 0, -0.8] },
  // Reveal: orbit round to the front as the screen wakes
  { f: s(5.6), cam: [0.9, 0.45, 15.2], look: [0, -0.45, 0], rot: [0.03, 0.32, -0.02], pos: [0, 0, 0] },
  { f: s(8.0), cam: [0.35, 0.15, 14.2], look: [0, -0.55, 0], rot: [0, -0.1, 0], pos: [0, 0, 0] },
  // Buy: push in on amount + keypad
  { f: s(9.4), cam: [0.3, 0.8, 10.6], look: [0, 0.62, 0], rot: [0, -0.07, 0], pos: [0, 0, 0] },
  { f: s(12.6), cam: [-0.25, 0.6, 9.9], look: [0, 0.55, 0], rot: [0, 0.05, 0], pos: [0, 0, 0] },
  // Confirm: slow tracking move along the titanium edge
  { f: s(14.4), cam: [2.6, 0.9, 10.5], look: [0.1, 0.1, 0], rot: [0, -0.32, 0], pos: [0, 0, 0] },
  { f: s(16.6), cam: [1.4, 0.3, 12.2], look: [0, -0.3, 0], rot: [0, -0.18, 0], pos: [0, 0, 0] },
  // Swap
  { f: s(18.4), cam: [-0.7, 0.2, 12.4], look: [0, -0.4, 0], rot: [0, 0.1, 0], pos: [0, 0, 0] },
  { f: s(20.2), cam: [-0.3, 0.05, 13.0], look: [0, -0.45, 0], rot: [0, 0.05, 0], pos: [0, 0, 0] },
  // MoonTags: orbit left, phone turns to show its titanium side
  { f: s(22.0), cam: [-2.6, 0.8, 13.8], look: [-0.55, -0.3, 0], rot: [0.04, 0.5, 0.02], pos: [0.7, 0, 0] },
  { f: s(24.8), cam: [-2.0, 0.5, 14.8], look: [-0.55, -0.3, 0], rot: [0.03, 0.72, 0.02], pos: [0.7, 0, 0] },
  // Logo: phone recedes edge-on into the dark
  { f: s(26.6), cam: [0, 0.3, 18], look: [0, 0, 0], rot: [0.02, 1.62, 0], pos: [0, 0.3, -6] },
  { f: s(30), cam: [0, 0.3, 19], look: [0, 0, 0], rot: [0.02, 1.95, 0], pos: [0, 0.4, -11] },
];

const ease = Easing.bezier(0.45, 0, 0.25, 1);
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
        rot: lerp3(a.rot, b.rot, t),
        pos: lerp3(a.pos, b.pos, t),
      };
    }
  }
  return k[k.length - 1];
}
