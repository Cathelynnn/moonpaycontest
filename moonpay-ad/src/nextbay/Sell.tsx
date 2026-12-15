import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT_HEAD, FONT_UI, clamp01, cue, ease, inOutCubic, lerp, outBack, pop } from './theme';
import { Chapter, Panel, StepList } from './Layout';
import { Button, Card, Chip, Footnote, Icon, Tap } from './ui';

const Field: React.FC<{ t: number; at: number; label: string; value: string; wide?: boolean }> = ({ t, at, label, value, wide }) => {
  const n = Math.max(0, Math.floor((t - at) / 0.035));
  const filled = t >= at;
  return (
    <div style={{ gridColumn: wide ? 'span 2' : undefined }}>
      <div style={{ fontSize: 20, color: C.muted, marginBottom: 8, fontWeight: 600 }}>{label}</div>
      <div style={{ height: 58, borderRadius: 16, border: `2px solid ${filled && n < value.length + 6 ? C.mint : C.line}`, background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', padding: '0 20px', fontSize: 26, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden' }}>
        {value.slice(0, n)}
      </div>
    </div>
  );
};

export const Sell: React.FC<{ t: number }> = ({ t }) => {
  const start = cue('step3');
  const end = cue('cantfind') - 0.35;
  const panelIn = start + 1.5;
  const steps = [
    { label: 'Post a listing', at: panelIn, sub: 'Game, server, type, price, photos' },
    { label: 'Send it in chat', at: cue('buyer'), sub: 'When someone buys' },
    { label: 'Claim settlement', at: cue('once'), sub: 'Funds go to your wallet' },
  ];
  const cats = [
    { label: 'Currency', at: cue('s_cur') },
    { label: 'Item', at: cue('s_item') },
    { label: 'Account', at: cue('s_acc') },
    { label: 'Boosting', at: cue('s_boost') },
  ];
  const activeCat = cats.reduce((a, c, i) => (t >= c.at ? i : a), -1);
  const finalCat = t > cue('s_boost') + 0.6 ? 0 : activeCat;
  const tapPost = Math.max(cue('postlisting') + 0.15, start + 2.0);
  const zero = cue('sellzero');
  const zk = pop(t, zero, 0.45);
  const zeroOn = t >= zero - 0.1 && t < end;
  const funds = inOutCubic((t - cue('funds')) / 1.2);
  const balance = (12.4 * funds).toFixed(2);

  return (
    <>
      <StepList t={t} steps={steps} appear={panelIn - 0.2} />
      {/* listing form */}
      <Panel t={t} from={cue('choose') - 0.1} to={cue('buyer') - 0.1} top={125}>
        <Card style={{ padding: '30px 44px' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 44 }}>Post listing</div>
            <div style={{ marginLeft: 'auto', opacity: ease(t, cue('postit') - 0.3, 0.3) }}>
              <Button label="Post" t={t} pressAt={cue('postit') + 0.1} style={{ width: 170, height: 64 }} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 16 }}>
            <Field t={t} at={cue('choose') + 0.3} label="Game" value="MIR4" />
            <Field t={t} at={cue('server')} label="Server" value="ASIA 021" />
          </div>
          <div style={{ fontSize: 20, color: C.muted, margin: '16px 0 10px', fontWeight: 600 }}>Type</div>
          <div style={{ display: 'flex', gap: 14 }}>
            {cats.map((c, i) => (
              <Chip key={c.label} label={c.label} active={i === finalCat} style={{ transform: `scale(${i === activeCat && t < c.at + 0.4 ? lerp(1.12, 1, clamp01((t - c.at) / 0.4)) : 1})` }} />
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 16 }}>
            <Field t={t} at={cue('price')} label="Total price" value="Rp 200,000  ≈ 12.40 USDT" />
            <Field t={t} at={cue('quantity')} label="Quantity" value="10,000" />
            <Field t={t} at={cue('title')} label="Title" value="Darksteel ×10,000 — fast delivery" wide />
            <Field t={t} at={cue('description')} label="Description" value="Online daily, sent within an hour of payment." wide />
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 14 }}>
            {[0, 1, 2].map((i) => {
              const k = pop(t, cue('photos') + i * 0.12, 0.35);
              return (
                <div key={i} style={{ width: 100, height: 72, borderRadius: 14, border: `2px dashed ${k > 0.5 ? C.mint : C.line}`, background: k > 0.5 ? `linear-gradient(135deg, ${['#2E8C8C', '#6B5BD6', '#C47A2C'][i]}, #151A30)` : 'transparent', display: 'grid', placeItems: 'center', transform: `scale(${lerp(0.85, 1, k)})` }}>
                  {k < 0.5 && Icon.photo({ size: 34 })}
                </div>
              );
            })}
          </div>
        </Card>
        <Tap t={t} at={cue('postit') + 0.1} x={830} y={70} />
        <div style={{ position: 'absolute', left: 140, top: -70, display: 'flex', alignItems: 'center', gap: 12, padding: '14px 24px', borderRadius: 18, background: C.mint, color: C.bg, fontFamily: FONT_UI, fontWeight: 700, fontSize: 26, opacity: ease(t, cue('postit') + 0.4, 0.3), transform: `translateY(${(1 - ease(t, cue('postit') + 0.4, 0.3)) * 20}px)` }}>
          {Icon.check({ size: 30, color: C.bg })} Listing is live — it stays up until you take it down
        </div>
      </Panel>
      {/* order → send → claim */}
      <Panel t={t} from={cue('buyer')} to={zero - 0.1}>
        <Card style={{ padding: '44px 50px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '18px 22px', borderRadius: 20, background: 'rgba(124,108,255,0.14)', border: `2px solid ${C.violet}`, transform: `translateY(${(1 - outBack(clamp01((t - cue('buyer')) / 0.4))) * -30}px)` }}>
            {Icon.bell({ size: 38, color: C.violet })}
            <div style={{ fontSize: 30, fontWeight: 700 }}>New order!</div>
            <div style={{ fontSize: 24, color: C.muted }}>Darksteel ×10,000 · paid</div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 22, opacity: ease(t, cue('send') + 0.3, 0.3) }}>
            <div style={{ padding: '18px 24px', borderRadius: 24, borderBottomRightRadius: 6, background: C.mint, color: C.bg, fontSize: 28, fontWeight: 650, display: 'flex', alignItems: 'center', gap: 12 }}>
              {Icon.box({ size: 32, color: C.bg })} Sent! Check your in-game mailbox.
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 34, opacity: ease(t, cue('once'), 0.35) }}>
            <Chip label="Buyer confirms" active={t >= cue('once') + 0.6} icon={t >= cue('once') + 0.6 ? Icon.check({ size: 24, color: C.bg }) : undefined} />
            <div style={{ fontSize: 26, fontWeight: 700, color: C.muted }}>or</div>
            <Chip label="72h after delivery" active={t >= cue('three') + 0.5} icon={Icon.clock({ size: 24, color: t >= cue('three') + 0.5 ? C.bg : C.amber })} />
          </div>
          <Button label="Claim settlement" t={t} pressAt={cue('claim') + 0.2} style={{ marginTop: 30, opacity: ease(t, cue('claim') - 0.4, 0.3) }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 26, padding: '22px 26px', borderRadius: 22, background: 'rgba(61,245,176,0.08)', border: `2px solid ${funds > 0 ? C.mint : C.line}`, opacity: ease(t, cue('claim') + 0.3, 0.3) }}>
            {Icon.wallet({ size: 46 })}
            <div style={{ fontSize: 28, fontWeight: 650 }}>Unifi Wallet</div>
            <div style={{ marginLeft: 'auto', fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 40, color: C.mint, fontVariantNumeric: 'tabular-nums' }}>+{balance} USDT</div>
          </div>
          <Tap t={t} at={cue('claim') + 0.2} x={430} y={430} />
        </Card>
      </Panel>
      {/* first step visual: the Post listing button */}
      {t >= start + 1.4 && t < cue('choose') && (
        <div style={{ position: 'absolute', left: 1100, top: 440, opacity: ease(t, start + 1.4, 0.3) * (1 - ease(t, cue('choose') - 0.3, 0.3)) }}>
          <Button label="Post listing" t={t} pressAt={tapPost} icon={Icon.plus({ size: 34 })} style={{ width: 460, height: 100, fontSize: 36 }} />
          <Tap t={t} at={tapPost} x={230} y={50} />
        </div>
      )}
      {/* 0% seller fees */}
      {zeroOn && (
        <AbsoluteFill style={{ background: `rgba(9,11,22,${0.86 * clamp01(zk * 2)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 380, lineHeight: 0.9, color: C.mint, letterSpacing: -12, transform: `scale(${lerp(1.6, 1, zk)})`, opacity: clamp01(zk * 2), textShadow: '0 0 80px rgba(61,245,176,0.45)' }}>0%</div>
          <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 84, color: C.text, marginTop: 10, opacity: ease(t, zero + 0.2, 0.3) }}>seller fees</div>
          <div style={{ fontFamily: FONT_UI, fontSize: 38, color: C.muted, marginTop: 18, opacity: ease(t, cue('keep'), 0.3) }}>You keep your full sale price</div>
        </AbsoluteFill>
      )}
      <Footnote t={t} from={cue('once')} to={zero - 0.2} text="Account sales: settlement is held for 14 days after the purchase is confirmed" />
      <Chapter t={t} at={start} num={3} title="SELL" />
    </>
  );
};
