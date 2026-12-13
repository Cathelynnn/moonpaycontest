import React from 'react';
import { Img, staticFile } from 'remotion';
import { SC, wordAt } from './timeline';
import { C, Stars, TITLE, UI, io, pop, shake } from './ui';

const W02 = (n: number) => wordAt('02_noah', n);
const CREW = [
  { name: 'BLIP', verb: 'watches', at: W02(0), col: C.cyan, icon: 'eye' },
  { name: 'GLITCH', verb: 'asks “how do you know?”', at: W02(2), col: C.magenta, icon: 'q' },
  { name: 'ECHO', verb: 'keeps', at: W02(8), col: C.green, icon: 'rec' },
] as const;
const MOTTO = [
  { w: 'OBSERVE.', at: W02(10), col: C.cyan },
  { w: 'UNDERSTAND.', at: W02(11), col: C.green },
  { w: 'QUESTION.', at: W02(12), col: C.magenta },
];

const Icon: React.FC<{ kind: string; col: string }> = ({ kind, col }) => (
  <svg width={64} height={64} viewBox="0 0 64 64">
    {kind === 'eye' ? (
      <>
        <path d="M4 32 Q32 6 60 32 Q32 58 4 32 Z" fill="none" stroke={col} strokeWidth={5} />
        <circle cx={32} cy={32} r={10} fill={col} />
      </>
    ) : kind === 'q' ? (
      <text x={32} y={52} textAnchor="middle" fontFamily={TITLE} fontSize={58} fill={col}>
        ?
      </text>
    ) : (
      <>
        <circle cx={32} cy={32} r={24} fill="none" stroke={col} strokeWidth={5} />
        <circle cx={32} cy={32} r={11} fill={col} />
      </>
    )}
  </svg>
);

export const SceneCrew: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - SC.crew;
  const motto = t >= MOTTO[0].at - 0.15;
  const sk = MOTTO.reduce((a, m) => {
    const s = shake(t, m.at, 12, 0.4);
    return { x: a.x + s.x, y: a.y + s.y };
  }, { x: 0, y: 0 });
  const bannerUp = io(t, MOTTO[0].at - 0.3, MOTTO[0].at + 0.3, 0, 1);
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: C.ink }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${sk.x}px, ${sk.y}px)` }}>
        <Img
          src={staticFile('noah/art/the-nest.jpg')}
          style={{
            position: 'absolute',
            left: -120,
            top: 0,
            width: 2160,
            height: 1080,
            objectFit: 'cover',
            filter: 'blur(7px) brightness(0.32) saturate(1.2)',
            transform: `scale(${1.05 + lt * 0.01})`,
          }}
        />
        <Stars t={t} n={70} seed="crew" />
        {/* the crew (official banner art) */}
        <div
          style={{
            position: 'absolute',
            left: 960 - 470,
            top: 40 - bannerUp * 20,
            width: 940,
            height: 716,
            overflow: 'hidden',
            mixBlendMode: 'screen',
            WebkitMaskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)',
            transform: `scale(${(0.92 + 0.08 * pop(t, SC.crew, 0.6)) * (1 - bannerUp * 0.12)})`,
            transformOrigin: '50% 0%',
            opacity: io(t, SC.crew, SC.crew + 0.5),
          }}
        >
          <Img
            src={staticFile('noah/art/banner.jpg')}
            style={{ position: 'absolute', left: -1150, top: -4, width: 2172, height: 724 }}
          />
        </div>

        {/* name tags */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 780,
            display: 'flex',
            justifyContent: 'center',
            gap: 34,
            opacity: io(t, MOTTO[0].at - 0.35, MOTTO[0].at - 0.05, 1, 0),
          }}
        >
          {CREW.map((c) => {
            const p = pop(t, c.at - 0.05, 0.45);
            return (
              <div
                key={c.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '14px 28px 14px 18px',
                  borderRadius: 26,
                  background: 'rgba(8,3,18,0.8)',
                  border: `3px solid ${c.col}`,
                  boxShadow: `0 0 30px ${c.col}66`,
                  transform: `scale(${p}) translateY(${(1 - p) * 40}px)`,
                  opacity: Math.min(1, p * 2),
                }}
              >
                <Icon kind={c.icon} col={c.col} />
                <div>
                  <div style={{ fontFamily: TITLE, fontSize: 60, lineHeight: 1, color: c.col }}>{c.name}</div>
                  <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 28, color: '#fff' }}>{c.verb}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* motto slam */}
        {motto ? (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 730, display: 'flex', justifyContent: 'center', gap: 40 }}>
            {MOTTO.map((m) => {
              const p = pop(t, m.at - 0.04, 0.35);
              return (
                <div
                  key={m.w}
                  style={{
                    fontFamily: TITLE,
                    fontSize: 104,
                    lineHeight: 1,
                    color: m.col,
                    textShadow: `0 0 40px ${m.col}aa, 6px 6px 0 ${C.ink}`,
                    transform: `scale(${t < m.at - 0.04 ? 0 : 2.2 - 1.2 * p})`,
                    opacity: t < m.at - 0.04 ? 0 : Math.min(1, (t - m.at + 0.04) * 8),
                  }}
                >
                  {m.w}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
      {/* flash into the portal scene */}
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: io(t, SC.portal - 0.35, SC.portal, 0, 1) }} />
      <div style={{ position: 'absolute', inset: 0, background: '#e9ffd0', opacity: io(t, SC.crew, SC.crew + 0.5, 0.85, 0) }} />
    </div>
  );
};
