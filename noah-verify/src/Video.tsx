import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, Series, staticFile, useCurrentFrame } from "remotion";
import { HookView } from "./scenes/Hook";
import { Ask, Callback, EndCard, Fomo, NoahArrives, Rewind, Scout, SelfCheck, Verify } from "./scenes/Scenes";

// Scene lengths in frames (30 fps). Total 1350 = 45 s.
export const SCENES = [
  ["hook", 90],
  ["rewind", 30],
  ["fomo", 120],
  ["arrive", 120],
  ["scout", 240],
  ["callback", 120],
  ["ask", 90],
  ["selfcheck", 240],
  ["verify", 150],
  ["end", 150],
] as const;
export const TOTAL = SCENES.reduce((a, [, d]) => a + d, 0);

const Hook: React.FC = () => <HookView t={useCurrentFrame()} />;
const VIEWS: Record<(typeof SCENES)[number][0], React.FC> = {
  hook: Hook,
  rewind: Rewind,
  fomo: Fomo,
  arrive: NoahArrives,
  scout: Scout,
  callback: Callback,
  ask: Ask,
  selfcheck: SelfCheck,
  verify: Verify,
  end: EndCard,
};

// [global frame, file, volume]
const SFX: [number, string, number][] = [
  [2, "whoosh", 0.5],
  [22, "freeze", 1],
  [90, "rewind", 0.7],
  [120, "whoosh", 0.5],
  [126, "click", 0.6],
  [240, "glitch", 0.7],
  [256, "land", 0.9],
  [282, "pop", 0.6],
  [360, "whoosh", 0.5],
  [380, "type", 0.6],
  [410, "flag", 0.7],
  [438, "flag", 0.7],
  [466, "flag", 0.7],
  [530, "pop", 0.5],
  [624, "click", 0.5],
  [646, "whoosh", 0.4],
  [730, "pop", 0.7],
  [826, "type", 0.6],
  [850, "check", 0.7],
  [884, "check", 0.7],
  [918, "check", 0.7],
  [952, "warn", 0.8],
  [1074, "ting", 0.9],
  [1214, "pop", 0.6],
  [1290, "ting", 0.5],
];

const MUSIC_START = 115;
const Music: React.FC = () => {
  const f = useCurrentFrame() + MUSIC_START; // global frame
  const v = interpolate(
    f,
    [MUSIC_START, MUSIC_START + 20, 1040, 1056, 1092, 1110, TOTAL - 50, TOTAL],
    [0, 0.55, 0.55, 0.08, 0.08, 0.55, 0.55, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return <Audio src={staticFile("audio/music.wav")} volume={v} />;
};

export const Video: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Series>
      {SCENES.map(([id, d]) => {
        const View = VIEWS[id];
        return (
          <Series.Sequence key={id} durationInFrames={d} name={id}>
            <View />
          </Series.Sequence>
        );
      })}
    </Series>
    <Sequence from={MUSIC_START} name="music">
      <Music />
    </Sequence>
    {SFX.map(([at, file, vol], i) => (
      <Sequence key={i} from={at} durationInFrames={60} name={`sfx ${file}`}>
        <Audio src={staticFile(`audio/${file}.wav`)} volume={vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
