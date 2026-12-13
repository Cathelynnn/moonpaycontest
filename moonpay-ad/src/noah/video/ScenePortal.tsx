import React from 'react';
import { Easing, Img, staticFile } from 'remotion';
import { blinkAt, idle, Puppet } from './Puppet2';
import { SC, talkAmp, wordAt } from './timeline';
import { C, Grade, Shot, Sparkles, Spores, TITLE, addShake, camAt, camLayer, io, pop, shake } from './ui';

const PX = 1234;
const PY = 468;
const FALL = 21.4;
const LAND = 22.5;
const V03 = 22.9;
const WHERE = wordAt('03_donny', 3);
const NOAH_IN = 26.1;
const RELAX = wordAt('04_noah', 0);
const WELCOME = wordAt('04_noah', 2);
const DX = 640;
const NX = 1320;
const FY = 1030;

const SHOTS: Shot[] = [
  { at: SC.portal, x: 1150, y: 480, z: 1.3 },
  { at: FALL, x: 860, y: 640, z: 1.05, dur: 1.1 },
  { at: V03, x: DX + 40, y: 640, z: 1.4, dur: 0.35 },
  { at: WHERE - 0.1, x: DX, y: 560, z: 2.0, cut: true },
  { at: NOAH_IN - 0.05, x: 980, y: 620, z: 1.1, dur: 0.3 },
  { at: RELAX + 0.1, x: NX, y: 650, z: 1.9, cut: true },
  { at: WELCOME - 0.35, x: 960, y: 560, z: 1.0, dur: 0.5 },
];

export const ScenePortal: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const sk = addShake(shake(t, LAND, 30, 0.5), shake(t, NOAH_IN, 10, 0.3), shake(t, WELCOME, 10, 0.4));
  const cam = camAt(t, SHOTS);
  const portalE = io(t, SC.portal - 0.2, FALL, 0.15, 1) * io(t, LAND, LAND + 1.5, 1, 0.45);

  // ---------------- Donny
  const di = idle(t, 0);
  const fp = Math.max(0, Math.min(1, (t - FALL) / (LAND - FALL)));
  const fe = fp * fp;
  const falling = t >= FALL && t < LAND;
  const lx = t - LAND;
  const landSq = t >= LAND ? 1 - 0.26 * Math.exp(-6 * lx) * Math.cos(13 * lx) : 1;
  const startled = t > NOAH_IN && t < NOAH_IN + 1.0;
  const hopD = startled ? Math.sin(Math.min(1, (t - NOAH_IN) / 0.45) * Math.PI) * 70 : 0;
  let dL = { sh: 4 + di.arm, el: 8 };
  let dR = { sh: 4 - di.arm, el: 8 };
  let dHead = di.head;
  let dLean = di.lean;
  let dMood: 'neutral' | 'surprised' | 'happy' = 'neutral';
  if (falling) {
    dL = { sh: 150 + 20 * Math.sin(t * 30), el: -30 + 30 * Math.sin(t * 24) };
    dR = { sh: 150 + 20 * Math.sin(t * 30 + 2), el: -30 + 30 * Math.sin(t * 24 + 1) };
    dMood = 'surprised';
  } else if (t >= LAND && t < WHERE - 0.2) {
    const fl = t >= V03 ? 1 : 0.4;
    dL = { sh: 80 + 30 * fl * Math.sin(t * 16), el: -95 + 25 * fl * Math.sin(t * 19) };
    dR = { sh: 80 + 30 * fl * Math.sin(t * 16 + 1.5), el: -95 + 25 * fl * Math.sin(t * 19 + 1) };
    dHead = 7 * Math.sin(t * 11) * fl;
    dLean = 4 * Math.sin(t * 8) * fl;
    dMood = 'surprised';
  } else if (t >= WHERE - 0.2 && t < NOAH_IN) {
    dHead = 10 * Math.sin((t - WHERE) * 2.6);
    dLean = 3 * Math.sin((t - WHERE) * 2.6);
    dL = { sh: 22, el: 55 + di.arm };
    dR = { sh: 22, el: 55 - di.arm };
  } else if (startled) {
    dL = { sh: 78, el: -100 };
    dR = { sh: 78, el: -100 };
    dLean = -9;
    dMood = 'surprised';
  } else if (t >= NOAH_IN + 1.0) {
    const w = io(t, WELCOME - 0.2, WELCOME + 0.3);
    dL = { sh: 4 + di.arm + 30 * w, el: 8 + 40 * w };
    dR = { sh: 4 - di.arm + 30 * w, el: 8 + 40 * w };
    dMood = w > 0.5 ? 'happy' : 'neutral';
    dHead = di.head - 4 * io(t, NOAH_IN + 1.0, NOAH_IN + 1.6);
  }
  const dx = falling ? PX + (DX - PX) * fp : DX;
  const dy = falling ? PY + (FY - PY) * fe : FY;
  const dh = falling ? 70 + (620 - 70) * fe : 620;

  // ---------------- NOAH
  const ni = idle(t, 2);
  const np = pop(t, NOAH_IN, 0.5);
  const welcome = io(t, WELCOME - 0.15, WELCOME + 0.2);
  const waving = t > RELAX && t < WELCOME - 0.3;
  let nL = { sh: 4 + ni.arm, el: 10 };
  let nR = { sh: 4 - ni.arm, el: 10 };
  if (waving) nR = { sh: 95, el: -95 + 22 * Math.sin(t * 12) };
  if (welcome > 0) {
    nL = { sh: nL.sh + (115 - nL.sh) * welcome, el: nL.el + (-25 - nL.el) * welcome };
    nR = { sh: nR.sh + (115 - nR.sh) * welcome, el: nR.el + (-25 - nR.el) * welcome };
  }
  const nMood = welcome > 0.5 ? 'grin' : t < RELAX + 0.4 ? 'smug' : 'happy';

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: C.ink }}>
      <div style={camLayer(cam, 0.45, sk)}>
        <Img src={staticFile('noah/art/the-nest.jpg')} style={{ position: 'absolute', left: -240, top: -60, width: 2400, height: 1200, filter: 'brightness(0.7) saturate(1.15)' }} />
        <div
          style={{
            position: 'absolute',
            left: PX - 280,
            top: PY - 280,
            width: 560,
            height: 560,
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
            left: PX - 360,
            top: PY - 360,
            width: 720,
            height: 720,
            borderRadius: '50%',
            background: `radial-gradient(closest-side, rgba(255,63,210,${0.55 * portalE}), rgba(138,44,255,${0.25 * portalE}) 55%, transparent 75%)`,
            mixBlendMode: 'screen',
          }}
        />
      </div>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent 40%, rgba(7,3,15,0.7) 100%)' }} />

      <div style={camLayer(cam, 1, sk)}>
        <div style={{ position: 'absolute', left: -400, right: -400, top: FY - 120, height: 260, background: 'radial-gradient(50% 40% at 50% 45%, rgba(255,63,210,0.25), transparent 70%)' }} />
        {t >= LAND && lx < 1 ? (
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
            {new Array(12).fill(0).map((_, i) => {
              const side = i % 2 ? 1 : -1;
              const d = io(lx, 0, 0.8, 0, 1, Easing.out(Easing.cubic));
              return <circle key={i} cx={DX + side * (60 + d * (150 + i * 18))} cy={FY - d * (20 + (i % 3) * 18)} r={20 + d * 30 - i} fill="#d9c8ff" opacity={(1 - lx) * 0.35} />;
            })}
          </svg>
        ) : null}
        {t >= FALL ? (
          <Puppet
            who="donny"
            x={dx}
            y={dy - hopD}
            height={dh}
            armL={dL}
            armR={dR}
            head={dHead}
            lean={dLean}
            spin={falling ? fp * 720 : 0}
            squash={landSq * di.squash}
            talk={talkAmp('donny', t)}
            mood={dMood}
            shadow={!falling}
            rim="rgba(255,63,210,0.9)"
          />
        ) : null}
        {t >= NOAH_IN - 0.05 ? (
          <>
            <div
              style={{
                position: 'absolute',
                left: NX - 330,
                top: FY - 560,
                width: 660,
                height: 660,
                borderRadius: '50%',
                background: 'radial-gradient(closest-side, rgba(182,255,59,0.5), transparent 70%)',
                opacity: io(t, NOAH_IN, NOAH_IN + 0.2) * io(t, NOAH_IN + 0.3, NOAH_IN + 1.4, 1, 0.2),
                transform: `scale(${0.4 + np * 0.8})`,
              }}
            />
            <Puppet
              who="noah"
              x={NX}
              y={FY}
              height={540 * np}
              armL={nL}
              armR={nR}
              head={ni.head + 6 * (waving ? 1 : 0)}
              lean={ni.lean}
              squash={ni.squash * (1 + 0.06 * welcome * Math.sin((t - WELCOME) * 10) * io(t, WELCOME, WELCOME + 0.8, 1, 0))}
              talk={talkAmp('noah', t)}
              blink={blinkAt(frame, 2)}
              mood={nMood}
              rim="rgba(182,255,59,0.9)"
            />
            <Sparkles t={t} at={NOAH_IN} x={NX} y={760} n={22} seed="np" />
          </>
        ) : null}
      </div>

      <Spores t={t} seed="pspore" />
      <Sparkles t={t} at={WELCOME} x={960} y={190} n={26} spread={520} color={C.magenta} seed="wl" />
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
      <Grade />
      <div style={{ position: 'absolute', inset: 0, background: '#ffd8f7', opacity: io(t, FALL - 0.1, FALL, 0, 0.7) * io(t, FALL, FALL + 0.35, 1, 0), mixBlendMode: 'screen' }} />
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: io(t, SC.portal, SC.portal + 0.35, 1, 0) }} />
    </div>
  );
};
