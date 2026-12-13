// "Welcome to The Nest" — NOAH contest video. 1920×1080, 24 fps.
// Times are in seconds; music sections in scripts/make_noah_music.py must match.
import VOJSON from '../../../public/noah/vo/vo.json';

export const FPS = 24;
export const W = 1920;
export const H = 1080;
export const DUR_S = 80;
export const DURATION = DUR_S * FPS;
export const sec = (s: number) => Math.round(s * FPS);

export const SC = {
  lore: 0,
  crew: 10.6,
  portal: 20.6,
  scout: 31.2,
  games: 42.3,
  gallery: 54.8,
  tv: 65.3,
  end: 69.2,
  card: 77.1,
} as const;

type VoData = { dur: number; amp: number[]; words: [string, number, number][] };
export const VODATA = VOJSON as unknown as Record<string, VoData>;

export type VoId = keyof typeof VOJSON;
export type Speaker = 'noah' | 'donny';

// start time + on-screen caption (script text without the v3 tags)
export const VO: { id: VoId; at: number; who: Speaker; text: string }[] = [
  { id: '01_noah', at: 0.8, who: 'noah', text: 'Station NOVA-9… under a city that never stopped refreshing. At 03:33… every screen showed a different future.' },
  { id: '02_noah', at: 11.4, who: 'noah', text: 'BLIP watches. GLITCH asks… “how do you know?” ECHO keeps. Observe. Understand. Question.' },
  { id: '03_donny', at: 22.9, who: 'donny', text: 'Whoa, whoa, WHOA! …where am I?' },
  { id: '04_noah', at: 26.4, who: 'noah', text: 'Relax, traveler. Welcome to The Nest.' },
  { id: '05_donny', at: 31.3, who: 'donny', text: 'Okay… so what is this place?' },
  { id: '06_noah', at: 34.7, who: 'noah', text: 'NOAH Scout! Got a token in mind? Find the evidence. Understand the risks. Research before you decide.' },
  { id: '07_donny', at: 42.4, who: 'donny', text: 'Wait, I need a wallet for this?' },
  { id: '08_noah', at: 44.9, who: 'noah', text: 'Nope. No account, no wallet. Free to explore.' },
  { id: '09_noah', at: 49.0, who: 'noah', text: 'Play. Explore. Discover!' },
  { id: '10_donny', at: 51.8, who: 'donny', text: 'Okay… this is kinda fire.' },
  { id: '11_noah', at: 55.1, who: 'noah', text: 'The NEST Gallery. Beautiful mistakes. Strange art.' },
  { id: '12_donny', at: 59.4, who: 'donny', text: '“It can’t go any lower”…' },
  { id: '13_noah', at: 61.7, who: 'noah', text: 'Dev: hold my shovel.' },
  { id: '14_donny', at: 63.7, who: 'donny', text: '(laughs)' },
  { id: '15_donny', at: 65.4, who: 'donny', text: 'And this one?' },
  { id: '16_noah', at: 66.7, who: 'noah', text: 'NOAH TV… coming soon.' },
  { id: '17_noah', at: 69.8, who: 'noah', text: 'One universe. No wallet needed to explore.' },
  { id: '18_donny', at: 73.4, who: 'donny', text: 'A universe to explore… yeah, I’m staying.' },
];

/** time (s, absolute) of the n-th word of a line */
export const wordAt = (id: VoId, n: number) => {
  const v = VO.find((x) => x.id === id)!;
  return v.at + VODATA[id].words[n][1];
};

// [file, time, volume]
export const SFX: [string, number, number][] = [
  ['S01', 0.0, 0.9],
  ['S02', 0.8 + 5.55, 0.55],
  ['S03', 11.4, 0.5],
  ['S04', 13.06, 0.45],
  ['S05', 15.6, 0.5],
  ['S06', 16.86, 0.55],
  ['S07', 20.4, 0.5],
  ['S08', 21.4, 0.45],
  ['S09', 22.5, 0.6],
  ['S10', 26.1, 0.5],
  ['S11', 34.4, 0.5],
  ['S12', 36.4, 0.35],
  ['S13', 48.8, 0.4],
  ['S14', 49.0, 0.35],
  ['S14', 49.68, 0.35],
  ['S14', 50.62, 0.35],
  ['S15', 54.8, 0.5],
  ['S16', 62.3, 0.55],
  ['S17', 63.55, 0.45],
  ['S18', 66.2, 0.55],
  ['S19', 67.5, 0.45],
  ['S20', 69.2, 0.5],
  ['S20', 77.1, 0.35],
];

/** amplitude (0..1) of whoever speaks for a given speaker at absolute time t */
export const talkAmp = (who: Speaker, t: number) => {
  for (const v of VO) {
    if (v.who !== who) continue;
    const d = VODATA[v.id];
    const lt = t - v.at;
    if (lt < 0 || lt > d.dur) continue;
    const i = lt * FPS;
    const i0 = Math.floor(i);
    const a0 = d.amp[i0] ?? 0;
    const a1 = d.amp[i0 + 1] ?? 0;
    return a0 + (a1 - a0) * (i - i0);
  }
  return 0;
};

export const voActive = (t: number, pad = 0.25) =>
  VO.some((v) => t > v.at - pad && t < v.at + VODATA[v.id].dur + pad);
