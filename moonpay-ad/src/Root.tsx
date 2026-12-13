import { Composition } from 'remotion';
import { MoonPayAd } from './Ad';
import { DURATION, FPS, HEIGHT, WIDTH } from './timeline';

// Authored at 1080×1920; render with --scale=2 for 2160×3840 (4K vertical).
export const RemotionRoot: React.FC = () => {
  return <Composition id="MoonPayAd" component={MoonPayAd} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} />;
};
