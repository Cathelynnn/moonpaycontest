import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Subtitle } from "../components/Subtitle";
import { Arrive, Ask2, Back, Room1, Scout2, Self2, Suck, Tour, TunnelScene, Verify2 } from "./Scenes2";
import { CUES, SCENES, SceneId, TOTAL2 } from "./timeline";

const VIEWS: Record<SceneId, React.FC> = {
  room: Room1,
  suck: Suck,
  tunnel: TunnelScene,
  arrive: Arrive,
  tour: Tour,
  scout: Scout2,
  ask: Ask2,
  self: Self2,
  verify: Verify2,
  back: Back,
};

// [global frame, file, volume, frames] — ElevenLabs SFX in public/sfx, a few synth ones in public/audio
const SFX: [number, string, number, number][] = [
  [0, "sfx/room", 1, 330],
  [40, "sfx/keys", 0.8, 100],
  [156, "sfx/click1", 0.8, 20],
  [168, "sfx/boom", 0.55, 120],
  [222, "sfx/glitch", 0.55, 60],
  [262, "sfx/glitch", 0.45, 60],
  [286, "sfx/vacuum", 0.75, 150],
  [306, "sfx/flight", 0.65, 112],
  [409, "sfx/land", 0.6, 60],
  [500, "sfx/pop", 0.5, 80],
  [812, "sfx/pop", 0.4, 80],
  [950, "sfx/holo", 1, 90],
  [990, "sfx/scan", 1, 62],
  [1052, "sfx/neg", 0.45, 30],
  [1098, "sfx/neg", 0.45, 30],
  [1151, "sfx/neg", 0.45, 30],
  [1335, "sfx/holo", 1, 90],
  [1362, "sfx/scan", 1, 40],
  [1397, "sfx/pos", 1, 50],
  [1456, "sfx/pos", 1, 50],
  [1513, "sfx/caution", 1, 30],
  [1672, "sfx/riser", 0.5, 60],
  [1710, "audio/ting", 0.7, 60],
  [1718, "sfx/reverse", 0.6, 60],
  [1760, "sfx/room", 1, 220],
  [1767, "sfx/land", 0.35, 40],
  [1800, "sfx/click2", 0.8, 25],
  [1784, "sfx/logo", 0.6, 196],
];

const MUSIC_START = SCENES.arrive[0];
const Music: React.FC = () => {
  const f = useCurrentFrame() + MUSIC_START;
  const v = interpolate(
    f,
    [MUSIC_START, MUSIC_START + 30, 1640, 1655, 1720, 1749, 1760, TOTAL2 - 40, TOTAL2],
    [0, 0.32, 0.32, 0.06, 0.06, 0.0, 0.3, 0.3, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return <Audio src={staticFile("audio/music.wav")} volume={v} />;
};

const Subs: React.FC = () => <Subtitle g={useCurrentFrame()} />;

export const Video2: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    {(Object.keys(SCENES) as SceneId[]).map((id) => {
      const [a, b] = SCENES[id];
      const View = VIEWS[id];
      return (
        <Sequence key={id} from={a} durationInFrames={b - a} name={id}>
          <View />
        </Sequence>
      );
    })}
    <Subs />
    <Sequence from={MUSIC_START} name="music">
      <Music />
    </Sequence>
    {CUES.map((c) => (
      <Sequence key={c.id} from={c.at} durationInFrames={300} name={`voice ${c.id}`}>
        <Audio src={staticFile(`voice/${c.id}.wav`)} volume={1} />
      </Sequence>
    ))}
    {SFX.map(([at, file, vol, len], i) => (
      <Sequence key={i} from={at} durationInFrames={len} name={`sfx ${file}`}>
        <Audio src={staticFile(`${file}.wav`)} volume={(f) => vol * interpolate(f, [len - 8, len], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
