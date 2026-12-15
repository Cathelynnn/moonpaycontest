import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, CAPTIONS, FONT_HEAD, FONT_UI, clamp01, cue, ease, lerp, pop } from './theme';
import { Button, Card, Icon, Wordmark } from './ui';

export const Tips: React.FC<{ t: number }> = ({ t }) => {
  const a = cue('cantfind');
  const b = cue('onemore');
  const end = cue('endname') - 0.3;
  const k1 = ease(t, a, 0.4) * (1 - ease(t, b - 0.35, 0.3));
  const k2 = ease(t, b, 0.4) * (1 - ease(t, end - 0.3, 0.3));
  return (
    <AbsoluteFill style={{ color: C.text }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 800, fontSize: 30, letterSpacing: 10, color: C.violet, opacity: Math.max(k1, k2) }}>PRO TIPS</div>
      {k1 > 0 && (
        <div style={{ position: 'absolute', left: 360, top: 180, width: 1200, opacity: k1, transform: `translateY(${(1 - k1) * 30}px)`, display: 'flex', gap: 40 }}>
          <Card style={{ padding: '40px 46px', width: 600 }}>
            <div style={{ height: 74, borderRadius: 18, background: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', fontSize: 28 }}>
              {Icon.search({ size: 30 })} Lv.120 Mage account
            </div>
            <div style={{ textAlign: 'center', fontSize: 30, fontWeight: 700, marginTop: 50 }}>No listings found</div>
            <div style={{ textAlign: 'center', fontSize: 24, color: C.muted, marginTop: 10, marginBottom: 40 }}>Can’t find it? Post what you want.</div>
            <Button label="Post a buy request" t={t} pressAt={cue('request') + 0.2} />
          </Card>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, justifyContent: 'center' }}>
            {[
              { at: cue('come'), who: 'Seller offer', price: '$41.00' },
              { at: cue('come') + 0.45, who: 'Seller offer', price: '$39.50' },
            ].map((o, i) => {
              const k = pop(t, o.at, 0.4);
              return (
                <Card key={i} style={{ padding: '26px 32px', width: 520, opacity: clamp01(k * 2), transform: `translateX(${(1 - k) * 80}px)` }}>
                  <div style={{ fontSize: 22, color: C.violet, fontWeight: 700 }}>{o.who.toUpperCase()}</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 6 }}>
                    <div style={{ fontSize: 30, fontWeight: 700 }}>“I can sell that.”</div>
                    <div style={{ marginLeft: 'auto', fontSize: 32, fontWeight: 800, color: C.mint }}>{o.price}</div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
      {k2 > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: k2, transform: `scale(${lerp(0.94, 1, k2)})` }}>
          <div style={{ width: 160, height: 160, borderRadius: 44, background: 'rgba(255,90,110,0.12)', border: `3px solid ${C.red}`, display: 'grid', placeItems: 'center' }}>
            {Icon.lock({ size: 96, color: C.red })}
          </div>
          <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 70, marginTop: 40, letterSpacing: -1, textAlign: 'center', opacity: ease(t, cue('never') - 0.2, 0.3) }}>
            Never share your game <span style={{ color: C.red }}>ID or password</span>
          </div>
          <div style={{ fontFamily: FONT_UI, fontSize: 34, color: C.muted, marginTop: 18, opacity: ease(t, cue('never'), 0.3) }}>
            Boosting sellers play on their own account — not yours.
          </div>
          <div style={{ marginTop: 40, opacity: ease(t, cue('report'), 0.3), transform: `scale(${1 + 0.05 * Math.sin(Math.max(0, t - cue('report')) * 9) * (1 - clamp01((t - cue('report')) / 1.2))})` }}>
            <Button label="Report it" t={t} primary={false} style={{ width: 300, borderColor: C.red, color: C.red }} icon={Icon.warn({ size: 30, color: C.red })} />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const a = cue('endname');
  if (t < a - 0.3) return null;
  const k = pop(t, a, 0.55);
  const z1 = pop(t, cue('zero1'), 0.4);
  const z2 = pop(t, cue('zero2'), 0.4);
  const tag = ease(t, cue('tagline'), 0.4);
  const handle = ease(t, cue('worry') + 0.5, 0.4);
  const zeroChip = (k: number, label: string) => (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, padding: '18px 34px', borderRadius: 26, background: 'rgba(61,245,176,0.10)', border: `2px solid ${C.mint}`, opacity: clamp01(k * 2), transform: `scale(${lerp(0.6, 1, k)})` }}>
      <span style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 76, color: C.mint }}>0%</span>
      <span style={{ fontFamily: FONT_UI, fontWeight: 650, fontSize: 36 }}>{label}</span>
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: 'center', color: C.text, opacity: ease(t, a - 0.3, 0.3) }}>
      <div style={{ marginTop: 170, transform: `scale(${lerp(0.75, 1, k)})`, opacity: clamp01(k * 1.6) }}>
        <Wordmark size={190} />
      </div>
      <div style={{ display: 'flex', gap: 30, marginTop: 56 }}>
        {zeroChip(z1, 'buyer fees')}
        {zeroChip(z2, 'seller fees')}
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 58, marginTop: 56, opacity: tag, transform: `translateY(${(1 - tag) * 20}px)`, letterSpacing: -1 }}>
        Buy & sell game items, <span style={{ color: C.mint }}>worry-free.</span>
      </div>
      <div style={{ display: 'flex', gap: 40, marginTop: 40, fontFamily: FONT_UI, fontWeight: 650, fontSize: 36, opacity: handle }}>
        <span>nextbay.games</span>
        <span style={{ color: C.muted }}>·</span>
        <span style={{ color: C.mint }}>@nextbay_games</span>
      </div>
      <div style={{ position: 'absolute', bottom: 46, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_UI, fontSize: 19, color: 'rgba(243,245,255,0.5)', opacity: handle, lineHeight: 1.5 }}>
        Creator content for the NEXT Bay Content Contest on X · not an official NEXT Bay or LINE NEXT ad.
        <br />
        0% buyer fee applies to the item price; cash/card payments may include a payment fee depending on your country.
      </div>
    </AbsoluteFill>
  );
};

export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPTIONS.find((x) => t >= x.from && t < x.to);
  if (!c) return null;
  const k = ease(t, c.from, 0.12);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 56, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
      <div style={{ maxWidth: 1500, padding: '14px 30px', borderRadius: 18, background: 'rgba(5,6,12,0.72)', fontFamily: FONT_UI, fontWeight: 650, fontSize: 42, color: '#fff', textAlign: 'center', opacity: k, transform: `translateY(${(1 - k) * 8}px)` }}>
        {c.text}
      </div>
    </div>
  );
};
