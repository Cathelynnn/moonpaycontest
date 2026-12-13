import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const LINKS = [
  ['Assets', '#assets'],
  ['Send', '#send'],
  ['Security', '#security'],
];

export function Nav({ onBuy }) {
  return (
    <motion.header
      className="nav"
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 1.2 }}
    >
      <a className="brand" href="#top" aria-label="Lunar home">
        <span className="brand-mark" aria-hidden="true" />
        Lunar
      </a>
      <nav className="nav-links" aria-label="Sections">
        {LINKS.map(([label, href]) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </nav>
      <button className="btn btn-ghost btn-sm" onClick={onBuy}>
        Launch app <ArrowUpRight size={16} strokeWidth={1.75} />
      </button>
    </motion.header>
  );
}
