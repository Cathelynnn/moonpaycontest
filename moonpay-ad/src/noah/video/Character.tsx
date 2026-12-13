import React from 'react';
import { Img, staticFile } from 'remotion';
import RIG from '../../../public/noah/rig/rig.json';

export type Who = 'noah' | 'donny';

// arm angle when hanging straight down (from the T-pose), per character
const HANG: Record<Who, number> = { noah: 72, donny: 79 };
const MOUTH: Record<Who, { x: number; y: number; w: number }> = {
  noah: { x: 238, y: 256, w: 11 },
  donny: { x: 320, y: 254, w: 10 },
};
// NOAH's eyes (rig image px): centre, radii, tilt
const EYES = [
  { cx: 181, cy: 206, rx: 43, ry: 35, rot: 14 },
  { cx: 301, cy: 206, rx: 43, ry: 35, rot: -14 },
];

export type CharProps = {
  who: Who;
  /** feet centre on screen */
  x: number;
  y: number;
  /** on-screen height in px */
  height: number;
  /** arm raise from hanging, degrees (0 = down, HANG = horizontal); positive = outward/up */
  armL?: number;
  armR?: number;
  /** extra forward/back swing of the arm in degrees, added after raise */
  flip?: boolean;
  lean?: number;
  /** vertical squash/stretch: 1 = neutral */
  squash?: number;
  talk?: number;
  blink?: number;
  opacity?: number;
  /** rotation of the whole character (deg), around its centre — for falling */
  spin?: number;
  shadow?: boolean;
  glow?: string;
};

export const Character: React.FC<CharProps> = ({
  who,
  x,
  y,
  height,
  armL = 0,
  armR = 0,
  flip = false,
  lean = 0,
  squash = 1,
  talk = 0,
  blink = 0,
  opacity = 1,
  spin = 0,
  shadow = true,
  glow,
}) => {
  const r = RIG[who];
  const s = height / r.h;
  const hang = HANG[who];
  const m = MOUTH[who];
  const a = Math.max(0, Math.min(1, talk));
  const open = a > 0.06;
  const rx = who === 'noah' ? m.w + 4 * a : m.w + 2 * a;
  const ry = who === 'noah' ? 2.2 + 10 * a : 2.5 + 9 * a;

  const part = (src: string, rot: number, piv: number[]) => (
    <Img
      src={staticFile(`noah/rig/${who}_${src}.png`)}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: r.w,
        height: r.h,
        transformOrigin: `${piv[0]}px ${piv[1]}px`,
        transform: `rotate(${rot}deg)`,
      }}
    />
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: x - (r.w * s) / 2,
        top: y - r.h * s,
        width: r.w * s,
        height: r.h * s,
        opacity,
      }}
    >
      {shadow ? (
        <div
          style={{
            position: 'absolute',
            left: '10%',
            right: '10%',
            bottom: -height * 0.03,
            height: height * 0.06,
            borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(0,0,0,0.55), rgba(0,0,0,0))',
            transform: `scaleX(${1 / Math.max(0.6, squash)})`,
          }}
        />
      ) : null}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: r.w,
          height: r.h,
          transformOrigin: '0 0',
          transform: `scale(${s})`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: spin ? '50% 50%' : '50% 100%',
            transform: `rotate(${lean + spin}deg) scale(${flip ? -1 : 1}, 1) scale(${1 / Math.sqrt(squash)}, ${squash})`,
            filter: glow ? `drop-shadow(0 0 18px ${glow})` : undefined,
          }}
        >
          {part('armL', -(hang - armL), r.pivL)}
          {part('armR', hang - armR, r.pivR)}
          <Img
            src={staticFile(`noah/rig/${who}_body.png`)}
            style={{ position: 'absolute', left: 0, top: 0, width: r.w, height: r.h }}
          />
          <svg
            width={r.w}
            height={r.h}
            viewBox={`0 0 ${r.w} ${r.h}`}
            style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}
          >
            <defs>
              <clipPath id={`mouth-${who}`}>
                <ellipse cx={m.x} cy={m.y + ry * 0.35} rx={rx} ry={ry} />
              </clipPath>
              {who === 'noah'
                ? EYES.map((e, i) => (
                    <clipPath key={i} id={`eye-${i}`}>
                      <ellipse cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} transform={`rotate(${e.rot} ${e.cx} ${e.cy})`} />
                    </clipPath>
                  ))
                : null}
              <linearGradient id="lid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#8fe24a" />
                <stop offset="1" stopColor="#b4fb6a" />
              </linearGradient>
            </defs>
            {open ? (
              <g>
                {who === 'noah' ? (
                  <ellipse cx={m.x} cy={m.y + ry * 0.35} rx={rx + 2.5} ry={ry + 2.5} fill="#2c5a12" />
                ) : (
                  <ellipse cx={m.x} cy={m.y + ry * 0.35} rx={rx + 2} ry={ry + 2} fill="#e9a8a0" />
                )}
                <g clipPath={`url(#mouth-${who})`}>
                  <rect x={m.x - 40} y={m.y - 40} width={80} height={80} fill={who === 'noah' ? '#300a2e' : '#3a1414'} />
                  <ellipse cx={m.x} cy={m.y + ry * 1.25} rx={rx * 0.75} ry={ry * 0.6} fill="#ff6aa8" />
                </g>
              </g>
            ) : null}
            {who === 'noah' && blink > 0
              ? EYES.map((e, i) => {
                  const h = e.ry * 2.3 * blink;
                  const top = e.cy - e.ry * 1.25;
                  return (
                    <g key={i} clipPath={`url(#eye-${i})`}>
                      <rect x={e.cx - e.rx - 10} y={top} width={e.rx * 2 + 20} height={h} fill="url(#lid)" />
                      <path
                        d={`M ${e.cx - e.rx - 6} ${top + h} Q ${e.cx} ${top + h + 6 * blink} ${e.cx + e.rx + 6} ${top + h}`}
                        stroke="#1e3b10"
                        strokeWidth={4}
                        fill="none"
                      />
                    </g>
                  );
                })
              : null}
          </svg>
        </div>
      </div>
    </div>
  );
};

/** periodic blink, 0..1, ~every 3–4 s */
export const blinkAt = (frame: number, seed = 0) => {
  const period = 82 + ((seed * 37) % 23);
  const p = (frame + seed * 13) % period;
  if (p > 4) return 0;
  return [0.5, 1, 1, 0.5, 0.15][p];
};
