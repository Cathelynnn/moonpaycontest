import React from 'react';
import { Img, staticFile } from 'remotion';
import RIG from '../../../public/noah/rig2/rig.json';

export type Who = 'noah' | 'donny';
export type Mood = 'neutral' | 'happy' | 'grin' | 'surprised' | 'angry' | 'smug';
export type Arm = { sh: number; el?: number };

// arm angle when hanging straight down (from the T-pose)
const HANG: Record<Who, number> = { noah: 58, donny: 75 };
// face features in original (k=1) image px
const MOUTH: Record<Who, { x: number; y: number; w: number; skin: string; skin2: string }> = {
  noah: { x: 238, y: 256, w: 11, skin: '#8cef4b', skin2: '#9bf552' },
  donny: { x: 320, y: 254, w: 10, skin: '#ffe4da', skin2: '#fbd9cf' },
};
const EYE_L = [
  [141, 190], [150, 178], [175, 171], [200, 181], [219, 222], [205, 237], [170, 239], [148, 223],
];
const EYES = [EYE_L, EYE_L.map(([x, y]) => [482 - x, y])];
const eyePath = (pts: number[][]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;

export type PuppetProps = {
  who: Who;
  x: number;
  y: number;
  height: number;
  flip?: boolean;
  armL?: Arm;
  armR?: Arm;
  head?: number; // tilt deg
  nod?: number; // px (original scale) down
  lean?: number;
  squash?: number;
  talk?: number;
  blink?: number;
  mood?: Mood;
  view?: 'front' | 'side' | 'back';
  opacity?: number;
  spin?: number;
  shadow?: boolean;
  rim?: string; // rim-light colour
};

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export const Puppet: React.FC<PuppetProps> = ({
  who,
  x,
  y,
  height,
  flip = false,
  armL = { sh: 0 },
  armR = { sh: 0 },
  head = 0,
  nod = 0,
  lean = 0,
  squash = 1,
  talk = 0,
  blink = 0,
  mood = 'neutral',
  view = 'front',
  opacity = 1,
  spin = 0,
  shadow = true,
  rim,
}) => {
  const r = RIG[who];
  const k = r.k;
  const s = height / r.h;
  const hang = HANG[who];
  const W = r.w;
  const Hh = r.h;

  const layer = (name: string) => (
    <Img src={staticFile(`noah/rig2/${who}_${name}.png`)} style={{ position: 'absolute', left: 0, top: 0, width: W, height: Hh }} />
  );
  const arm = (side: 'L' | 'R', a: Arm) => {
    const sg = side === 'L' ? -1 : 1;
    const piv = side === 'L' ? r.pivL : r.pivR;
    const elb = side === 'L' ? r.elbL : r.elbR;
    return (
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${piv[0]}px ${piv[1]}px`, transform: `rotate(${sg * (hang - a.sh)}deg)` }}>
        <div style={{ position: 'absolute', inset: 0, transformOrigin: `${elb[0]}px ${elb[1]}px`, transform: `rotate(${sg * (a.el ?? 0)}deg)` }}>
          {layer(`arm${side}lo`)}
        </div>
        {layer(`arm${side}up`)}
      </div>
    );
  };

  // ---- face overlay (drawn in original-px space, scaled by k)
  const m = MOUTH[who];
  const a = clamp(talk);
  const open = a > 0.06;
  const smiley = mood === 'happy' || mood === 'grin' || mood === 'smug';
  const rx = (who === 'noah' ? m.w + 4 * a : m.w + 2 * a) + (smiley ? 3 : 0);
  const ry = (who === 'noah' ? 2.2 + 10 * a : 2.5 + 9 * a) * (mood === 'surprised' ? 1.25 : 1);
  const mouthCy = m.y + ry * 0.35;
  const mouthShape = smiley
    ? `M ${m.x - rx} ${m.y - 1} Q ${m.x} ${m.y + 2 * ry + 3} ${m.x + rx} ${m.y - 1} Z`
    : `M ${m.x - rx} ${mouthCy} A ${rx} ${ry} 0 1 0 ${m.x + rx} ${mouthCy} A ${rx} ${ry} 0 1 0 ${m.x - rx} ${mouthCy} Z`;
  const showMouthPatch = open || mood !== 'neutral';
  const lid = Math.max(blink, mood === 'smug' ? 0.42 : 0);

  const face = (
    <svg width={W} height={Hh} viewBox={`0 0 ${W / k} ${Hh / k}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <defs>
        <clipPath id={`m-${who}`}>
          <path d={mouthShape} />
        </clipPath>
        {who === 'noah'
          ? EYES.map((e, i) => (
              <clipPath key={i} id={`e-${i}`}>
                <path d={eyePath(e)} />
              </clipPath>
            ))
          : null}
        <linearGradient id={`lid-${who}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8ee64a" />
          <stop offset="1" stopColor="#a8f760" />
        </linearGradient>
      </defs>
      {showMouthPatch ? (
        // cover the drawn neutral mouth with skin, then draw the new one
        <ellipse cx={m.x} cy={m.y + 1} rx={m.w + (who === 'noah' ? 6 : 4)} ry={who === 'noah' ? 7 : 6} fill={m.skin} opacity={open ? 0 : 1} />
      ) : null}
      {open ? (
        <g>
          <path d={mouthShape} fill={who === 'noah' ? '#2c5a12' : '#c97f78'} transform={`translate(${m.x} ${mouthCy}) scale(1.18) translate(${-m.x} ${-mouthCy})`} />
          <g clipPath={`url(#m-${who})`}>
            <rect x={m.x - 40} y={m.y - 40} width={80} height={80} fill={who === 'noah' ? '#300a2e' : '#3a1414'} />
            {smiley ? <rect x={m.x - rx} y={m.y - 2} width={rx * 2} height={3.2} fill="#fff" /> : null}
            <ellipse cx={m.x} cy={mouthCy + ry * 0.95} rx={rx * 0.7} ry={ry * 0.55} fill="#ff6aa8" />
          </g>
        </g>
      ) : mood !== 'neutral' ? (
        mood === 'surprised' ? (
          <ellipse cx={m.x} cy={m.y + 2} rx={5} ry={6} fill={who === 'noah' ? '#300a2e' : '#3a1414'} />
        ) : mood === 'angry' ? (
          <path d={`M ${m.x - 10} ${m.y + 3} Q ${m.x} ${m.y - 4} ${m.x + 10} ${m.y + 3}`} stroke="#1c1020" strokeWidth={2.6} fill="none" strokeLinecap="round" />
        ) : (
          <path
            d={`M ${m.x - 12} ${m.y - 2} Q ${m.x} ${m.y + (mood === 'smug' ? 5 : 9)} ${m.x + 12} ${m.y - (mood === 'smug' ? 5 : 2)}`}
            stroke="#1c1020"
            strokeWidth={2.6}
            fill="none"
            strokeLinecap="round"
          />
        )
      ) : null}
      {who === 'noah'
        ? EYES.map((e, i) => {
            const top = 168;
            const h = 72 * lid;
            const inner = i === 0 ? 219 : 263;
            const outer = i === 0 ? 141 : 341;
            return (
              <g key={i} clipPath={`url(#e-${i})`}>
                {lid > 0 ? (
                  <>
                    <rect x={130 + i * 200} y={top} width={120} height={h} fill={`url(#lid-${who})`} />
                    <path d={`M ${outer - 5} ${top + h} Q ${(outer + inner) / 2} ${top + h + 5} ${inner + 5} ${top + h}`} stroke="#1e3b10" strokeWidth={3.5} fill="none" />
                  </>
                ) : null}
                {mood === 'happy' || mood === 'grin' ? (
                  <path
                    d={`M ${outer - 8} 245 L ${outer - 8} 222 Q ${(outer + inner) / 2} 200 ${inner + 8} 222 L ${inner + 8} 245 Z`}
                    fill={`url(#lid-${who})`}
                    stroke="#1e3b10"
                    strokeWidth={3}
                  />
                ) : null}
                {mood === 'angry' ? (
                  <path d={`M ${outer - 10} 165 L ${inner + 10} 165 L ${inner + 10} 206 Z`} fill={`url(#lid-${who})`} stroke="#1e3b10" strokeWidth={3} />
                ) : null}
              </g>
            );
          })
        : null}
    </svg>
  );

  if (view !== 'front') {
    const src = who === 'noah' ? (view === 'side' ? 'noah_side' : 'noah_back') : view === 'side' ? 'donny_side' : 'donny_back';
    return (
      <div style={{ position: 'absolute', left: x, top: y, opacity }}>
        <Img
          src={staticFile(`noah/rig2/${src}.png`)}
          style={{
            position: 'absolute',
            height,
            left: 0,
            bottom: 0,
            transform: `translateX(-50%) scale(${flip ? -1 : 1}, ${squash}) rotate(${lean}deg)`,
            transformOrigin: '50% 100%',
            filter: rim ? `drop-shadow(0 0 2px ${rim}) drop-shadow(0 0 14px ${rim}88)` : undefined,
          }}
        />
      </div>
    );
  }

  return (
    <div style={{ position: 'absolute', left: x - (W * s) / 2, top: y - Hh * s, width: W * s, height: Hh * s, opacity }}>
      {shadow ? (
        <div
          style={{
            position: 'absolute',
            left: '12%',
            right: '12%',
            bottom: -height * 0.03,
            height: height * 0.06,
            borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(0,0,0,0.6), rgba(0,0,0,0))',
            transform: `scaleX(${1 / Math.max(0.6, squash)})`,
          }}
        />
      ) : null}
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: Hh, transformOrigin: '0 0', transform: `scale(${s})` }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: spin ? '50% 50%' : '50% 100%',
            transform: `rotate(${lean + spin}deg) scale(${flip ? -1 : 1}, 1) scale(${1 / Math.sqrt(squash)}, ${squash})`,
            filter: rim ? `drop-shadow(0 0 ${2 / s}px ${rim}) drop-shadow(0 0 ${12 / s}px ${rim}88)` : undefined,
          }}
        >
          {arm('L', armL)}
          {arm('R', armR)}
          {layer('torso')}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transformOrigin: `${r.neck[0]}px ${r.neck[1]}px`,
              transform: `translateY(${nod * k}px) rotate(${head}deg)`,
            }}
          >
            {layer('head')}
            {face}
          </div>
        </div>
      </div>
    </div>
  );
};

/** periodic blink, 0..1 */
export const blinkAt = (frame: number, seed = 0) => {
  const period = 82 + ((seed * 37) % 23);
  const p = (frame + seed * 13) % period;
  if (p > 4) return 0;
  return [0.5, 1, 1, 0.5, 0.15][p];
};

/** idle life: breathing + small head sway, deterministic per seed */
export const idle = (t: number, seed = 0) => ({
  squash: 1 + 0.013 * Math.sin(t * 2.4 + seed),
  head: 2.2 * Math.sin(t * 0.9 + seed * 1.7) + 1.2 * Math.sin(t * 2.1 + seed),
  lean: 1.3 * Math.sin(t * 1.1 + seed),
  arm: 3 * Math.sin(t * 2 + seed),
});
