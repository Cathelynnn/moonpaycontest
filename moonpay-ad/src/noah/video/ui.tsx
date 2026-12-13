import React from 'react';
import { continueRender, delayRender, Easing, interpolate, random, staticFile } from 'remotion';
import { FPS } from './timeline';

// Lilita One + Space Grotesk (SIL OFL), bundled locally so renders never hit the network.
export const TITLE = 'LilitaOneLocal';
export const UI = 'SpaceGroteskLocal';
if (typeof window !== 'undefined') {
  const handle = delayRender('Loading NOAH fonts');
  Promise.all([
    new FontFace(TITLE, `url(${staticFile('fonts/lilita-one.woff2')}) format('woff2')`).load(),
    new FontFace(UI, `url(${staticFile('fonts/space-grotesk-var.woff2')}) format('woff2')`, { weight: '300 700' }).load(),
  ])
    .then((faces) => {
      faces.forEach((f) => document.fonts.add(f));
      continueRender(handle);
    })
    .catch(() => continueRender(handle));
}

export const C = {
  green: '#b6ff3b',
  lime: '#8cf03a',
  magenta: '#ff3fd2',
  purple: '#8a2cff',
  cyan: '#35e8ff',
  ink: '#07030f',
  orange: '#ff7a1a',
};

export const EASE = Easing.bezier(0.22, 1, 0.36, 1);

/** clamp-interpolate t (seconds) from [a,b] to [from,to] */
export const io = (t: number, a: number, b: number, from = 0, to = 1, easing = EASE) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

/** springy pop 0→1 (overshoots) starting at time `at` */
export const pop = (t: number, at: number, dur = 0.45) => {
  const x = (t - at) / dur;
  if (x <= 0) return 0;
  if (x >= 1.6) return 1;
  return 1 - Math.exp(-5.2 * x) * Math.cos(7.5 * x);
};

/** fade-in/out window */
export const win = (t: number, a: number, b: number, fin = 0.3, fout = 0.3) =>
  Math.min(io(t, a, a + fin, 0, 1, Easing.linear), io(t, b - fout, b, 1, 0, Easing.linear));

/** decaying camera shake starting at `at` */
export const shake = (t: number, at: number, amp = 18, dur = 0.5) => {
  const x = t - at;
  if (x < 0 || x > dur) return { x: 0, y: 0 };
  const k = (1 - x / dur) ** 2 * amp;
  return { x: Math.sin(x * 83) * k, y: Math.cos(x * 67) * k };
};

export const addShake = (...s: { x: number; y: number }[]) =>
  s.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y }), { x: 0, y: 0 });

export const Stars: React.FC<{ t: number; n?: number; seed?: string; drift?: number }> = ({
  t,
  n = 160,
  seed = 'stars',
  drift = 6,
}) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
    {new Array(n).fill(0).map((_, i) => {
      const x = (random(`${seed}x${i}`) * 1920 + t * drift * (0.3 + random(`${seed}d${i}`))) % 1920;
      const y = random(`${seed}y${i}`) * 1080;
      const r = 0.6 + random(`${seed}r${i}`) ** 3 * 2.4;
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (1 + random(`${seed}s${i}`) * 3) + i));
      return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={tw * 0.85} />;
    })}
  </svg>
);

export const SpaceBg: React.FC<{ t: number; hue?: 'purple' | 'magenta' }> = ({ t, hue = 'purple' }) => (
  <div style={{ position: 'absolute', inset: 0, background: C.ink, overflow: 'hidden' }}>
    <div
      style={{
        position: 'absolute',
        inset: -100,
        background:
          hue === 'purple'
            ? `radial-gradient(60% 50% at ${40 + Math.sin(t * 0.2) * 6}% 35%, rgba(138,44,255,0.55), transparent 70%),
               radial-gradient(40% 40% at 80% 75%, rgba(255,63,210,0.30), transparent 70%),
               radial-gradient(45% 35% at 15% 80%, rgba(53,232,255,0.18), transparent 70%)`
            : `radial-gradient(60% 50% at ${55 + Math.sin(t * 0.2) * 6}% 30%, rgba(255,63,210,0.45), transparent 70%),
               radial-gradient(45% 40% at 20% 70%, rgba(138,44,255,0.45), transparent 70%),
               radial-gradient(40% 35% at 85% 85%, rgba(182,255,59,0.14), transparent 70%)`,
      }}
    />
    <Stars t={t} />
  </div>
);

/** floor glow under the characters */
export const Floor: React.FC<{ color?: string; y?: number }> = ({ color = 'rgba(182,255,59,0.22)', y = 1040 }) => (
  <div
    style={{
      position: 'absolute',
      left: -200,
      right: -200,
      top: y - 140,
      height: 320,
      background: `radial-gradient(50% 40% at 50% 45%, ${color}, transparent 70%)`,
    }}
  />
);

export const Sparkles: React.FC<{ t: number; at: number; x: number; y: number; n?: number; color?: string; spread?: number; seed?: string }> = ({
  t,
  at,
  x,
  y,
  n = 18,
  color = C.green,
  spread = 260,
  seed = 'sp',
}) => {
  const lt = t - at;
  if (lt < 0 || lt > 1.4) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {new Array(n).fill(0).map((_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const sp = (0.4 + random(`${seed}s${i}`) * 0.6) * spread;
        const d = io(lt, 0, 1.1, 0, 1, Easing.out(Easing.cubic)) * sp;
        const s = (1 - lt / 1.4) * (6 + random(`${seed}z${i}`) * 10);
        const px = x + Math.cos(a) * d;
        const py = y + Math.sin(a) * d + lt * lt * 60;
        return (
          <path
            key={i}
            d={`M ${px} ${py - s} L ${px + s * 0.3} ${py - s * 0.3} L ${px + s} ${py} L ${px + s * 0.3} ${py + s * 0.3} L ${px} ${py + s} L ${px - s * 0.3} ${py + s * 0.3} L ${px - s} ${py} L ${px - s * 0.3} ${py - s * 0.3} Z`}
            fill={i % 3 === 0 ? '#fff' : color}
            opacity={1 - lt / 1.4}
          />
        );
      })}
    </svg>
  );
};

export const Caption: React.FC<{ text: string; who: 'noah' | 'donny'; o: number }> = ({ text, who, o }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 34,
      display: 'flex',
      justifyContent: 'center',
      opacity: o,
      transform: `translateY(${(1 - o) * 14}px)`,
    }}
  >
    <div
      style={{
        maxWidth: 1340,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        padding: '14px 26px 14px 16px',
        borderRadius: 22,
        background: 'rgba(8,3,18,0.72)',
        border: `2px solid ${who === 'noah' ? 'rgba(182,255,59,0.55)' : 'rgba(255,122,26,0.6)'}`,
        boxShadow: '0 10px 40px rgba(0,0,0,0.45)',
      }}
    >
      <div
        style={{
          fontFamily: TITLE,
          fontSize: 28,
          letterSpacing: 1,
          color: C.ink,
          background: who === 'noah' ? C.green : C.orange,
          padding: '4px 14px',
          borderRadius: 12,
          flexShrink: 0,
        }}
      >
        {who === 'noah' ? 'NOAH' : 'DONNY'}
      </div>
      <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 36, lineHeight: 1.22, color: '#fff' }}>{text}</div>
    </div>
  </div>
);

export const frameT = (frame: number) => frame / FPS;
