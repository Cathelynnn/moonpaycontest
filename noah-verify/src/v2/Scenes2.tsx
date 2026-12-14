import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Flash, Glitch, Label, Scanlines } from "../components/Fx";
import { Headline } from "../components/Headline";
import { ScoutPanel } from "../components/ScoutPanel";
import { handheld, orbit, shot } from "../three/camera";
import { Donny } from "../three/Donny";
import { Floor } from "../three/Floor";
import { Nest, Tunnel } from "../three/Nest";
import { Noah } from "../three/Noah";
import { alive, full, mix, POSES, Pose, track } from "../three/pose";
import { Room, SIT } from "../three/Room";
import { Stage3D } from "../three/Stage3D";
import { C, grotesk, mono } from "../theme";
import { FREEZE_AT, mouth, SCENES, SceneId } from "./timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const useG = (id: SceneId) => useCurrentFrame() + SCENES[id][0];
const talk = (p: Pose, who: "donny" | "noah", g: number): Pose => ({ ...p, mouth: Math.max(p.mouth, mouth(who, g)) });

const DONNY_SEAT: [number, number, number] = [0, 0, 0.25];
const sitPose = (extra: Partial<Pose> = {}) => full({ ...SIT, turn: Math.PI, ...extra });
const NEST_BG = { base: "#0b0716", glows: [{ x: 960, y: 300, color: C.purple, size: 1800, opacity: 0.35 }, { x: 400, y: 800, color: C.green, size: 900, opacity: 0.12 }] };

// 1. Room at 3 AM: Donny about to ape in, then the freeze.
export const Room1: React.FC = () => {
  const g = useG("room");
  const live = Math.min(g, FREEZE_AT);
  const frozen = g >= FREEZE_AT;
  const p = interpolate(live, [0, FREEZE_AT], [0, 1], clamp);
  const pose = talk(
    alive(
      mix(sitPose({ rOut: 0.35, rFwd: 1.1, lFwd: 1.2, headX: 0.15 }), sitPose({ rOut: 0.32, rFwd: 1.25, rElbow: 0.35, lean: 0.12, headX: 0.05 }), interpolate(live, [120, 165], [0, 1], clamp)),
      live,
    ),
    "donny",
    live,
  );
  const cam = shot(g, [
    { f: 0, pos: [2.2, 3.2, 4.6], target: [0, 2.0, -1.4], roll: 0.03 },
    { f: FREEZE_AT, pos: [1.55, 2.75, 1.55], target: [0, 1.95, -1.45], roll: -0.02, ease: Easing.inOut(Easing.cubic) },
    { f: 222, pos: [1.35, 2.7, 1.25], target: [0, 1.95, -1.45], roll: -0.05, ease: (x) => x },
  ]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: frozen ? "saturate(0.45) brightness(0.8)" : undefined }}>
        <Backdrop base="#07060a" glows={[{ x: 960, y: 420, color: C.orange, size: 1200, opacity: 0.18 }]} dust={!frozen} />
        <Stage3D shot={frozen ? cam : handheld(cam, g, 0.8)}>
          <Room mode="chart" p={p} frame={live} />
          <Donny pose={pose} position={DONNY_SEAT} />
        </Stage3D>
      </AbsoluteFill>
      {frozen && (
        <>
          <AbsoluteFill style={{ background: C.red, opacity: 0.28, mixBlendMode: "multiply" }} />
          <Scanlines opacity={0.6} />
          <Label text="PAUSED · 03:00:05" color={C.red} icon="pause" />
          <Headline text="This is where most people *lose money.*" accent={C.red} size={104} delay={FREEZE_AT + 4} style={{ position: "absolute", left: 100, top: 170, width: 820 }} />
        </>
      )}
      <Flash frame={g} at={FREEZE_AT} />
    </AbsoluteFill>
  );
};

// 2. The screen looks back, and pulls Donny in.
export const Suck: React.FC = () => {
  const g = useG("suck");
  const [a] = SCENES.suck;
  const pull = interpolate(g, [291, 326], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const glitchP = interpolate(g, [a, a + 55], [0, 1], clamp);
  const pose = talk(
    alive(
      track(g - a, [
        { f: 0, pose: sitPose({ rFwd: 1.25, lean: 0.1 }) },
        { f: 20, pose: sitPose({ lean: -0.15, headX: -0.15, lOut: 0.5, rOut: 0.5, lElbow: 1.6, rElbow: 1.6, lFwd: 0.5, rFwd: 0.5 }) },
        { f: 66, pose: sitPose({ lean: 0.3, lOut: 1.3, rOut: 1.3, lFwd: 1.3, rFwd: 1.3, lElbow: 0.1, rElbow: 0.1, headX: -0.2 }) },
      ], 8),
      g,
    ),
    "donny",
    g,
  );
  // stretch toward the screen and shrink into it
  const pivotStart: [number, number, number] = [0, 2.0, 0.25];
  const pivotEnd: [number, number, number] = [0, 1.95, -1.45];
  const piv = pivotStart.map((v, i) => v + (pivotEnd[i] - v) * pull) as [number, number, number];
  const sc: [number, number, number] = [1 - pull * 0.85, 1 - pull * 0.8, 1 + Math.sin(pull * Math.PI) * 1.6 - pull * 0.9];
  const cam = shot(g, [
    { f: a, pos: [3.4, 2.4, 0.6], target: [0, 1.95, -0.6], fov: 30, roll: 0.02 },
    { f: 288, pos: [2.9, 2.3, 0.3], target: [0, 1.95, -0.7], fov: 30, roll: 0.04, ease: (x) => x },
    { f: 312, pos: [0.6, 2.7, 0.7], target: [0, 1.95, -1.45], fov: 40, roll: 0 },
    { f: 330, pos: [0, 1.95, -1.3], target: [0, 1.95, -3], fov: 70, roll: 0.2, ease: Easing.in(Easing.quad) },
  ]);
  return (
    <AbsoluteFill>
      <Backdrop base="#07060a" glows={[{ x: 960, y: 420, color: C.green, size: 1200, opacity: 0.18 }]} />
      <Stage3D shot={handheld(cam, g, 1 + pull * 2, 291, 1)}>
        <Room mode="glitch" p={glitchP} frame={g} screenColor={C.purple} glow={1 + pull * 2} />
        <group position={piv} scale={sc}>
          <group position={[-pivotStart[0], -pivotStart[1], -pivotStart[2] + 0.25]}>
            <Donny pose={pose} position={[0, 0, 0]} />
          </group>
        </group>
      </Stage3D>
      <Glitch frame={g} at={a} frames={14} />
      <Glitch frame={g} at={262} frames={8} />
      <AbsoluteFill style={{ background: C.green, opacity: interpolate(g, [318, 330], [0, 0.9], clamp), mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

// 3. Flying through the data tunnel.
export const TunnelScene: React.FC = () => {
  const g = useG("tunnel");
  const k = g - SCENES.tunnel[0];
  const z = -k * 1.3;
  const pose = full({ ...POSES.shock, lOut: 2.4, rOut: 2.4, lHip: 0.6, rHip: -0.3, lKnee: 1.0, rKnee: 0.6, mouth: mouth("donny", g) });
  return (
    <AbsoluteFill>
      <Backdrop base="#030206" glows={[{ x: 960, y: 540, color: C.purple, size: 1400, opacity: 0.4 }]} dust={false} />
      <Stage3D shot={{ pos: [Math.sin(k / 9) * 0.4, Math.cos(k / 11) * 0.3, z], target: [0, 0, z - 10], fov: 60, roll: k * 0.03 }}>
        <Tunnel />
        <group position={[0, -0.6, z - 6]} rotation={[k * 0.12, k * 0.07, k * 0.1]}>
          <group position={[0, -1.6, 0]}>
            <Donny pose={pose} />
          </group>
        </group>
      </Stage3D>
      <AbsoluteFill style={{ background: "white", opacity: interpolate(k, [0, 6, 52, 60], [0.8, 0, 0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

// 4. Landing in The Nest, NOAH appears.
export const Arrive: React.FC = () => {
  const g = useG("arrive");
  const [a] = SCENES.arrive;
  const land = a + 20;
  const y = interpolate(g, [a, land], [9, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  const pop = spring({ frame: g - 500, fps: 30, config: { damping: 10, mass: 0.6 } });
  const donny = talk(
    alive(
      track(g - a, [
        { f: 0, pose: { ...POSES.shock, lOut: 2.4, rOut: 2.4 } },
        { f: 20, pose: "crouch" },
        { f: 36, pose: { headY: 0.3, headZ: 0.12, lOut: 0.3, rOut: 0.3 } },
        { f: 60, pose: { headY: -0.35, headZ: -0.08 } },
        { f: 100, pose: { headY: 0.5, turn: 0.35, ...POSES.shock, mouth: 0 } },
      ], 8),
      g,
    ),
    "donny",
    g,
  );
  const noah = talk(alive(track(g - 500, [{ f: 0, pose: "hype" }, { f: 20, pose: { turn: -0.4, lOut: 0.9, lFwd: 0.6, lElbow: 0.6, headZ: 0.1 } }]), g, 30), "noah", g);
  const cam = shot(g, [
    { f: a, pos: [0, 11, 12], target: [-1.6, 3, 0], fov: 34, roll: 0.05 },
    { f: land, pos: [-0.6, 2.6, 8.4], target: [-1.6, 1.9, 0], fov: 32, roll: 0.0 },
    { f: 495, pos: [-0.9, 2.4, 7.6], target: [-1.6, 2.0, 0], fov: 32, roll: -0.02, ease: (x) => x },
    { f: 525, pos: [0.3, 2.5, 10.8], target: [0.2, 2.1, 0], fov: 30, roll: 0 },
    { f: SCENES.arrive[1], pos: [0.6, 2.45, 10.2], target: [0.2, 2.1, 0], fov: 30, roll: 0.01, ease: (x) => x },
  ]);
  return (
    <AbsoluteFill>
      <Backdrop {...NEST_BG} />
      <Stage3D shot={handheld(cam, g, 0.8, land, 1.2)} rimLeft={C.orange} rimRight={C.green}>
        <Nest frame={g} labels={0.6} />
        <Floor spots={[{ x: -1.8, color: C.orange }, { x: 2.0, color: C.green, size: pop }]} />
        <Donny pose={donny} position={[-1.8, y, 0]} />
        <group position={[2.0, 0, 0]} scale={Math.max(0.001, pop)}>
          <Noah pose={noah} badgeGlow={1} />
        </group>
      </Stage3D>
      <Flash frame={g} at={500} color={C.green} />
    </AbsoluteFill>
  );
};

// 5. "What is this place?" Camera rises behind them to reveal the islands.
export const Tour: React.FC = () => {
  const g = useG("tour");
  const [a, b] = SCENES.tour;
  const hit = (f: number) => interpolate(g, [f, f + 6, f + 24], [0, 1, 0.4], clamp);
  const donny = talk(alive(track(g - a, [{ f: 0, pose: { turn: 0.4, headY: 0.3 } }, { f: 70, pose: { turn: Math.PI - 0.5, headX: -0.15 } }]), g), "donny", g);
  const noah = talk(
    alive(track(g - a, [{ f: 0, pose: { turn: -0.4 } }, { f: 75, pose: { turn: Math.PI + 0.4, ...POSES.pointRight, lOut: 1.6, lFwd: 0.4 } }, { f: 160, pose: { turn: Math.PI + 0.2, ...POSES.hype } }]), g, 30),
    "noah",
    g,
  );
  const cam = shot(g, [
    { f: a, pos: [0.6, 2.45, 10.2], target: [0.2, 2.1, 0] },
    { f: a + 70, pos: [1.2, 3.0, 9.0], target: [0, 2.6, -6] },
    { f: b, pos: [0.2, 4.2, 8.0], target: [0, 2.8, -16], fov: 34, ease: Easing.inOut(Easing.sin) },
  ]);
  return (
    <AbsoluteFill>
      <Backdrop {...NEST_BG} />
      <Stage3D shot={handheld(cam, g, 0.6)} rimLeft={C.orange} rimRight={C.green}>
        <Nest frame={g} labels={interpolate(g, [a + 60, a + 90], [0.3, 1], clamp)} />
        <Floor spots={[{ x: -1.8, color: C.orange }, { x: 2.0, color: C.green }]} />
        <Donny pose={donny} position={[-1.8, 0, 0]} />
        <Noah pose={noah} position={[2.0, 0, 0]} badgeGlow={1} />
      </Stage3D>
      {/* word-synced callouts for "Research, games, art" */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, display: "flex", justifyContent: "center", gap: 70, fontFamily: grotesk, fontWeight: 700, fontSize: 64 }}>
        {[
          ["RESEARCH", C.green, 738],
          ["GAMES", "#B04BFF", 762],
          ["ART", "#FF8A3D", 784],
        ].map(([t, col, f]) => (
          <div key={t as string} style={{ color: col as string, opacity: Math.min(1, hit(f as number) * 1.5), transform: `scale(${0.8 + hit(f as number) * 0.25})`, textShadow: `0 0 30px ${col}` }}>
            {t}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// 6. Scout checks the fictional coin.
export const Scout2: React.FC = () => {
  const g = useG("scout");
  const [a] = SCENES.scout;
  const L = (f: number) => f - a; // global -> local
  const noah = talk(
    alive(track(g - a, [{ f: 0, pose: "rest" }, { f: 14, pose: "pointLeft" }, { f: 300, pose: "pointLeft" }, { f: 330, pose: { headY: -0.2, ...POSES.think } }]), g, 30),
    "noah",
    g,
  );
  const ang = interpolate(g - a, [0, 400], [0.5, -0.25], clamp);
  return (
    <AbsoluteFill>
      <Backdrop {...NEST_BG} />
      <Stage3D
        shot={handheld({ pos: orbit([2.75, 0, 0], ang, interpolate(g - a, [0, 400], [9.6, 8.2], clamp), interpolate(g - a, [0, 400], [2.7, 1.9], clamp)), target: [0.9, 2.0, 0], fov: 30, roll: ang * 0.05 }, g, 0.6)}
        rimLeft={C.purple}
        rimRight={C.green}
      >
        <Nest frame={g} labels={0.5} />
        <Floor spots={[{ x: 2.75, color: C.green }]} />
        <Noah pose={noah} position={[2.75, 0, 0]} badgeGlow={1} />
      </Stage3D>
      <ScoutPanel
        x={110}
        y={150}
        width={1000}
        accent={C.green}
        query="$MOONRUG"
        tag="Fictional example"
        typeStart={L(990)}
        rowTimes={[L(1052), L(1098), L(1151)]}
        rows={[
          { label: "Mint authority", value: "ACTIVE", status: "flag" },
          { label: "Top wallet holds", value: "62%", status: "flag" },
          { label: "Liquidity lock", value: "NONE", status: "flag" },
        ]}
      />
      <div style={{ position: "absolute", left: 110, top: 760, fontFamily: grotesk, fontWeight: 600, fontSize: 56, color: "white", opacity: interpolate(g, [880, 895, 975, 990], [0, 1, 1, 0], clamp) }}>
        Free. <span style={{ color: C.green }}>No account. No wallet.</span>
      </div>
    </AbsoluteFill>
  );
};

// 7. Shot / reverse shot: Donny reacts and asks.
export const Ask2: React.FC = () => {
  const g = useG("ask");
  const [a, b] = SCENES.ask;
  const cut = 1280;
  const donny = talk(alive(track(g - a, [{ f: 0, pose: { ...POSES.shock, mouth: 0, turn: 0.4 } }, { f: 70, pose: { turn: 0.55, headY: 0.35, rOut: 0.35, rFwd: 0.6, rElbow: 0.9 } }]), g), "donny", g);
  const noah = talk(alive(track(g - a, [{ f: 0, pose: { turn: -0.5 } }, { f: 100, pose: { turn: -0.5, headZ: 0.15, headY: -0.15 } }]), g, 30), "noah", g);
  const cam =
    g < cut
      ? shot(g, [
          { f: a, pos: [-0.6, 2.4, 4.6], target: [-1.8, 2.2, 0], fov: 30, roll: 0.03 },
          { f: cut, pos: [-0.8, 2.35, 4.0], target: [-1.8, 2.25, 0], fov: 30, roll: 0.02, ease: (x) => x },
        ])
      : shot(g, [
          { f: cut, pos: [3.6, 2.9, 3.4], target: [-1.6, 2.1, 0], fov: 30 },
          { f: b, pos: [3.3, 2.8, 3.0], target: [-1.6, 2.1, 0], fov: 30, ease: (x) => x },
        ]);
  return (
    <AbsoluteFill>
      <Backdrop {...NEST_BG} />
      <Stage3D shot={handheld(cam, g, 0.8)} rimLeft={C.orange} rimRight={C.green}>
        <Nest frame={g} labels={0.4} />
        <Floor spots={[{ x: -1.8, color: C.orange }, { x: 2.0, color: C.green }]} />
        <Donny pose={donny} position={[-1.8, 0, 0]} />
        <Noah pose={noah} position={[2.0, 0, 0]} badgeGlow={1} />
      </Stage3D>
    </AbsoluteFill>
  );
};

// 8. NOAH runs Scout on itself; Donny can't believe the honesty.
export const Self2: React.FC = () => {
  const g = useG("self");
  const [a, b] = SCENES.self;
  const L = (f: number) => f - a;
  const react = 1565;
  const noah = talk(alive(track(g - a, [{ f: 0, pose: "rest" }, { f: 12, pose: "pointRight" }, { f: 200, pose: { headY: 0.25, lOut: 0.3, lFwd: 0.4, lElbow: 0.8 } }]), g, 30), "noah", g);
  const donny = talk(alive(track(g - a, [{ f: 0, pose: { turn: -0.6 } }, { f: 200, pose: { turn: -0.6, ...POSES.shock, mouth: 0 } }]), g), "donny", g);
  const cam =
    g < react
      ? handheld(
          { pos: orbit([-2.75, 0, 0], interpolate(g - a, [0, 212], [-0.5, 0.15], clamp), interpolate(g - a, [0, 212], [9.6, 8.6], clamp), interpolate(g - a, [0, 212], [1.5, 2.3], clamp)), target: [-0.9, 2.0, 0], fov: 30, roll: 0 },
          g,
          0.6,
        )
      : handheld(shot(g, [{ f: react, pos: [1.6, 2.4, 4.2], target: [3.4, 2.2, 0], fov: 30 }, { f: b, pos: [1.9, 2.35, 3.8], target: [3.4, 2.25, 0], fov: 30, ease: (x) => x }]), g, 0.8);
  return (
    <AbsoluteFill>
      <Backdrop {...NEST_BG} />
      <Stage3D shot={cam} rimLeft={C.purple} rimRight={C.green}>
        <Nest frame={g} labels={0.5} />
        <Floor spots={[{ x: -2.75, color: C.green }, { x: 3.4, color: C.orange }]} />
        <Noah pose={noah} position={[-2.75, 0, 0]} badgeGlow={1} />
        <Donny pose={donny} position={[3.4, 0, 0]} />
      </Stage3D>
      <ScoutPanel
        x={820}
        y={150}
        width={1000}
        accent={C.green}
        query="$NOAH"
        tag="noahthenest.com/token"
        typeStart={L(1362)}
        rowTimes={[L(1401), L(1460), L(1460), L(1516)]}
        hide={interpolate(g, [react - 8, react], [0, 1], clamp)}
        rows={[
          { label: "Total supply", value: "1B", status: "ok" },
          { label: "Mint authority", value: "NULL", status: "ok" },
          { label: "Freeze authority", value: "NULL", status: "ok" },
          { label: "Project token lock", value: "NOT VERIFIED", status: "warn" },
        ]}
      />
    </AbsoluteFill>
  );
};

// 9. The line, from a low hero angle.
export const Verify2: React.FC = () => {
  const g = useG("verify");
  const [a, b] = SCENES.verify;
  const donny = alive(track(g - a, [{ f: 0, pose: { turn: 0.4, headY: 0.3 } }, { f: 30, pose: { turn: 0.25, headY: 0.2 } }]), g);
  const noah = talk(alive(track(g - a, [{ f: 0, pose: { turn: -0.2 } }, { f: 20, pose: { headX: 0.06 } }]), g, 30), "noah", g);
  const cam = shot(g, [
    { f: a, pos: [-1.0, 0.7, 10.2], target: [0, 3.0, 0], fov: 32, roll: 0.03 },
    { f: b, pos: [0.6, 0.9, 9.0], target: [0, 2.95, 0], fov: 32, roll: -0.01, ease: (x) => x },
  ]);
  return (
    <AbsoluteFill>
      <Backdrop {...NEST_BG} />
      <Stage3D shot={handheld(cam, g, 0.4)} rimLeft={C.orange} rimRight={C.green}>
        <Nest frame={g} labels={1} />
        <Floor spots={[{ x: -1.8, color: C.orange }, { x: 2.0, color: C.green }]} />
        <Donny pose={donny} position={[-1.8, 0, 0]} />
        <Noah pose={noah} position={[2.0, 0, 0]} badgeGlow={1} />
      </Stage3D>
      <Headline text="Don't trust us." accent={C.green} size={120} align="center" delay={1662 - a} style={{ position: "absolute", left: 100, right: 100, top: 70 }} />
      <Headline text="*Verify* us." accent={C.green} size={120} align="center" delay={1710 - a} style={{ position: "absolute", left: 100, right: 100, top: 200 }} />
    </AbsoluteFill>
  );
};

// 10. Back at the desk: close the tab, NOAH in the glasses, end card.
export const Back: React.FC = () => {
  const g = useG("back");
  const [a] = SCENES.back;
  const end = 1830;
  const out = interpolate(g, [a, a + 18], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const mode = g < end ? "scout" : "outro";
  const pose = talk(
    alive(
      track(g - a, [
        { f: 0, pose: sitPose({ lean: -0.2, ...{ lOut: 1.2, rOut: 1.2, lElbow: 0.2, rElbow: 0.2, lFwd: 0.6, rFwd: 0.6 } }) },
        { f: 20, pose: sitPose({ lean: -0.1, headX: -0.1, headY: 0.2 }) },
        { f: 45, pose: sitPose({ rOut: 0.32, rFwd: 1.25, rElbow: 0.35, headX: 0.05 }) },
        { f: 70, pose: sitPose({ rOut: 0.32, rFwd: 1.25, rElbow: 0.35, headX: 0.05 }) },
        { f: 95, pose: sitPose({ turn: Math.PI - 0.8, headY: -0.25, ...POSES.thumbsUp, bob: -0.52 }) },
      ], 10),
      g,
    ),
    "donny",
    g,
  );
  const cam = shot(g, [
    { f: a, pos: [1.6, 2.4, -0.6], target: [0, 2.25, 0.25], fov: 34, roll: 0.03 },
    { f: 1800, pos: [1.0, 2.45, -1.2], target: [0, 2.3, 0.2], fov: 32, roll: 0, ease: Easing.inOut(Easing.cubic) },
    { f: end, pos: [0.9, 2.42, -1.1], target: [0, 2.3, 0.2], fov: 32, ease: (x) => x },
    { f: end + 40, pos: [4.8, 2.9, 4.2], target: [-0.3, 2.35, -1.2], fov: 32 },
    { f: SCENES.back[1], pos: [4.4, 2.85, 3.8], target: [-0.3, 2.35, -1.2], fov: 32, ease: (x) => x },
  ]);
  const lens = g > 1780 ? (g < end ? C.green : undefined) : undefined;
  return (
    <AbsoluteFill>
      <Backdrop base="#07060a" glows={[{ x: 960, y: 420, color: C.green, size: 1200, opacity: 0.15 }]} />
      <Stage3D shot={handheld(cam, g, 0.6, a + 18, 0.8)}>
        <Room mode={mode} p={interpolate(g, [1790, 1815], [0, 1], clamp)} frame={g} screenColor={C.green} />
        <group position={[0, 1.95 * out, 0.25 - 1.7 * out]} scale={1 - out * 0.7}>
          <group position={[0, -1.95 * out, -0.25 + 0.25]}>
            <Donny pose={pose} lens={lens} />
          </group>
        </group>
      </Stage3D>
      <AbsoluteFill style={{ background: "white", opacity: interpolate(g, [a, a + 10], [1, 0], clamp) }} />
      {g >= end + 30 && (
        <>
          <Headline text="Always On *Research.*" accent={C.green} size={120} align="center" delay={end + 30 - a} style={{ position: "absolute", left: 100, right: 100, top: 90 }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center", opacity: interpolate(g, [end + 50, end + 65], [0, 1], clamp) }}>
            <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 44, color: "white" }}>
              noahthenest.com <span style={{ color: C.dim }}>·</span> @NoahTheNest
            </div>
            <div style={{ fontFamily: mono, fontSize: 22, color: C.dim, marginTop: 12 }}>
              Not financial advice. Token value can fall to zero. $MOONRUG is fictional. Fan creation by DONNYSZN.
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
