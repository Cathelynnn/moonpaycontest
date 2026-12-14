import React from 'react';
import { COL } from './timeline';

/** Santa hat. Drawn in a 120×100 box, brim along the bottom. */
export const SantaHat: React.FC<{ flop?: number }> = ({ flop = 0 }) => (
  <g>
    <path
      d={`M 8 78 C 20 30, 55 10, 88 18 C ${108 + flop} ${30 + flop * 0.4}, ${112 + flop} ${55 + flop * 0.8}, ${104 + flop} ${70 + flop}
          L 96 66 C 88 48, 75 44, 66 46 C 90 60, 105 70, 112 78 Z`}
      fill={COL.red}
    />
    <path d="M 20 70 C 35 45, 60 32, 84 30" stroke={COL.redDark} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5} />
    <circle cx={104 + flop} cy={74 + flop} r={13} fill={COL.white} />
    <rect x={0} y={70} width={118} height={24} rx={12} fill={COL.white} />
  </g>
);

type CorgiProps = {
  /** run cycle phase in radians; legs paddle when `running` */
  phase?: number;
  running?: boolean;
  blink?: boolean;
  hat?: boolean;
  tailWag?: number;
  earFlop?: number;
  tongue?: boolean;
  harness?: boolean;
};

/**
 * Side-view corgi facing right. viewBox 0 0 440 300 (feet at y≈262).
 * Original character drawn for this clip.
 */
export const Corgi: React.FC<CorgiProps> = ({
  phase = 0,
  running = false,
  blink = false,
  hat = true,
  tailWag = 0,
  earFlop = 0,
  tongue = true,
  harness = false,
}) => {
  const swing = (o: number) => (running ? Math.sin(phase + o) * 32 : 0);
  const bob = running ? Math.abs(Math.sin(phase)) * -6 : 0;
  const Leg: React.FC<{ x: number; o: number; far?: boolean }> = ({ x, o, far }) => (
    <g transform={`rotate(${swing(o)} ${x + 13} 205)`}>
      <rect x={x} y={192} width={28} height={64} rx={14} fill={far ? COL.furFar : COL.fur} />
      <rect x={x} y={232} width={28} height={26} rx={13} fill={far ? '#e9dccd' : COL.white} />
    </g>
  );
  return (
    <g>
      {/* far legs */}
      <Leg x={112} o={Math.PI} far />
      <Leg x={272} o={0} far />
      <g transform={`translate(0 ${bob})`}>
        {/* tail nub */}
        <g transform={`rotate(${tailWag} 70 140)`}>
          <ellipse cx={50} cy={128} rx={24} ry={18} fill={COL.fur} />
          <ellipse cx={40} cy={124} rx={12} ry={10} fill={COL.white} opacity={0.8} />
        </g>
        {/* body */}
        <rect x={56} y={110} width={270} height={110} rx={55} fill={COL.fur} />
        <path d="M 80 128 C 140 112, 230 112, 300 126" stroke={COL.furDark} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.35} />
        {/* belly + fluffy butt */}
        <ellipse cx={200} cy={210} rx={118} ry={20} fill={COL.white} />
        <ellipse cx={78} cy={192} rx={28} ry={26} fill={COL.white} />
        {/* chest */}
        <ellipse cx={318} cy={178} rx={42} ry={50} fill={COL.white} />
        {harness && (
          <g>
            <rect x={262} y={112} width={22} height={108} rx={8} fill={COL.red} />
            <circle cx={273} cy={160} r={9} fill={COL.gold} />
          </g>
        )}
        {/* head */}
        <g transform="translate(6 -4)">
          {/* back ear */}
          <g transform={`rotate(${-earFlop * 0.6} 320 72)`}>
            <path d="M 296 78 L 300 6 L 350 58 Z" fill={COL.furDark} strokeLinejoin="round" />
          </g>
          <ellipse cx={350} cy={104} rx={60} ry={50} fill={COL.fur} />
          {/* front ear */}
          <g transform={`rotate(${earFlop} 356 66)`}>
            <path d="M 336 70 L 360 -2 L 396 66 Z" fill={COL.fur} />
            <path d="M 350 62 L 362 18 L 384 62 Z" fill={COL.pink} />
          </g>
          {/* blaze + muzzle */}
          <path d="M 356 58 C 372 70, 378 92, 380 108 L 360 112 C 356 92, 350 74, 356 58 Z" fill={COL.white} />
          <ellipse cx={392} cy={122} rx={40} ry={28} fill={COL.white} />
          <ellipse cx={334} cy={132} rx={16} ry={10} fill={COL.pink} opacity={0.55} />
          {/* eye */}
          {blink ? (
            <path d="M 354 96 Q 365 103 376 96" stroke={COL.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
          ) : (
            <g>
              <ellipse cx={366} cy={94} rx={9} ry={11} fill={COL.ink} />
              <circle cx={369} cy={90} r={3.5} fill="#fff" />
            </g>
          )}
          {/* nose + mouth */}
          <ellipse cx={428} cy={110} rx={12} ry={9} fill={COL.ink} />
          <path d="M 400 132 Q 412 142 426 128" stroke={COL.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
          {tongue && <path d="M 406 136 Q 410 156 418 154 Q 424 150 420 134 Z" fill="#ff6f8a" />}
          {hat && (
            <g transform="translate(286 -6) rotate(-12 60 80) scale(0.95)">
              <SantaHat flop={earFlop * 0.6} />
            </g>
          )}
        </g>
      </g>
      {/* near legs */}
      <Leg x={92} o={0} />
      <Leg x={250} o={Math.PI} />
    </g>
  );
};

/** Rear view: the iconic corgi loaf butt, wearing a Santa hat. viewBox 0 0 400 400. */
export const CorgiButt: React.FC<{ wiggle: number; legPhase: number }> = ({ wiggle, legPhase }) => (
  <g>
    {/* ears peeking over the top */}
    <path d="M 118 140 L 146 36 L 204 122 Z" fill={COL.furDark} stroke={COL.furDark} strokeWidth={18} strokeLinejoin="round" />
    <path d="M 198 122 L 256 36 L 282 140 Z" fill={COL.furDark} stroke={COL.furDark} strokeWidth={18} strokeLinejoin="round" />
    <path d="M 146 112 L 154 60 L 180 110 Z" fill={COL.pink} opacity={0.8} />
    <path d="M 222 110 L 248 62 L 256 114 Z" fill={COL.pink} opacity={0.8} />
    {/* legs */}
    {[150, 222].map((x, i) => (
      <g key={x} transform={`translate(0 ${Math.max(0, Math.sin(legPhase + i * Math.PI)) * -8})`}>
        <rect x={x} y={300} width={30} height={64} rx={15} fill={COL.fur} />
        <rect x={x} y={340} width={30} height={26} rx={13} fill={COL.white} />
      </g>
    ))}
    <g transform={`rotate(${wiggle} 200 330)`}>
      {/* cheeks */}
      <circle cx={146} cy={226} r={100} fill={COL.fur} />
      <circle cx={254} cy={226} r={100} fill={COL.fur} />
      <path d="M 200 150 C 196 200, 196 250, 200 300" stroke={COL.furDark} strokeWidth={6} fill="none" opacity={0.5} />
      {/* fluffy white trousers */}
      <path d="M 70 270 C 100 330, 160 336, 200 310 C 240 336, 300 330, 330 270 C 300 300, 250 300, 200 280 C 150 300, 100 300, 70 270 Z" fill={COL.white} />
      <ellipse cx={200} cy={250} rx={42} ry={54} fill={COL.white} />
      {/* tail nub */}
      <ellipse cx={200} cy={176} rx={26} ry={20} fill={COL.fur} />
      <ellipse cx={200} cy={170} rx={14} ry={10} fill={COL.white} opacity={0.75} />
      {/* hat on one cheek */}
      <g transform="translate(206 92) rotate(18 60 80) scale(1.1)">
        <SantaHat flop={wiggle * 0.8} />
      </g>
    </g>
  </g>
);
