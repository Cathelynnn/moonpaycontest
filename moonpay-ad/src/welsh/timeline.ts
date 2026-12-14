// "Short Legs, Full Send" — WELSH Christmas clip. 1080×1080, 30 fps, 18 s.
// Times must match scripts/make_welsh_music.py.
export const FPS = 30;
export const SIZE = 1080;
export const DURATION = 18 * FPS;

const f = (s: number) => Math.round(s * FPS);
export const T = {
  s2: f(3.5),
  pop: f(4.6),
  s3: f(7.5),
  drops: [f(10.3), f(10.9), f(11.5)],
  s4: f(13.0),
};

export const COL = {
  skyTop: '#06122b',
  skyBot: '#1b3a72',
  moon: '#fff4d6',
  snow: '#f4f8ff',
  roof: '#0c1a36',
  roofHi: '#14284f',
  window: '#ffcf6b',
  fur: '#e8883a',
  furDark: '#c86c24',
  furFar: '#b8611f',
  white: '#fffaf2',
  pink: '#f59ab0',
  ink: '#2a1710',
  red: '#d7263d',
  redDark: '#9e1529',
  gold: '#ffc83d',
  green: '#1f9d55',
};
