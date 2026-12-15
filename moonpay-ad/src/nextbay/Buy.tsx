import React from 'react';
import { C, FONT_HEAD, FONT_UI, clamp01, cue, ease, lerp, pop } from './theme';
import { Chapter, Panel, StepList } from './Layout';
import { Avatar, Button, Card, Chip, Footnote, Icon, Tap } from './ui';
import { Vault } from './Meet';

// Example listings for the mock-up (made up, generic).
export const LISTINGS = [
  { title: 'Darksteel ×10,000', game: 'MIR4', price: '$12.40', tag: 'Currency' },
  { title: 'Lv.95 Warrior account', game: 'MIR4', price: '$88.00', tag: 'Account' },
  { title: 'Boss raid boost', game: 'MIR4', price: '$15.00', tag: 'Boosting' },
  { title: 'Legendary gem set', game: 'MIR4', price: '$24.90', tag: 'Item' },
];

const Bubble: React.FC<{ t: number; at: number; me?: boolean; children: React.ReactNode }> = ({ t, at, me, children }) => {
  const k = pop(t, at, 0.4);
  if (t < at) return null;
  return (
    <div style={{ display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start', marginTop: 16 }}>
      <div style={{ maxWidth: 560, padding: '18px 24px', borderRadius: 24, borderBottomRightRadius: me ? 6 : 24, borderBottomLeftRadius: me ? 24 : 6, background: me ? C.mint : 'rgba(255,255,255,0.08)', color: me ? C.bg : C.text, fontSize: 28, fontWeight: 600, transform: `scale(${lerp(0.7, 1, k)})`, transformOrigin: me ? '100% 100%' : '0% 100%', opacity: clamp01(k * 2), display: 'flex', alignItems: 'center', gap: 12 }}>
        {children}
      </div>
    </div>
  );
};

export const Buy: React.FC<{ t: number }> = ({ t }) => {
  const start = cue('step2');
  const end = cue('step3') - 0.35;
  const panelIn = start + 1.5;
  const steps = [
    { label: 'Find your item', at: panelIn, sub: 'Chat with the seller anytime' },
    { label: 'Pay', at: cue('pay'), sub: 'USDT (Unifi Pay) or cash & card' },
    { label: 'Get it in chat', at: cue('sends'), sub: 'Not sent in 72h? Auto refund' },
    { label: 'Confirm purchase', at: cue('gotit'), sub: 'Only then is the seller paid' },
  ];
  const typed = 'MIR4'.slice(0, Math.max(0, Math.floor((t - cue('find') - 0.2) / 0.12)));
  const picked = t >= cue('pick') + 0.4;
  const timer = Math.max(0, 30 * 60 - Math.max(0, t - cue('finish') + 0.6) * 60);
  const mm = String(Math.floor(timer / 60)).padStart(2, '0');
  const ss = String(Math.floor(timer % 60)).padStart(2, '0');
  const clock = clamp01((t - cue('notdel')) / 1.6);

  return (
    <>
      <StepList t={t} steps={steps} appear={panelIn - 0.2} />
      {/* find + pick + chat */}
      <Panel t={t} from={panelIn} to={cue('pay') - 0.1}>
        <Card style={{ padding: 40, height: 640, boxSizing: 'border-box', position: 'relative', overflow: 'hidden' }}>
          <div style={{ height: 80, borderRadius: 20, background: 'rgba(255,255,255,0.06)', border: `1.5px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', fontSize: 32 }}>
            {Icon.search({ size: 34 })}
            <span>{typed || <span style={{ color: C.muted }}>What game are you looking for?</span>}</span>
            {typed.length > 0 && typed.length < 4 && <span style={{ width: 3, height: 36, background: C.mint }} />}
          </div>
          {!picked ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 28 }}>
              {LISTINGS.map((l, i) => {
                const k = pop(t, cue('find') + 0.8 + i * 0.12, 0.4);
                const hi = i === 0 && t >= cue('pick');
                return (
                  <div key={l.title} style={{ height: 220, borderRadius: 22, background: hi ? 'rgba(61,245,176,0.10)' : 'rgba(255,255,255,0.04)', border: `2px solid ${hi ? C.mint : C.line}`, padding: 24, boxSizing: 'border-box', opacity: clamp01(k * 2), transform: `scale(${lerp(0.85, 1, k)})` }}>
                    <Chip label={l.tag} style={{ fontSize: 18, padding: '6px 14px' }} />
                    <div style={{ fontSize: 28, fontWeight: 700, marginTop: 16 }}>{l.title}</div>
                    <div style={{ fontSize: 22, color: C.muted, marginTop: 4 }}>{l.game}</div>
                    <div style={{ fontSize: 30, fontWeight: 800, color: C.mint, marginTop: 10 }}>{l.price}</div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ marginTop: 28, opacity: ease(t, cue('pick') + 0.4, 0.3) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <div style={{ width: 120, height: 120, borderRadius: 24, background: 'rgba(61,245,176,0.12)', display: 'grid', placeItems: 'center' }}>{Icon.coins({ size: 64 })}</div>
                <div>
                  <div style={{ fontSize: 36, fontWeight: 700 }}>{LISTINGS[0].title}</div>
                  <div style={{ fontSize: 34, fontWeight: 800, color: C.mint, marginTop: 6 }}>{LISTINGS[0].price}</div>
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10, padding: '14px 22px', borderRadius: 16, border: `2px solid ${t >= cue('chat') ? C.mint : C.line}`, fontSize: 26, fontWeight: 700 }}>
                  {Icon.chat({ size: 30 })} Chat
                </div>
              </div>
              <div style={{ marginTop: 18, borderTop: `1.5px solid ${C.line}`, paddingTop: 6 }}>
                <Bubble t={t} at={cue('chat') + 0.4} me>Still available?</Bubble>
                <Bubble t={t} at={cue('chat') + 1.2}><Avatar initials="S" color="#C47A2C" size={36} /> Yes! Ready to send.</Bubble>
              </div>
              <Button label="Pay" t={t} pressAt={cue('pay') - 0.15} style={{ marginTop: 26 }} />
            </div>
          )}
          <Tap t={t} at={cue('pick') + 0.2} x={240} y={240} />
        </Card>
      </Panel>
      {/* pay */}
      <Panel t={t} from={cue('pay')} to={cue('sends') - 0.1}>
        <Card style={{ padding: '50px 56px' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 50 }}>Pay $12.40</div>
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: 999, background: 'rgba(255,181,71,0.12)', color: C.amber, fontWeight: 700, fontSize: 28, opacity: ease(t, cue('finish') - 0.3, 0.3), fontVariantNumeric: 'tabular-nums' }}>
              {Icon.clock({ size: 30 })} {mm}:{ss}
            </div>
          </div>
          <div style={{ fontSize: 26, color: C.muted, marginTop: 8, marginBottom: 34 }}>Choose how to pay</div>
          {[
            { at: cue('usdt'), title: 'USDT · Unifi Pay', sub: 'Pay exactly the listed price', icon: Icon.wallet({ size: 44 }) },
            { at: cue('cash'), title: 'Cash & card', sub: 'Methods vary by country', icon: Icon.coins({ size: 44 }) },
          ].map((o) => {
            const hi = t >= o.at && (o.at === cue('usdt') ? t < cue('cash') : true);
            return (
              <div key={o.title} style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '26px 28px', borderRadius: 22, marginBottom: 18, background: hi ? 'rgba(61,245,176,0.10)' : 'rgba(255,255,255,0.04)', border: `2px solid ${hi ? C.mint : C.line}` }}>
                {o.icon}
                <div>
                  <div style={{ fontSize: 32, fontWeight: 700 }}>{o.title}</div>
                  <div style={{ fontSize: 24, color: C.muted, marginTop: 4 }}>{o.sub}</div>
                </div>
                <div style={{ marginLeft: 'auto', width: 36, height: 36, borderRadius: 18, border: `3px solid ${hi ? C.mint : C.line}`, display: 'grid', placeItems: 'center' }}>
                  {hi && <div style={{ width: 18, height: 18, borderRadius: 9, background: C.mint }} />}
                </div>
              </div>
            );
          })}
          <div style={{ fontSize: 24, color: C.muted, marginTop: 8, textAlign: 'center', opacity: ease(t, cue('finish'), 0.3) }}>Finish within 30 minutes</div>
        </Card>
      </Panel>
      {/* delivery + refund rule */}
      <Panel t={t} from={cue('sends')} to={cue('gotit') - 0.1}>
        <Card style={{ padding: '44px 50px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <Avatar initials="S" color="#C47A2C" size={60} />
            <div style={{ fontSize: 32, fontWeight: 700 }}>Deal chat</div>
          </div>
          <Bubble t={t} at={cue('sends') + 0.5}>{Icon.box({ size: 34 })} Item sent! Check your inbox in-game.</Bubble>
          <div style={{ marginTop: 40, padding: '28px 30px', borderRadius: 24, border: `2px solid ${C.amber}`, background: 'rgba(255,181,71,0.07)', display: 'flex', alignItems: 'center', gap: 30, opacity: ease(t, cue('notdel'), 0.35) }}>
            <svg width="120" height="120" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" stroke="rgba(255,255,255,0.12)" strokeWidth="12" fill="none" />
              <circle cx="60" cy="60" r="50" stroke={C.amber} strokeWidth="12" fill="none" strokeDasharray={`${314 * (1 - clock)} 314`} transform="rotate(-90 60 60)" strokeLinecap="round" />
              <text x="60" y="70" textAnchor="middle" fill={C.text} fontSize="30" fontWeight="700" fontFamily={FONT_UI}>72h</text>
            </svg>
            <div>
              <div style={{ fontSize: 30, fontWeight: 700 }}>Not sent within 3 days?</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14, fontSize: 28, fontWeight: 700, color: C.mint, opacity: ease(t, cue('refund'), 0.35) }}>
                {Icon.refund({ size: 34 })} Cancelled & refunded automatically
              </div>
            </div>
          </div>
        </Card>
      </Panel>
      {/* confirm → release */}
      <Panel t={t} from={cue('gotit')} to={end} top={170}>
        <div style={{ position: 'relative', height: 700 }}>
          <Card style={{ padding: '40px 50px', width: 860 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
              <div style={{ width: 90, height: 90, borderRadius: 22, background: 'rgba(61,245,176,0.12)', display: 'grid', placeItems: 'center' }}>{Icon.coins({ size: 52 })}</div>
              <div>
                <div style={{ fontSize: 32, fontWeight: 700 }}>{LISTINGS[0].title}</div>
                <div style={{ fontSize: 24, color: C.muted }}>Received? Check it, then confirm.</div>
              </div>
            </div>
            <Button label={t >= cue('confirm') + 0.1 ? 'Purchase confirmed' : 'Confirm purchase'} t={t} pressAt={cue('confirm') + 0.1} style={{ marginTop: 28 }} icon={t >= cue('confirm') + 0.1 ? Icon.check({ size: 34, color: C.bg }) : undefined} />
            <Tap t={t} at={cue('confirm') + 0.1} x={430} y={190} />
          </Card>
          <div style={{ position: 'absolute', left: -490, top: 90, width: 1920, height: 700, opacity: ease(t, cue('only') - 0.4, 0.4) }}>
            <Vault t={t} payAt={-10} lockAt={-10} releaseAt={cue('only') + 0.3} scale={0.62} />
          </div>
        </div>
      </Panel>
      <Footnote t={t} from={cue('gotit') + 0.5} to={end} text="Not confirmed within 72h = confirmed automatically" />
      <Chapter t={t} at={start} num={2} title="BUY" />
    </>
  );
};
