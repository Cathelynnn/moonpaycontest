import { motion, useReducedMotion } from 'framer-motion';

const ease = [0.16, 1, 0.3, 1];

/** Fades + lifts children into view once, with optional stagger delay. */
export function Reveal({ children, delay = 0, y = 28, as = 'div', className, ...rest }) {
  const reduce = useReducedMotion();
  const Tag = motion[as] ?? motion.div;
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y, filter: reduce ? 'none' : 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 1.1, ease, delay }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Splits a headline into words that rise one after another. */
export function SplitHeadline({ text, className, delay = 0, as = 'h2' }) {
  const reduce = useReducedMotion();
  const Tag = motion[as] ?? motion.h2;
  // The observed element is the (unclipped) heading itself; the words are clipped
  // children, so observing them directly would never report them as visible.
  return (
    <Tag
      className={className}
      aria-label={text}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.5 }}
      transition={{ staggerChildren: 0.06, delayChildren: delay }}
    >
      {text.split(' ').map((word, i) => (
        <span className="word-mask" key={i} aria-hidden="true">
          <motion.span
            className="word"
            variants={{ hidden: { y: reduce ? 0 : '110%' }, shown: { y: 0 } }}
            transition={{ duration: 1, ease }}
          >
            {word}
          </motion.span>{' '}
        </span>
      ))}
    </Tag>
  );
}
