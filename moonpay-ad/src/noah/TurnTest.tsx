import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { INTER } from '../fonts';
import * as THREE from 'three';
import { Puppet } from './Puppet';

// Turnaround sprites drawn by the owner: front, right, back, left.
const VIEWS = ['front', 'right', 'back', 'left'] as const;
const SIZES = {
  donny: { front: [272, 497], right: [241, 495], back: [255, 497], left: [238, 496] },
  noah: { front: [279, 478], right: [190, 481], back: [273, 476], left: [180, 482] },
} as const;

/**
 * A full turn as quarter steps. Within a step the card rotates about the
 * vertical axis; at the half-way point it swaps to the next drawn view, so the
 * motion reads as a real turn and every pose shown is the original drawing.
 */
const Turner: React.FC<{ who: 'donny' | 'noah'; x: number; start: number; stepFrames: number; height: number }> = ({ who, x, start, stepFrames, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const f = Math.max(0, frame - start);
  const steps = Math.min(4, f / stepFrames);
  const k = Math.floor(steps);
  const p = Easing.inOut(Easing.cubic)(Math.min(1, steps - k));
  const first = p < 0.5;
  const view = VIEWS[(k + (first ? 0 : 1)) % 4];
  // first half: 0 -> 70deg away, second half: -70deg -> 0 with the new view
  const ang = first ? p * 2 * 1.0 : (p - 1) * 2 * 1.0;
  const turning = k < 4 && steps > 0 && p > 0 && p < 1;
  const hop = turning ? Math.sin(p * Math.PI) : 0;
  const idle = Math.sin(t * 2.2 + x) * 0.008;
  return (
    <group position={[x, -2.1 + hop * 0.18, 0]} rotation={[0, -ang, 0]}>
      {VIEWS.map((v) => (
        <Puppet
          key={v}
          src={`noah/turn/${who}_${v}.png`}
          size={SIZES[who][v] as unknown as [number, number]}
          height={height}
          squash={idle - hop * 0.06}
          breath={Math.sin(t * 2.0 + x) * 0.01}
          breathRange={[0.35, 0.65]}
          bend={Math.sin(t * 1.2 + x) * 0.004}
          opacity={v === view ? 1 : 0}
        />
      ))}
    </group>
  );
};

export const TurnTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const orbit = interpolate(frame, [0, 168], [-0.12, 0.12], { easing: Easing.inOut(Easing.sin) });
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 70%, #1d0e30 0%, #09060f 70%)' }}>
      <AbsoluteFill>
        <ThreeCanvas width={width} height={height} camera={{ fov: 30, position: [0, 0, 10] }}>
          <group rotation={[0, orbit, 0]}>
            {/* floor glow discs */}
            <mesh position={[-2.2, -2.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[1.1, 48]} />
              <meshBasicMaterial color="#ff8a1f" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
            </mesh>
            <mesh position={[2.2, -2.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[1.1, 48]} />
              <meshBasicMaterial color="#c3ff00" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
            </mesh>
            <Turner who="donny" x={-2.2} start={12} stepFrames={18} height={3.9} />
            <Turner who="noah" x={2.2} start={30} stepFrames={18} height={3.8} />
          </group>
        </ThreeCanvas>
      </AbsoluteFill>
      <div style={{ position: 'absolute', bottom: 60, width: '100%', textAlign: 'center', color: '#faf7ff', fontFamily: INTER, fontWeight: 800, fontSize: 34, opacity: 0.55 + 0.1 * Math.sin(t * 3) }}>
        TURNAROUND TEST
      </div>
    </AbsoluteFill>
  );
};
