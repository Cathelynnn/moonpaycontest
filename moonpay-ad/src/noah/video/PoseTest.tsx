import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Puppet, Mood } from './Puppet2';

const P: { mood: Mood; L: [number, number]; R: [number, number]; head: number; talk: number; blink?: number }[] = [
  { mood: 'neutral', L: [0, 0], R: [0, 0], head: 0, talk: 0 },
  { mood: 'happy', L: [0, 0], R: [85, -95], head: 6, talk: 0 },
  { mood: 'grin', L: [150, 30], R: [150, 30], head: -4, talk: 0.7 },
  { mood: 'surprised', L: [75, -100], R: [75, -100], head: 0, talk: 0 },
  { mood: 'angry', L: [25, 95], R: [25, 95], head: -5, talk: 0 },
  { mood: 'smug', L: [0, 0], R: [85, 0], head: 8, talk: 0.3 },
];
export const PoseTest: React.FC = () => (
  <AbsoluteFill style={{ background: '#2a1450' }}>
    {P.map((p, i) => (
      <Puppet key={`n${i}`} who="noah" x={160 + i * 320} y={520} height={480} mood={p.mood} armL={{ sh: p.L[0], el: p.L[1] }} armR={{ sh: p.R[0], el: p.R[1] }} head={p.head} talk={p.talk} />
    ))}
    {P.map((p, i) => (
      <Puppet key={`d${i}`} who="donny" x={160 + i * 320} y={1060} height={520} mood={p.mood} armL={{ sh: p.L[0], el: p.L[1] }} armR={{ sh: p.R[0], el: p.R[1] }} head={p.head} talk={p.talk} />
    ))}
  </AbsoluteFill>
);
