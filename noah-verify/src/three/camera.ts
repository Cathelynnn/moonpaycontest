import { Easing, interpolate } from "remotion";

export type V3 = [number, number, number];
export type Shot = { pos: V3; target: V3; fov: number; roll: number };
export type ShotKey = { f: number; pos: V3; target: V3; fov?: number; roll?: number; ease?: (t: number) => number };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// Camera path through keyframes; each segment eases from one key to the next.
export const shot = (frame: number, keys: ShotKey[]): Shot => {
  const at = (k: ShotKey): Shot => ({ pos: k.pos, target: k.target, fov: k.fov ?? 30, roll: k.roll ?? 0 });
  if (frame <= keys[0].f) return at(keys[0]);
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame < b.f) {
      const t = interpolate(frame, [a.f, b.f], [0, 1], { easing: b.ease ?? Easing.inOut(Easing.cubic) });
      const A = at(a);
      const B = at(b);
      return { pos: lerp3(A.pos, B.pos, t), target: lerp3(A.target, B.target, t), fov: lerp(A.fov, B.fov, t), roll: lerp(A.roll, B.roll, t) };
    }
  }
  return at(keys[keys.length - 1]);
};

// Orbit around a point: angle in radians (0 = straight in front), radius, height.
export const orbit = (center: V3, angle: number, radius: number, height: number): V3 => [
  center[0] + Math.sin(angle) * radius,
  height,
  center[2] + Math.cos(angle) * radius,
];

// Handheld drift plus optional impact shake that decays after `hitAt`.
export const handheld = (s: Shot, frame: number, amount = 1, hitAt = -999, hit = 0): Shot => {
  const n = (k: number, sp: number) => Math.sin(frame / sp + k) * 0.6 + Math.sin(frame / (sp * 0.37) + k * 2.1) * 0.4;
  const since = frame - hitAt;
  const impact = since >= 0 && since < 18 ? hit * Math.exp(-since / 5) * Math.sin(since * 2.6) : 0;
  return {
    ...s,
    pos: [s.pos[0] + n(1, 23) * 0.04 * amount + impact * 0.12, s.pos[1] + n(2, 19) * 0.03 * amount + impact * 0.18, s.pos[2]],
    target: [s.target[0] + n(3, 29) * 0.02 * amount, s.target[1] + n(4, 31) * 0.02 * amount + impact * 0.1, s.target[2]],
    roll: s.roll + n(5, 41) * 0.006 * amount + impact * 0.02,
  };
};
