import React from 'react';
import { Img, staticFile } from 'remotion';
import { blinkAt, Character } from './Character';
import { SC, talkAmp, wordAt } from './timeline';
import { C, Floor, SpaceBg, Sparkles, TITLE, UI, io, pop } from './ui';

const W = (n: number) => wordAt('06_noah', n);
const OPEN = 34.4;
const STEPS = [
  { at: W(6), text: 'Find the evidence', col: C.cyan },
  { at: W(9), text: 'Understand the risks', col: C.magenta },
  { at: W(12), text: 'Research before you decide', col: C.green },
];
const QUERY = 'Token name, ticker or address';

export const DONNY_X = 300;
export const NOAH_X = 1620;

export const SceneScout: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const lt = t - SC.scout;
  const island = io(t, SC.scout, SC.scout + 1.0);
  const panel = pop(t, OPEN, 0.55);
  const typed = Math.floor(io(t, W(1), W(5) + 0.4, 0, QUERY.length, (x) => x));
  const scan = io(t, W(5) + 0.3, W(6) - 0.05);
  const breathe = (s: number) => 1 + 0.012 * Math.sin(t * 2.4 + s);

  // Donny: shrug on "so what is this place?", then watches
  const shrug = io(t, wordAt('05_donny', 1) - 0.1, wordAt('05_donny', 1) + 0.2) * io(t, wordAt('05_donny', 5) + 0.4, wordAt('05_donny', 5) + 0.8, 1, 0);
  // NOAH: points at the panel on "NOAH Scout!" and on each step
  const beat = Math.max(
    io(t, W(0), W(0) + 0.2) * io(t, W(0) + 0.9, W(0) + 1.2, 1, 0),
    ...STEPS.map((s) => io(t, s.at - 0.1, s.at + 0.1) * io(t, s.at + 0.7, s.at + 0.95, 1, 0)),
  );

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <SpaceBg t={t} />
      <Img
        src={staticFile('noah/art/scout.png')}
        style={{
          position: 'absolute',
          left: 960 - 390,
          top: -30 + (1 - island) * 500 + Math.sin(t * 1.4) * 10,
          width: 780,
          height: 585,
          opacity: island * io(t, OPEN - 0.2, OPEN + 0.3, 1, 0.35),
          transform: `scale(${1 - 0.18 * io(t, OPEN - 0.2, OPEN + 0.4)})`,
          transformOrigin: '50% 0%',
        }}
      />
      <Floor y={1040} />

      {/* Scout panel */}
      {t > OPEN - 0.05 ? (
        <div
          style={{
            position: 'absolute',
            left: 960 - 420,
            top: 300,
            width: 840,
            padding: '30px 38px 34px',
            borderRadius: 34,
            background: 'linear-gradient(160deg, rgba(40,16,80,0.92), rgba(12,5,26,0.92))',
            border: '2px solid rgba(53,232,255,0.55)',
            boxShadow: '0 0 60px rgba(138,44,255,0.55), inset 0 0 40px rgba(53,232,255,0.12)',
            transform: `scale(${panel}) translateY(${(1 - panel) * 80}px)`,
            transformOrigin: '50% 100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <svg width={44} height={44} viewBox="0 0 44 44">
              <path d="M22 2 L42 22 L22 42 L2 22 Z" fill="none" stroke={C.green} strokeWidth={5} />
              <circle cx={22} cy={22} r={6} fill={C.green} />
            </svg>
            <div style={{ fontFamily: TITLE, fontSize: 62, color: '#fff', lineHeight: 1 }}>
              NOAH <span style={{ color: C.green }}>Scout</span>
            </div>
          </div>
          <div style={{ fontFamily: UI, fontWeight: 500, fontSize: 30, color: 'rgba(255,255,255,0.75)', marginTop: 8 }}>
            Have a token in mind?
          </div>
          {/* search bar */}
          <div
            style={{
              marginTop: 20,
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '16px 20px',
              borderRadius: 18,
              background: 'rgba(0,0,0,0.45)',
              border: '2px solid rgba(255,255,255,0.18)',
              overflow: 'hidden',
            }}
          >
            <svg width={34} height={34} viewBox="0 0 34 34">
              <circle cx={14} cy={14} r={10} fill="none" stroke={C.cyan} strokeWidth={4} />
              <path d="M22 22 L31 31" stroke={C.cyan} strokeWidth={5} strokeLinecap="round" />
            </svg>
            <div style={{ fontFamily: UI, fontWeight: 500, fontSize: 32, color: 'rgba(255,255,255,0.9)' }}>
              {QUERY.slice(0, typed)}
              <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: C.green }}>|</span>
            </div>
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: `${scan * 100 - 20}%`,
                width: '20%',
                background: 'linear-gradient(90deg, transparent, rgba(182,255,59,0.45), transparent)',
                opacity: scan > 0 && scan < 1 ? 1 : 0,
              }}
            />
          </div>
          {/* steps */}
          <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {STEPS.map((s, i) => {
              const p = pop(t, s.at - 0.05, 0.4);
              return (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    opacity: Math.min(1, p * 2),
                    transform: `translateX(${(1 - p) * -40}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 14,
                      background: s.col,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transform: `scale(${p})`,
                    }}
                  >
                    <svg width={28} height={28} viewBox="0 0 28 28">
                      <path d="M5 15 L11 21 L23 7" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 38, color: '#fff' }}>{s.text}</div>
                </div>
              );
            })}
          </div>
          <div style={{ fontFamily: UI, fontSize: 22, color: 'rgba(255,255,255,0.55)', marginTop: 18 }}>
            Free to explore · No account or wallet required
          </div>
        </div>
      ) : null}
      <Sparkles t={t} at={OPEN} x={960} y={560} n={20} spread={420} color={C.cyan} seed="sc" />

      <Character
        who="donny"
        x={DONNY_X}
        y={1040}
        height={620}
        armL={6 + 26 * shrug + 3 * Math.sin(t * 2)}
        armR={6 + 26 * shrug + 3 * Math.sin(t * 2 + 1)}
        lean={-3 * shrug + 1.5 * Math.sin(t * 1.1)}
        squash={breathe(0)}
        talk={talkAmp('donny', t)}
      />
      <Character
        who="noah"
        x={NOAH_X}
        y={1040}
        height={540}
        armL={6 + 4 * Math.sin(t * 2.3) + 92 * beat}
        armR={6 + 4 * Math.sin(t * 2.3 + 1)}
        lean={-4 * beat + 1.5 * Math.sin(t * 1.3)}
        squash={breathe(1)}
        talk={talkAmp('noah', t)}
        blink={blinkAt(frame, 3)}
      />
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: io(lt, 0, 0.35, 1, 0) }} />
    </div>
  );
};
