import React from 'react';
import { Img, staticFile } from 'remotion';
import { blinkAt, idle, Puppet } from './Puppet2';
import { SC, talkAmp, wordAt } from './timeline';
import { C, Floor, Grade, Shot, SpaceBg, Sparkles, Spores, TITLE, UI, camAt, camLayer, io, pop } from './ui';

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

const SHOTS: Shot[] = [
  { at: SC.scout, x: 960, y: 520, z: 1.0 },
  { at: 31.4, x: DONNY_X + 80, y: 600, z: 1.75, cut: true },
  { at: OPEN - 0.05, x: 960, y: 540, z: 1.0, cut: true },
  { at: W(0) - 0.05, x: NOAH_X - 60, y: 680, z: 1.8, cut: true },
  { at: W(1) + 0.3, x: 960, y: 560, z: 1.32, cut: true },
  { at: W(12) - 0.1, x: 1080, y: 600, z: 1.12, dur: 0.8 },
];

export const SceneScout: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const lt = t - SC.scout;
  const island = io(t, SC.scout, SC.scout + 1.0);
  const panel = pop(t, OPEN, 0.55);
  const typed = Math.floor(io(t, W(1), W(5) + 0.4, 0, QUERY.length, (x) => x));
  const scan = io(t, W(5) + 0.3, W(6) - 0.05);
  const cam = camAt(t, SHOTS);
  const di = idle(t, 0);
  const ni = idle(t, 3);

  // Donny: shrug on "so what is this place?", then watches
  const shrug = io(t, wordAt('05_donny', 1) - 0.1, wordAt('05_donny', 1) + 0.2) * io(t, wordAt('05_donny', 5) + 0.4, wordAt('05_donny', 5) + 0.8, 1, 0);
  // NOAH: points at the panel on "NOAH Scout!" and on each step
  const beat = Math.max(
    io(t, W(0), W(0) + 0.2) * io(t, W(0) + 0.9, W(0) + 1.2, 1, 0),
    ...STEPS.map((s) => io(t, s.at - 0.1, s.at + 0.1) * io(t, s.at + 0.7, s.at + 0.95, 1, 0)),
  );

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: C.ink }}>
      <div style={camLayer(cam, 0.3)}>
        <div style={{ position: 'absolute', left: -700, top: -500, width: 3320, height: 2080 }}>
          <SpaceBg t={t} />
        </div>
      </div>
      <div style={camLayer(cam, 1)}>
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

      <Puppet
        who="donny"
        x={DONNY_X}
        y={1040}
        height={620}
        armL={{ sh: 6 + 30 * shrug + di.arm, el: 10 + 70 * shrug }}
        armR={{ sh: 6 + 30 * shrug - di.arm, el: 10 + 70 * shrug }}
        head={di.head + 8 * shrug - 5 * io(t, OPEN, OPEN + 0.4)}
        lean={-3 * shrug + di.lean}
        squash={di.squash}
        talk={talkAmp('donny', t)}
        mood={t > OPEN + 0.5 && t < OPEN + 2 ? 'surprised' : 'neutral'}
        rim="rgba(53,232,255,0.8)"
      />
      <Puppet
        who="noah"
        x={NOAH_X}
        y={1040}
        height={540}
        armL={{ sh: 6 + ni.arm + 88 * beat, el: 8 - 10 * beat }}
        armR={{ sh: 6 - ni.arm + 30 * io(t, W(0) - 0.1, W(0) + 0.2) * io(t, W(0) + 1.0, W(0) + 1.3, 1, 0), el: 10 + 80 * io(t, W(0) - 0.1, W(0) + 0.2) * io(t, W(0) + 1.0, W(0) + 1.3, 1, 0) }}
        head={ni.head - 6 * beat}
        lean={-4 * beat + ni.lean}
        squash={ni.squash}
        talk={talkAmp('noah', t)}
        blink={blinkAt(frame, 3)}
        mood={t < W(1) ? 'grin' : beat > 0.5 ? 'happy' : 'neutral'}
        rim="rgba(182,255,59,0.85)"
      />
      </div>
      <Spores t={t} seed="sspore" colors={[C.cyan, C.magenta, C.purple]} />
      <Grade />
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: io(lt, 0, 0.35, 1, 0) }} />
    </div>
  );
};
