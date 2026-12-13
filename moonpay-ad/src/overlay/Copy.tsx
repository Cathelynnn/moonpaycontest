import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { INTER } from '../fonts';
import { COPY } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

// Silver type with a slow champagne glint passing through it.
const Word: React.FC<{ word: string; delay: number; from: number; to: number; weight: number }> = ({ word, delay, from, to, weight }) => {
  const frame = useCurrentFrame();
  const t = frame - from - delay;
  const inP = ease(Math.min(1, Math.max(0, t / 22)));
  const outP = interpolate(frame, [to - 12, to], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const glint = interpolate(frame, [from + 10, to], [-60, 160], clamp);
  return (
    <span style={{ display: 'inline-block', overflow: 'hidden', paddingBottom: '0.08em', marginBottom: '-0.08em', verticalAlign: 'top' }}>
      <span
        style={{
          display: 'inline-block',
          transform: `translateY(${(1 - inP) * 45 + outP * -12}px)`,
          opacity: inP * (1 - outP),
          filter: `blur(${(1 - inP) * 14 + outP * 10}px)`,
          fontWeight: weight,
          backgroundImage: `linear-gradient(100deg, #b9b6b0 0%, #f4f2ee ${glint - 30}%, #f1dcb2 ${glint}%, #f4f2ee ${glint + 30}%, #b9b6b0 100%)`,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          whiteSpace: 'pre',
        }}
      >
        {word}
      </span>
    </span>
  );
};

export const Copy: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {COPY.map((c, ci) => {
        if (frame < c.from - 2 || frame > c.to + 2) return null;
        const scrim = interpolate(frame, [c.from - 6, c.from + 10, c.to - 8, c.to + 2], [0, 1, 1, 0], clamp);
        const top = c.pos === 'top';
        let wi = 0;
        return (
          <AbsoluteFill key={ci}>
            <AbsoluteFill
              style={{
                opacity: scrim,
                background: top
                  ? 'linear-gradient(180deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.45) 22%, rgba(0,0,0,0) 38%)'
                  : 'linear-gradient(0deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.5) 24%, rgba(0,0,0,0) 42%)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 90,
                right: 90,
                ...(top ? { top: 230 } : { bottom: 250 }),
                fontFamily: INTER,
                fontSize: Math.max(...c.lines.map((l) => l.length)) > 20 ? 68 : 86,
                lineHeight: 1.06,
                letterSpacing: '-0.035em',
                textAlign: 'center',
              }}
            >
              {c.lines.map((line, li) => (
                <div key={li}>
                  {line.split(' ').map((w, k, arr) => {
                    const d = wi++ * 3 + li * 4;
                    return <Word key={k} word={w + (k < arr.length - 1 ? ' ' : '')} delay={d} from={c.from} to={c.to} weight={li === 0 ? 300 : 500} />;
                  })}
                </div>
              ))}
            </div>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
