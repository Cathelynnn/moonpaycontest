import { motion } from 'framer-motion';
import {
  ArrowDown, ArrowRight, AtSign, CreditCard, Fingerprint, Globe2, KeyRound,
  Lock, Repeat2, Send, ShieldCheck, Sparkles, Zap,
} from 'lucide-react';
import { Reveal, SplitHeadline } from '../components/Reveal';

const ease = [0.16, 1, 0.3, 1];

export function Hero({ onBuy }) {
  return (
    <section className="section hero" id="top" data-align="left">
      <div className="section-inner">
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease, delay: 1.4 }}
        >
          <Sparkles size={14} strokeWidth={1.75} /> A MoonPay checkout concept
        </motion.p>
        <h1 className="display">
          {['Value,', 'in orbit.'].map((line, i) => (
            <span className="line-mask" key={line}>
              <motion.span
                className={i === 1 ? 'line italic' : 'line'}
                initial={{ y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 1.4, ease, delay: 1.5 + i * 0.12 }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p
          className="lede"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease, delay: 1.9 }}
        >
          Buy, sell, trade and send crypto from one place, paying the way you already do. Drag the
          cursor around the moon. Tap a coin.
        </motion.p>
        <motion.div
          className="actions"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease, delay: 2.05 }}
        >
          <button className="btn btn-primary" onClick={() => onBuy('buy')}>
            Buy crypto <ArrowRight size={18} strokeWidth={1.75} />
          </button>
          <a className="btn btn-ghost" href="#assets">
            Explore
          </a>
        </motion.div>
      </div>
      <motion.a
        href="#assets"
        className="scroll-cue"
        aria-label="Scroll to next section"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.6, duration: 1 }}
      >
        <span>Scroll</span>
        <ArrowDown size={16} strokeWidth={1.5} />
      </motion.a>
    </section>
  );
}

const ASSET_FEATURES = [
  { icon: CreditCard, title: 'Pay how you pay', text: 'Card, Apple Pay, Google Pay or a bank transfer.' },
  { icon: Zap, title: 'Lands in seconds', text: 'Pick a token, confirm, and it is in your wallet.' },
  { icon: Repeat2, title: 'Swap across chains', text: 'Convert between assets without a separate exchange.' },
];

export function Assets() {
  return (
    <section className="section" id="assets" data-align="left">
      <div className="section-inner">
        <Reveal as="p" className="eyebrow">
          <span className="index">01</span> Any asset
        </Reveal>
        <SplitHeadline className="title" text="Every coin you want, a tap away." />
        <Reveal as="p" className="lede" delay={0.15}>
          One checkout for the coins you already know. The tokens orbiting here react to you: hover to
          light them, click to flip.
        </Reveal>
        <ul className="feature-list">
          {ASSET_FEATURES.map(({ icon: Icon, title, text }, i) => (
            <Reveal as="li" className="feature" key={title} delay={0.25 + i * 0.1}>
              <span className="feature-icon">
                <Icon size={18} strokeWidth={1.6} />
              </span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function SendSection() {
  return (
    <section className="section" id="send" data-align="right">
      <div className="section-inner">
        <Reveal as="p" className="eyebrow">
          <span className="index">02</span> Send with a tag
        </Reveal>
        <SplitHeadline className="title" text="Say goodbye to wallet addresses." />
        <Reveal as="p" className="lede" delay={0.15}>
          One handle, named by you. Pick a friend, pick a coin, add a note. No 42-character strings, no
          network to choose.
        </Reveal>
        <Reveal className="glass transfer" delay={0.3}>
          <div className="transfer-row">
            <span className="avatar a1">M</span>
            <div className="transfer-meta">
              <span className="muted">From</span>
              <strong>@maya</strong>
            </div>
            <Send size={16} strokeWidth={1.6} className="transfer-arrow" />
            <span className="avatar a2">K</span>
            <div className="transfer-meta">
              <span className="muted">To</span>
              <strong>@kenji</strong>
            </div>
          </div>
          <div className="transfer-amount">
            <span className="amount">25.00</span>
            <span className="unit">USDC</span>
          </div>
          <div className="transfer-note">
            <AtSign size={14} strokeWidth={1.75} /> Last night’s dinner
            <span className="pill">Sent</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const SECURITY = [
  { icon: KeyRound, title: 'Your keys', text: 'Self-custody wallets: only you control the funds.' },
  { icon: Lock, title: 'Encrypted', text: 'Data protected in transit and at rest.' },
  { icon: Fingerprint, title: 'Biometric lock', text: 'Face or fingerprint before anything moves.' },
  { icon: Globe2, title: 'Global', text: 'Local currencies and payment methods across regions.' },
];

export function Security() {
  return (
    <section className="section" id="security" data-align="left">
      <div className="section-inner">
        <Reveal as="p" className="eyebrow">
          <span className="index">03</span> Security
        </Reveal>
        <SplitHeadline className="title" text="Locked tight, light as air." />
        <div className="grid-2">
          {SECURITY.map(({ icon: Icon, title, text }, i) => (
            <Reveal className="glass card" key={title} delay={0.15 + i * 0.08}>
              <Icon size={20} strokeWidth={1.5} />
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CallToAction({ onBuy }) {
  return (
    <section className="section cta" id="start" data-align="center">
      <div className="section-inner">
        <Reveal as="p" className="eyebrow">
          <ShieldCheck size={14} strokeWidth={1.75} /> Sandbox ready
        </Reveal>
        <SplitHeadline className="display display-sm" text="The moon is closer than you think." as="h2" />
        <Reveal className="actions center" delay={0.3}>
          <button className="btn btn-primary" onClick={() => onBuy('buy')}>
            Buy crypto <ArrowRight size={18} strokeWidth={1.75} />
          </button>
          <button className="btn btn-ghost" onClick={() => onBuy('sell')}>
            Cash out
          </button>
        </Reveal>
      </div>
      <footer className="footer">
        <span>Lunar — a concept built with React Three Fiber &amp; GSAP.</span>
        <span>Checkout via the MoonPay Web SDK (sandbox).</span>
      </footer>
    </section>
  );
}
