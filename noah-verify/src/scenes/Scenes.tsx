import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Bubble } from "../components/Bubble";
import { Flash, Glitch, Label, Scanlines } from "../components/Fx";
import { Headline } from "../components/Headline";
import { HypeChart } from "../components/HypeChart";
import { ScoutPanel } from "../components/ScoutPanel";
import { Ticker } from "../components/Ticker";
import { Button3D } from "../three/Button3D";
import { handheld, orbit, shot } from "../three/camera";
import { Donny } from "../three/Donny";
import { Floor } from "../three/Floor";
import { Noah } from "../three/Noah";
import { alive, track } from "../three/pose";
import { Stage3D } from "../three/Stage3D";
import { C, FPS, grotesk, mono } from "../theme";
import { BUTTON_POS, DONNY_X, HookView } from "./Hook";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 2. Rewind: the hook plays backwards fast with a VHS look.
export const Rewind: React.FC = () => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 28], [40, 0], clamp);
  const jitter = Math.sin(f * 7) * 8;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${jitter}px)`, filter: "contrast(1.2) saturate(0.7) hue-rotate(-10deg)" }}>
        <HookView t={t} showText={false} />
      </AbsoluteFill>
      <Scanlines opacity={0.8} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 70%, rgba(255,255,255,0.08) 72%, transparent 76%)", transform: `translateY(${((f * 37) % 1080) - 540}px)` }} />
      <Label text="REWIND" color="white" icon="rew" />
    </AbsoluteFill>
  );
};

// 3. FOMO: Donny gets hyped by a fictional coin.
export const Fomo: React.FC = () => {
  const f = useCurrentFrame();
  const pose = alive(
    track(f, [
      { f: 0, pose: "rest" },
      { f: 14, pose: "hype" },
      { f: 60, pose: "hype" },
      { f: 80, pose: "think" },
      { f: 104, pose: "press" },
    ]),
    f,
  );
  const pct = interpolate(f, [0, 110], [380, 4200], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill>
      <Backdrop base="#120B07" glows={[{ x: 520, y: 520, color: C.orange, size: 1100, opacity: 0.32 }]} />
      <HypeChart progress={interpolate(f, [0, 110], [0.2, 0.98], clamp)} color={C.orange} opacity={0.4} />
      <Stage3D
        shot={handheld(
          {
            pos: orbit([-2.3, 0, 0], interpolate(f, [0, 120], [-0.65, 0.3], clamp), interpolate(f, [0, 120], [7.6, 6.4], clamp), interpolate(f, [0, 120], [2.4, 1.5], clamp)),
            target: [-1.3, 1.85, 0],
            fov: 32,
            roll: interpolate(f, [0, 120], [0.04, -0.03], clamp),
          },
          f,
        )}
      >
        <Floor spots={[{ x: -2.3, color: C.orange }]} />
        <Donny pose={pose} position={[-2.3, 0, 0]} />
      </Stage3D>
      <Ticker x={1060} y={430} pct={pct} opacity={spring({ frame: f - 6, fps: FPS, config: { damping: 200 } })} />
      <Headline text="New token. Big *hype.*" accent={C.orange} size={120} delay={4} style={{ position: "absolute", left: 1060, top: 150, width: 800 }} />
    </AbsoluteFill>
  );
};

// 4. NOAH drops in and stops Donny.
export const NoahArrives: React.FC = () => {
  const f = useCurrentFrame();
  const drop = interpolate(f, [4, 16], [7, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  const squash = f >= 16 && f < 26 ? 1 - Math.sin(((f - 16) / 10) * Math.PI) * 0.12 : 1;
  const noah = alive(
    track(f, [
      { f: 0, pose: "rest" },
      { f: 16, pose: "crouch" },
      { f: 30, pose: "rest" },
      { f: 42, pose: "stop" },
    ], 8),
    f,
    30,
  );
  const donny = alive(
    track(f, [
      { f: 0, pose: "press" },
      { f: 20, pose: "shock" },
      { f: 70, pose: { headY: 0.45, lOut: 0.2, rOut: 0.2 } },
    ], 8),
    f,
  );
  return (
    <AbsoluteFill>
      <Backdrop
        base="#0C0812"
        glows={[
          { x: 600, y: 560, color: C.orange, size: 900, opacity: 0.2 },
          { x: 1320, y: 560, color: C.purple, size: 1000, opacity: interpolate(f, [10, 24], [0, 0.42], clamp) },
        ]}
      />
      <Stage3D
        shot={handheld(
          shot(f, [
            { f: 0, pos: [0.6, 0.5, 7], target: [1.6, 3.6, 0], fov: 36, roll: 0.08 },
            { f: 16, pos: [0.8, 0.8, 7.4], target: [1.7, 2.2, 0], fov: 34, roll: 0.03 },
            { f: 38, pos: [0, 2.4, 11.4], target: [0, 2.3, 0], roll: 0 },
            { f: 120, pos: [0.4, 2.3, 10.6], target: [0.1, 2.25, 0], roll: -0.015, ease: (x) => x },
          ]),
          f,
          1,
          16,
          1,
        )}
      >
        <Floor spots={[{ x: -1.9, color: C.orange }, { x: 1.9, color: C.green, size: interpolate(f, [4, 16], [0.4, 1], clamp) }]} />
        <Donny pose={donny} position={[-1.9, 0, 0]} />
        <group position={[1.9, drop, 0]} scale={[1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash)]}>
          <Noah pose={noah} badgeGlow={f > 16 ? 1 : 0} />
        </group>
      </Stage3D>
      <Headline text="Wait. Check the *receipts.*" accent={C.green} size={120} delay={34} align="center" style={{ position: "absolute", left: 100, right: 100, top: 90 }} />
      <Glitch frame={f} at={0} frames={12} />
      <Flash frame={f} at={16} color={C.green} />
    </AbsoluteFill>
  );
};

// 5. NOAH Scout checks the fictional coin.
export const Scout: React.FC = () => {
  const f = useCurrentFrame();
  const noah = alive(
    track(f, [
      { f: 0, pose: "rest" },
      { f: 14, pose: "pointLeft" },
      { f: 150, pose: "pointLeft" },
      { f: 170, pose: { headY: -0.2, rOut: 0.3, rFwd: 0.5, rElbow: 1.0 } },
    ]),
    f,
    30,
  );
  const sub = interpolate(f, [170, 185], [0, 1], clamp);
  const ang = interpolate(f, [0, 240], [0.5, -0.2], clamp);
  return (
    <AbsoluteFill>
      <Backdrop
        base="#0C0814"
        glows={[
          { x: 1480, y: 540, color: C.purple, size: 1100, opacity: 0.4 },
          { x: 1480, y: 700, color: C.green, size: 700, opacity: 0.16 },
        ]}
      />
      <Headline text="Scout: free token *research.*" accent={C.green} size={92} style={{ position: "absolute", left: 110, top: 80, width: 900 }} />
      <ScoutPanel
        x={110}
        y={320}
        width={1000}
        accent={C.green}
        query="$MOONRUG"
        tag="Fictional example"
        typeStart={20}
        rowStart={50}
        rowGap={28}
        rows={[
          { label: "Mint authority", value: "ACTIVE", status: "flag" },
          { label: "Top wallet holds", value: "62%", status: "flag" },
          { label: "Liquidity lock", value: "NONE", status: "flag" },
        ]}
      />
      <div style={{ position: "absolute", left: 110, top: 930, fontFamily: grotesk, fontWeight: 500, fontSize: 60, color: "white", opacity: sub }}>
        No account. <span style={{ color: C.green }}>No wallet needed.</span>
      </div>
      <Stage3D
        shot={handheld(
          { pos: orbit([2.75, 0, 0], ang, interpolate(f, [0, 240], [9.6, 8.4], clamp), interpolate(f, [0, 240], [2.6, 1.9], clamp)), target: [0.9, 2.0, 0], fov: 30, roll: ang * 0.06 },
          f,
          0.7,
        )}
      >
        <Floor spots={[{ x: 2.75, color: C.green }]} />
        <Noah pose={noah} position={[2.75, 0, 0]} badgeGlow={1} />
      </Stage3D>
    </AbsoluteFill>
  );
};

// 6. Callback: back at the button, Donny pulls his hand away.
export const Callback: React.FC = () => {
  const f = useCurrentFrame();
  const pose = alive(
    track(f, [
      { f: 0, pose: "press" },
      { f: 20, pose: "press" },
      { f: 40, pose: { lOut: 0.25, lFwd: 0.1, lElbow: 0.4, lean: -0.05, headY: -0.15 } },
      { f: 70, pose: "think" },
    ]),
    f,
  );
  const dim = interpolate(f, [24, 44], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Backdrop base="#100A08" glows={[{ x: 560, y: 520, color: C.orange, size: 1000, opacity: interpolate(f, [20, 60], [0.32, 0.15], clamp) }]} />
      <Stage3D
        shot={handheld(
          shot(f, [
            { f: 0, pos: [-0.4, 1.95, 3.0], target: [-1.15, 1.85, 0.6], fov: 32, roll: 0.06 },
            { f: 22, pos: [-0.5, 1.95, 3.3], target: [-1.2, 1.85, 0.6], fov: 32, roll: 0.05, ease: (x) => x },
            { f: 60, pos: [1.6, 1.8, 8.6], target: [-0.3, 1.9, 0], fov: 30, roll: 0 },
            { f: 120, pos: [1.9, 1.75, 8.2], target: [-0.2, 1.9, 0], fov: 30, roll: -0.01, ease: (x) => x },
          ]),
          f,
          0.8,
        )}
      >
        <Floor spots={[{ x: DONNY_X, color: C.orange }]} />
        <Donny pose={pose} position={[DONNY_X, 0, 0]} />
        <Button3D position={BUTTON_POS} dim={dim} />
      </Stage3D>
      <Headline text="The best trade is sometimes the one you *skip.*" accent={C.green} size={96} delay={46} style={{ position: "absolute", left: 1080, top: 520, width: 760 }} />
    </AbsoluteFill>
  );
};

// 7. Donny asks the obvious question.
export const Ask: React.FC = () => {
  const f = useCurrentFrame();
  const donny = alive(track(f, [{ f: 0, pose: "think" }, { f: 12, pose: { turn: 0.5, headY: 0.3, rOut: 0.35, rFwd: 0.6, rElbow: 0.9 } }]), f);
  const noah = alive(track(f, [{ f: 0, pose: "rest" }, { f: 40, pose: { turn: -0.35, headY: -0.2, headZ: 0.1 } }]), f, 30);
  return (
    <AbsoluteFill>
      <Backdrop base="#0B0A10" glows={[{ x: 600, y: 600, color: C.orange, size: 1000, opacity: 0.28 }, { x: 1320, y: 600, color: C.purple, size: 1000, opacity: 0.34 }]} />
      <Stage3D
        shot={handheld(
          shot(f, [
            { f: 0, pos: [-1.0, 2.3, 10.2], target: [-0.6, 2.25, 0] },
            { f: 90, pos: [0.9, 2.4, 10.8], target: [0.5, 2.25, 0], ease: Easing.inOut(Easing.sin) },
          ]),
          f,
        )}
      >
        <Floor spots={[{ x: -1.9, color: C.orange }, { x: 1.9, color: C.purple }]} />
        <Donny pose={donny} position={[-1.9, 0, 0]} />
        <Noah pose={noah} position={[1.9, 0, 0]} />
      </Stage3D>
      <Bubble text="So... should I buy $NOAH?" x={230} y={110} delay={10} accent={C.orange} />
    </AbsoluteFill>
  );
};

// 8. NOAH runs Scout on itself, weak spot included.
export const SelfCheck: React.FC = () => {
  const f = useCurrentFrame();
  const noah = alive(
    track(f, [
      { f: 0, pose: "rest" },
      { f: 14, pose: "pointRight" },
      { f: 200, pose: { headY: 0.25, lOut: 0.3, lFwd: 0.4, lElbow: 0.8 } },
    ]),
    f,
    30,
  );
  return (
    <AbsoluteFill>
      <Backdrop base="#0C0814" glows={[{ x: 470, y: 540, color: C.purple, size: 1100, opacity: 0.42 }, { x: 470, y: 720, color: C.green, size: 700, opacity: 0.16 }]} />
      <Headline text="So we checked *ourselves.*" accent={C.green} size={92} align="left" style={{ position: "absolute", left: 820, top: 70, width: 1000 }} />
      <ScoutPanel
        x={820}
        y={300}
        width={1000}
        accent={C.green}
        query="$NOAH"
        tag="noahthenest.com/token"
        typeStart={16}
        rowStart={40}
        rowGap={34}
        rows={[
          { label: "Total supply", value: "1B", status: "ok" },
          { label: "Mint & freeze authority", value: "NULL", status: "ok" },
          { label: "Claims tied to evidence", value: "YES", status: "ok" },
          { label: "Project token lock", value: "NOT VERIFIED", status: "warn" },
        ]}
      />
      <Stage3D
        shot={handheld(
          {
            pos: orbit([-2.75, 0, 0], interpolate(f, [0, 240], [-0.5, 0.2], clamp), interpolate(f, [0, 240], [9.6, 8.4], clamp), interpolate(f, [0, 240], [1.4, 2.3], clamp)),
            target: [-0.9, 2.0, 0],
            fov: 30,
            roll: interpolate(f, [0, 240], [-0.03, 0.02], clamp),
          },
          f,
          0.7,
        )}
      >
        <Floor spots={[{ x: -2.75, color: C.green }]} />
        <Noah pose={noah} position={[-2.75, 0, 0]} badgeGlow={1} />
      </Stage3D>
    </AbsoluteFill>
  );
};

// 9. The line.
export const Verify: React.FC = () => {
  const f = useCurrentFrame();
  const donny = alive(track(f, [{ f: 0, pose: { turn: 0.4, headY: 0.3 } }, { f: 30, pose: { turn: 0.1 } }]), f);
  const noah = alive(track(f, [{ f: 0, pose: { turn: -0.3 } }, { f: 24, pose: { headX: 0.05 } }]), f, 30);
  return (
    <AbsoluteFill>
      <Backdrop base="#0B0A10" glows={[{ x: 600, y: 640, color: C.orange, size: 1000, opacity: 0.28 }, { x: 1320, y: 640, color: C.purple, size: 1000, opacity: 0.38 }, { x: 1320, y: 760, color: C.green, size: 600, opacity: 0.14 }]} />
      <Stage3D
        shot={handheld(
          shot(f, [
            { f: 0, pos: [-1.2, 0.7, 10.6], target: [0, 2.9, 0], fov: 32, roll: 0.03 },
            { f: 24, pos: [-0.4, 0.8, 10.2], target: [0, 2.9, 0], fov: 32, roll: 0.01 },
            { f: 150, pos: [0.6, 0.9, 9.6], target: [0, 2.85, 0], fov: 32, roll: -0.01, ease: (x) => x },
          ]),
          f,
          0.5,
        )}
      >
        <Floor spots={[{ x: -1.9, color: C.orange }, { x: 1.9, color: C.green }]} />
        <Donny pose={donny} position={[-1.9, 0, 0]} />
        <Noah pose={noah} position={[1.9, 0, 0]} badgeGlow={f > 24 ? 1 : 0} />
      </Stage3D>
      <Headline text="Don't trust us. *Verify* us." accent={C.green} size={128} align="center" delay={24} style={{ position: "absolute", left: 100, right: 100, top: 90 }} />
    </AbsoluteFill>
  );
};

// 10. End card.
export const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const donny = alive(track(f, [{ f: 0, pose: "rest" }, { f: 14, pose: "thumbsUp" }]), f);
  const noah = alive(track(f, [{ f: 0, pose: "rest" }, { f: 20, pose: "wave" }, { f: 60, pose: { lOut: 2.2, lElbow: 0.9 } }, { f: 90, pose: "wave" }]), f, 30);
  const foot = interpolate(f, [30, 45], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Backdrop base="#0B0A10" glows={[{ x: 600, y: 640, color: C.orange, size: 1000, opacity: 0.3 }, { x: 1320, y: 640, color: C.purple, size: 1000, opacity: 0.38 }]} />
      <Stage3D
        shot={handheld(
          {
            pos: orbit([0, 0, 0], interpolate(f, [0, 150], [-0.4, 0.3], clamp), interpolate(f, [0, 150], [12, 13], clamp), interpolate(f, [0, 150], [1.6, 2.6], clamp)),
            target: [0, 1.95, 0],
            fov: 30,
            roll: 0,
          },
          f,
          0.5,
        )}
      >
        <Floor spots={[{ x: -1.9, color: C.orange }, { x: 1.9, color: C.green }]} />
        <Donny pose={donny} position={[-1.9, 0, 0]} />
        <Noah pose={noah} position={[1.9, 0, 0]} badgeGlow={1} />
      </Stage3D>
      <Headline text="Always On *Research.*" accent={C.green} size={128} align="center" style={{ position: "absolute", left: 100, right: 100, top: 90 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, textAlign: "center", opacity: foot }}>
        <div style={{ fontFamily: grotesk, fontWeight: 700, fontSize: 44, color: "white" }}>
          noahthenest.com <span style={{ color: C.dim }}>·</span> @NoahTheNest
        </div>
        <div style={{ fontFamily: mono, fontSize: 22, color: C.dim, marginTop: 12 }}>
          Not financial advice. Token value can fall to zero. $MOONRUG is fictional. Fan creation by DONNYSZN.
        </div>
      </div>
    </AbsoluteFill>
  );
};
