import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { INTER } from '../fonts';
import { Puppet } from './Puppet';
import type { ExprName } from './Puppet';
import { DONNY, DONNY_EXPR, GOBLIN, GOBLIN_EXPR, blink, donnyBones, donnyMouth, goblinBones, goblinMouth, viseme } from './rigs';

// Script for the test (seconds)
const L1 = { text: 'Welcome to The Nest.', at: 1.25 };
const L2 = { text: '…where am I?', at: 3.3 };
const L3 = { text: 'Observe. Understand. Question.', at: 5.0 };
const CPS = 14;
const end = (l: { text: string; at: number }) => l.at + l.text.length / CPS;

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Goblin pops out of the portal with squash & stretch
  const pop = spring({ frame: frame - 6, fps, config: { damping: 9, stiffness: 140, mass: 0.8 } });
  const popVel = spring({ frame: frame - 5, fps, config: { damping: 9, stiffness: 140, mass: 0.8 } }) - pop;
  const gSquash = Math.max(-0.18, Math.min(0.18, -popVel * 6)) + Math.sin(t * 2.4) * 0.012;
  const settle = Math.exp(-Math.max(0, t - 0.4) * 2.2);
  const wave = interpolate(t, [1.1, 1.4, 2.6, 2.9], [0, 1, 1, 0], clamp);

  const gob = goblinBones({
    head: Math.sin(t * 1.8) * 0.05 + Math.sin(t * 9) * 0.06 * settle + ((t > L1.at && t < end(L1)) || (t > L3.at && t < end(L3)) ? Math.sin(t * 13) * 0.025 : 0),
    hornL: Math.sin(t * 5.5) * (0.1 + 0.25 * settle),
    hornR: Math.sin(t * 5.5 + 1.3) * (0.1 + 0.25 * settle),
    arm: Math.sin(t * 8) * 0.13 * wave - 0.04 * wave,
    fist: Math.sin(t * 3) * 0.06,
  });

  // Donny: cool idle, a slow nod, then the signature glasses nudge
  const nudge = interpolate(t, [4.6, 4.75, 5.0], [0, 1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const look = interpolate(t, [0.4, 1.0], [0, 1], clamp);
  const jolt = interpolate(t, [0.35, 0.45, 0.8], [0, 1, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  const talkD = t > L2.at && t < end(L2) ? Math.sin(t * 22) * 0.012 : 0;
  const don = donnyBones({ head: Math.sin(t * 1.5) * 0.025 - 0.05 * look + 0.03 * nudge + talkD + 0.04 * jolt, headLift: 0.008 * nudge + 0.012 * jolt });

  // --- faces ---
  const gb = blink(frame, 1);
  let gEyes: ExprName = gb === 'open' ? 'goblin_e_open' : gb === 'half' ? 'goblin_e_half' : 'goblin_e_closed';
  let gMouth: ExprName = 'goblin_m_rest';
  if (t > 0.3 && t < 1.05) {
    gEyes = 'goblin_e_happy'; // pop-out cheer
    gMouth = 'goblin_m_wide';
  }
  if (t >= L1.at && t < end(L1) + 0.1) gMouth = goblinMouth(viseme(L1.text, t, L1.at, CPS));
  if (t > end(L1) - 0.35 && t < end(L1) + 0.6) gEyes = 'goblin_e_squint'; // mischievous on "Nest"
  if (t > 4.35 && t < 4.95) {
    gEyes = 'goblin_e_happy'; // laughs at Donny
    gMouth = Math.floor(frame / 3) % 2 ? 'goblin_m_wide' : 'goblin_m_mid';
  }
  if (t >= L3.at && t < end(L3) + 0.1) gMouth = goblinMouth(viseme(L3.text, t, L3.at, CPS));

  let dBrow: ExprName = 'donny_b_neutral';
  let dMouth: ExprName = 'donny_m_rest';
  if (t > 0.35 && t < 1.25) {
    dBrow = 'donny_b_raised';
    dMouth = 'donny_m_shock';
  } else if (t >= 1.25 && t < L2.at) {
    dBrow = 'donny_b_skeptic';
    dMouth = 'donny_m_flat';
  } else if (t >= L2.at && t < end(L2) + 0.3) {
    dBrow = 'donny_b_worried';
    dMouth = donnyMouth(viseme(L2.text, t, L2.at, CPS), 'donny_m_frown');
  } else if (t >= end(L2) + 0.3 && t < L3.at) {
    dBrow = 'donny_b_skeptic';
    dMouth = 'donny_m_smirk';
  } else if (t >= L3.at && t < 7.0) {
    dBrow = 'donny_b_raised';
    dMouth = 'donny_m_O';
  } else if (t >= 7.0) {
    dBrow = 'donny_b_skeptic';
    dMouth = 'donny_m_grin';
  }

  return (
    <>
      <Puppet
        {...DONNY}
        exprLibrary={DONNY_EXPR}
        expr={[dBrow, dMouth]}
        height={3.7}
        position={[-2.6, -2.15, 0]}
        bones={don}
        breath={Math.sin(t * 2.0) * 0.012}
        breathRange={[0.36, 0.62]}
        bend={Math.sin(t * 1.1) * 0.006}
        squash={Math.sin(t * 2.0) * 0.006 - nudge * 0.02 - jolt * 0.05}
      />
      <Puppet
        {...GOBLIN}
        exprLibrary={GOBLIN_EXPR}
        expr={[gEyes, gMouth]}
        height={3.5 * pop}
        position={[2.3, -2.15, 0.1]}
        bones={gob}
        breath={Math.sin(t * 2.4) * 0.015}
        breathRange={[0.45, 0.75]}
        bend={Math.sin(t * 1.4) * 0.01 + Math.sin(t * 9) * 0.02 * settle}
        squash={gSquash}
        opacity={Math.min(1, pop * 3)}
      />
    </>
  );
};

const Bubble: React.FC<{ text: string; from: number; to: number; x: number; y: number; color: string }> = ({ text, from, to, x, y, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - from, fps, config: { damping: 12, stiffness: 180 } });
  const out = interpolate(frame, [to - 6, to], [1, 0], clamp);
  if (frame < from) return null;
  const chars = Math.floor(interpolate(frame, [from, from + (text.length * 24) / 14], [0, text.length], clamp));
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `scale(${s * out}) rotate(${(1 - s) * -6}deg)`,
        transformOrigin: 'bottom left',
        padding: '22px 34px',
        borderRadius: 28,
        background: '#0d0814',
        border: `4px solid ${color}`,
        boxShadow: `0 0 30px ${color}66, 0 0 2px ${color}`,
        color: '#fff',
        fontFamily: INTER,
        fontWeight: 800,
        fontSize: 46,
        letterSpacing: '-0.01em',
        whiteSpace: 'nowrap',
      }}
    >
      {text.slice(0, chars)}
      <span style={{ opacity: 0 }}>{text.slice(chars)}</span>
    </div>
  );
};

export const MascotTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const portal = spring({ frame, fps, config: { damping: 14, stiffness: 90 } });
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 60%, #1b0c2b 0%, #09060f 70%)' }}>
      {/* portal glow behind NOAH */}
      <div
        style={{
          position: 'absolute',
          left: 1380 - 330,
          top: 470 - 330,
          width: 660,
          height: 660,
          borderRadius: '50%',
          transform: `scale(${portal}) rotate(${t * 40}deg)`,
          background: 'conic-gradient(from 0deg, #c3ff00, #ff3bde, #a650ff, #38e8f2, #c3ff00)',
          filter: 'blur(28px)',
          opacity: 0.55,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 1380 - 250,
          top: 470 - 250,
          width: 500,
          height: 500,
          borderRadius: '50%',
          transform: `scale(${portal})`,
          background: 'radial-gradient(circle, #09060f 45%, rgba(9,6,15,0) 70%)',
        }}
      />
      <AbsoluteFill>
        <ThreeCanvas width={width} height={height} camera={{ fov: 30, position: [0, 0, 10] }}>
          <Scene />
        </ThreeCanvas>
      </AbsoluteFill>
      <Bubble text={L1.text} from={Math.round(L1.at * 24)} to={Math.round((end(L1) + 0.8) * 24)} x={1180} y={110} color="#c3ff00" />
      <Bubble text={L2.text} from={Math.round(L2.at * 24)} to={Math.round((end(L2) + 0.9) * 24)} x={240} y={110} color="#ff8a1f" />
      <Bubble text={L3.text} from={Math.round(L3.at * 24)} to={192} x={1020} y={110} color="#c3ff00" />
    </AbsoluteFill>
  );
};
