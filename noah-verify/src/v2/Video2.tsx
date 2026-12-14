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

// [global frame, file, volume]
const SFX: [number, string, number][] = [
  [0, "hum", 0.6],
  [40, "type", 0.35],
  [160, "click", 0.8],
  [168, "freeze", 1],
  [222, "glitch", 0.7],
  [262, "glitch", 0.5],
  [286, "suck", 0.9],
  [326, "whoosh", 0.9],
  [345, "riser", 0.5],
  [390, "whoosh", 0.7],
  [410, "land", 1],
  [500, "pop", 0.8],
  [812, "pop", 0.6],
  [990, "type", 0.6],
  [1052, "flag", 0.7],
  [1098, "flag", 0.7],
  [1151, "flag", 0.7],
  [1362, "type", 0.6],
  [1401, "check", 0.7],
  [1460, "check", 0.7],
  [1516, "warn", 0.8],
  [1640, "riser", 0.5],
  [1710, "ting", 0.8],
  [1749, "rewind", 0.7],
  [1767, "land", 0.6],
  [1800, "click", 0.8],
  [1860, "ting", 0.6],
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
    {SFX.map(([at, file, vol], i) => (
      <Sequence key={i} from={at} durationInFrames={file === "hum" ? 300 : 75} name={`sfx ${file}`}>
        <Audio src={staticFile(`audio/${file}.wav`)} volume={vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
