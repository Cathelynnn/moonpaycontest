import React from 'react';
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { Audio } from '@remotion/media';
import { Corgi, CorgiButt, SantaHat } from './Corgi';
import { COL, FPS, SIZE, T } from './timeline';

const TITLE = 'LilitaOneWelsh';
if (typeof window !== 'undefined') {
  const h = delayRender('Loading Lilita One');
  new FontFace(TITLE, `url(${staticFile('fonts/lilita-one.woff2')}) format('woff2')`)
    .load()
    .then((f) => {
      document.fonts.add(f);
      continueRender(h);
    })
    .catch(() => continueRender(h));
}

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

// ---------- shared scenery ----------
const Sky: React.FC<{ warm?: number }> = ({ warm = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(${COL.skyTop}, ${COL.skyBot})` }} />
      <AbsoluteFill
        style={{ background: 'radial-gradient(circle at 50% 75%, #b8243a 0%, #4a0d2a 55%, #12051a 100%)', opacity: warm }}
      />
      <svg width={SIZE} height={SIZE} style={{ position: 'absolute' }}>
        {Array.from({ length: 70 }).map((_, i) => {
          const x = random(`sx${i}`) * SIZE;
          const y = random(`sy${i}`) * SIZE * 0.6;
          const tw = 0.5 + 0.5 * Math.sin(frame / 8 + i * 1.7);
          return <circle key={i} cx={x} cy={y} r={1 + random(`sr${i}`) * 2} fill="#fff" opacity={0.3 + 0.6 * tw} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const Moon: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <svg width={SIZE} height={SIZE} style={{ position: 'absolute' }}>
    <defs>
      <radialGradient id="glow">
        <stop offset="0%" stopColor="#fff4d6" stopOpacity={0.55} />
        <stop offset="100%" stopColor="#fff4d6" stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r * 1.8} fill="url(#glow)" />
    <circle cx={x} cy={y} r={r} fill={COL.moon} />
    <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.16} fill="#efe0b8" />
    <circle cx={x + r * 0.35} cy={y + r * 0.25} r={r * 0.11} fill="#efe0b8" />
    <circle cx={x + r * 0.1} cy={y - r * 0.45} r={r * 0.07} fill="#efe0b8" />
  </svg>
);

const Snow: React.FC<{ n?: number; speed?: number }> = ({ n = 90, speed = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={SIZE} height={SIZE} style={{ position: 'absolute' }}>
      {Array.from({ length: n }).map((_, i) => {
        const z = 0.4 + random(`z${i}`) * 0.9;
        const y = (random(`y${i}`) * SIZE + frame * 2.2 * z * speed) % (SIZE + 20);
        const x = (random(`x${i}`) * SIZE + Math.sin(frame / 25 + i) * 18 * z) % SIZE;
        return <circle key={i} cx={x} cy={y - 10} r={2.2 * z + 1} fill={COL.snow} opacity={0.5 + 0.4 * z} />;
      })}
    </svg>
  );
};

/** Rooftops with snow caps and chimneys. `chimneys` = x positions of chimneys on the front row. */
const Rooftops: React.FC<{ y?: number; chimneys?: number[]; puffAt?: number[] }> = ({
  y = 820,
  chimneys = [180, 540, 880],
  puffAt = [],
}) => {
  const frame = useCurrentFrame();
  const back = [0, 160, 330, 520, 700, 880, 1040];
  return (
    <svg width={SIZE} height={SIZE} style={{ position: 'absolute' }}>
      {back.map((x, i) => (
        <g key={`b${i}`}>
          <path d={`M ${x - 40} ${y - 40} L ${x + 60} ${y - 120 - (i % 3) * 20} L ${x + 160} ${y - 40} Z`} fill={COL.roofHi} />
          <rect x={x - 30} y={y - 40} width={180} height={300} fill={COL.roofHi} />
          <rect x={x + 30} y={y - 10} width={26} height={30} rx={3} fill={COL.window} opacity={0.55} />
        </g>
      ))}
      {chimneys.map((cx, i) => {
        const bx = cx - 150;
        return (
          <g key={`f${i}`}>
            <rect x={cx - 26} y={y - 150} width={52} height={90} fill="#7a2e2e" />
            <rect x={cx - 34} y={y - 160} width={68} height={18} rx={6} fill={COL.snow} />
            <path d={`M ${bx} ${y - 20} L ${cx} ${y - 140} L ${bx + 300} ${y - 20} Z`} fill={COL.roof} />
            <path
              d={`M ${bx + 10} ${y - 26} L ${cx} ${y - 140} L ${bx + 290} ${y - 26} L ${bx + 270} ${y - 14} Q ${cx} ${y - 40} ${bx + 30} ${y - 14} Z`}
              fill={COL.snow}
              opacity={0.9}
            />
            <rect x={bx + 20} y={y - 20} width={260} height={300} fill={COL.roof} />
            <rect x={cx - 60} y={y + 30} width={40} height={48} rx={4} fill={COL.window} />
            <rect x={cx + 20} y={y + 30} width={40} height={48} rx={4} fill={COL.window} />
            {puffAt[i] !== undefined && frame >= puffAt[i] && frame < puffAt[i] + 24 && (
              <g opacity={interpolate(frame - puffAt[i], [0, 24], [1, 0])}>
                {[0, 1, 2, 3, 4].map((k) => {
                  const p = (frame - puffAt[i]) / 24;
                  const a = (k / 5) * Math.PI - Math.PI;
                  return (
                    <circle key={k} cx={cx + Math.cos(a) * 60 * p} cy={y - 165 + Math.sin(a) * 50 * p} r={14 + 16 * p} fill="#fff" />
                  );
                })}
                <text x={cx} y={y - 230 - 30 * ((frame - puffAt[i]) / 24)} textAnchor="middle" fontFamily={TITLE} fontSize={40} fill={COL.gold}>
                  +$WELSH
                </text>
              </g>
            )}
          </g>
        );
      })}
      <rect x={0} y={y + 120} width={SIZE} height={200} fill={COL.snow} />
    </svg>
  );
};

const Gift: React.FC<{ w: number; color?: string; tag?: boolean }> = ({ w, color = COL.red, tag = true }) => (
  <svg width={w} height={w} viewBox="0 0 200 200" style={{ overflow: 'visible' }}>
    <rect x={20} y={60} width={160} height={130} rx={10} fill={color} />
    <rect x={10} y={40} width={180} height={36} rx={8} fill={color} stroke="#0002" strokeWidth={4} />
    <rect x={88} y={40} width={24} height={150} fill={COL.gold} />
    <path d="M 100 40 C 70 0, 40 20, 60 40 Z M 100 40 C 130 0, 160 20, 140 40 Z" fill={COL.gold} />
    {tag && (
      <g transform="rotate(-10 150 120)">
        <rect x={118} y={100} width={84} height={40} rx={8} fill={COL.white} />
        <text x={160} y={128} textAnchor="middle" fontFamily={TITLE} fontSize={22} fill={COL.ink}>
          $WELSH
        </text>
      </g>
    )}
  </svg>
);

/** Big outlined caption. */
const Caption: React.FC<{ text: string; start: number; end: number; y?: number; size?: number; color?: string; base?: number }> = ({
  base = 0,
  text,
  start,
  end,
  y = 120,
  size = 84,
  color = '#fff',
}) => {
  const frame = useCurrentFrame() + base;
  if (frame < start || frame > end) return null;
  const s = spring({ frame: frame - start, fps: FPS, config: { damping: 11, stiffness: 160 } });
  const out = interpolate(frame, [end - 6, end], [1, 0], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: 40,
        right: 40,
        textAlign: 'center',
        fontFamily: TITLE,
        fontSize: size,
        lineHeight: 1.05,
        color,
        WebkitTextStroke: '14px #1a0d08',
        paintOrder: 'stroke fill',
        transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * -6}deg)`,
        opacity: Math.min(s * 1.5, 1) * out,
        textShadow: '0 8px 0 #1a0d08',
        whiteSpace: 'pre-line',
      }}
    >
      {text}
    </div>
  );
};

// ---------- scenes ----------
const SceneNews: React.FC = () => {
  const frame = useCurrentFrame();
  const push = interpolate(frame, [0, T.s2], [1, 1.08]);
  const bar = interpolate(frame, [8, 22], [-1100, 0], { ...clamp, easing: ease });
  const tick = (frame * 6) % 1600;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <Sky />
        <Moon x={790} y={260} r={120} />
        <Rooftops />
        <Snow />
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: bar, top: 560, width: SIZE }}>
        <div
          style={{
            display: 'inline-block',
            background: COL.red,
            color: '#fff',
            fontFamily: TITLE,
            fontSize: 52,
            padding: '10px 34px',
            letterSpacing: 2,
            boxShadow: '0 8px 0 #0006',
          }}
        >
          BREAKING NEWS
        </div>
        <div
          style={{
            background: '#fff',
            color: COL.ink,
            fontFamily: TITLE,
            fontSize: 58,
            padding: '14px 34px',
            boxShadow: '0 8px 0 #0006',
          }}
        >
          Santa's reindeer called in sick
        </div>
        <div style={{ background: '#101a33', color: COL.gold, fontFamily: TITLE, fontSize: 30, padding: '8px 0', overflow: 'hidden', whiteSpace: 'nowrap' }}>
          <span style={{ display: 'inline-block', transform: `translateX(${-tick}px)` }}>
            {'  CHRISTMAS IN DANGER  •  SLEIGH HAS NO DRIVERS  •  WHO WILL DELIVER THE GIFTS?  •  '.repeat(4)}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneGift: React.FC = () => {
  const frame = useCurrentFrame() + T.s2; // absolute frame
  const shake = frame < T.pop ? Math.sin(frame * 2.3) * interpolate(frame, [T.s2, T.pop], [2, 16]) : 0;
  const squash = frame < T.pop ? 1 - interpolate(frame, [T.pop - 8, T.pop], [0, 0.12], clamp) : 1;
  const lidT = Math.max(0, frame - T.pop);
  const lidY = frame < T.pop ? 0 : -lidT * 38 + 1.6 * lidT * lidT;
  const lidR = lidT * 9;
  const rise = spring({ frame: frame - T.pop, fps: FPS, config: { damping: 9, stiffness: 120 } });
  const blink = frame % 70 > 64;
  const flash = frame < T.pop ? 0 : interpolate(frame, [T.pop, T.pop + 6], [0.8, 0], clamp);
  return (
    <AbsoluteFill>
      <Sky />
      <Moon x={260} y={220} r={90} />
      <Rooftops y={900} chimneys={[120, 960]} />
      <Snow />
      {/* corgi pops out of the box */}
      <svg width={SIZE} height={SIZE} style={{ position: 'absolute' }}>
        <defs>
          <clipPath id="abovebox">
            <rect x={0} y={0} width={SIZE} height={652} />
          </clipPath>
        </defs>
        <g clipPath="url(#abovebox)">
          <g transform={`translate(${300} ${interpolate(rise, [0, 1], [760, 420])}) scale(1.15)`}>
            <Corgi blink={blink} earFlop={Math.sin(frame / 3) * 10 * (1 - Math.min(1, (frame - T.pop) / 40))} tailWag={Math.sin(frame / 2) * 20} />
          </g>
        </g>
      </svg>
      {/* box */}
      <div
        style={{
          position: 'absolute',
          left: 290,
          top: 520,
          transform: `rotate(${shake}deg) scaleY(${squash})`,
          transformOrigin: '50% 100%',
        }}
      >
        <svg width={500} height={380} viewBox="0 0 500 380">
          <rect x={30} y={120} width={440} height={260} rx={16} fill={COL.green} />
          <rect x={220} y={120} width={60} height={260} fill={COL.gold} />
          <rect x={30} y={220} width={440} height={46} fill={COL.gold} opacity={0.9} />
          <g transform="rotate(-8 400 300)">
            <rect x={330} y={280} width={150} height={60} rx={10} fill={COL.white} />
            <text x={405} y={322} textAnchor="middle" fontFamily={TITLE} fontSize={34} fill={COL.ink}>
              $WELSH
            </text>
          </g>
        </svg>
      </div>
      {/* lid */}
      <div style={{ position: 'absolute', left: 300, top: 560 + lidY, transform: `rotate(${shake + lidR}deg)`, transformOrigin: '50% 50%' }}>
        <svg width={480} height={110} viewBox="0 0 480 110" style={{ overflow: 'visible' }}>
          <rect x={0} y={50} width={480} height={60} rx={12} fill={COL.green} stroke="#0003" strokeWidth={4} />
          <rect x={210} y={50} width={60} height={60} fill={COL.gold} />
          <path d="M 240 50 C 190 -10, 140 20, 170 50 Z M 240 50 C 290 -10, 340 20, 310 50 Z" fill={COL.gold} />
        </svg>
      </div>
      <AbsoluteFill style={{ background: '#fff', opacity: flash }} />
      <Caption base={T.s2} text={'...wait'} start={T.s2 + 6} end={T.pop - 2} y={150} size={80} />
      <Caption base={T.s2} text={'Relax.\nWe got this.'} start={T.pop + 10} end={T.s3} y={110} size={96} color={COL.gold} />
    </AbsoluteFill>
  );
};

const SLEIGH_X = (frame: number) =>
  frame < T.s3 + 45
    ? interpolate(frame, [T.s3, T.s3 + 45], [-1200, 120], { ...clamp, easing: ease })
    : frame < T.s4 - 25
      ? interpolate(frame, [T.s3 + 45, T.s4 - 25], [120, 300])
      : interpolate(frame, [T.s4 - 25, T.s4], [300, 1300], { ...clamp, easing: Easing.in(Easing.quad) });
const SLEIGH_Y = (frame: number) => 300 + Math.sin(frame / 7) * 14;
// Gift: leaves the sleigh (local x≈840 of the team group) and lands in a chimney after 18 frames.
const DROP_FRAMES = 20;
const CHIMNEY_Y = 820 - 160;
const dropStartX = (d: number) => SLEIGH_X(d) + 140;
const CHIMNEYS = [230, 560, 880];
const chimneyX = (d: number) => CHIMNEYS[T.drops.indexOf(d)];

const Sleigh: React.FC = () => (
  <svg width={420} height={300} viewBox="0 0 420 300" style={{ overflow: 'visible' }}>
    {/* gifts pile */}
    <g transform="translate(120 10)">
      <rect x={0} y={60} width={90} height={80} rx={8} fill={COL.green} />
      <rect x={40} y={60} width={14} height={80} fill={COL.gold} />
      <rect x={80} y={30} width={110} height={110} rx={8} fill="#2b6cd6" />
      <rect x={128} y={30} width={14} height={110} fill={COL.white} />
      <rect x={180} y={70} width={80} height={70} rx={8} fill={COL.gold} />
      <rect x={214} y={70} width={12} height={70} fill={COL.red} />
    </g>
    {/* body */}
    <path d="M 60 130 L 360 130 C 400 130, 410 200, 360 220 L 120 220 C 70 220, 40 180, 60 130 Z" fill={COL.red} />
    <path d="M 60 130 C 20 120, 10 80, 40 70" stroke={COL.red} strokeWidth={26} fill="none" strokeLinecap="round" />
    <path d="M 80 150 L 350 150" stroke={COL.gold} strokeWidth={10} strokeLinecap="round" />
    <text x={215} y={203} textAnchor="middle" fontFamily={TITLE} fontSize={36} fill={COL.gold}>
      $WELSH EXPRESS
    </text>
    {/* runner */}
    <path d="M 70 262 L 380 262 C 420 262, 420 230, 400 226" stroke={COL.gold} strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M 130 220 L 120 262 M 320 220 L 330 262" stroke={COL.gold} strokeWidth={10} />
  </svg>
);

const SceneSleigh: React.FC = () => {
  const frame = useCurrentFrame() + T.s3;
  const x = SLEIGH_X(frame);
  const y = SLEIGH_Y(frame);
  const phase = frame * 1.1;
  const puffs = T.drops.map((d) => d + DROP_FRAMES - T.s3);
  return (
    <AbsoluteFill>
      <Sky />
      <Moon x={540} y={330} r={250} />
      <Rooftops chimneys={T.drops.map(chimneyX)} puffAt={puffs} />
      <Snow speed={1.6} />
      {/* sparkle trail */}
      <svg width={SIZE} height={SIZE} style={{ position: 'absolute' }}>
        {Array.from({ length: 26 }).map((_, i) => {
          const fx = frame - i * 2;
          const tx = SLEIGH_X(fx) + 40;
          const ty = SLEIGH_Y(fx) + 230 + Math.sin(i) * 10;
          return <circle key={i} cx={tx} cy={ty} r={6 * (1 - i / 26)} fill={COL.gold} opacity={0.9 * (1 - i / 26)} />;
        })}
      </svg>
      {/* team: sleigh + 3 corgis, scaled 0.62 */}
      <div style={{ position: 'absolute', left: x, top: y, transform: 'scale(0.62)', transformOrigin: '0 0' }}>
        <svg width={1500} height={400} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {/* reins */}
          <path d={`M 400 170 Q 620 ${200 + Math.sin(phase) * 8} 830 ${150}`} stroke={COL.gold} strokeWidth={5} fill="none" />
          <path d={`M 400 170 Q 900 ${210 + Math.sin(phase + 1) * 8} 1290 ${60}`} stroke={COL.gold} strokeWidth={5} fill="none" />
          <g transform="translate(540 40) scale(0.7)">
            <Corgi running phase={phase} harness hat={false} tailWag={Math.sin(phase * 2) * 18} earFlop={-12} />
          </g>
          <g transform="translate(900 -40) scale(0.75)">
            <Corgi running phase={phase + 1.3} harness tailWag={Math.sin(phase * 2) * 18} earFlop={-14} />
          </g>
          <g transform="translate(880 120) scale(0.72)">
            <Corgi running phase={phase + 2.4} harness hat={false} tailWag={Math.sin(phase * 2) * 18} earFlop={-10} />
          </g>
        </svg>
        <div style={{ position: 'absolute', left: 0, top: 40 }}>
          <Sleigh />
        </div>
      </div>
      {/* falling gifts */}
      {T.drops.map((d, i) => {
        if (frame < d || frame > d + DROP_FRAMES) return null;
        const p = (frame - d) / DROP_FRAMES;
        const gx = interpolate(p, [0, 1], [dropStartX(d), chimneyX(d)]);
        const y0 = SLEIGH_Y(d) + 90;
        const gy = y0 + (CHIMNEY_Y - 40 - y0) * p - Math.sin(Math.PI * p) * 30;
        return (
          <div key={i} style={{ position: 'absolute', left: gx - 60, top: gy - 60, transform: `rotate(${p * 200}deg) scale(${1 - 0.3 * p})` }}>
            <Gift w={120} color={[COL.red, '#2b6cd6', COL.green][i]} />
          </div>
        );
      })}
      <Caption base={T.s3} text={'Short legs.\nFull send.'} start={T.s3 + 30} end={T.drops[0] - 2} y={70} size={100} />
      <Caption base={T.s3} text={'Delivering $WELSH\nto every chimney'} start={T.drops[0]} end={T.s4} y={70} size={80} color={COL.gold} />
    </AbsoluteFill>
  );
};

const SceneEnd: React.FC = () => {
  const frame = useCurrentFrame();
  const inS = spring({ frame, fps: FPS, config: { damping: 12, stiffness: 120 } });
  const wiggle = Math.sin(frame / 2.6) * 9;
  const hearts = Array.from({ length: 10 });
  return (
    <AbsoluteFill>
      <Sky warm={interpolate(frame, [0, 20], [0, 1], clamp)} />
      <Snow n={120} />
      <svg width={SIZE} height={SIZE} style={{ position: 'absolute' }}>
        {hearts.map((_, i) => {
          const t = (frame + i * 13) % 80;
          const x = 200 + random(`hx${i}`) * 680;
          const y = 900 - t * 6;
          return (
            <text key={i} x={x} y={y} fontSize={40} fill={COL.gold} opacity={interpolate(t, [0, 10, 60, 80], [0, 1, 1, 0])} fontFamily={TITLE}>
              ★
            </text>
          );
        })}
        <ellipse cx={540} cy={950} rx={300} ry={34} fill="#0005" />
        <g transform={`translate(${540 - 280 * inS} ${440 + (1 - inS) * 500}) scale(${1.4 * inS})`}>
          <CorgiButt wiggle={wiggle} legPhase={frame / 3} />
        </g>
      </svg>
      <Caption text={'A VERY WELSH\nCHRISTMAS'} start={4} end={9999} y={60} size={118} color={COL.gold} />
      <Caption text={'$WELSH   #ProofOfPaw'} start={22} end={9999} y={980} size={64} />
    </AbsoluteFill>
  );
};

// small hat used on the gift tag scene end
export const _HatPreview: React.FC = () => (
  <svg width={200} height={200}>
    <SantaHat />
  </svg>
);

export const WelshXmas: React.FC = () => (
  <AbsoluteFill style={{ background: COL.skyTop }}>
    <Sequence durationInFrames={T.s2}>
      <SceneNews />
    </Sequence>
    <Sequence from={T.s2} durationInFrames={T.s3 - T.s2}>
      <SceneGift />
    </Sequence>
    <Sequence from={T.s3} durationInFrames={T.s4 - T.s3}>
      <SceneSleigh />
    </Sequence>
    <Sequence from={T.s4}>
      <SceneEnd />
    </Sequence>
    <Audio src={staticFile('welsh/music.wav')} />
  </AbsoluteFill>
);
