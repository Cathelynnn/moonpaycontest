import React from 'react';
import { Audio } from '@remotion/media';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import { Buy } from './Buy';
import { Hook } from './Hook';
import { SceneSlide } from './Layout';
import { Meet } from './Meet';
import { Captions, EndCard, Tips } from './Outro';
import { Sell } from './Sell';
import { SignUp } from './SignUp';
import { C, FPS, clamp01, cue } from './theme';

/** Soft moving glow + fine grid behind every post-hook scene. */
const Backdrop: React.FC<{ t: number }> = ({ t }) => {
  const x1 = 30 + 8 * Math.sin(t * 0.21);
  const y1 = 25 + 6 * Math.cos(t * 0.17);
  const x2 = 75 + 7 * Math.cos(t * 0.19);
  const y2 = 80 + 5 * Math.sin(t * 0.23);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${x1}% ${y1}%, rgba(61,245,176,0.16), transparent 42%), radial-gradient(circle at ${x2}% ${y2}%, rgba(124,108,255,0.20), transparent 45%)` }} />
      <AbsoluteFill style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)', backgroundSize: '64px 64px', maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)' }} />
    </AbsoluteFill>
  );
};

export const NextBayAd: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const meet = cue('meet');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {t >= meet - 0.05 && <Backdrop t={t} />}
      <SceneSlide t={t} from={meet} to={cue('step1') - 0.35}>
        <Meet t={t} />
      </SceneSlide>
      <SceneSlide t={t} from={cue('step1') - 0.3} to={cue('step2') - 0.35}>
        <SignUp t={t} />
      </SceneSlide>
      <SceneSlide t={t} from={cue('step2') - 0.3} to={cue('step3') - 0.35}>
        <Buy t={t} />
      </SceneSlide>
      <SceneSlide t={t} from={cue('step3') - 0.3} to={cue('cantfind') - 0.35}>
        <Sell t={t} />
      </SceneSlide>
      <SceneSlide t={t} from={cue('cantfind') - 0.3} to={cue('endname') - 0.35}>
        <Tips t={t} />
      </SceneSlide>
      <EndCard t={t} />
      <Hook t={t} />
      <Captions t={t} />
      {/* fade out at the very end */}
      <AbsoluteFill style={{ background: '#000', opacity: clamp01((t - (cue('sec6_end') + 2.2)) / 0.6) }} />
      <Audio src={staticFile('nextbay/mix.wav')} />
    </AbsoluteFill>
  );
};
