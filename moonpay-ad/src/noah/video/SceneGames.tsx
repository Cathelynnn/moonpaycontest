import React from 'react';
import { Easing, Img, random, staticFile } from 'remotion';
import { blinkAt, Character } from './Character';
import { DONNY_X, NOAH_X } from './SceneScout';
import { talkAmp, wordAt } from './timeline';
import { C, Floor, SpaceBg, Sparkles, TITLE, addShake, io, pop, shake } from './ui';

const W07 = 42.4;
const NOPE = wordAt('08_noah', 0);
const BADGES = [
  { at: wordAt('08_noah', 1), text: 'NO ACCOUNT', col: C.cyan },
  { at: wordAt('08_noah', 3), text: 'NO WALLET', col: C.magenta },
  { at: wordAt('08_noah', 5), text: 'FREE TO EXPLORE', col: C.green },
];
const GAMES_IN = 48.8;
const WORDS = [
  { at: wordAt('09_noah', 0), w: 'PLAY.', col: C.cyan },
  { at: wordAt('09_noah', 1), w: 'EXPLORE.', col: C.magenta },
  { at: wordAt('09_noah', 2), w: 'DISCOVER!', col: C.green },
];
const FIRE = 51.8;

const Wallet: React.FC = () => (
  <svg width={260} height={200} viewBox="0 0 260 200">
    <rect x={10} y={30} width={240} height={160} rx={26} fill="#3b1d6e" stroke="#fff" strokeWidth={8} />
    <rect x={150} y={80} width={100} height={60} rx={16} fill="#8a2cff" stroke="#fff" strokeWidth={8} />
    <circle cx={182} cy={110} r={11} fill="#fff" />
    <path d="M40 30 L170 2 L190 30" fill="none" stroke="#fff" strokeWidth={8} strokeLinejoin="round" />
  </svg>
);

const Coin: React.FC<{ t: number; at: number; i: number }> = ({ t, at, i }) => {
  const lt = t - at;
  if (lt < 0 || lt > 1.2) return null;
  return (
    <>
      {new Array(7).fill(0).map((_, k) => {
        const a = -Math.PI / 2 + (random(`c${i}${k}`) - 0.5) * 2.2;
        const v = 420 + random(`v${i}${k}`) * 300;
        const x = 960 + Math.cos(a) * v * lt;
        const y = 600 + i * 104 + Math.sin(a) * v * lt + 900 * lt * lt;
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: x - 22,
              top: y - 22,
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 35%, #fff6a8, #ffc928 55%, #c98a00)',
              border: '3px solid #7a4d00',
              transform: `scaleX(${Math.cos(lt * 14 + k)})`,
              opacity: 1 - lt / 1.2,
            }}
          />
        );
      })}
    </>
  );
};

export const SceneGames: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const sk = addShake(shake(t, NOPE, 16, 0.4), ...WORDS.map((w) => shake(t, w.at, 8, 0.25)));
  const breathe = (s: number) => 1 + 0.012 * Math.sin(t * 2.4 + s);
  const walletP = pop(t, W07 + 1.0, 0.5);
  const walletOut = io(t, GAMES_IN - 0.4, GAMES_IN, 0, 1, Easing.in(Easing.cubic));
  const xP = pop(t, NOPE - 0.05, 0.35);
  const island = io(t, GAMES_IN, GAMES_IN + 0.8, 0, 1, Easing.out(Easing.back(1.4)));

  // Donny: surprised on "Wait", laughs / hops on "kinda fire"
  const surprise = io(t, W07 - 0.05, W07 + 0.15) * io(t, W07 + 1.6, W07 + 2.0, 1, 0);
  const fireK = io(t, FIRE - 0.1, FIRE + 0.2) * io(t, FIRE + 2.6, FIRE + 3.0, 1, 0);
  const dHop = fireK > 0 ? Math.abs(Math.sin((t - FIRE) * 7)) * 28 * fireK : 0;
  // NOAH: finger wag on "Nope", hops on Play/Explore/Discover
  const nope = io(t, NOPE - 0.1, NOPE + 0.1) * io(t, NOPE + 1.2, NOPE + 1.5, 1, 0);
  const nHop = WORDS.reduce((a, w) => {
    const x = t - w.at + 0.05;
    return a + (x > 0 && x < 0.45 ? Math.sin((x / 0.45) * Math.PI) * 60 : 0);
  }, 0);
  const cheer = io(t, WORDS[0].at - 0.1, WORDS[0].at + 0.1) * io(t, WORDS[2].at + 1.0, WORDS[2].at + 1.4, 1, 0);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${sk.x}px, ${sk.y}px)` }}>
        <SpaceBg t={t} hue={t > GAMES_IN ? 'magenta' : 'purple'} />
        <Floor y={1040} />

        {/* wallet bit */}
        {t < GAMES_IN + 0.1 ? (
          <div
            style={{
              position: 'absolute',
              left: 960 - 130,
              top: 230,
              transform: `scale(${walletP * (1 - walletOut)}) rotate(${Math.sin(t * 3) * 4}deg)`,
              opacity: 1 - walletOut,
            }}
          >
            <Wallet />
            <div
              style={{
                position: 'absolute',
                left: 200,
                top: -70,
                fontFamily: TITLE,
                fontSize: 120,
                color: C.cyan,
                opacity: t < NOPE ? 1 : 0,
                transform: `rotate(12deg) scale(${pop(t, W07 + 1.2, 0.4)})`,
              }}
            >
              ?
            </div>
            {t > NOPE - 0.05 ? (
              <svg width={300} height={300} viewBox="0 0 300 300" style={{ position: 'absolute', left: -20, top: -50, transform: `scale(${xP})` }}>
                <path d="M40 40 L260 260 M260 40 L40 260" stroke="#ff2e6e" strokeWidth={36} strokeLinecap="round" />
              </svg>
            ) : null}
          </div>
        ) : null}
        {t < GAMES_IN + 0.1 ? (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 540,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '22px 24px',
              marginLeft: 'auto',
              marginRight: 'auto',
              width: 760,
              opacity: 1 - walletOut,
            }}
          >
            {BADGES.map((b) => {
              const p = pop(t, b.at - 0.05, 0.4);
              return (
                <div
                  key={b.text}
                  style={{
                    fontFamily: TITLE,
                    fontSize: 46,
                    color: C.ink,
                    background: b.col,
                    padding: '10px 28px',
                    borderRadius: 999,
                    boxShadow: `0 0 30px ${b.col}`,
                    transform: `scale(${p})`,
                  }}
                >
                  {b.text}
                </div>
              );
            })}
          </div>
        ) : null}

        {/* NOAH Games */}
        {t > GAMES_IN ? (
          <>
            <Img
              src={staticFile('noah/art/games.png')}
              style={{
                position: 'absolute',
                left: 960 - 400,
                top: -20 + Math.sin(t * 1.5) * 10,
                width: 800,
                height: 600,
                transform: `scale(${island})`,
                transformOrigin: '50% 60%',
              }}
            />
            <div style={{ position: 'absolute', left: 0, right: 0, top: 545, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              {WORDS.map((w) => {
                const p = pop(t, w.at - 0.05, 0.35);
                return (
                  <div
                    key={w.w}
                    style={{
                      fontFamily: TITLE,
                      fontSize: 100,
                      lineHeight: 1,
                      color: w.col,
                      textShadow: `0 0 36px ${w.col}aa, 6px 6px 0 ${C.ink}`,
                      transform: `scale(${p}) rotate(${(1 - p) * -12}deg)`,
                      opacity: t > w.at - 0.05 ? 1 : 0,
                    }}
                  >
                    {w.w}
                  </div>
                );
              })}
            </div>
            {WORDS.map((w, i) => (
              <Coin key={i} t={t} at={w.at} i={i} />
            ))}
          </>
        ) : null}
        <Sparkles t={t} at={GAMES_IN + 0.1} x={960} y={300} n={24} spread={480} color={C.magenta} seed="gm" />
        <Sparkles t={t} at={FIRE + 1.9} x={DONNY_X} y={520} n={16} spread={240} color={C.orange} seed="fire" />

        <Character
          who="donny"
          x={DONNY_X}
          y={1040 - dHop}
          height={620}
          armL={6 + 3 * Math.sin(t * 2) + 105 * surprise + 30 * fireK}
          armR={6 + 3 * Math.sin(t * 2 + 1) + 105 * surprise + 30 * fireK}
          lean={-5 * surprise + 4 * fireK * Math.sin((t - FIRE) * 7) + 1.5 * Math.sin(t * 1.1)}
          squash={breathe(0) * (1 + 0.05 * surprise)}
          talk={talkAmp('donny', t)}
        />
        <Character
          who="noah"
          x={NOAH_X}
          y={1040 - nHop}
          height={540}
          armL={6 + 4 * Math.sin(t * 2.3) + 140 * cheer}
          armR={6 + 4 * Math.sin(t * 2.3 + 1) + (150 + 22 * Math.sin(t * 16)) * nope + 140 * cheer}
          lean={1.5 * Math.sin(t * 1.3) + 3 * nope}
          squash={breathe(1)}
          talk={talkAmp('noah', t)}
          blink={blinkAt(frame, 4)}
        />
      </div>
      <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: io(t, GAMES_IN, GAMES_IN + 0.3, 0.35, 0) * (t > GAMES_IN ? 1 : 0), mixBlendMode: 'screen' }} />
    </div>
  );
};
