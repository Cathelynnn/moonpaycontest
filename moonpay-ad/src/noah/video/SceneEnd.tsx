import React from 'react';
import { Img, staticFile } from 'remotion';
import { blinkAt, idle, Puppet } from './Puppet2';
import { SC, talkAmp, wordAt } from './timeline';
import { C, Floor, Grade, SpaceBg, Sparkles, Spores, TITLE, UI, camAt, camLayer, io, pop } from './ui';

const ONE = wordAt('17_noah', 0);
const STAY = wordAt('18_donny', 4);
const CARD = SC.card;

export const SceneEnd: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const lt = t - SC.end;
  const di = idle(t, 0);
  const ni = idle(t, 6);
  const cam = camAt(t, [
    { at: SC.end, x: 960, y: 560, z: 1.0 },
    { at: ONE - 0.05, x: 1150, y: 700, z: 1.7, cut: true },
    { at: wordAt('18_donny', 0) - 0.08, x: 800, y: 650, z: 1.7, cut: true },
    { at: STAY + 0.45, x: 960, y: 600, z: 1.1, dur: 0.6 },
    { at: CARD - 0.2, x: 960, y: 560, z: 1.0, dur: 0.8 },
  ]);
  const open = io(t, ONE - 0.1, ONE + 0.3) * io(t, ONE + 2.6, ONE + 3.0, 1, 0);
  const chill = io(t, STAY - 0.2, STAY + 0.3);
  const happy = t > STAY + 0.5 && t < STAY + 1.4 ? Math.sin(((t - STAY - 0.5) / 0.45) * Math.PI) : 0;
  const card = io(t, CARD, CARD + 0.6);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: C.ink }}>
      <div style={camLayer(cam, 0.3)}>
        <div style={{ position: 'absolute', left: -700, top: -500, width: 3320, height: 2080 }}>
          <SpaceBg t={t} />
        </div>
      </div>
      <div style={camLayer(cam, 0.6)}>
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
      </div>
      <div style={camLayer(cam, 1)}>
      <Floor y={1040} />
      <Puppet
        who="donny"
        x={720}
        y={1040}
        height={600}
        armL={{ sh: 6 + di.arm + 20 * chill, el: 10 + 85 * chill }}
        armR={{ sh: 6 - di.arm + 20 * chill, el: 10 + 85 * chill }}
        head={di.head + 7 * chill}
        lean={-3 * chill + di.lean}
        squash={di.squash}
        talk={talkAmp('donny', t)}
        mood={chill > 0.5 ? 'happy' : 'neutral'}
        blink={0}
        rim="rgba(53,232,255,0.8)"
      />
      <Puppet
        who="noah"
        x={1230}
        y={1040 - Math.max(0, happy) * 55}
        height={520}
        armL={{ sh: 6 + ni.arm + 110 * open + 140 * Math.max(0, happy), el: 8 - 30 * open - 20 * Math.max(0, happy) }}
        armR={{ sh: 6 - ni.arm + 110 * open + 140 * Math.max(0, happy), el: 8 - 30 * open - 20 * Math.max(0, happy) }}
        head={ni.head + 5 * open}
        lean={ni.lean}
        squash={ni.squash}
        talk={talkAmp('noah', t)}
        blink={blinkAt(frame, 6)}
        mood={happy > 0 || open > 0.5 ? 'grin' : 'happy'}
        rim="rgba(182,255,59,0.85)"
      />
      <Sparkles t={t} at={STAY + 0.5} x={1230} y={700} n={22} seed="st" />
      </div>
      <Spores t={t} seed="espore" />
      <Grade />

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
