import { Audio } from '@remotion/media';
import React from 'react';
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { SceneCrew } from './SceneCrew';
import { SceneLore } from './SceneLore';
import { ScenePortal } from './ScenePortal';
import { SceneScout } from './SceneScout';
import { SceneGames } from './SceneGames';
import { SceneGallery } from './SceneGallery';
import { SceneEnd } from './SceneEnd';
import { FPS, SC, SFX, VO, VODATA, sec } from './timeline';
import { Caption, io } from './ui';

// music level: quiet bed, ducked further whenever someone speaks
const musicVolume = (f: number) => {
  const t = f / FPS;
  let near = 0;
  for (const v of VO) {
    const a = v.at;
    const b = v.at + VODATA[v.id].dur;
    const d = t < a ? a - t : t > b ? t - b : 0;
    near = Math.max(near, 1 - Math.min(1, d / 0.45));
  }
  const base = t > SC.card ? 0.42 : t < 0.8 ? 0.34 : 0.26;
  return base * (1 - 0.6 * near);
};

export const NoahVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const inWin = (a: number, b: number) => t >= a && t < b;

  return (
    <AbsoluteFill style={{ background: '#07030f' }}>
      {inWin(0, SC.crew) ? <SceneLore t={t} /> : null}
      {inWin(SC.crew, SC.portal) ? <SceneCrew t={t} /> : null}
      {inWin(SC.portal, SC.scout) ? <ScenePortal t={t} frame={frame} /> : null}
      {inWin(SC.scout, SC.games) ? <SceneScout t={t} frame={frame} /> : null}
      {inWin(SC.games, SC.gallery) ? <SceneGames t={t} frame={frame} /> : null}
      {inWin(SC.gallery, SC.end) ? <SceneGallery t={t} frame={frame} /> : null}
      {inWin(SC.end, 80) ? <SceneEnd t={t} frame={frame} /> : null}

      {VO.map((v) => {
        const d = VODATA[v.id].dur;
        const o = io(t, v.at - 0.1, v.at + 0.12) * io(t, v.at + d + 0.15, v.at + d + 0.4, 1, 0);
        return o > 0 ? <Caption key={v.id} text={v.text} who={v.who} o={o} /> : null;
      })}

      <Audio src={staticFile('noah/music.wav')} volume={musicVolume} />
      {VO.map((v) => (
        <Sequence key={v.id} from={sec(v.at)} durationInFrames={sec(VODATA[v.id].dur + 0.5)} layout="none">
          <Audio src={staticFile(`noah/mix/${v.id}.mp3`)} volume={1} />
        </Sequence>
      ))}
      {SFX.map(([id, at, vol], i) => (
        <Sequence key={`${id}-${i}`} from={sec(at)} durationInFrames={sec(id === 'S01' ? 11 : 6)} layout="none">
          <Audio
            src={staticFile(`noah/mix/${id}.mp3`)}
            volume={id === 'S01' ? (f: number) => vol * Math.min(1, f / 12) * Math.max(0, Math.min(1, (SC.crew + 0.2 - f / FPS) / 1.0)) : vol}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
