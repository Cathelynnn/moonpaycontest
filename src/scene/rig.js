// Shared, mutable camera state. GSAP writes to it on scroll,
// <CameraRig/> reads it every frame and eases the real camera towards it.
// Keeping it outside React state avoids re-renders on every scroll tick.

// One keyframe per page section, in scroll order.
// p = camera position, t = look-at target (the subject),
// shift = where the subject sits horizontally on screen (fraction of width, + = right),
// moon = moon Y rotation, sun = key-light angle (rad).
export const KEYFRAMES = [
  { px: 0.0, py: 0.6, pz: 11.0, tx: 0.0, ty: 0.0, tz: 0.0, shift: 0.24, moon: 0.0, sun: 0.75 }, // hero
  { px: 9.0, py: 1.2, pz: 4.4, tx: 2.8, ty: 0.1, tz: 1.3, shift: 0.24, moon: 0.9, sun: 0.35 }, // assets
  { px: -9.0, py: 0.0, pz: 4.6, tx: -2.7, ty: 0.0, tz: 1.5, shift: -0.24, moon: 1.8, sun: 1.6 }, // send
  { px: 1.5, py: 6.5, pz: 13.5, tx: 0.0, ty: 0.0, tz: 0.0, shift: 0.22, moon: 2.6, sun: 2.1 }, // security
  { px: 0.0, py: -0.8, pz: 13.5, tx: 0.0, ty: 3.0, tz: 0.0, shift: 0.0, moon: 3.4, sun: 0.9 }, // cta
];

export const rig = {
  ...KEYFRAMES[0],
  intro: 1, // 1 = camera far away (before intro), 0 = settled
  progress: 0, // 0..1 scroll progress
};
