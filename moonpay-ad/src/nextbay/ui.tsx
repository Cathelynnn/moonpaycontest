import React from 'react';
import { C, FONT_HEAD, FONT_UI, clamp01, ease, outCubic, pop } from './theme';

// ---------------------------------------------------------------- icons (plain SVG; no emoji fonts needed)
type IconProps = { size?: number; color?: string; stroke?: number };
const svg = (size: number, children: React.ReactNode, vb = 24) => (
  <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} fill="none" style={{ display: 'block' }}>
    {children}
  </svg>
);
export const Icon = {
  check: ({ size = 24, color = C.mint, stroke = 2.6 }: IconProps) =>
    svg(size, <path d="M5 12.5l4.5 4.5L19 7.5" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />),
  x: ({ size = 24, color = C.red, stroke = 2.6 }: IconProps) =>
    svg(size, <path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth={stroke} strokeLinecap="round" />),
  coins: ({ size = 24, color = C.mint }: IconProps) =>
    svg(size, <>
      <ellipse cx="12" cy="6.5" rx="7" ry="3" stroke={color} strokeWidth="1.8" />
      <path d="M5 6.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5M5 11.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5" stroke={color} strokeWidth="1.8" />
    </>),
  gem: ({ size = 24, color = C.mint }: IconProps) =>
    svg(size, <path d="M6 4h12l3 5-9 11L3 9l3-5zM3 9h18M9 4l3 16M15 4l-3 16" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />),
  user: ({ size = 24, color = C.mint }: IconProps) =>
    svg(size, <>
      <circle cx="12" cy="8.5" r="4" stroke={color} strokeWidth="1.8" />
      <path d="M4 20c1.3-4 4.4-6 8-6s6.7 2 8 6" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </>),
  rocket: ({ size = 24, color = C.mint }: IconProps) =>
    svg(size, <>
      <path d="M12 3c3.5 2 5 5.5 5 9l-2.5 3h-5L7 12c0-3.5 1.5-7 5-9z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="12" cy="9.5" r="1.8" stroke={color} strokeWidth="1.6" />
      <path d="M9.5 18.5L12 21l2.5-2.5M7 12l-3 3 3 1M17 12l3 3-3 1" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
    </>),
  lock: ({ size = 24, color = C.mint }: IconProps) =>
    svg(size, <>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" stroke={color} strokeWidth="1.9" />
      <path d="M8 10.5V7.5a4 4 0 018 0v3" stroke={color} strokeWidth="1.9" />
      <circle cx="12" cy="15.5" r="1.4" fill={color} />
    </>),
  box: ({ size = 24, color = C.mint }: IconProps) =>
    svg(size, <path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5v-9zM3.5 7.5L12 12l8.5-4.5M12 12v9M7.8 5.2l8.5 4.6" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />),
  search: ({ size = 24, color = C.muted }: IconProps) =>
    svg(size, <><circle cx="10.5" cy="10.5" r="6" stroke={color} strokeWidth="2" /><path d="M15 15l5 5" stroke={color} strokeWidth="2" strokeLinecap="round" /></>),
  chat: ({ size = 24, color = C.mint }: IconProps) =>
    svg(size, <path d="M4 5.5h16v10H10l-4.5 4v-4H4v-10z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />),
  wallet: ({ size = 24, color = C.mint }: IconProps) =>
    svg(size, <>
      <rect x="3" y="6" width="18" height="13" rx="3" stroke={color} strokeWidth="1.8" />
      <path d="M3 9.5h18M16 14h2" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M6 6l9-3 1.5 3" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
    </>),
  warn: ({ size = 24, color = C.amber }: IconProps) =>
    svg(size, <><path d="M12 3.5l9.5 16.5h-19L12 3.5z" stroke={color} strokeWidth="1.9" strokeLinejoin="round" /><path d="M12 10v4.5" stroke={color} strokeWidth="2.2" strokeLinecap="round" /><circle cx="12" cy="17.3" r="1.2" fill={color} /></>),
  bell: ({ size = 24, color = C.mint }: IconProps) =>
    svg(size, <path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 1.5h-15L6 16.5zM10 20.5a2 2 0 004 0" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />),
  clock: ({ size = 24, color = C.amber }: IconProps) =>
    svg(size, <><circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth="1.9" /><path d="M12 7.5V12l3 2" stroke={color} strokeWidth="1.9" strokeLinecap="round" /></>),
  refund: ({ size = 24, color = C.mint }: IconProps) =>
    svg(size, <path d="M8 7H16a4 4 0 010 8H6M9 11l-4 4 4 4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />),
  heart: ({ size = 24, color = C.muted }: IconProps) =>
    svg(size, <path d="M12 19.5s-7.5-4.6-7.5-10A4.2 4.2 0 0112 7a4.2 4.2 0 017.5 2.5c0 5.4-7.5 10-7.5 10z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />),
  repost: ({ size = 24, color = C.muted }: IconProps) =>
    svg(size, <path d="M7 4.5L4 7.5l3 3M4 7.5h12a3 3 0 013 3V12M17 19.5l3-3-3-3M20 16.5H8a3 3 0 01-3-3V12" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />),
  reply: ({ size = 24, color = C.muted }: IconProps) =>
    svg(size, <path d="M4.5 5.5h15v10h-9l-4 3.5v-3.5h-2v-10z" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />),
  plus: ({ size = 24, color = C.bg }: IconProps) =>
    svg(size, <path d="M12 5v14M5 12h14" stroke={color} strokeWidth="2.6" strokeLinecap="round" />),
  photo: ({ size = 24, color = C.muted }: IconProps) =>
    svg(size, <><rect x="3.5" y="5" width="17" height="14" rx="2.5" stroke={color} strokeWidth="1.7" /><circle cx="9" cy="10" r="1.8" stroke={color} strokeWidth="1.5" /><path d="M5 17l4.5-4 3 2.5 3.5-3.5 3 3" stroke={color} strokeWidth="1.6" strokeLinejoin="round" /></>),
  chevron: ({ size = 24, color = C.muted }: IconProps) =>
    svg(size, <path d="M7 10l5 5 5-5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />),
};

// Generic brand-neutral sign-in marks (simple letters in coloured circles, not the companies' logos).
export const Mark: React.FC<{ letter: string; bg: string; fg?: string; size?: number }> = ({ letter, bg, fg = '#fff', size = 40 }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: bg, color: fg, display: 'grid', placeItems: 'center', fontFamily: FONT_HEAD, fontWeight: 700, fontSize: size * 0.5 }}>
    {letter}
  </div>
);

// ---------------------------------------------------------------- primitives
export const Card: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode; glow?: number }> = ({ style, children, glow = 0 }) => (
  <div
    style={{
      background: `linear-gradient(180deg, ${C.panel2} 0%, ${C.panel} 100%)`,
      border: `1.5px solid ${C.line}`,
      borderRadius: 28,
      boxShadow: `0 40px 80px rgba(0,0,0,0.45), 0 0 ${60 * glow}px rgba(61,245,176,${0.35 * glow})`,
      color: C.text,
      fontFamily: FONT_UI,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Button: React.FC<{ label: string; t: number; pressAt?: number; primary?: boolean; style?: React.CSSProperties; icon?: React.ReactNode }> = ({
  label, t, pressAt, primary = true, style, icon,
}) => {
  const p = pressAt === undefined ? 0 : Math.max(0, 1 - Math.abs(t - pressAt - 0.08) / 0.12);
  const done = pressAt !== undefined && t > pressAt;
  return (
    <div
      style={{
        height: 76, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
        background: primary ? C.mint : 'rgba(255,255,255,0.06)',
        color: primary ? C.bg : C.text,
        border: primary ? 'none' : `1.5px solid ${C.line}`,
        fontFamily: FONT_UI, fontWeight: 700, fontSize: 28,
        transform: `scale(${1 - 0.06 * clamp01(p * 1.4)})`,
        boxShadow: primary && done ? `0 0 ${40 * clamp01(1 - (t - (pressAt ?? 0)) / 0.8)}px ${C.mint}` : 'none',
        ...style,
      }}
    >
      {icon}
      {label}
    </div>
  );
};

/** A small tap ripple + fingertip dot drawn at (x, y) at time `at`. */
export const Tap: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const k = (t - at) / 0.55;
  if (t < at - 0.45 || k > 1) return null;
  const approach = clamp01((t - (at - 0.45)) / 0.45);
  const r = 18 + 50 * outCubic(Math.max(0, k));
  return (
    <div style={{ position: 'absolute', left: x, top: y, pointerEvents: 'none' }}>
      {k > 0 && (
        <div style={{ position: 'absolute', left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: r, border: `3px solid rgba(255,255,255,${0.7 * (1 - k)})` }} />
      )}
      <div
        style={{
          position: 'absolute', left: -16, top: -16, width: 32, height: 32, borderRadius: 16,
          background: 'rgba(255,255,255,0.9)', boxShadow: '0 4px 18px rgba(0,0,0,0.4)',
          opacity: Math.min(approach, 1 - clamp01(k * 1.5)),
          transform: `translate(${(1 - approach) * 60}px, ${(1 - approach) * 80}px) scale(${k > 0 ? 0.8 : 1})`,
        }}
      />
    </div>
  );
};

/** Row in a checklist; turns green with a check at `at`. */
export const CheckRow: React.FC<{ t: number; at: number; label: string; sub?: string; appear?: number }> = ({ t, at, label, sub, appear }) => {
  const a = appear === undefined ? 1 : ease(t, appear, 0.35);
  const on = pop(t, at, 0.4);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, opacity: a, transform: `translateY(${(1 - a) * 16}px)` }}>
      <div
        style={{
          width: 48, height: 48, borderRadius: 24, display: 'grid', placeItems: 'center',
          border: `2.5px solid ${t >= at ? C.mint : 'rgba(255,255,255,0.18)'}`,
          background: t >= at ? 'rgba(61,245,176,0.14)' : 'transparent',
        }}
      >
        <div style={{ transform: `scale(${on})` }}>{Icon.check({ size: 30 })}</div>
      </div>
      <div>
        <div style={{ fontSize: 30, fontWeight: 650, color: t >= at ? C.text : 'rgba(243,245,255,0.75)' }}>{label}</div>
        {sub && <div style={{ fontSize: 22, color: C.muted, marginTop: 4 }}>{sub}</div>}
      </div>
    </div>
  );
};

export const Chip: React.FC<{ label: string; active?: boolean; color?: string; style?: React.CSSProperties; icon?: React.ReactNode }> = ({ label, active, color = C.mint, style, icon }) => (
  <div
    style={{
      display: 'inline-flex', alignItems: 'center', gap: 10, padding: '12px 22px', borderRadius: 999,
      fontFamily: FONT_UI, fontWeight: 650, fontSize: 24,
      background: active ? color : 'rgba(255,255,255,0.06)',
      color: active ? C.bg : C.text,
      border: `1.5px solid ${active ? color : C.line}`,
      ...style,
    }}
  >
    {icon}
    {label}
  </div>
);

export const Avatar: React.FC<{ initials: string; color: string; size?: number }> = ({ initials, color, size = 56 }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: color, display: 'grid', placeItems: 'center', color: '#fff', fontFamily: FONT_HEAD, fontWeight: 700, fontSize: size * 0.38, flexShrink: 0 }}>
    {initials}
  </div>
);

export const Footnote: React.FC<{ t: number; from: number; to: number; text: string; bottom?: number }> = ({ t, from, to, text, bottom = 150 }) => {
  const o = Math.min(ease(t, from, 0.4), 1 - ease(t, to - 0.3, 0.3));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom, textAlign: 'center', fontFamily: FONT_UI, fontSize: 21, color: 'rgba(243,245,255,0.62)', opacity: o }}>
      {text}
    </div>
  );
};

export const Wordmark: React.FC<{ size?: number }> = ({ size = 120 }) => (
  <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: size, letterSpacing: -size * 0.03, lineHeight: 1, color: C.text, whiteSpace: 'nowrap' }}>
    NEXT <span style={{ color: C.mint }}>Bay</span>
  </div>
);
