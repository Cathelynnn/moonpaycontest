import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { C, MARK, MARK_BIG, MARK_SMALL, WORDMARK } from '../brand';
import { INTER } from '../fonts';
import { s } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const p = (frame: number, a: number, b: number, e = ease) => e(Math.min(1, Math.max(0, (frame - a) / (b - a))));

// Logo reveal: the official MoonPay mark and wordmark in white, with the
// brand violet only as light behind it.
export const Logo: React.FC = () => {
  const frame = useCurrentFrame();
  const START = s(25.3);
  if (frame < START) return null;

  const dim = interpolate(frame, [START, s(26.4)], [0, 0.72], clamp);
  const glow = interpolate(frame, [s(25.6), s(26.6)], [0, 1], clamp) * (0.92 + 0.08 * Math.sin(frame / 18));
  const big = p(frame, s(25.6), s(26.3));
  // the small moon travels along an arc around the big disc and settles in place
  const orbit = p(frame, s(25.7), s(26.5), Easing.bezier(0.33, 0, 0.1, 1));
  const cx = 13.2;
  const cy = 21.9;
  const rad = Math.hypot(29.68 - cx, 5.42 - cy);
  const a0 = Math.atan2(5.42 - cy, 29.68 - cx);
  const a = a0 - (1 - orbit) * Math.PI * 1.25;
  const mx = cx + Math.cos(a) * rad - 29.68;
  const my = cy + Math.sin(a) * rad - 5.42;
  const word = p(frame, s(26.15), s(27.0), Easing.bezier(0.6, 0, 0.2, 1));
  const sweep = interpolate(frame, [s(26.6), s(27.6)], [-40, 240], clamp);
  const tagline = p(frame, s(27.0), s(27.9));
  const avail = p(frame, s(27.7), s(28.5));

  const W = 700;
  const H = (W * 41) / 194.203;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: '#000', opacity: dim }} />
      {/* violet light behind the mark */}
      <AbsoluteFill
        style={{
          opacity: glow,
          background: `radial-gradient(ellipse 52% 26% at 50% 45%, rgba(126,1,253,0.42) 0%, rgba(102,2,206,0.18) 42%, rgba(26,9,43,0.06) 70%, rgba(0,0,0,0) 100%)`,
        }}
      />
      <div style={{ position: 'absolute', left: (1080 - W) / 2, top: 860 - H / 2, width: W, height: H }}>
        <svg width={W} height={H} viewBox="0 0 194.203 41" style={{ overflow: 'visible' }}>
          <defs>
            <clipPath id="wm">
              <rect x={40} y={-5} width={160 * word} height={52} />
            </clipPath>
            <linearGradient id="sweep" x1="0" x2="1" y1="0" y2="0.2">
              <stop offset={`${sweep - 25}%`} stopColor="#fff" stopOpacity={0} />
              <stop offset={`${sweep - 6}%`} stopColor="#efe6ff" stopOpacity={0.5} />
              <stop offset={`${sweep}%`} stopColor="#fff6e6" stopOpacity={1} />
              <stop offset={`${sweep + 6}%`} stopColor="#d9b8ff" stopOpacity={0.5} />
              <stop offset={`${sweep + 25}%`} stopColor="#fff" stopOpacity={0} />
            </linearGradient>
            <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.2" />
            </filter>
          </defs>
          <g style={{ transformOrigin: '13.2px 21.9px', transform: `scale(${0.82 + 0.18 * big})` }} opacity={big}>
            <path d={MARK_BIG} fill="#fff" />
          </g>
          <g transform={`translate(${mx} ${my})`} opacity={Math.min(1, orbit * 3)}>
            <path d={MARK_SMALL} fill="#fff" />
          </g>
          <g clipPath="url(#wm)" style={{ transform: `translateX(${(1 - word) * -6}px)` }}>
            <path d={WORDMARK} fill="#fff" />
          </g>
          {/* light sweep across the finished logo */}
          <g opacity={0.9}>
            <path d={MARK + WORDMARK} fill="url(#sweep)" filter="url(#soft)" />
            <path d={MARK + WORDMARK} fill="url(#sweep)" />
          </g>
        </svg>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 80,
          right: 80,
          top: 1010,
          textAlign: 'center',
          fontFamily: INTER,
          fontSize: 50,
          fontWeight: 300,
          letterSpacing: '-0.015em',
          color: '#e9e7e3',
          opacity: tagline,
          transform: `translateY(${(1 - tagline) * 24}px)`,
          filter: `blur(${(1 - tagline) * 10}px)`,
        }}
      >
        One account for everything crypto.
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 300,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 26,
          fontFamily: INTER,
          fontSize: 34,
          fontWeight: 400,
          color: 'rgba(255,255,255,0.62)',
          opacity: avail,
          transform: `translateY(${(1 - avail) * 16}px)`,
        }}
      >
        <div
          style={{
            width: 84,
            height: 84,
            borderRadius: 20,
            background: `linear-gradient(160deg, #8f1cff, ${C.purple} 55%, #5e00c4)`,
            boxShadow: '0 10px 40px rgba(126,1,253,0.35), inset 0 1px 0 rgba(255,255,255,0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="46" height="46" viewBox="0 0 35.2 35.2">
            <path d={MARK} fill="#fff" />
          </svg>
        </div>
        Available on iOS and Android
      </div>
    </AbsoluteFill>
  );
};
