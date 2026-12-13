import { s } from './timeline';

// Cuts from public/audio/vo.mp3 (ElevenLabs "Phoenix", one take, all lines).
// Segment bounds come from silence detection; `at` is where each cut starts
// in the spot. Times are in seconds.
export const VO_CUTS = [
  { id: 'l1', src: [0.0, 4.75], at: 3.3 }, // Buy, sell, trade, and send crypto… from one place.
  { id: 'l2', src: [4.95, 7.2], at: 9.0 }, // Any asset. In seconds.
  { id: 'l3', src: [7.4, 9.2], at: 14.0 }, // Paying the way you already do.
  { id: 'l4', src: [9.45, 12.05], at: 17.5 }, // Trade assets. No exchange needed.
  { id: 'l5', src: [12.3, 16.85], at: 20.6 }, // Say goodbye to wallet addresses… Say hello to MoonTags.
  { id: 'l6a', src: [17.08, 17.95], at: 25.9 }, // MoonPay.
  { id: 'l6b', src: [19.3, 21.7], at: 27.1 }, // One account for everything crypto.
] as const;

export const voFrames = VO_CUTS.map((c) => ({ ...c, from: s(c.at), dur: s(c.src[1] - c.src[0]) }));
