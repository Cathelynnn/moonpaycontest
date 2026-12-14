import voice from "../voice.json";

export const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);

type VoiceId = keyof typeof voice;
export type Cue = { id: VoiceId; at: number; who: "donny" | "noah"; text: string };

// Dialogue start times (seconds), laid out back to back with short breaths.
const RAW: [VoiceId, number, string][] = [
  ["D01", 0.4, "3 AM. Another coin pumping. Okay… one click."],
  ["D02", 7.5, "Huh? What's wrong with my… WHOA!"],
  ["D03", 10.6, "Aaah!"],
  ["D04", 13.4, "Ow… where… where am I?"],
  ["N01", 16.8, "Welcome to The Nest, traveler. I'm NOAH."],
  ["D05", 20.15, "The Nest? What is this place?"],
  ["N02", 22.55, "A universe to explore. Research, games, art."],
  ["D06", 26.85, "And what's that thing?"],
  ["N03", 28.55, "That's Scout. Free token research. No account, no wallet."],
  ["N04", 32.75, "Let's check the coin you almost bought."],
  ["N05", 34.95, "Mint still active. One wallet holds 62%. No liquidity lock."],
  ["D07", 40.0, "Bro… I almost aped into that."],
  ["D08", 42.75, "So… should I buy NOAH, then?"],
  ["N06", 45.3, "Let's check us too. Supply: one billion. Mint and freeze: gone. Lock: not verified yet."],
  ["D09", 52.4, "Wait… you're showing me your weak spot?"],
  ["N07", 55.4, "Don't trust us. Verify us."],
  ["D10", 58.8, "…Huh. Back at my desk."],
  ["D11", 60.9, "Always on motion. Now… always on research."],
];

export const CUES: Cue[] = RAW.map(([id, at, text]) => ({ id, at: s(at), who: id.startsWith("D") ? "donny" : "noah", text }));
export const dur = (id: VoiceId) => Math.ceil(voice[id].dur * FPS);
export const cue = (id: VoiceId) => CUES.find((c) => c.id === id)!.at;

// Mouth opening (0..1) for a character at a global frame, from the voice envelope.
export const mouth = (who: Cue["who"], g: number) => {
  for (const c of CUES) {
    if (c.who !== who) continue;
    const k = g - c.at;
    const m = voice[c.id].mouth;
    if (k >= 0 && k < m.length) return Math.min(1, m[k] * 1.1);
  }
  return 0;
};

// Scene boundaries (global frames).
export const SCENES = {
  room: [0, s(7.4)],
  suck: [s(7.4), s(11.0)],
  tunnel: [s(11.0), s(13.0)],
  arrive: [s(13.0), s(19.95)],
  tour: [s(19.95), s(26.65)],
  scout: [s(26.65), s(40.0)],
  ask: [s(40.0), s(45.1)],
  self: [s(45.1), s(54.7)],
  verify: [s(54.7), s(58.3)],
  back: [s(58.3), s(66.0)],
} as const;
export type SceneId = keyof typeof SCENES;
export const TOTAL2 = SCENES.back[1];
export const FREEZE_AT = s(5.6);
