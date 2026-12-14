import { Easing, interpolate } from "remotion";

// Joint angles in radians. Arms: "out" raises sideways, "fwd" raises toward camera,
// "elbow" bends the forearm forward, "twist" rolls the forearm.
export type Pose = {
  bob: number; // hips up/down (world units)
  lean: number; // spine forward/back
  tilt: number; // spine side
  turn: number; // whole body yaw
  headX: number;
  headY: number;
  headZ: number;
  lOut: number;
  lFwd: number;
  lElbow: number;
  rOut: number;
  rFwd: number;
  rElbow: number;
  lHip: number;
  lKnee: number;
  rHip: number;
  rKnee: number;
  blink: number; // 0 open, 1 closed
  mouth: number; // 0 closed, 1 open
};

export const REST: Pose = {
  bob: 0, lean: 0, tilt: 0, turn: 0,
  headX: 0, headY: 0, headZ: 0,
  lOut: 0.12, lFwd: 0.05, lElbow: 0.25,
  rOut: 0.12, rFwd: 0.05, rElbow: 0.25,
  lHip: 0, lKnee: 0, rHip: 0, rKnee: 0,
  blink: 0, mouth: 0,
};

// A small library of reusable poses (partial: missing joints fall back to REST).
export const POSES = {
  rest: {},
  tpose: { lOut: 1.55, rOut: 1.55, lElbow: 0, rElbow: 0, lFwd: 0, rFwd: 0 },
  // character's right arm points to the viewer's left
  pointLeft: { rOut: 1.35, rFwd: 0.35, rElbow: 0.1, headY: 0.35, tilt: -0.04 },
  // character's left arm points to the viewer's right
  pointRight: { lOut: 1.35, lFwd: 0.35, lElbow: 0.1, headY: -0.35, tilt: 0.04 },
  stop: { rOut: 0.35, rFwd: 1.35, rElbow: 1.25, lean: 0.05 },
  wave: { lOut: 2.5, lElbow: 0.5, headZ: -0.08 },
  thumbsUp: { rOut: 0.3, rFwd: 1.0, rElbow: 1.5, headZ: 0.08 },
  press: { lOut: 0.55, lFwd: 1.25, lElbow: 0.2, lean: 0.08, headX: 0.15 },
  shock: { lOut: 0.7, rOut: 0.7, lElbow: 1.9, rElbow: 1.9, lFwd: 0.4, rFwd: 0.4, lean: -0.08, headX: -0.1, mouth: 1 },
  think: { rOut: 0.2, rFwd: 0.9, rElbow: 2.3, lOut: 0.25, lFwd: 0.6, lElbow: 1.6, headZ: 0.12, headX: 0.08 },
  hype: { lOut: 2.6, rOut: 2.6, lElbow: 0.3, rElbow: 0.3, bob: 0.08, mouth: 0.8 },
  crouch: { bob: -0.18, lHip: 0.5, rHip: 0.5, lKnee: 0.9, rKnee: 0.9, lean: 0.15 },
} satisfies Record<string, Partial<Pose>>;

export type PoseName = keyof typeof POSES;
export const full = (p: Partial<Pose>): Pose => ({ ...REST, ...p });

const KEYS = Object.keys(REST) as (keyof Pose)[];

export const mix = (a: Pose, b: Pose, t: number): Pose => {
  const o = { ...a };
  for (const k of KEYS) o[k] = a[k] + (b[k] - a[k]) * t;
  return o;
};

export type Key = { f: number; pose: Partial<Pose> | PoseName; ease?: (t: number) => number };

// Hold each key pose and ease to the next over `blend` frames, ending at the next key's frame.
export const track = (frame: number, keys: Key[], blend = 10): Pose => {
  const resolve = (p: Key["pose"]) => full(typeof p === "string" ? POSES[p] : p);
  if (frame <= keys[0].f) return resolve(keys[0].pose);
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame < b.f) {
      const t = interpolate(frame, [b.f - blend, b.f], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: b.ease ?? Easing.inOut(Easing.cubic),
      });
      return mix(resolve(a.pose), resolve(b.pose), t);
    }
  }
  return resolve(keys[keys.length - 1].pose);
};

// Idle life on top of any pose: breathing, slight sway, automatic blinks.
export const alive = (p: Pose, frame: number, seed = 0): Pose => {
  const b = Math.sin((frame + seed) / 16);
  const blinkCycle = (frame + seed * 7) % 96;
  const blink = blinkCycle < 3 ? 1 : blinkCycle < 5 ? 0.5 : 0;
  return {
    ...p,
    bob: p.bob + b * 0.012,
    lean: p.lean + b * 0.01,
    headX: p.headX - b * 0.015,
    headZ: p.headZ + Math.sin((frame + seed) / 37) * 0.02,
    lOut: p.lOut + Math.sin((frame + seed) / 21) * 0.015,
    rOut: p.rOut + Math.sin((frame + seed) / 23) * 0.015,
    blink: Math.max(p.blink, blink),
  };
};
