import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT_UI, clamp01, cue, ease, inOutCubic, lerp, outCubic } from './theme';
import { Avatar, Icon } from './ui';

// Fictional, dramatized posts. Handles are made up; no real accounts.
const POSTS = [
  { at: 'post1', handle: '@rendy.grind', name: 'Rendy', color: '#C2547A', text: 'paid 500k for diamonds and the seller blocked me instantly. i’m done', likes: 214 },
  { at: 'post2', handle: '@mitaa_exe', name: 'Mita', color: '#6B5BD6', text: 'bought a maxed account… 2 days later the seller pulled it back. never again', likes: 389 },
  { at: 'post3', handle: '@kevz.rpg', name: 'Kevin', color: '#2E8C8C', text: 'even the “middleman” was fake. lost 1.2M', likes: 512 },
  { at: 'post4', handle: '@nadiaplays', name: 'Nadia', color: '#C47A2C', text: 'sent my items first, the money never came. anyone else??', likes: 167 },
  { at: 'post5', handle: '@bayu_afk', name: 'Bayu', color: '#4C7BD9', text: 'why does every trade have to feel like a gamble', likes: 298 },
] as const;

const FILLER = [
  'got scammed again lol', 'seller vanished after i paid', 'fake rekber, lost everything', 'never trading with randoms again',
  'account got recovered by the seller', 'paid, then blocked', 'is there any safe way to trade??', 'gone. just gone.',
];

const CARD_H = 170;
const GAP = 18;

const Post: React.FC<{ p: { handle: string; name: string; color: string; text: string; likes: number }; t: number; born: number; dim?: number }> = ({ p, t, born, dim = 0 }) => {
  const grow = clamp01((t - born) / 4);
  const likes = Math.round(p.likes * (0.1 + 0.9 * outCubic(grow)));
  return (
    <div
      style={{
        width: 820, height: CARD_H, boxSizing: 'border-box', padding: '24px 30px', borderRadius: 22,
        background: '#1A1418', border: '1.5px solid rgba(255,255,255,0.07)', display: 'flex', gap: 22,
        fontFamily: FONT_UI, color: C.text, opacity: 1 - dim * 0.65,
      }}
    >
      <Avatar initials={p.name[0]} color={p.color} size={58} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'baseline' }}>
          <span style={{ fontWeight: 700, fontSize: 25 }}>{p.name}</span>
          <span style={{ color: C.muted, fontSize: 22 }}>{p.handle} · now</span>
        </div>
        <div style={{ fontSize: 27, marginTop: 6, lineHeight: 1.3 }}>{p.text}</div>
        <div style={{ display: 'flex', gap: 46, marginTop: 12, color: C.muted, fontSize: 20, alignItems: 'center' }}>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{Icon.reply({ size: 22 })}{Math.round(likes / 6)}</span>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{Icon.repost({ size: 22 })}{Math.round(likes / 3)}</span>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center', color: '#E0607E' }}>{Icon.heart({ size: 22, color: '#E0607E' })}{likes}</span>
        </div>
      </div>
    </div>
  );
};

export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const end = cue('meet');
  if (t > end) return null;
  const glitchAt = cue('sec0_end') + 0.15;
  const freeze = cue('freeze');
  const flood = cue('flood');

  // feed: newest post on top; older ones slide down
  const born = POSTS.map((p) => cue(p.at));
  const visible = born.filter((b) => t >= b - 0.05).length;
  // flood: fast upward scroll of filler posts behind
  const floodK = clamp01((t - flood) / 1.2) * (1 - clamp01((t - freeze) / 0.25));
  const scroll = (t - flood) * 1400;
  const zoom = 1 + 0.18 * inOutCubic((t - freeze) / 1.6);
  const black = clamp01((t - glitchAt - 0.45) / 0.15);

  // glitch slices
  const g = t > glitchAt && t < glitchAt + 0.6;
  const seed = Math.floor(t * 24);
  const rnd = (k: number) => {
    const x = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };

  const feed = (
    <AbsoluteFill style={{ alignItems: 'center' }}>
      {/* filler flood, blurred, behind */}
      {floodK > 0 && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.55 * floodK, filter: 'blur(7px)' }}>
          {Array.from({ length: 22 }).map((_, i) => {
            const y = ((i * 200 - scroll) % 4400 + 4400) % 4400 - 300;
            const x = i % 2 === 0 ? 120 : 1180;
            return (
              <div key={i} style={{ position: 'absolute', left: x, top: y, width: 620, height: 130, borderRadius: 20, background: '#21181D', padding: 24, boxSizing: 'border-box', color: '#d9cbd2', fontFamily: FONT_UI, fontSize: 26 }}>
                {FILLER[i % FILLER.length]}
              </div>
            );
          })}
        </div>
      )}
      <div style={{ position: 'absolute', top: 70, transform: `scale(${zoom})`, transformOrigin: '50% 30%' }}>
        {POSTS.slice(0, visible).map((p, idx) => {
          const order = visible - 1 - idx; // 0 = newest (top)
          const b = born[idx];
          const k = ease(t, b, 0.35);
          // all posts shift down smoothly when a new one lands
          let y = 0;
          for (let j = idx + 1; j < visible; j++) y += (CARD_H + GAP) * ease(t, born[j], 0.35);
          const focus = idx === 2 && t > freeze ? 0 : t > freeze ? clamp01((t - freeze) / 0.6) : 0;
          return (
            <div key={p.handle} style={{ position: 'absolute', left: -410, top: y, opacity: k, transform: `translateY(${(1 - k) * -40}px) scale(${lerp(0.96, 1, k)})`, zIndex: 10 - order }}>
              <Post p={p} t={t} born={b} dim={focus} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #2A1220 0%, ${C.hookBg} 70%)` }}>
      {feed}
      {g && (
        <AbsoluteFill style={{ mixBlendMode: 'screen' }}>
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: rnd(i) * 1080, height: 20 + rnd(i + 9) * 90, background: i % 3 === 0 ? 'rgba(255,60,90,0.5)' : i % 3 === 1 ? 'rgba(60,220,255,0.45)' : 'rgba(255,255,255,0.35)', transform: `translateX(${(rnd(i + 3) - 0.5) * 260}px)` }} />
          ))}
        </AbsoluteFill>
      )}
      {/* vignette */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.65) 100%)' }} />
      <div style={{ position: 'absolute', top: 36, right: 44, fontFamily: FONT_UI, fontSize: 20, color: 'rgba(255,255,255,0.55)', letterSpacing: 1, padding: '8px 16px', border: '1px solid rgba(255,255,255,0.18)', borderRadius: 999 }}>
        DRAMATIZATION · FICTIONAL POSTS
      </div>
      <AbsoluteFill style={{ background: '#000', opacity: black }} />
    </AbsoluteFill>
  );
};
