// Paints the MoonPay app (dark mode) onto a 2D canvas, frame by frame.
// Layout and colours are measured from the owner's own screen recordings of
// the app (see APP_REFERENCE.md). Personal data from those recordings is NOT
// used: balance, card digits and address are neutral placeholders.
import { Easing, interpolate } from 'remotion';
import { MARK } from '../brand';
import { SCREEN } from '../timeline';

export const LW = 390; // logical width
export const LH = 868; // logical height
export const PX = 3; // canvas pixels per logical px

const PURPLE = '#7E01FD';
const BG = '#0A0A0A';
const CARD = '#171717';
const MUTED = 'rgba(255,255,255,0.55)';
const markPath = typeof Path2D !== 'undefined' ? new Path2D(MARK) : null;

type Ctx = CanvasRenderingContext2D;
let FONT = 'Inter';
const font = (w: number, size: number) => `${w} ${size}px ${FONT}, sans-serif`;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx: Ctx, str: string, x: number, y: number, f: string, color: string, align: CanvasTextAlign = 'left', spacing = 0) {
  ctx.font = f;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(str, x, y);
  ctx.letterSpacing = '0px';
}

function measure(ctx: Ctx, str: string, f: string, spacing = 0) {
  ctx.font = f;
  ctx.letterSpacing = `${spacing}px`;
  const w = ctx.measureText(str).width;
  ctx.letterSpacing = '0px';
  return w;
}

function moonMark(ctx: Ctx, cx: number, cy: number, size: number, color: string) {
  if (!markPath) return;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(size / 35.2, size / 35.2);
  ctx.fillStyle = color;
  ctx.fill(markPath);
  ctx.restore();
}

function btcCoin(ctx: Ctx, cx: number, cy: number, r: number) {
  const g = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  g.addColorStop(0, '#FF9A3D');
  g.addColorStop(1, '#F7761A');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  // Bitcoin "B" with strokes, tilted like the official symbol
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.24);
  const fs = r * 1.25;
  ctx.font = font(700, fs);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('B', 0, fs * 0.04);
  ctx.fillRect(-fs * 0.16, -fs * 0.58, fs * 0.08, fs * 0.2);
  ctx.fillRect(fs * 0.02, -fs * 0.58, fs * 0.08, fs * 0.2);
  ctx.fillRect(-fs * 0.16, fs * 0.38, fs * 0.08, fs * 0.2);
  ctx.fillRect(fs * 0.02, fs * 0.38, fs * 0.08, fs * 0.2);
  ctx.restore();
}

function solCoin(ctx: Ctx, cx: number, cy: number, r: number) {
  ctx.fillStyle = '#121212';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createLinearGradient(cx - r, cy + r, cx + r, cy - r);
  g.addColorStop(0, '#9945FF');
  g.addColorStop(1, '#14F195');
  ctx.fillStyle = g;
  const w = r * 1.1;
  const h = r * 0.2;
  const sk = r * 0.22;
  for (let i = -1; i <= 1; i++) {
    const y = cy + i * r * 0.42 - h / 2;
    const dir = i === 0 ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2 + (dir > 0 ? sk : 0), y);
    ctx.lineTo(cx + w / 2 + (dir > 0 ? 0 : -sk) + (dir > 0 ? 0 : sk), y);
    ctx.lineTo(cx + w / 2 - (dir > 0 ? sk : 0), y + h);
    ctx.lineTo(cx - w / 2 + (dir > 0 ? 0 : sk), y + h);
    ctx.closePath();
    ctx.fill();
  }
}

function chevron(ctx: Ctx, x: number, y: number, size: number, dir: 'right' | 'left' | 'down', color: string, lw = 1.6) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (dir === 'right') {
    ctx.moveTo(x - size / 2, y - size);
    ctx.lineTo(x + size / 2, y);
    ctx.lineTo(x - size / 2, y + size);
  } else if (dir === 'left') {
    ctx.moveTo(x + size / 2, y - size);
    ctx.lineTo(x - size / 2, y);
    ctx.lineTo(x + size / 2, y + size);
  } else {
    ctx.moveTo(x - size, y - size / 2);
    ctx.lineTo(x, y + size / 2);
    ctx.lineTo(x + size, y - size / 2);
  }
  ctx.stroke();
}

function swapArrows(ctx: Ctx, cx: number, cy: number, s: number, color: string) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.35, cy + s * 0.5);
  ctx.lineTo(cx - s * 0.35, cy - s * 0.5);
  ctx.lineTo(cx - s * 0.65, cy - s * 0.2);
  ctx.moveTo(cx + s * 0.35, cy - s * 0.5);
  ctx.lineTo(cx + s * 0.35, cy + s * 0.5);
  ctx.lineTo(cx + s * 0.65, cy + s * 0.2);
  ctx.stroke();
}

// --------------------------------------------------------------- pieces
function background(ctx: Ctx) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, LW, LH);
  const g = ctx.createLinearGradient(0, 0, 0, LH * 0.43);
  g.addColorStop(0, '#6602CE');
  g.addColorStop(0.36, '#440586');
  g.addColorStop(0.575, '#32075E');
  g.addColorStop(0.84, '#1A092B');
  g.addColorStop(1, BG);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, LW, LH * 0.43);
}

function statusBar(ctx: Ctx) {
  text(ctx, '9:41', 26, 25, font(600, 14), '#fff');
  // punch-hole camera
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(LW / 2, 19, 6.5, 0, Math.PI * 2);
  ctx.fill();
  // signal bars
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 4; i++) {
    const h = 4 + i * 2.2;
    rr(ctx, 304 + i * 4.4, 25 - h, 3, h, 1);
    ctx.fill();
  }
  // wifi
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(331, 25, 3 + i * 3.4, -Math.PI * 0.75, -Math.PI * 0.25);
    ctx.stroke();
  }
  // battery
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  rr(ctx, 344, 15, 24, 11.5, 3.5);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  rr(ctx, 346, 17, 17, 7.5, 2);
  ctx.fill();
  rr(ctx, 369, 18.5, 1.8, 4.5, 1);
  ctx.fill();
}

function header(ctx: Ctx) {
  ctx.fillStyle = PURPLE;
  ctx.beginPath();
  ctx.arc(30, 66, 15, 0, Math.PI * 2);
  ctx.fill();
  moonMark(ctx, 30.5, 66, 15, '#fff');
  text(ctx, 'MoonPay', 53, 62, font(600, 14), '#fff');
  text(ctx, '$0.00', 53, 79, font(400, 12.5), MUTED);
  const icons = [300, 332, 364];
  icons.forEach((x, i) => {
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath();
    ctx.arc(x, 66, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.fillStyle = '#fff';
    ctx.lineWidth = 1.4;
    if (i === 0) {
      // globe
      ctx.beginPath();
      ctx.arc(x, 66, 6.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x, 66, 2.8, 6.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 6.2, 66);
      ctx.lineTo(x + 6.2, 66);
      ctx.stroke();
    } else if (i === 1) {
      // clock (activity)
      ctx.beginPath();
      ctx.arc(x, 66, 6.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1b0f2a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, 62.4);
      ctx.lineTo(x, 66);
      ctx.lineTo(x + 2.6, 67.6);
      ctx.stroke();
    } else {
      // search
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x - 1, 65, 4.8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 2.5, 68.5);
      ctx.lineTo(x + 5.5, 71.5);
      ctx.stroke();
    }
  });
}

const TABS = ['Buy', 'Sell', 'Swap', 'Send'] as const;
function tabs(ctx: Ctx, active: number, slide = 0) {
  const f = font(500, 13.5);
  const padX = 10;
  const widths = TABS.map((t) => measure(ctx, t, f) + padX * 2);
  const gap = 2;
  const total = widths.reduce((a, b) => a + b, 0) + gap * 3 + 6;
  const x0 = LW / 2 - total / 2;
  const y = 120;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  rr(ctx, x0, y - 15, total, 30, 15);
  ctx.fill();
  const xs: number[] = [];
  let x = x0 + 3;
  widths.forEach((w) => {
    xs.push(x);
    x += w + gap;
  });
  // active pill (can slide between tabs)
  const a = Math.floor(active);
  const b = Math.min(3, a + 1);
  const t = active - a + slide;
  const px = xs[a] + (xs[b] - xs[a]) * t;
  const pw = widths[a] + (widths[b] - widths[a]) * t;
  ctx.fillStyle = PURPLE;
  rr(ctx, px, y - 12, pw, 24, 12);
  ctx.fill();
  TABS.forEach((label, i) => {
    text(ctx, label, xs[i] + widths[i] / 2, y + 5, f, '#fff', 'center');
  });
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '<'];
function keypad(ctx: Ctx, pressed: { key: string; amt: number }[]) {
  const cols = [73, 195, 317];
  const rows = [628, 676, 724, 772];
  KEYS.forEach((k, i) => {
    const cx = cols[i % 3];
    const cy = rows[Math.floor(i / 3)];
    const p = pressed.find((q) => q.key === k);
    if (p && p.amt > 0) {
      ctx.fillStyle = `rgba(255,255,255,${0.14 * p.amt})`;
      rr(ctx, cx - 34, cy - 21, 68, 42, 10);
      ctx.fill();
    }
    if (k === '<') chevron(ctx, cx, cy, 6.5, 'left', '#fff', 1.8);
    else text(ctx, k, cx, cy + 8, font(500, 23), '#fff', 'center');
  });
}

function primaryButton(ctx: Ctx, label: string, active: number, y = 808, press = 0) {
  const sc = 1 - press * 0.03;
  ctx.save();
  ctx.translate(LW / 2, y + 22);
  ctx.scale(sc, sc);
  ctx.fillStyle = '#fff';
  rr(ctx, -LW / 2 + 12, -22, LW - 24, 44, 22);
  ctx.fill();
  const c = Math.round(160 - 150 * active);
  text(ctx, label, 0, 5.5, font(600, 14.5), `rgb(${c},${c},${c})`, 'center');
  ctx.restore();
}

function homeBar(ctx: Ctx) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  rr(ctx, LW / 2 - 62, LH - 9, 124, 4, 2);
  ctx.fill();
}

function caret(ctx: Ctx, x: number, top: number, h: number, frame: number) {
  const on = Math.floor(frame / 12) % 2 === 0;
  if (!on) return;
  ctx.fillStyle = PURPLE;
  rr(ctx, x, top, 3, h, 1.5);
  ctx.fill();
}

function spinner(ctx: Ctx, cx: number, cy: number, r: number, frame: number, color: string) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  const a = frame * 0.32;
  ctx.beginPath();
  ctx.arc(cx, cy, r, a, a + Math.PI * 1.4);
  ctx.stroke();
}

// --------------------------------------------------------------- screens
function pressedKeys(frame: number, list: readonly { at: number; key: string }[]) {
  return list.map((k) => ({ key: k.key, amt: clamp01(1 - (frame - k.at) / 7) * (frame >= k.at ? 1 : 0) }));
}

const usd = (v: string) => {
  const [i, d] = v.split('.');
  const withCommas = (i || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return '$' + withCommas + (d !== undefined ? '.' + d : '');
};

function buyScreen(ctx: Ctx, frame: number) {
  background(ctx);
  statusBar(ctx);
  header(ctx);
  tabs(ctx, 0);

  // typed value
  const value = frame >= SCREEN.buyChip ? '1000' : '0';
  const btc: Record<string, string> = { '0': '0 BTC', '1000': '0.019399 BTC' };
  const amount = usd(value);
  const f = font(600, 84);
  const w = measure(ctx, amount, f, -3);
  // tiny settle when a key is pressed
  const pop = frame >= SCREEN.buyChip ? interpolate(frame - SCREEN.buyChip, [0, 3, 10], [1.05, 1.02, 1], { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' }) : 1;
  ctx.save();
  ctx.translate(LW / 2, 322);
  ctx.scale(pop, pop);
  text(ctx, amount, 0, 0, f, '#fff', 'center', -3);
  ctx.restore();
  caret(ctx, LW / 2 + (w * pop) / 2 + 4, 262, 64, frame);

  const sub = btc[value] ?? '0 BTC';
  const sw = measure(ctx, sub, font(500, 13.5));
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.arc(LW / 2 - sw / 2 - 6, 355, 9, 0, Math.PI * 2);
  ctx.fill();
  swapArrows(ctx, LW / 2 - sw / 2 - 6, 355, 8, 'rgba(255,255,255,0.7)');
  text(ctx, sub, LW / 2 + 9, 360, font(500, 13.5), 'rgba(255,255,255,0.6)', 'center');

  // quick amounts
  const chips = ['$50', '$100', '$500', '$1,000'];
  const cf = font(600, 13);
  const cw = chips.map((c) => measure(ctx, c, cf) + 22);
  const tot = cw.reduce((a, b) => a + b, 0) + 7 * 3;
  let cx = LW / 2 - tot / 2;
  const tap = interpolate(frame, [SCREEN.buyChip - 1, SCREEN.buyChip + 1, SCREEN.buyChip + 9], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  chips.forEach((c, i) => {
    ctx.fillStyle = i === 3 ? `rgba(255,255,255,${0.08 + 0.2 * tap})` : 'rgba(255,255,255,0.08)';
    rr(ctx, cx, 380, cw[i], 26, 13);
    ctx.fill();
    text(ctx, c, cx + cw[i] / 2, 397.5, cf, '#fff', 'center');
    cx += cw[i] + 7;
  });

  // asset card
  ctx.fillStyle = CARD;
  rr(ctx, 12, 528, LW - 24, 58, 16);
  ctx.fill();
  btcCoin(ctx, 40, 557, 14);
  text(ctx, 'Buy', 64, 551, font(400, 11.5), MUTED);
  text(ctx, 'Bitcoin', 64, 568, font(600, 14), '#fff');
  text(ctx, 'Price', 348, 551, font(400, 11.5), MUTED, 'right');
  text(ctx, '$47,880.36', 348, 568, font(600, 14), '#fff', 'right');
  chevron(ctx, 362, 557, 4, 'right', 'rgba(255,255,255,0.5)', 1.4);

  keypad(ctx, []);
  const active = clamp01((frame - SCREEN.buyNextActive) / 4);
  const press = interpolate(frame, [SCREEN.nextPress, SCREEN.nextPress + 2, SCREEN.nextPress + 6], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (frame >= SCREEN.nextPress + 3) {
    primaryButton(ctx, '', 1, 808, press);
    spinner(ctx, LW / 2, 830, 7, frame, '#0a0a0a');
  } else {
    primaryButton(ctx, 'Next', active, 808, press);
  }
  homeBar(ctx);
}

function confirmSheet(ctx: Ctx, frame: number) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, LW, LH);
  statusBar(ctx);
  text(ctx, 'Confirm order', LW / 2, 77, font(600, 15.5), '#fff', 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.arc(362, 72, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(357.5, 67.5);
  ctx.lineTo(366.5, 76.5);
  ctx.moveTo(366.5, 67.5);
  ctx.lineTo(357.5, 76.5);
  ctx.stroke();

  btcCoin(ctx, LW / 2, 140, 31);
  text(ctx, 'Buy 0.01916237 BTC', LW / 2, 197, font(600, 19.5), '#fff', 'center', -0.3);

  // Pay with
  ctx.fillStyle = CARD;
  rr(ctx, 15, 215, LW - 30, 50, 14);
  ctx.fill();
  ctx.fillStyle = '#F2F2F2';
  rr(ctx, 28, 226, 28, 28, 6);
  ctx.fill();
  text(ctx, 'VISA', 42, 243, `italic ${font(800, 8.5)}`, '#1A1F71', 'center');
  text(ctx, 'Pay with', 68, 235, font(400, 11.5), MUTED);
  text(ctx, '•••• 4821', 68, 253, font(600, 14), '#fff');
  chevron(ctx, 356, 240, 4, 'right', 'rgba(255,255,255,0.6)', 1.5);

  // Deliver to
  ctx.fillStyle = CARD;
  rr(ctx, 15, 272, LW - 30, 50, 14);
  ctx.fill();
  ctx.fillStyle = PURPLE;
  rr(ctx, 28, 283, 28, 28, 7);
  ctx.fill();
  moonMark(ctx, 41.5, 296, 14, '#fff');
  btcCoin(ctx, 54, 309, 6.5);
  text(ctx, 'Deliver to', 68, 292, font(400, 11.5), MUTED);
  text(ctx, 'MoonPay', 68, 310, font(600, 14), '#fff');
  text(ctx, 'bc1qxy…x0wlh', 342, 302, font(400, 12.5), MUTED, 'right');
  chevron(ctx, 356, 297, 4, 'right', 'rgba(255,255,255,0.6)', 1.5);

  text(ctx, 'Total to pay', 24, 358, font(600, 14.5), '#fff');
  text(ctx, 'Tap to see fees', 24, 376, font(400, 12), MUTED);
  text(ctx, '$1,000.00', 366, 358, font(600, 14.5), '#fff', 'right');

  const press = interpolate(frame, [SCREEN.payPress, SCREEN.payPress + 2, SCREEN.payPress + 7], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  ctx.save();
  ctx.translate(LW / 2, 412);
  const sc = 1 - press * 0.03;
  ctx.scale(sc, sc);
  ctx.fillStyle = PURPLE;
  rr(ctx, -LW / 2 + 15, -18, LW - 30, 36, 18);
  ctx.fill();
  if (press > 0) {
    ctx.fillStyle = `rgba(255,255,255,${0.12 * press})`;
    rr(ctx, -LW / 2 + 15, -18, LW - 30, 36, 18);
    ctx.fill();
  }
  if (frame >= SCREEN.payPress + 4) spinner(ctx, 0, 0, 7, frame, '#fff');
  else text(ctx, 'Pay with card', 0, 5, font(600, 14.5), '#fff', 'center');
  ctx.restore();

  text(ctx, 'By continuing, you agree to MoonPay’s Terms of Use and Privacy Policy. Once executed,', LW / 2, 451, font(400, 9.6), 'rgba(255,255,255,0.5)', 'center');
  text(ctx, 'this transaction cannot be undone.', LW / 2, 464, font(400, 9.6), 'rgba(255,255,255,0.5)', 'center');

  const pw = measure(ctx, 'Powered by', font(400, 10.5));
  const mw = measure(ctx, 'MoonPay', font(600, 11.5));
  const x0 = LW / 2 - (pw + 18 + mw) / 2;
  text(ctx, 'Powered by', x0, 760, font(400, 10.5), 'rgba(255,255,255,0.4)');
  moonMark(ctx, x0 + pw + 9, 756, 10, 'rgba(255,255,255,0.45)');
  text(ctx, 'MoonPay', x0 + pw + 17, 760, font(600, 11.5), 'rgba(255,255,255,0.45)');
  homeBar(ctx);
}

function swapScreen(ctx: Ctx, frame: number) {
  background(ctx);
  statusBar(ctx);
  header(ctx);
  tabs(ctx, 2);

  let pay = '0';
  for (const k of SCREEN.swapKeys) if (frame >= k.at) pay = k.value;
  const done = frame >= SCREEN.swapQuote;
  const q = clamp01((frame - SCREEN.swapQuote) / 10);
  const recv = done ? (417.176245 * ease(q)).toFixed(6) : '0';

  // You pay
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  rr(ctx, 12, 243, LW - 24, 102, 18);
  ctx.fill();
  text(ctx, 'You pay', 26, 268, font(400, 11.5), MUTED);
  text(ctx, pay, 26, 306, font(500, 28), '#fff', 'left', -0.5);
  const pw = measure(ctx, pay, font(500, 28), -0.5);
  if (!done) caret(ctx, 28 + pw + 2, 283, 28, frame);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.arc(32, 330, 6.5, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, pay === '0.5' ? '$23,940.18' : '$0.00', 44, 334, font(400, 11.5), MUTED);
  tokenPill(ctx, 'BTC', 294, 'btc');

  // swap button
  ctx.fillStyle = BG;
  ctx.beginPath();
  ctx.arc(LW / 2, 351, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 1;
  ctx.stroke();
  swapArrows(ctx, LW / 2, 351, 9, 'rgba(255,255,255,0.6)');

  // You receive
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  rr(ctx, 12, 357, LW - 24, 102, 18);
  ctx.fill();
  text(ctx, 'You receive (est.)', 26, 382, font(400, 11.5), MUTED);
  text(ctx, recv, 26, 420, font(500, 28), done ? '#fff' : 'rgba(255,255,255,0.5)', 'left', -0.5);
  text(ctx, done ? '$23,904.62' : '$0.00', 26, 446, font(400, 11.5), MUTED);
  tokenPill(ctx, 'SOL', 408, 'sol');

  keypad(ctx, pressedKeys(frame, SCREEN.swapKeys));
  primaryButton(ctx, 'Next', done ? 1 : 0, 808);
  homeBar(ctx);
}

function tokenPill(ctx: Ctx, label: string, cy: number, coin: 'btc' | 'sol') {
  const w = 76;
  const x = LW - 24 - w;
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  rr(ctx, x, cy - 14, w, 28, 14);
  ctx.fill();
  if (coin === 'btc') btcCoin(ctx, x + 15, cy, 8.5);
  else solCoin(ctx, x + 15, cy, 8.5);
  text(ctx, label, x + 29, cy + 4.5, font(600, 12.5), '#fff');
  chevron(ctx, x + w - 13, cy, 3.4, 'down', 'rgba(255,255,255,0.6)', 1.4);
}

// --------------------------------------------------------------- main
export function paintScreen(ctx: Ctx, frame: number, fontFamily: string) {
  FONT = fontFamily;
  ctx.save();
  ctx.setTransform(PX, 0, 0, PX, 0, 0);
  ctx.clearRect(0, 0, LW, LH);

  const [w0, w1] = SCREEN.wake;
  const [sl0, sl1] = SCREEN.sleep;
  const on = interpolate(frame, [w0, w1, sl0, sl1], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (on <= 0) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, LW, LH);
    ctx.restore();
    return;
  }

  if (frame < SCREEN.sheetIn[0]) {
    buyScreen(ctx, frame);
  } else if (frame < SCREEN.toSwap[0]) {
    // confirm sheet slides up over the dimmed Buy screen
    const p = ease(clamp01((frame - SCREEN.sheetIn[0]) / (SCREEN.sheetIn[1] - SCREEN.sheetIn[0])));
    buyScreen(ctx, frame);
    ctx.fillStyle = `rgba(0,0,0,${0.55 * p})`;
    ctx.fillRect(0, 0, LW, LH);
    ctx.save();
    ctx.translate(0, (1 - p) * LH);
    ctx.beginPath();
    ctx.roundRect(0, 0, LW, LH, [24, 24, 0, 0]);
    ctx.clip();
    confirmSheet(ctx, frame);
    ctx.restore();
  } else {
    // crossfade to the Swap tab
    const p = ease(clamp01((frame - SCREEN.toSwap[0]) / (SCREEN.toSwap[1] - SCREEN.toSwap[0])));
    if (p < 1) confirmSheet(ctx, frame);
    ctx.globalAlpha = p;
    ctx.save();
    ctx.translate(0, (1 - p) * 14);
    swapScreen(ctx, frame);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  if (on < 1) {
    ctx.fillStyle = `rgba(0,0,0,${1 - on})`;
    ctx.fillRect(0, 0, LW, LH);
  }
  ctx.restore();
}

