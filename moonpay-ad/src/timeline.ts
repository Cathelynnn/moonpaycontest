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
export const COPY = [
  { from: s(3.6), to: s(7.6), lines: ['One account for', 'everything crypto.'] },
  { from: s(9.0), to: s(13.4), lines: ['Any asset.', 'In seconds.'] },
  { from: s(14.6), to: s(18.6), lines: ['Cash out.', 'On your terms.'] },
  { from: s(19.8), to: s(24.4), lines: ['Say goodbye to', 'wallet addresses.'] },
] as const;

// App screen script (frames)
export const SCREEN = {
  wake: [s(5.6), s(6.4)],
  // Buy: digits typed on the keypad
  buyKeys: [
    { at: s(9.6), key: '1', value: '1' },
    { at: s(10.1), key: '0', value: '10' },
    { at: s(10.5), key: '0', value: '100' },
    { at: s(10.9), key: '0', value: '1000' },
  ],
  buyNextActive: s(11.4),
  toSell: s(14.0),
  sellTyped: s(15.2),
  toSend: s(19.0),
  sendTyped: s(20.0),
  sleep: [s(25.4), s(26.4)],
} as const;
