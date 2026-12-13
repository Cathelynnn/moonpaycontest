import React from 'react';
import { Easing, Img, staticFile } from 'remotion';
import { blinkAt, idle, Puppet } from './Puppet2';
import { DONNY_X, NOAH_X } from './SceneScout';
import { SC, talkAmp, wordAt } from './timeline';
import { C, Floor, Grade, Sparkles, Spores, Stars, TITLE, UI, addShake, camAt, camLayer, io, pop, shake } from './ui';

const ENTER = SC.gallery;
const INSIDE = ENTER + 0.75;
const T_TITLE = wordAt('11_noah', 0);
const T_BEAUT = wordAt('11_noah', 3);
const T_STRANGE = wordAt('11_noah', 5);
const T_READ = 59.4;
const T_DEV = 61.7;
const T_SHOVEL = wordAt('13_noah', 1);
const T_LAUGH = 63.7;
const T_TV = SC.tv;
const T_ONE = 65.4;
const TV_ON = 66.2;
const T_SOON = wordAt('16_noah', 2);

// camera focus over the gallery wall: [time, focusX, focusY, scale]
const CAM: [number, number, number, number][] = [
  [INSIDE, 960, 520, 1.0],
  [T_READ - 0.3, 960, 520, 1.0],
  [T_READ + 0.4, 960, 300, 1.75],
  [T_DEV - 0.2, 960, 330, 1.75],
  [T_DEV + 0.5, 960, 690, 1.75],
  [T_LAUGH + 0.1, 960, 690, 1.75],
  [T_LAUGH + 0.8, 960, 520, 1.0],
];
const cam = (t: number) => {
  let i = 0;
  while (i < CAM.length - 1 && t > CAM[i + 1][0]) i++;
  if (i >= CAM.length - 1) return CAM[CAM.length - 1].slice(1) as number[];
  const [a, ax, ay, as] = CAM[i];
  const [b, bx, by, bs] = CAM[i + 1];
  const k = io(t, a, b, 0, 1, Easing.inOut(Easing.cubic));
  return [ax + (bx - ax) * k, ay + (by - ay) * k, as + (bs - as) * k];
};

const Frame: React.FC<{ x: number; y: number; w: number; h: number; src: string; col: string }> = ({ x, y, w, h, src, col }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      padding: 14,
      borderRadius: 10,
      background: 'linear-gradient(145deg, #2c1250, #0f0620)',
      border: `4px solid ${col}`,
      boxShadow: `0 0 50px ${col}88, 0 30px 60px rgba(0,0,0,0.6)`,
    }}
  >
    <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 4 }} />
  </div>
);

const Static: React.FC<{ frame: number; w: number; h: number }> = ({ frame, w, h }) => (
  <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}>
    <filter id="tvnoise">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={frame % 50} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width={w} height={h} filter="url(#tvnoise)" />
  </svg>
);

export const SceneGallery: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const sk = addShake(shake(t, T_SHOVEL, 22, 0.5), shake(t, TV_ON, 10, 0.3));
  const [fx, fy, s] = cam(t);
  const camT = `translate(${960 - fx * s}px, ${520 - fy * s}px) scale(${s})`;
  const enterK = io(t, ENTER, INSIDE, 0, 1, Easing.in(Easing.cubic));
  const tvK = io(t, T_TV - 0.1, T_TV + 0.5);
  const di = idle(t, 0);
  const ni = idle(t, 5);
  const scam = camAt(t, [
    { at: INSIDE, x: 960, y: 540, z: 1.0 },
    { at: T_LAUGH - 0.05, x: DONNY_X + 160, y: 600, z: 1.75, cut: true },
    { at: T_ONE - 0.1, x: 900, y: 560, z: 1.0, cut: true },
    { at: wordAt('16_noah', 0) - 0.08, x: NOAH_X - 160, y: 660, z: 1.85, cut: true },
    { at: T_SOON - 0.1, x: 960, y: 520, z: 1.05, cut: true },
  ]);

  // Donny: reads (leans in), laughs, points at the TV
  const read = io(t, T_READ - 0.2, T_READ + 0.2) * io(t, T_DEV, T_DEV + 0.4, 1, 0);
  const laugh = io(t, T_LAUGH - 0.1, T_LAUGH + 0.1) * io(t, T_LAUGH + 1.3, T_LAUGH + 1.7, 1, 0);
  const point = io(t, T_ONE - 0.15, T_ONE + 0.15) * io(t, T_ONE + 1.6, T_ONE + 2.0, 1, 0);
  // NOAH: smug presenting on "hold my shovel", whisper lean for NOAH TV
  const smug = io(t, T_DEV - 0.1, T_DEV + 0.2) * io(t, T_LAUGH + 1.0, T_LAUGH + 1.4, 1, 0);
  const present = io(t, T_TITLE, T_TITLE + 0.25) * io(t, T_STRANGE + 0.8, T_STRANGE + 1.2, 1, 0);
  const whisper = io(t, wordAt('16_noah', 0) - 0.2, wordAt('16_noah', 0) + 0.2);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: C.ink }}>
      {/* fly into the gallery island */}
      {t < INSIDE ? (
        <div style={{ position: 'absolute', inset: 0 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(60% 50% at 50% 40%, rgba(138,44,255,0.5), #07030f 70%)' }} />
          <Stars t={t} n={120} seed="gal" />
          <Img
            src={staticFile('noah/art/gallery.png')}
            style={{
              position: 'absolute',
              left: 960 - 480,
              top: 120,
              width: 960,
              height: 720,
              transform: `scale(${1 + enterK * 4})`,
              transformOrigin: '50% 47%',
            }}
          />
        </div>
      ) : null}

      {t >= INSIDE - 0.05 ? (
        <div style={{ position: 'absolute', inset: 0 }}>
          <div style={camLayer(scam, 0.6, sk)}>
          {/* gallery wall (camera) */}
          <div style={{ position: 'absolute', inset: -300, opacity: 1 - tvK }}>
           <div style={{ position: 'absolute', left: 300, top: 300, width: 1920, height: 1080 }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: camT }}>
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(#1c0835, #2b0d4d 70%, #12061f 82%, #0a0414)' }} />
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  style={{ position: 'absolute', left: i * 300 - 40, top: 0, width: 16, height: 880, background: 'linear-gradient(rgba(255,63,210,0.0), rgba(255,63,210,0.35), rgba(255,63,210,0))' }}
                />
              ))}
              {/* spotlights */}
              {[960, 1640].map((x, i) => (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: x - 420,
                    top: -80,
                    width: 840,
                    height: 980,
                    background: 'radial-gradient(45% 60% at 50% 30%, rgba(255,240,200,0.20), transparent 70%)',
                  }}
                />
              ))}
              <Frame x={680} y={80} w={560} h={700} src="noah/art/hold-my-shovel.jpg" col={C.green} />
              <Frame x={1470} y={110} w={340} h={425} src="noah/art/degen-court.jpg" col={C.magenta} />
              <div style={{ position: 'absolute', left: 0, right: 0, top: 880, height: 200, background: 'linear-gradient(rgba(138,44,255,0.25), transparent)' }} />
              {/* title */}
              <div style={{ position: 'absolute', left: 70, top: 60, width: 600, opacity: io(t, T_READ - 0.4, T_READ - 0.1, 1, 0) + io(t, T_LAUGH + 0.6, T_LAUGH + 1.0) }}>
                <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 21, letterSpacing: 4, color: C.cyan, opacity: io(t, T_TITLE, T_TITLE + 0.3) }}>
                  ORIGINAL ART · OPEN TO EVERYONE
                </div>
                <div
                  style={{
                    fontFamily: TITLE,
                    fontSize: 84,
                    lineHeight: 0.95,
                    color: '#fff',
                    textShadow: `5px 5px 0 ${C.purple}`,
                    transform: `scale(${pop(t, T_TITLE, 0.45)})`,
                    transformOrigin: '0 50%',
                  }}
                >
                  The NEST
                  <br />
                  <span style={{ color: C.green }}>Gallery</span>
                </div>
                <div style={{ fontFamily: TITLE, fontSize: 50, color: C.magenta, marginTop: 10, opacity: io(t, T_BEAUT - 0.05, T_BEAUT + 0.2) }}>
                  Beautiful Mistakes.
                </div>
                <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 34, color: 'rgba(255,255,255,0.85)', marginTop: 0, opacity: io(t, T_STRANGE - 0.05, T_STRANGE + 0.2) }}>
                  Strange art.
                </div>
              </div>
            </div>
          </div>

          </div>
          {/* NOAH TV */}
          {tvK > 0 ? (
            <div style={{ position: 'absolute', inset: 0, opacity: tvK }}>
              <div style={{ position: 'absolute', inset: -600, background: 'radial-gradient(35% 35% at 50% 45%, #2a0d4a, #07030f 75%)' }} />
              <Stars t={t} n={60} seed="tv" />
              <div style={{ position: 'absolute', left: 960 - 380, top: 150, width: 760, height: 560, transform: `scale(${0.85 + 0.15 * tvK})` }}>
                <svg width={760} height={620} style={{ position: 'absolute', left: 0, top: -90 }}>
                  <path d="M300 100 L230 10 M460 100 L540 10" stroke="#c9b6ff" strokeWidth={10} strokeLinecap="round" />
                  <circle cx={230} cy={10} r={10} fill={C.magenta} />
                  <circle cx={540} cy={10} r={10} fill={C.green} />
                </svg>
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 60,
                    background: 'linear-gradient(160deg, #5a2aa0, #2a0f55)',
                    border: '6px solid #c9b6ff',
                    boxShadow: '0 0 60px rgba(138,44,255,0.7)',
                  }}
                />
                <div style={{ position: 'absolute', left: 50, top: 50, width: 560, height: 420, borderRadius: 40, overflow: 'hidden', background: '#050208' }}>
                  {t > TV_ON ? (
                    <div style={{ position: 'absolute', inset: 0, transform: `scaleY(${io(t, TV_ON, TV_ON + 0.22, 0.02, 1)})`, background: '#cfd' }}>
                      {t < TV_ON + 0.75 ? <Static frame={frame} w={560} h={420} /> : null}
                      {t >= TV_ON + 0.7 ? (
                        <div
                          style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'radial-gradient(circle at 50% 45%, #2b0d4d, #07030f 80%)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <div
                            style={{
                              fontFamily: TITLE,
                              fontSize: 120,
                              color: C.green,
                              lineHeight: 1,
                              textShadow: `${Math.floor(t * 10) % 5 === 0 ? -10 : -4}px 0 0 ${C.magenta}, ${Math.floor(t * 10) % 5 === 0 ? 10 : 4}px 0 0 ${C.cyan}`,
                            }}
                          >
                            NOAH TV
                          </div>
                          <div
                            style={{
                              marginTop: 22,
                              fontFamily: TITLE,
                              fontSize: 46,
                              color: C.ink,
                              background: C.magenta,
                              padding: '6px 26px',
                              borderRadius: 999,
                              transform: `scale(${pop(t, T_SOON - 0.05, 0.4)})`,
                              opacity: Math.floor(t * 2.5) % 2 === 0 || t < T_SOON + 0.8 ? 1 : 0.55,
                            }}
                          >
                            COMING SOON
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                  <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(transparent 0 3px, rgba(0,0,0,0.22) 3px 5px)' }} />
                </div>
                <div style={{ position: 'absolute', right: 40, top: 120, display: 'flex', flexDirection: 'column', gap: 30 }}>
                  {[C.green, C.magenta].map((c, i) => (
                    <div key={i} style={{ width: 54, height: 54, borderRadius: '50%', background: '#1a0835', border: `5px solid ${c}` }} />
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          </div>
          <div style={camLayer(scam, 1, sk)}>
          <Floor y={1040} />
          <Puppet
            who="donny"
            x={DONNY_X}
            y={1040 - (laugh > 0 ? Math.abs(Math.sin((t - T_LAUGH) * 9)) * 26 * laugh : 0)}
            height={620}
            armL={{ sh: 6 + di.arm + 20 * laugh, el: 10 + 80 * laugh }}
            armR={{ sh: 6 - di.arm + 20 * laugh * (1 - point) + 84 * point, el: 10 + 80 * laugh * (1 - point) }}
            head={di.head + 6 * read + 8 * laugh * Math.sin((t - T_LAUGH) * 9) - 6 * point}
            lean={4 * read + 6 * laugh * Math.sin((t - T_LAUGH) * 9) + di.lean}
            squash={di.squash * (1 - 0.04 * laugh * Math.abs(Math.sin((t - T_LAUGH) * 9)))}
            talk={talkAmp('donny', t)}
            mood={laugh > 0.3 ? 'grin' : read > 0.3 ? 'happy' : point > 0.3 ? 'surprised' : 'neutral'}
            rim="rgba(255,63,210,0.8)"
          />
          <Puppet
            who="noah"
            x={NOAH_X}
            y={1040}
            height={540}
            armL={{ sh: 6 + ni.arm + 90 * present + 20 * smug, el: 8 - 10 * present + 95 * smug }}
            armR={{ sh: 6 - ni.arm + 20 * smug, el: 8 + 95 * smug + 60 * whisper }}
            head={ni.head + 8 * smug - 8 * whisper}
            lean={-7 * whisper + 3 * smug + ni.lean}
            squash={ni.squash}
            talk={talkAmp('noah', t)}
            blink={blinkAt(frame, 5)}
            mood={smug > 0.3 || whisper > 0.3 ? 'smug' : present > 0.3 ? 'happy' : 'neutral'}
            rim="rgba(182,255,59,0.85)"
          />
          </div>
          <Spores t={t} seed="galspore" />
          <Grade />
          <Sparkles t={t} at={T_SOON} x={960} y={420} n={20} spread={460} color={C.magenta} seed="soon" />
        </div>
      ) : null}
      <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: io(t, INSIDE - 0.25, INSIDE, 0, 0.9) * io(t, INSIDE, INSIDE + 0.4, 1, 0) }} />
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: io(t, SC.end - 0.3, SC.end, 0, 1) }} />
    </div>
  );
};
