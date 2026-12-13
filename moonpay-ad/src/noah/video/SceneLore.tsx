import React from 'react';
import { random } from 'remotion';
import { SC, wordAt } from './timeline';
import { C, Stars, TITLE, UI, io, pop, shake } from './ui';

const T333 = wordAt('01_noah', 10); // "At"
const TFUT = wordAt('01_noah', 13); // "every"

type B = { x: number; w: number; h: number; layer: number };
const buildings: B[] = [];
for (let layer = 0; layer < 3; layer++) {
  let x = -80;
  let i = 0;
  while (x < 2100) {
    const w = 70 + random(`bw${layer}-${i}`) * (layer === 2 ? 150 : 110);
    const h = (layer === 0 ? 260 : layer === 1 ? 360 : 470) + random(`bh${layer}-${i}`) * (layer === 2 ? 330 : 260);
    buildings.push({ x, w, h, layer });
    x += w + random(`bg${layer}-${i}`) * 26;
    i++;
  }
}
const SCREEN_COLS = [C.green, C.magenta, C.cyan, '#ffd23f', C.purple, '#ff5a5a'];
const GLYPHS = ['↑', '↓', '?', '✦', '×', '∞', '!', '≈'];

const City: React.FC<{ t: number }> = ({ t }) => {
  const after = t >= T333;
  const tick = Math.floor(t * 8);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="bfade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b0f33" />
          <stop offset="1" stopColor="#07030f" />
        </linearGradient>
      </defs>
      {buildings.map((b, i) => {
        const base = 1080 - 120 + b.layer * 40;
        const y = base - b.h;
        const fill = b.layer === 0 ? '#160b2c' : b.layer === 1 ? '#110824' : '#0b0518';
        const px = b.x + (b.layer - 1) * t * 4;
        const cols = Math.floor((b.w - 16) / 22);
        const rows = Math.floor((b.h - 30) / 30);
        const wins: React.ReactNode[] = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const key = `${i}-${r}-${c}`;
            const lit = random(`l${key}-${after ? tick : Math.floor(tick / 2)}`);
            let color: string;
            let op: number;
            if (!after) {
              color = random(`c${key}`) > 0.6 ? '#7fe9ff' : '#ffcf7a';
              op = lit > 0.55 ? 0.75 : 0.1;
            } else {
              color = SCREEN_COLS[Math.floor(random(`s${key}-${Math.floor(tick / 3)}`) * SCREEN_COLS.length)];
              op = lit > 0.25 ? 0.95 : 0.25;
            }
            wins.push(
              <rect key={key} x={px + 10 + c * 22} y={y + 20 + r * 30} width={13} height={17} rx={2} fill={color} opacity={op * (b.layer === 2 ? 1 : 0.6)} />,
            );
          }
        }
        return (
          <g key={i}>
            <rect x={px} y={y} width={b.w} height={b.h + 200} fill={fill} />
            {b.layer === 2 && random(`ant${i}`) > 0.6 ? (
              <>
                <rect x={px + b.w / 2 - 2} y={y - 50} width={4} height={50} fill={fill} />
                <circle cx={px + b.w / 2} cy={y - 52} r={5} fill={after ? C.green : '#ff4060'} opacity={0.5 + 0.5 * Math.sin(t * 5 + i)} />
              </>
            ) : null}
            {wins}
          </g>
        );
      })}
      <rect x={0} y={960} width={1920} height={120} fill="url(#bfade)" />
    </svg>
  );
};

export const SceneLore: React.FC<{ t: number }> = ({ t }) => {
  const zoom = 1 + io(t, 0, SC.crew, 0, 0.14);
  const flash = Math.max(io(t, T333 - 0.05, T333 + 0.05, 0, 1) * io(t, T333 + 0.05, T333 + 0.5, 1, 0), io(t, SC.crew - 0.35, SC.crew, 0, 1));
  const sk = shake(t, T333, 16, 0.6);
  const clock = pop(t, T333, 0.5);
  const glitch = t > T333 && Math.floor(t * 12) % 7 === 0 ? 1 : 0;
  const reactor = 0.4 + 0.6 * io(t, T333, T333 + 1.2) + 0.15 * Math.sin(t * 3);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: C.ink }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${sk.x}px, ${sk.y}px) scale(${zoom})`, transformOrigin: '50% 70%' }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(#05020d 0%, #120826 55%, #2a0d45 85%, #3b0f4a 100%)',
          }}
        />
        <Stars t={t} n={120} seed="lore" drift={2} />
        {/* reactor glow beneath the city */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 760,
            height: 420,
            background: `radial-gradient(55% 60% at 50% 70%, rgba(182,255,59,${0.35 * reactor}), transparent 70%)`,
          }}
        />
        <City t={t} />
      </div>

      {/* title: STATION NOVA-9 */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 110,
          padding: '20px 34px 26px',
          borderRadius: 28,
          background: 'radial-gradient(closest-side, rgba(7,3,15,0.85), rgba(7,3,15,0.0))',
          opacity: io(t, 0.8, 1.6) * io(t, T333 - 0.6, T333 - 0.1, 1, 0),
          transform: `translateY(${io(t, 0.8, 1.8, 30, 0)}px)`,
        }}
      >
        <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 30, letterSpacing: 10, color: C.cyan }}>SECTOR 03 · BELOW THE CITY</div>
        <div
          style={{
            fontFamily: TITLE,
            fontSize: 150,
            lineHeight: 1,
            color: '#fff',
            textShadow: `0 0 30px rgba(53,232,255,0.6), 4px 4px 0 ${C.purple}`,
            letterSpacing: io(t, 0.8, 3.5, 2, 10),
          }}
        >
          STATION NOVA-9
        </div>
        <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 36, color: '#fff', textShadow: '0 2px 12px #000, 0 0 24px #000', marginTop: 14, opacity: io(t, 2.6, 3.3) }}>
          under a city that never stopped refreshing
        </div>
      </div>

      {/* 03:33 */}
      {t >= T333 ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 230,
            textAlign: 'center',
            transform: `scale(${0.6 + 0.4 * clock}) translateX(${glitch * 14}px)`,
            opacity: Math.min(1, clock * 2),
          }}
        >
          <div
            style={{
              fontFamily: TITLE,
              fontSize: 300,
              lineHeight: 1,
              color: C.green,
              textShadow: `${-8 - glitch * 10}px 0 0 rgba(255,63,210,0.85), ${8 + glitch * 10}px 0 0 rgba(53,232,255,0.85), 0 0 60px rgba(182,255,59,0.7)`,
            }}
          >
            03:33
          </div>
        </div>
      ) : null}

      {/* every screen showed a different future */}
      {t >= TFUT - 0.2
        ? new Array(14).fill(0).map((_, i) => {
            const at = TFUT - 0.2 + i * 0.09;
            const p = pop(t, at, 0.35);
            const ang = (i / 14) * Math.PI * 2 + 0.3;
            const x = 960 + Math.cos(ang) * (560 + (i % 3) * 90);
            const y = 400 + Math.sin(ang) * (250 + (i % 2) * 60);
            const col = SCREEN_COLS[i % SCREEN_COLS.length];
            const g = GLYPHS[(i + Math.floor(t * 6)) % GLYPHS.length];
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: x - 55,
                  top: y - 40,
                  width: 110,
                  height: 80,
                  borderRadius: 10,
                  border: `3px solid ${col}`,
                  background: 'rgba(10,4,20,0.85)',
                  boxShadow: `0 0 24px ${col}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: TITLE,
                  fontSize: 50,
                  color: col,
                  transform: `scale(${p}) rotate(${Math.sin(i) * 8}deg)`,
                }}
              >
                {g}
              </div>
            );
          })
        : null}

      <div style={{ position: 'absolute', inset: 0, background: '#e9ffd0', opacity: flash * 0.85, mixBlendMode: 'screen' }} />
    </div>
  );
};
