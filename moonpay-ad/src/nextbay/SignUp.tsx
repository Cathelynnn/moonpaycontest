import React from 'react';
import { C, FONT_HEAD, clamp01, cue, ease, lerp, pop } from './theme';
import { Chapter, Panel, StepList } from './Layout';
import { Card, CheckRow, Chip, Icon, Mark, Tap } from './ui';

const Toggle: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const k = ease(t, at, 0.25);
  return (
    <div style={{ width: 92, height: 52, borderRadius: 26, background: k > 0.5 ? C.mint : 'rgba(255,255,255,0.14)', position: 'relative' }}>
      <div style={{ position: 'absolute', top: 6, left: lerp(6, 46, k), width: 40, height: 40, borderRadius: 20, background: '#fff' }} />
    </div>
  );
};

export const SignUp: React.FC<{ t: number }> = ({ t }) => {
  const start = cue('step1');
  const end = cue('step2') - 0.35;
  const panelIn = start + 1.5;

  const steps = [
    { label: 'Log in with SNS', at: panelIn, sub: 'No new password to remember' },
    { label: 'Set up Unifi', at: cue('accept'), sub: 'Your wallet is created for you' },
    { label: 'Confirm your country', at: cue('country'), sub: 'Can’t be changed later' },
    { label: 'Deal alerts', at: cue('alerts'), sub: 'Optional' },
  ];

  const loginBtn = (label: string, mark: React.ReactNode, at: number) => {
    const k = pop(t, at, 0.4);
    const hi = t >= at && t < at + 0.9;
    return (
      <div style={{ height: 92, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 24, padding: '0 30px', background: hi ? 'rgba(61,245,176,0.12)' : 'rgba(255,255,255,0.05)', border: `2px solid ${hi ? C.mint : C.line}`, transform: `scale(${lerp(0.92, 1, k)})`, opacity: lerp(0.4, 1, clamp01(k * 1.4)), fontSize: 32, fontWeight: 650 }}>
        {mark}
        Continue with {label}
      </div>
    );
  };

  return (
    <>
      <StepList t={t} steps={steps} appear={panelIn - 0.2} />
      {/* 1 · login */}
      <Panel t={t} from={panelIn} to={cue('accept') - 0.1}>
        <Card style={{ padding: '54px 60px' }}>
          <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 50 }}>Log in to NEXT Bay</div>
          <div style={{ fontSize: 28, color: C.muted, marginTop: 10, marginBottom: 40 }}>Use an account you already have</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {loginBtn('Google', <Mark letter="G" bg="#4A7BEA" />, cue('google'))}
            {loginBtn('LINE', <Mark letter="L" bg="#1FB35B" />, cue('line'))}
            {loginBtn('Apple', <Mark letter="A" bg="#2A2E3A" />, cue('apple'))}
          </div>
          <div style={{ fontSize: 22, color: C.muted, marginTop: 26 }}>Also available: Naver · Kakao</div>
        </Card>
        <Tap t={t} at={cue('apple') + 0.7} x={420} y={252} />
      </Panel>
      {/* 2 · unifi setup */}
      <Panel t={t} from={cue('accept')} to={cue('country') - 0.1}>
        <Card style={{ padding: '54px 60px' }}>
          <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 50 }}>Set up your account</div>
          <div style={{ fontSize: 28, color: C.muted, marginTop: 10, marginBottom: 44 }}>Powered by Unifi</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
            <CheckRow t={t} at={cue('accept') + 0.6} label="Accept the terms" />
            <CheckRow t={t} at={cue('recovery') + 0.5} label="Recovery password" appear={cue('recovery') - 0.3} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
              <CheckRow t={t} at={cue('passcode') + 0.6} label="Passcode" appear={cue('passcode') - 0.3} />
              <div style={{ display: 'flex', gap: 12, opacity: ease(t, cue('passcode') - 0.2, 0.3) }}>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} style={{ width: 22, height: 22, borderRadius: 11, border: `2px solid ${C.mint}`, background: t > cue('passcode') + i * 0.08 ? C.mint : 'transparent' }} />
                ))}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 44, display: 'flex', alignItems: 'center', gap: 22, padding: '24px 28px', borderRadius: 22, background: 'rgba(61,245,176,0.10)', border: `2px solid ${C.mint}`, opacity: clamp01(pop(t, cue('wallet'), 0.45) * 1.5), transform: `scale(${lerp(0.85, 1, pop(t, cue('wallet'), 0.45))})` }}>
            {Icon.wallet({ size: 54 })}
            <div>
              <div style={{ fontWeight: 700, fontSize: 32 }}>Unifi Wallet created</div>
              <div style={{ fontSize: 24, color: C.muted, marginTop: 4 }}>Connected automatically when you log in</div>
            </div>
          </div>
        </Card>
      </Panel>
      {/* 3 · country */}
      <Panel t={t} from={cue('country')} to={cue('alerts') - 0.1}>
        <Card style={{ padding: '54px 60px' }}>
          <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 50 }}>Confirm your country</div>
          <div style={{ fontSize: 28, color: C.muted, marginTop: 10, marginBottom: 40 }}>Picked from where you’re signing in</div>
          <div style={{ height: 96, borderRadius: 22, border: `2px solid ${C.line}`, background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 22, padding: '0 30px', fontSize: 34, fontWeight: 650 }}>
            <div style={{ width: 54, height: 36, borderRadius: 6, overflow: 'hidden', boxShadow: '0 0 0 1px rgba(255,255,255,0.2)' }}>
              <div style={{ height: 18, background: '#E2232A' }} />
              <div style={{ height: 18, background: '#fff' }} />
            </div>
            Indonesia
            <div style={{ marginLeft: 'auto' }}>{Icon.chevron({ size: 34 })}</div>
          </div>
          <div style={{ marginTop: 30, display: 'flex', alignItems: 'center', gap: 18, padding: '22px 26px', borderRadius: 20, background: 'rgba(255,181,71,0.10)', border: `2px solid ${C.amber}`, color: C.amber, fontSize: 28, fontWeight: 650, opacity: ease(t, cue('double'), 0.3), transform: `translateY(${(1 - ease(t, cue('double'), 0.3)) * 16}px)` }}>
            {Icon.warn({ size: 36 })} Can’t be changed after you confirm
          </div>
          <div style={{ marginTop: 34, height: 80, borderRadius: 20, background: C.mint, color: C.bg, display: 'grid', placeItems: 'center', fontSize: 30, fontWeight: 700 }}>Confirm</div>
        </Card>
      </Panel>
      {/* 4 · alerts */}
      <Panel t={t} from={cue('alerts')} to={end}>
        <Card style={{ padding: '54px 60px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {Icon.bell({ size: 52 })}
            <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 50 }}>Get deal alerts?</div>
            <div style={{ marginLeft: 'auto', opacity: pop(t, cue('optional'), 0.4) }}>
              <Chip label="Optional" active color={C.violet} />
            </div>
          </div>
          <div style={{ fontSize: 28, color: C.muted, marginTop: 10, marginBottom: 40 }}>See buy requests, payments and deliveries without opening the site</div>
          {[
            { name: 'Telegram', at: cue('telegram'), color: '#2AA3E0', letter: 'T' },
            { name: 'Discord', at: cue('discord'), color: '#5865F2', letter: 'D' },
          ].map((m) => (
            <div key={m.name} style={{ display: 'flex', alignItems: 'center', gap: 24, height: 96, borderBottom: `1.5px solid ${C.line}`, fontSize: 32, fontWeight: 650 }}>
              <Mark letter={m.letter} bg={m.color} size={50} />
              {m.name}
              <div style={{ marginLeft: 'auto' }}><Toggle t={t} at={m.at + 0.2} /></div>
            </div>
          ))}
          <div style={{ marginTop: 30, fontSize: 26, color: C.muted, textAlign: 'center' }}>Skip for now — you can turn them on later in Settings</div>
        </Card>
      </Panel>
      <Chapter t={t} at={start} num={1} title="SIGN UP" />
    </>
  );
};
