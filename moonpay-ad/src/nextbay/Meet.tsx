import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT_HEAD, FONT_UI, clamp01, cue, ease, inOutCubic, lerp, outCubic, pop } from './theme';
import { Avatar, Card, Icon, Wordmark } from './ui';

const CATS = [
  { at: 'cat1', label: 'Game currency', icon: Icon.coins },
  { at: 'cat2', label: 'Items', icon: Icon.gem },
  { at: 'cat3', label: 'Accounts', icon: Icon.user },
  { at: 'cat4', label: 'Boosting', icon: Icon.rocket },
] as const;

/** Escrow diagram: buyer → vault → seller. Reused (with `release`) in the Buy scene. */
export const Vault: React.FC<{ t: number; payAt: number; lockAt: number; releaseAt?: number; blockAt?: number; scale?: number }> = ({ t, payAt, lockAt, releaseAt, blockAt, scale = 1 }) => {
  const coinIn = inOutCubic((t - payAt) / 0.9);
  const coinOut = releaseAt === undefined ? 0 : inOutCubic((t - releaseAt) / 0.9);
  const locked = t >= lockAt + 0.1 && (releaseAt === undefined || t < releaseAt);
  const dial = (ease(t, lockAt, 0.6) - (releaseAt ? ease(t, releaseAt - 0.2, 0.4) : 0)) * 220;
  const coinX = coinOut > 0 ? lerp(0, 520, coinOut) : lerp(-520, 0, coinIn);
  const coinY = coinOut > 0 ? -Math.sin(Math.PI * coinOut) * 120 : -Math.sin(Math.PI * coinIn) * 120;
  const coinVis = t >= payAt && (coinIn < 1 || coinOut > 0) && coinOut < 1;
  const block = blockAt === undefined ? 0 : ease(t, blockAt, 0.4);
  const party = (label: string, initials: string, color: string, x: number) => (
    <div style={{ position: 'absolute', left: x - 80, top: -90, width: 160, textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'center' }}><Avatar initials={initials} color={color} size={110} /></div>
      <div style={{ fontFamily: FONT_UI, fontWeight: 650, fontSize: 30, color: C.text, marginTop: 16 }}>{label}</div>
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: 960, top: 470, transform: `scale(${scale})` }}>
      {/* track */}
      <div style={{ position: 'absolute', left: -440, top: -2, width: 880, height: 4, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0 18px, transparent 18px 34px)' }} />
      {party('Buyer', 'B', '#6B5BD6', -560)}
      {party('Seller', 'S', '#C47A2C', 560)}
      {/* vault */}
      <div style={{ position: 'absolute', left: -150, top: -150, width: 300, height: 300, borderRadius: 48, background: 'linear-gradient(160deg, #232A4D, #151A30)', border: `3px solid ${locked ? C.mint : 'rgba(255,255,255,0.15)'}`, boxShadow: locked ? `0 0 70px rgba(61,245,176,0.35)` : '0 30px 60px rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center' }}>
        <div style={{ position: 'absolute', width: 190, height: 190, borderRadius: 95, border: `8px dashed ${locked ? C.mint : '#3A4270'}`, transform: `rotate(${dial}deg)` }} />
        <div style={{ transform: `scale(${locked ? 1 + 0.12 * Math.max(0, 1 - (t - lockAt - 0.1) / 0.3) : 1})` }}>
          {Icon.lock({ size: 110, color: locked ? C.mint : '#5A6396' })}
        </div>
        <div style={{ position: 'absolute', bottom: -64, fontFamily: FONT_UI, fontWeight: 700, fontSize: 26, color: locked ? C.mint : C.muted, whiteSpace: 'nowrap' }}>
          {locked ? 'HELD SAFELY' : releaseAt !== undefined && t >= releaseAt ? 'RELEASED' : 'ESCROW'}
        </div>
      </div>
      {coinVis && (
        <div style={{ position: 'absolute', left: coinX - 44, top: coinY - 44, width: 88, height: 88, borderRadius: 44, background: 'radial-gradient(circle at 35% 30%, #B8FFE2, #3DF5B0 55%, #13B67D)', boxShadow: '0 0 40px rgba(61,245,176,0.6)', display: 'grid', placeItems: 'center', fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 40, color: '#063D2A' }}>
          $
        </div>
      )}
      {block > 0 && (
        <div style={{ position: 'absolute', left: 230, top: -150, opacity: block, transform: `scale(${lerp(0.6, 1, outCubic(block))})`, display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,90,110,0.12)', border: `2px solid ${C.red}`, borderRadius: 18, padding: '12px 20px', fontFamily: FONT_UI, fontWeight: 700, fontSize: 24, color: C.red, whiteSpace: 'nowrap' }}>
          {Icon.x({ size: 28 })} Can’t grab it early
        </div>
      )}
    </div>
  );
};

export const Meet: React.FC<{ t: number }> = ({ t }) => {
  const a = cue('meet');
  const best = cue('best');
  const flash = 1 - clamp01((t - a) / 0.35);
  const wm = pop(t, a + 0.05, 0.5);
  const lift = ease(t, cue('cat1') - 0.3, 0.5);
  const catsOut = ease(t, best - 0.1, 0.4);
  const vaultIn = ease(t, best, 0.5);
  const bump = Math.max(0, Math.sin(Math.PI * clamp01((t - cue('allhere')) / 0.35)));

  return (
    <AbsoluteFill>
      {/* top part: wordmark + categories */}
      <AbsoluteFill style={{ opacity: 1 - catsOut, transform: `translateY(${-catsOut * 60}px)` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: lerp(330, 150, lift), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ transform: `scale(${lerp(0.7, 1, wm) * lerp(1.25, 1, lift)})`, opacity: clamp01(wm * 1.5) }}>
            <Wordmark size={170} />
          </div>
          <div style={{ fontFamily: FONT_UI, fontSize: 40, color: C.muted, marginTop: 26, opacity: ease(t, cue('market'), 0.4) }}>
            The player-to-player game item marketplace
          </div>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 500, display: 'flex', justifyContent: 'center', gap: 36 }}>
          {CATS.map((c) => {
            const k = pop(t, cue(c.at), 0.45);
            return (
              <Card key={c.label} style={{ width: 330, height: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, opacity: clamp01(k * 2), transform: `translateY(${(1 - k) * 40 - bump * 18}px) scale(${lerp(0.8, 1, k)})` }} glow={0.4 * bump}>
                <div style={{ width: 100, height: 100, borderRadius: 28, background: 'rgba(61,245,176,0.12)', display: 'grid', placeItems: 'center' }}>{c.icon({ size: 58 })}</div>
                <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 38 }}>{c.label}</div>
              </Card>
            );
          })}
        </div>
      </AbsoluteFill>
      {/* escrow */}
      {t > best - 0.1 && (
        <AbsoluteFill style={{ opacity: vaultIn }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 64, color: C.text, letterSpacing: -1 }}>
            Your payment is <span style={{ color: C.mint }}>held safely</span>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 196, textAlign: 'center', fontFamily: FONT_UI, fontSize: 34, color: C.muted, opacity: ease(t, cue('done') - 0.3, 0.4) }}>
            until the deal is done
          </div>
          <Vault t={t} payAt={cue('held') - 0.4} lockAt={cue('done')} blockAt={cue('runoff')} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: '#fff', opacity: flash * 0.85 }} />
    </AbsoluteFill>
  );
};
