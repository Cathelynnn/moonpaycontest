import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { C } from '../brand';
import { INTER } from '../fonts';
import { s } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

// MoonTags, shown the way moonpay.com presents them: "@kenji",
// "Send to @kenji · 25 USDC · Sending → Sent". A floating glass card, not an
// app screen.
export const MoonTag: React.FC = () => {
  const frame = useCurrentFrame();
  const IN = s(21.6);
  const OUT = s(24.9);
  if (frame < IN - 1 || frame > OUT + 12) return null;

  const p = ease(Math.min(1, Math.max(0, (frame - IN) / 20)));
  const out = interpolate(frame, [OUT, OUT + 12], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const row = ease(Math.min(1, Math.max(0, (frame - IN - 12) / 18)));
  const sent = frame >= s(23.8);
  const sentP = ease(Math.min(1, Math.max(0, (frame - s(23.8)) / 10)));
  const spin = (frame * 14) % 360;
  const float = Math.sin(frame / 22) * 6;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: 90,
          top: 560 + float,
          width: 600,
          padding: '44px 44px 40px',
          borderRadius: 44,
          background: 'linear-gradient(160deg, rgba(255,255,255,0.13), rgba(255,255,255,0.04) 60%, rgba(126,1,253,0.08))',
          border: '1.5px solid rgba(255,255,255,0.16)',
          boxShadow: '0 40px 120px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.25)',
          backdropFilter: 'blur(28px) saturate(1.2)',
          WebkitBackdropFilter: 'blur(28px) saturate(1.2)',
          fontFamily: INTER,
          color: '#fff',
          opacity: p * (1 - out),
          transform: `translateY(${(1 - p) * 50 - out * 20}px) scale(${0.96 + 0.04 * p})`,
          filter: `blur(${(1 - p) * 16 + out * 12}px)`,
          transformOrigin: 'left center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <div
            style={{
              width: 92,
              height: 92,
              borderRadius: 46,
              background: `radial-gradient(circle at 30% 25%, #a45cff, ${C.purple} 55%, #3b0480)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 44,
              fontWeight: 600,
            }}
          >
            K
          </div>
          <div style={{ fontSize: 66, fontWeight: 600, letterSpacing: '-0.03em' }}>@kenji</div>
        </div>
        <div style={{ height: 1.5, background: 'rgba(255,255,255,0.12)', margin: '34px 0 30px', transform: `scaleX(${row})`, transformOrigin: 'left' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', opacity: row, transform: `translateY(${(1 - row) * 16}px)` }}>
          <div style={{ fontSize: 34, color: 'rgba(255,255,255,0.6)' }}>Send to @kenji</div>
          <div style={{ fontSize: 46, fontWeight: 600, letterSpacing: '-0.02em' }}>25 USDC</div>
        </div>
        <div
          style={{
            marginTop: 30,
            height: 70,
            borderRadius: 35,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
            fontSize: 32,
            fontWeight: 600,
            opacity: row,
            background: sent ? `rgba(57,214,163,${0.16 * sentP})` : 'rgba(255,255,255,0.08)',
            color: sent ? '#39D6A3' : 'rgba(255,255,255,0.8)',
          }}
        >
          {sent ? (
            <>
              <svg width="34" height="34" viewBox="0 0 24 24" style={{ transform: `scale(${0.6 + 0.4 * sentP})` }}>
                <circle cx="12" cy="12" r="11" fill="#39D6A3" />
                <path d="M7 12.5l3.2 3.2L17 9" stroke="#0a0a0a" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Sent
            </>
          ) : (
            <>
              <svg width="30" height="30" viewBox="0 0 24 24" style={{ transform: `rotate(${spin}deg)` }}>
                <circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,0.2)" strokeWidth="3" fill="none" />
                <path d="M12 3a9 9 0 0 1 9 9" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
              </svg>
              Sending
            </>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
