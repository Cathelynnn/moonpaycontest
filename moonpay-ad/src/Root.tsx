import { Composition } from 'remotion';
import { MoonPayAd } from './Ad';
import { TurnTest } from './noah/TurnTest';
import { MascotTest } from './noah/MascotTest';
import { PoseTest } from './noah/video/PoseTest';
import { NoahVideo } from './noah/video/NoahVideo';
import { DURATION as NOAH_DUR } from './noah/video/timeline';
import { WelshXmas } from './welsh/WelshXmas';
import { DURATION as WELSH_DUR, FPS as WELSH_FPS, SIZE as WELSH_SIZE } from './welsh/timeline';
import { DURATION, FPS, HEIGHT, WIDTH } from './timeline';

// Authored at 1080×1920; render with --scale=2 for 2160×3840 (4K vertical).
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="MoonPayAd" component={MoonPayAd} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="NoahTurnTest" component={TurnTest} durationInFrames={168} fps={24} width={1920} height={1080} />
      <Composition id="NoahPoseTest" component={PoseTest} durationInFrames={1} fps={24} width={1920} height={1080} />
      <Composition id="NoahVideo" component={NoahVideo} durationInFrames={NOAH_DUR} fps={24} width={1920} height={1080} />
      <Composition id="NoahMascotTest" component={MascotTest} durationInFrames={192} fps={24} width={1920} height={1080} />
      <Composition id="WelshXmas" component={WelshXmas} durationInFrames={WELSH_DUR} fps={WELSH_FPS} width={WELSH_SIZE} height={WELSH_SIZE} />
    </>
  );
};
