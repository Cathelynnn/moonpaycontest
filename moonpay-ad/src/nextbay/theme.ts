import { continueRender, delayRender, staticFile } from 'remotion';
import data from './cues.json';

export const FPS = 24;
export const W = 1920;
export const H = 1080;
export const DURATION_S = data.duration;
export const DURATION = Math.round(data.duration * FPS);

type CueName = keyof typeof data.cues;
/** Time of a named cue, in seconds (see scripts/nextbay_cues.py). */
export const cue = (name: CueName) => data.cues[name];
export const CAPTIONS = data.captions;

export const C = {
  bg: '#090B16',
  bg2: '#11152A',
  panel: '#151A30',
  panel2: '#1C2240',
  line: 'rgba(255,255,255,0.09)',
  text: '#F3F5FF',
  muted: '#8D93B0',
  mint: '#3DF5B0',
  mintDeep: '#13B67D',
  violet: '#7C6CFF',
  amber: '#FFB547',
  red: '#FF5A6E',
  hookBg: '#120A10',
};

export const FONT_UI = 'InterVar';
export const FONT_HEAD = 'SpaceGroteskVar';

let ready: Promise<void> | null = null;
export const fontsReady = () => {
  if (ready) return ready;
  const handle = delayRender('Loading NEXT Bay fonts');
  const faces = [
    new FontFace(FONT_UI, `url(${staticFile('fonts/inter-var.woff2')}) format('woff2')`, { weight: '100 900' }),
    new FontFace(FONT_HEAD, `url(${staticFile('fonts/space-grotesk-var.woff2')}) format('woff2')`, { weight: '300 700' }),
  ];
  ready = Promise.all(faces.map((f) => f.load()))
    .then((fs) => {
      fs.forEach((f) => document.fonts.add(f));
      continueRender(handle);
    })
    .catch((e) => {
      continueRender(handle);
      throw e;
    });
  return ready;
};
if (typeof window !== 'undefined') fontsReady();

// ---------------------------------------------------------------- easing helpers (t in seconds)
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const outCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const inOutCubic = (x: number) => {
  const v = clamp01(x);
  return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
};
export const outBack = (x: number) => {
  const v = clamp01(x);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2);
};
/** 0 → 1 from `at` over `dur` seconds, eased. */
export const ease = (t: number, at: number, dur = 0.4) => outCubic((t - at) / dur);
/** Pop with a little overshoot. */
export const pop = (t: number, at: number, dur = 0.42) => (t < at ? 0 : outBack((t - at) / dur));
/** Visible between a and b with fades. */
export const range = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) =>
  Math.min(outCubic((t - a) / fi), 1 - outCubic((t - (b - fo)) / fo));
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
