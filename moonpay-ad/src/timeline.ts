// All timing for the 30 s spot lives here (24 fps, 720 frames).
export const FPS = 24;
export const DURATION = 30 * FPS;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const s = (seconds: number) => Math.round(seconds * FPS);

// Scene beats (frames)
export const BEATS = {
  prologue: [0, s(3)],
  reveal: [s(3), s(8)],
  buy: [s(8), s(14)],
  sell: [s(14), s(19)],
  send: [s(19), s(25)],
  logo: [s(25), DURATION],
} as const;

// On-screen copy. All lines are MoonPay's own wording from moonpay.com.
// Timed to match NARRATION.md.
export const COPY = [
  { from: s(3.4), to: s(7.8), lines: ['Buy, sell, trade, and send', 'crypto from one place.'], pos: 'bottom' },
  { from: s(9.0), to: s(12.8), lines: ['Any asset.', 'In seconds.'], pos: 'top' },
  { from: s(14.0), to: s(16.8), lines: ['Paying the way', 'you already do.'], pos: 'bottom' },
  { from: s(17.6), to: s(20.4), lines: ['Trade assets.', 'No exchange needed.'], pos: 'bottom' },
  { from: s(21.0), to: s(24.8), lines: ['Say goodbye to', 'wallet addresses.'], pos: 'bottom' },
] as const;

// App screen script (frames). Kept in sync with the SFX cues in scripts/make_audio.py.
export const SCREEN = {
  wake: [s(5.4), s(6.2)],
  // The $1,000 quick-amount chip is tapped (card purchases start at $20, so the
  // amount never passes through values below the minimum).
  buyChip: s(10.2),
  buyNextActive: s(11.4),
  nextPress: s(12.8),
  sheetIn: [s(13.2), s(13.8)],
  payPress: s(15.6),
  toSwap: [s(16.8), s(17.4)],
  swapKeys: [
    { at: s(17.8), key: '0', value: '0' },
    { at: s(18.05), key: '.', value: '0.' },
    { at: s(18.3), key: '5', value: '0.5' },
  ],
  swapQuote: s(18.6),
  sleep: [s(25.2), s(25.8)],
} as const;
