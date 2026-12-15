import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT_HEAD, FONT_UI, clamp01, ease, lerp, outBack, outCubic } from './theme';
import { Icon } from './ui';

/** Big chapter slam ("STEP 1 / SIGN UP") that shrinks into a header chip top-left. */
export const Chapter: React.FC<{ t: number; at: number; num: number; title: string }> = ({ t, at, num, title }) => {
  if (t < at) return null;
  const slam = outBack((t - at) / 0.35);
  const settle = outCubic((t - at - 1.25) / 0.5);
  const scale = lerp(lerp(1.6, 1, clamp01(slam)), 0.32, settle);
  const x = lerp(960, 300, settle);
  const y = lerp(470, 96, settle);
  const veil = (1 - settle) * 0.75 * clamp01((t - at) / 0.1);
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(9,11,22,${veil})` }} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', transform: `translate(${x - 960}px, ${y - 540}px)` }}>
        <div style={{ transform: `scale(${scale})`, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: FONT_UI, fontWeight: 800, fontSize: 64, letterSpacing: 14, paddingLeft: 14, color: C.mint }}>STEP {num}</div>
          <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 230, lineHeight: 0.95, letterSpacing: -6, color: C.text }}>{title}</div>
        </div>
      </AbsoluteFill>
    </>
  );
};

export type Step = { label: string; at: number; sub?: string };

/** Left-hand progress list for a tutorial section. */
export const StepList: React.FC<{ t: number; steps: Step[]; appear: number }> = ({ t, steps, appear }) => {
  const k = ease(t, appear, 0.5);
  const current = steps.reduce((acc, s, i) => (t >= s.at - 0.15 ? i : acc), -1);
  return (
    <div style={{ position: 'absolute', left: 130, top: 230, width: 620, opacity: k, transform: `translateX(${(1 - k) * -40}px)` }}>
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        const a = ease(t, s.at - 0.15, 0.3);
        return (
          <div key={s.label} style={{ display: 'flex', gap: 26, alignItems: 'flex-start', marginBottom: 34, opacity: active ? 1 : done ? 0.75 : 0.35 }}>
            <div style={{ width: 58, height: 58, borderRadius: 29, flexShrink: 0, display: 'grid', placeItems: 'center', fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 28, background: done ? 'rgba(61,245,176,0.16)' : active ? C.mint : 'rgba(255,255,255,0.06)', color: active ? C.bg : C.text, border: `2px solid ${done || active ? C.mint : C.line}`, boxShadow: active ? `0 0 ${30 * a}px rgba(61,245,176,0.6)` : 'none' }}>
              {done ? Icon.check({ size: 30 }) : i + 1}
            </div>
            <div style={{ paddingTop: 6 }}>
              <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: active ? 44 : 36, color: C.text, letterSpacing: -0.5 }}>{s.label}</div>
              {s.sub && active && <div style={{ fontFamily: FONT_UI, fontSize: 26, color: C.muted, marginTop: 6, opacity: a }}>{s.sub}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Right-hand stage for the mock UI. Children swap with a quick slide. */
export const Panel: React.FC<{ t: number; from: number; to: number; children: React.ReactNode; top?: number }> = ({ t, from, to, children, top = 190 }) => {
  if (t < from - 0.05 || t > to + 0.05) return null;
  const i = ease(t, from, 0.4);
  const o = ease(t, to - 0.3, 0.3);
  return (
    <div style={{ position: 'absolute', left: 860, top, width: 940, opacity: i * (1 - o), transform: `translateX(${(1 - i) * 80 - o * 60}px)` }}>
      {children}
    </div>
  );
};

/** Scene wrapper: slides in from the right and out to the left. */
export const SceneSlide: React.FC<{ t: number; from: number; to: number; children: React.ReactNode }> = ({ t, from, to, children }) => {
  if (t < from - 0.05 || t > to + 0.4) return null;
  const i = outCubic((t - from) / 0.45);
  const o = outCubic((t - to) / 0.4);
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, i * 1.5) * (1 - o), transform: `translateX(${(1 - i) * 160 - o * 160}px)`, filter: `blur(${(1 - i) * 8 + o * 8}px)` }}>
      {children}
    </AbsoluteFill>
  );
};
