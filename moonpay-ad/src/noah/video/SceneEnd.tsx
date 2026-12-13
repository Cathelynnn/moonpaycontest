import React from 'react';
import { Img, staticFile } from 'remotion';
import { blinkAt, Character } from './Character';
import { SC, talkAmp, wordAt } from './timeline';
import { C, Floor, SpaceBg, Sparkles, TITLE, UI, io, pop } from './ui';

const ONE = wordAt('17_noah', 0);
const STAY = wordAt('18_donny', 4);
const CARD = SC.card;

export const SceneEnd: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const lt = t - SC.end;
  const breathe = (s: number) => 1 + 0.012 * Math.sin(t * 2.4 + s);
  const open = io(t, ONE - 0.1, ONE + 0.3) * io(t, ONE + 2.6, ONE + 3.0, 1, 0);
  const chill = io(t, STAY - 0.2, STAY + 0.3);
  const happy = t > STAY + 0.5 && t < STAY + 1.4 ? Math.sin(((t - STAY - 0.5) / 0.45) * Math.PI) : 0;
  const card = io(t, CARD, CARD + 0.6);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <SpaceBg t={t} />
      <div
        style={{
          position: 'absolute',
          left: 960 - 330,
          top: 10 - card * 60,
          width: 660,
          height: 503,
          overflow: 'hidden',
          mixBlendMode: 'screen',
          WebkitMaskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)',
          opacity: io(t, SC.end, SC.end + 0.8) * (1 - 0.85 * card),
          transform: `scale(${1.04 - lt * 0.004})`,
        }}
      >
        <Img src={staticFile('noah/art/banner.jpg')} style={{ position: 'absolute', left: -808, top: -3, width: 1526, height: 509 }} />
      </div>
      <Floor y={1040} />

      <Character
        who="donny"
        x={720}
        y={1040}
        height={600}
        armL={6 + 3 * Math.sin(t * 2) + 22 * chill}
        armR={6 + 3 * Math.sin(t * 2 + 1) + 22 * chill}
        lean={-3 * chill + 1.5 * Math.sin(t * 1.1)}
        squash={breathe(0)}
        talk={talkAmp('donny', t)}
      />
      <Character
        who="noah"
        x={1230}
        y={1040 - Math.max(0, happy) * 55}
        height={520}
        armL={6 + 4 * Math.sin(t * 2.3) + 115 * open + 130 * Math.max(0, happy)}
        armR={6 + 4 * Math.sin(t * 2.3 + 1) + 115 * open + 130 * Math.max(0, happy)}
        lean={1.5 * Math.sin(t * 1.3)}
        squash={breathe(1)}
        talk={talkAmp('noah', t)}
        blink={blinkAt(frame, 6)}
      />
      <Sparkles t={t} at={STAY + 0.5} x={1230} y={700} n={22} seed="st" />

      {/* end card */}
      {card > 0 ? (
        <>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(rgba(7,3,15,0.85) 0%, rgba(7,3,15,0.55) 45%, transparent 70%)', opacity: card }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center' }}>
            <div
              style={{
                fontFamily: TITLE,
                fontSize: 124,
                lineHeight: 1,
                color: '#fff',
                textShadow: `6px 6px 0 ${C.purple}, 0 0 40px rgba(138,44,255,0.6)`,
                transform: `scale(${pop(t, CARD + 0.1, 0.5)})`,
              }}
            >
              A universe to <span style={{ color: C.green }}>explore.</span>
            </div>
            <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 58, color: C.cyan, marginTop: 22, opacity: io(t, CARD + 0.5, CARD + 0.8) }}>
              noahthenest.com
            </div>
            <div style={{ fontFamily: UI, fontWeight: 500, fontSize: 38, color: 'rgba(255,255,255,0.85)', marginTop: 6, opacity: io(t, CARD + 0.8, CARD + 1.1) }}>
              Research · Play · Explore &nbsp;—&nbsp; <span style={{ color: C.green }}>@NoahTheNest</span>
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 26,
              textAlign: 'center',
              fontFamily: UI,
              fontWeight: 500,
              fontSize: 26,
              letterSpacing: 3,
              color: 'rgba(255,255,255,0.6)',
              opacity: io(t, CARD + 1.0, CARD + 1.4),
            }}
          >
            FAN CREATION BY <span style={{ color: C.orange, fontWeight: 700 }}>DONNYSZN</span>
          </div>
        </>
      ) : null}
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: Math.max(io(lt, 0, 0.4, 1, 0), io(t, 79.2, 80, 0, 1)) }} />
    </div>
  );
};
