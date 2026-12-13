import React from 'react';
import { Easing, Img, staticFile } from 'remotion';
import { blinkAt, Character } from './Character';
import { SC, talkAmp, wordAt } from './timeline';
import { C, Floor, Sparkles, TITLE, addShake, io, pop, shake } from './ui';

const PX = 1206;
const PY = 475;
const FALL = 21.4;
const LAND = 22.5;
const NOAH_IN = 26.1;
const WELCOME = wordAt('04_noah', 2);
const WHERE = wordAt('03_donny', 3);
const V03 = 22.9;

export const ScenePortal: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const lt = t - SC.portal;
  const sk = addShake(shake(t, LAND, 26, 0.5), shake(t, NOAH_IN, 8, 0.3), shake(t, WELCOME, 10, 0.4));
  const zoom = 1.12 - io(t, SC.portal, LAND, 0, 0.12, Easing.inOut(Easing.cubic));
  const portalE = io(t, SC.portal - 0.2, FALL, 0.15, 1) * io(t, LAND, LAND + 1.5, 1, 0.45);

  // --- Donny fall
  const fp = Math.max(0, Math.min(1, (t - FALL) / (LAND - FALL)));
  const fe = fp * fp;
  const falling = t >= FALL && t < LAND;
  const landed = t >= LAND;
  const lx = t - LAND;
  const landSq = landed ? 1 - 0.24 * Math.exp(-6 * lx) * Math.cos(13 * lx) : 1;
  const hopD = t > NOAH_IN && t < NOAH_IN + 0.5 ? Math.sin(((t - NOAH_IN) / 0.5) * Math.PI) * 50 : 0;
  let dArmL = 4 + 3 * Math.sin(t * 2);
  let dArmR = 4 + 3 * Math.sin(t * 2 + 1);
  let dLean = 0;
  if (falling) {
    dArmL = 150 + 25 * Math.sin(t * 30);
    dArmR = 150 + 25 * Math.sin(t * 30 + 2);
  } else if (t >= V03 && t < WHERE - 0.2) {
    dArmL = 115 + 35 * Math.sin(t * 17);
    dArmR = 115 + 35 * Math.sin(t * 17 + 1.4);
    dLean = 6 * Math.sin(t * 9);
  } else if (t >= WHERE - 0.2 && t < NOAH_IN) {
    const k = io(t, WHERE - 0.2, WHERE + 0.2);
    dArmL = 4 + 26 * k;
    dArmR = 4 + 26 * k;
    dLean = 7 * Math.sin((t - WHERE) * 3.2) * k;
  } else if (t >= NOAH_IN && t < NOAH_IN + 1.2) {
    dLean = -6 * io(t, NOAH_IN, NOAH_IN + 0.2) * io(t, NOAH_IN + 0.6, NOAH_IN + 1.2, 1, 0);
    dArmL = dArmR = 105 * io(t, NOAH_IN, NOAH_IN + 0.15) * io(t, NOAH_IN + 0.5, NOAH_IN + 1.2, 1, 0) + 4;
  }
  const dx = falling ? PX + (640 - PX) * fp : 640;
  const dy = falling ? PY + (1030 - PY) * fe : 1030;
  const dh = falling ? 70 + (640 - 70) * fe : 640;

  // --- NOAH
  const np = pop(t, NOAH_IN, 0.5);
  const waving = t > wordAt('04_noah', 0) && t < WELCOME - 0.3;
  const welcome = io(t, WELCOME - 0.15, WELCOME + 0.2);
  let nArmL = 6 + 4 * Math.sin(t * 2.3);
  let nArmR = 6 + 4 * Math.sin(t * 2.3 + 1);
  if (waving) nArmR = 145 + 25 * Math.sin(t * 11);
  nArmL = nArmL + (120 - nArmL) * welcome;
  nArmR = nArmR + (120 - nArmR) * welcome;
  const breathe = (s: number) => 1 + 0.012 * Math.sin(t * 2.4 + s);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: C.ink }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${sk.x}px, ${sk.y}px)` }}>
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom + lt * 0.004})`, transformOrigin: `${PX}px ${PY}px` }}>
          <Img
            src={staticFile('noah/art/the-nest.jpg')}
            style={{ position: 'absolute', left: -120, top: 0, width: 2160, height: 1080, filter: 'brightness(0.72) saturate(1.1)' }}
          />
          {/* portal energy */}
          <div
            style={{
              position: 'absolute',
              left: PX - 260,
              top: PY - 260,
              width: 520,
              height: 520,
              borderRadius: '50%',
              background: `conic-gradient(from ${t * 220}deg, ${C.magenta}, ${C.purple}, ${C.cyan}, ${C.green}, ${C.magenta})`,
              WebkitMaskImage: 'radial-gradient(closest-side, transparent 58%, #000 66%, #000 78%, transparent 100%)',
              opacity: portalE,
              filter: 'blur(4px)',
              mixBlendMode: 'screen',
              transform: `scale(${1 + 0.05 * Math.sin(t * 8)})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: PX - 330,
              top: PY - 330,
              width: 660,
              height: 660,
              borderRadius: '50%',
              background: `radial-gradient(closest-side, rgba(255,63,210,${0.55 * portalE}), rgba(138,44,255,${0.25 * portalE}) 55%, transparent 75%)`,
              mixBlendMode: 'screen',
            }}
          />
        </div>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent 45%, rgba(7,3,15,0.75) 100%)' }} />
        <Floor y={1040} color="rgba(255,63,210,0.18)" />

        {/* landing dust */}
        {landed && lx < 1 ? (
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
            {new Array(10).fill(0).map((_, i) => {
              const side = i % 2 ? 1 : -1;
              const d = io(lx, 0, 0.8, 0, 1, Easing.out(Easing.cubic));
              return (
                <circle
                  key={i}
                  cx={640 + side * (60 + d * (140 + i * 18))}
                  cy={1030 - d * (20 + (i % 3) * 18)}
                  r={18 + d * 30 - i}
                  fill="#d9c8ff"
                  opacity={(1 - lx) * 0.35}
                />
              );
            })}
          </svg>
        ) : null}

        {t >= FALL ? (
          <Character
            who="donny"
            x={dx}
            y={dy - hopD}
            height={dh}
            armL={dArmL}
            armR={dArmR}
            lean={dLean}
            spin={falling ? fp * 720 : 0}
            squash={landSq * breathe(0)}
            talk={talkAmp('donny', t)}
            shadow={!falling}
          />
        ) : null}

        {t >= NOAH_IN - 0.05 ? (
          <>
            <div
              style={{
                position: 'absolute',
                left: 1320 - 320,
                top: 1030 - 520,
                width: 640,
                height: 640,
                borderRadius: '50%',
                background: 'radial-gradient(closest-side, rgba(182,255,59,0.45), transparent 70%)',
                opacity: io(t, NOAH_IN, NOAH_IN + 0.2) * io(t, NOAH_IN + 0.3, NOAH_IN + 1.4, 1, 0.25),
                transform: `scale(${0.4 + np * 0.8})`,
              }}
            />
            <Character
              who="noah"
              x={1320}
              y={1030}
              height={560 * np}
              armL={nArmL}
              armR={nArmR}
              lean={2 * Math.sin(t * 1.3)}
              squash={breathe(1) * (1 + 0.05 * welcome * Math.sin((t - WELCOME) * 10) * io(t, WELCOME, WELCOME + 0.8, 1, 0))}
              talk={talkAmp('noah', t)}
              blink={blinkAt(frame, 2)}
            />
          </>
        ) : null}
        <Sparkles t={t} at={NOAH_IN} x={1320} y={760} n={22} seed="np" />
        <Sparkles t={t} at={WELCOME} x={960} y={190} n={26} spread={520} color={C.magenta} seed="wl" />

        {/* WELCOME TO THE NEST */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 70,
            textAlign: 'center',
            fontFamily: TITLE,
            fontSize: 132,
            lineHeight: 1,
            color: C.green,
            textShadow: `0 0 40px rgba(182,255,59,0.7), 6px 6px 0 ${C.purple}`,
            transform: `scale(${pop(t, WELCOME - 0.05, 0.5)})`,
            opacity: t > WELCOME - 0.05 ? 1 : 0,
          }}
        >
          WELCOME TO THE NEST
        </div>
      </div>
      {/* flash out of the portal when Donny is thrown out */}
      <div style={{ position: 'absolute', inset: 0, background: '#ffd8f7', opacity: io(t, FALL - 0.1, FALL, 0, 0.7) * io(t, FALL, FALL + 0.35, 1, 0), mixBlendMode: 'screen' }} />
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: io(t, SC.portal, SC.portal + 0.35, 1, 0) }} />
    </div>
  );
};
