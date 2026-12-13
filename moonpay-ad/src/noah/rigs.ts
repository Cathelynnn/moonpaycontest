import type { Bone, ExprName } from './Puppet';

// Landmarks measured on the cut-out artwork (UV, v down from the top).
export const DONNY = { src: 'noah/donny.png', size: [676, 1267] as [number, number] };
export const GOBLIN = { src: 'noah/goblin.png', size: [927, 1247] as [number, number] };

export const donnyBones = (o: { head: number; headLift?: number }): Bone[] => [
  // head + raised hand move together, so the fingers stay on the glasses
  { pivot: [0.52, 0.38], center: [0.52, 0.17], radius: [0.62, 0.26], angle: o.head, offset: [0, -(o.headLift ?? 0)] },
];

export const goblinBones = (o: { head: number; hornL: number; hornR: number; arm: number; fist: number }): Bone[] => [
  { pivot: [0.3, 0.2], center: [0.24, 0.07], radius: [0.13, 0.13], angle: o.hornL },
  { pivot: [0.8, 0.22], center: [0.87, 0.11], radius: [0.13, 0.13], angle: o.hornR },
  { pivot: [0.52, 0.46], center: [0.52, 0.22], radius: [0.48, 0.25], angle: o.head },
  { pivot: [0.47, 0.5], center: [0.2, 0.46], radius: [0.3, 0.15], angle: o.arm },
  { pivot: [0.68, 0.58], center: [0.81, 0.6], radius: [0.12, 0.09], angle: o.fist },
];

// ---------------------------------------------------------- expressions ---

export const DONNY_EXPR: ExprName[] = [
  'donny_m_rest', 'donny_m_smile', 'donny_m_smirk', 'donny_m_frown', 'donny_m_flat', 'donny_m_grin',
  'donny_m_A', 'donny_m_E', 'donny_m_I', 'donny_m_O', 'donny_m_U', 'donny_m_shock',
  'donny_b_neutral', 'donny_b_raised', 'donny_b_angry', 'donny_b_worried', 'donny_b_skeptic',
];
export const GOBLIN_EXPR: ExprName[] = [
  'goblin_e_open', 'goblin_e_half', 'goblin_e_closed', 'goblin_e_squint', 'goblin_e_happy',
  'goblin_m_rest', 'goblin_m_small', 'goblin_m_mid', 'goblin_m_wide', 'goblin_m_O',
];

export type Viseme = 'A' | 'E' | 'I' | 'O' | 'U' | 'M' | 'rest';

/** Letter-driven lip sync: `cps` letters per second from `start` (seconds). */
export const viseme = (text: string, t: number, start: number, cps = 14): Viseme => {
  const i = Math.floor((t - start) * cps);
  if (i < 0 || i >= text.length) return 'rest';
  const ch = text[i].toLowerCase();
  if ('a'.includes(ch)) return 'A';
  if ('e'.includes(ch)) return 'E';
  if ('iy'.includes(ch)) return 'I';
  if ('o'.includes(ch)) return 'O';
  if ('uwq'.includes(ch)) return 'U';
  if ('mbp'.includes(ch)) return 'M';
  if (' .,!?…'.includes(ch)) return 'M';
  return i % 2 ? 'E' : 'A'; // other consonants: keep the jaw moving
};

export const donnyMouth = (v: Viseme, rest: ExprName = 'donny_m_rest'): ExprName =>
  ({ A: 'donny_m_A', E: 'donny_m_E', I: 'donny_m_I', O: 'donny_m_O', U: 'donny_m_U', M: 'donny_m_flat', rest })[v] as ExprName;

export const goblinMouth = (v: Viseme, rest: ExprName = 'goblin_m_rest'): ExprName =>
  ({ A: 'goblin_m_mid', E: 'goblin_m_small', I: 'goblin_m_small', O: 'goblin_m_O', U: 'goblin_m_O', M: 'goblin_m_rest', rest })[v] as ExprName;

/** Natural blinking: a blink every ~2.6–4 s, 3 frames (half, closed, half). */
export const blink = (frame: number, seed = 0): 'open' | 'half' | 'closed' => {
  const period = 78 + ((seed * 37) % 23);
  const p = (frame + seed * 31) % period;
  if (p === 0 || p === 2) return 'half';
  if (p === 1) return 'closed';
  return 'open';
};
